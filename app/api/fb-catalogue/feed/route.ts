import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProductRow {
  id: string;
  name: string;
  description: string | null;
  price: number;
  discount_price: number | null;
  images: string[] | null;
  slug: string;
  gender: string;
  categories: { name: string } | null;
  product_variants: {
    id: string;
    color: string;
    size: string;
    stock: number;
    image_url: string | null;
  }[];
}

// ─── Config ───────────────────────────────────────────────────────────────────

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
const BRAND = process.env.NEXT_PUBLIC_BRAND_NAME ?? "Store";
const SECRET = process.env.FB_FEED_SECRET; // REQUIRED — must be set in env

const GENDER_MAP: Record<string, string> = {
  male: "male",
  female: "female",
  unisex: "unisex",
};

// ─── In-memory rate limiter ───────────────────────────────────────────────────
// Keyed by IP. Max 10 requests per 60s window.
// (For multi-instance/serverless: replace with Redis/Upstash)

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;

const ipHits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);

  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) return true;

  entry.count++;
  return false;
}

// ─── TSV builder ──────────────────────────────────────────────────────────────

const HEADERS = [
  "id",
  "title",
  "description",
  "availability",
  "condition",
  "price",
  "link",
  "image_link",
  "additional_image_link",
  "brand",
  "google_product_category",
  "gender",
  "size",
  "color",
  "quantity_to_sell_on_facebook",
];

function q(v: string | number): string {
  // Escape double-quotes; wrap in quotes (TSV cells may still contain tabs inside quotes)
  return `"${String(v).replace(/"/g, '""')}"`;
}

function buildTSV(products: ProductRow[]): string {
  const rows: string[] = [HEADERS.join("\t")];

  for (const p of products) {
    const effectivePrice = p.discount_price ?? p.price;
    const priceStr = `${effectivePrice.toFixed(2)} BDT`;
    const productUrl = `${SITE_URL}/products/${p.slug}`;
    const mainImage = p.images?.[0] ?? "";
    const extraImages = (p.images ?? []).slice(1, 10).join(",");
    const gender = GENDER_MAP[p.gender?.toLowerCase()] ?? "unisex";
    const category = "Apparel & Accessories > Clothing";

    if (p.product_variants?.length) {
      for (const v of p.product_variants) {
        if (v.stock <= 0) continue; // skip out-of-stock variants

        rows.push(
          [
            q(`${p.id}_${v.id}`),
            q(`${p.name} - ${v.color} / ${v.size}`),
            q(p.description ?? p.name),
            q("in stock"),
            q("new"),
            q(priceStr),
            q(
              `${productUrl}?color=${encodeURIComponent(v.color)}&size=${encodeURIComponent(v.size)}`,
            ),
            q(v.image_url ?? mainImage),
            q(extraImages),
            q(BRAND),
            q(category),
            q(gender),
            q(v.size),
            q(v.color),
            q(v.stock),
          ].join("\t"),
        );
      }
    } else {
      rows.push(
        [
          q(p.id),
          q(p.name),
          q(p.description ?? p.name),
          q("in stock"),
          q("new"),
          q(priceStr),
          q(productUrl),
          q(mainImage),
          q(extraImages),
          q(BRAND),
          q(category),
          q(gender),
          q(""),
          q(""),
          q(0),
        ].join("\t"),
      );
    }
  }

  return rows.join("\n");
}

// ─── Supabase client ──────────────────────────────────────────────────────────
// Reuses lib/supabase/server — uses ANON_KEY, so RLS is fully enforced.
// No service role privilege escalation possible.

// ─── Route handler ────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  // 1. Secret MUST be configured — hard fail if missing
  if (!SECRET) {
    console.error(
      "[FB Feed] FB_FEED_SECRET is not set. Refusing all requests.",
    );
    return new NextResponse("Not configured", { status: 500 });
  }

  // 2. Token validation — constant-time compare to prevent timing attacks
  const token = req.nextUrl.searchParams.get("token") ?? "";
  const secretBuffer = Buffer.from(SECRET);
  const tokenBuffer = Buffer.from(
    token.padEnd(SECRET.length, "\0").slice(0, SECRET.length),
  );
  const tokensMatch =
    secretBuffer.length === tokenBuffer.length &&
    // timingSafeEqual throws if lengths differ — already guarded above
    timingSafeEqual(secretBuffer, tokenBuffer) &&
    token === SECRET; // final strict equality check

  if (!tokensMatch) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // 3. Rate limit by IP (brute-force / scraper protection)
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";

  if (isRateLimited(ip)) {
    return new NextResponse("Too Many Requests", {
      status: 429,
      headers: { "Retry-After": "60" },
    });
  }

  // 4. Fetch products using anon client (RLS enforced, no privilege escalation)
  try {
    const supabase = await createClient();

    const { data: products, error } = await supabase
      .from("products")
      .select(
        `
        id, name, description, price, discount_price,
        images, slug, gender,
        categories ( name ),
        product_variants ( id, color, size, stock, image_url )
      `,
      )
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const tsv = buildTSV((products ?? []) as ProductRow[]);

    return new NextResponse(tsv, {
      status: 200,
      headers: {
        "Content-Type": "text/tab-separated-values; charset=utf-8",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Robots-Tag": "noindex",
        // Prevent content sniffing
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    // Log internally but never expose details to caller
    console.error("[FB Feed] Error:", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
