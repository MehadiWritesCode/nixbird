/**
 * lib/validator/recentlyViewedValidator.ts
 *
 * Validator for RecentProduct objects read from localStorage.
 * localStorage is UNTRUSTED — any browser extension, injected script,
 * or manual edit can corrupt or poison it. We sanitize here so nothing
 * downstream (href, <Image src>, etc.) ever receives raw input.
 */

export type RecentProduct = {
  id: string;
  name: string;
  price: number;
  discountPrice?: number | null;
  image: string;
  gender: string;
  category: string;
  slug: string;
};

// ─── Trusted image origins ────────────────────────────────────────────────────

/**
 * - Cloudinary: all accounts share res.cloudinary.com
 * - Supabase: pulled from env so it's never hardcoded
 */
const ALLOWED_IMAGE_ORIGINS: readonly string[] = [
  "https://res.cloudinary.com",
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
].filter(Boolean);

// ─── Primitive helpers ────────────────────────────────────────────────────────

const SAFE_SLUG_RE = /^[a-z0-9-]{1,120}$/;

function sanitizeSlug(raw: unknown, maxLen = 120): string | null {
  if (typeof raw !== "string") return null;
  const clean = raw.toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (clean.length === 0 || clean.length > maxLen) return null;
  if (!SAFE_SLUG_RE.test(clean)) return null;
  return clean;
}

function sanitizeName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const clean = raw
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/<[^>]*>/g, "")
    .trim();
  if (clean.length === 0 || clean.length > 200) return null;
  return clean;
}

function sanitizePrice(raw: unknown): number | null {
  if (typeof raw !== "number" || !isFinite(raw) || raw < 0) return null;
  if (raw > 1_000_000) return null;
  return Math.round(raw * 100) / 100;
}

function sanitizeImageUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();

  // Local/relative path — safe for Next.js <Image>
  if (trimmed.startsWith("/")) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") return "";
    const allowed = ALLOWED_IMAGE_ORIGINS.some((origin) =>
      trimmed.startsWith(origin),
    );
    return allowed ? trimmed : "";
  } catch {
    return "";
  }
}

// ─── Single item validator ────────────────────────────────────────────────────

export function validateRecentProduct(raw: unknown): RecentProduct | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const obj = raw as Record<string, unknown>;

  const id = sanitizeSlug(obj.id, 80);
  const name = sanitizeName(obj.name);
  const price = sanitizePrice(obj.price);
  const gender = sanitizeSlug(obj.gender, 40);
  const category = sanitizeSlug(obj.category, 80);
  const slug = sanitizeSlug(obj.slug, 120);

  if (!id || !name || price === null || !gender || !category || !slug) {
    return null;
  }

  // Optional discountPrice
  let discountPrice: number | null = null;
  if (obj.discountPrice != null) {
    discountPrice = sanitizePrice(obj.discountPrice);
    if (discountPrice === null || discountPrice >= price) {
      discountPrice = null;
    }
  }

  return {
    id,
    name,
    price,
    discountPrice,
    image: sanitizeImageUrl(obj.image),
    gender,
    category,
    slug,
  };
}

// ─── Full list parser ─────────────────────────────────────────────────────────

export function parseRecentlyViewed(raw: string | null): RecentProduct[] {
  if (!raw) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) return [];

  const MAX_ITEMS = 20;
  return parsed
    .slice(0, MAX_ITEMS)
    .map(validateRecentProduct)
    .filter((p): p is RecentProduct => p !== null);
}
