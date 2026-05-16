import { NextRequest, NextResponse } from "next/server";
import {
  searchProducts,
  getProductsByGender,
  getProductsByCategory,
} from "@/lib/queries/products";

// ─── Constants ────────────────────────────────────────────────────────────────

const VALID_GENDERS = new Set(["men", "women"]);
const MAX_LIMIT = 50;
const MIN_LIMIT = 1;
const DEFAULT_LIMIT = 20;
const DEFAULT_PAGE = 1;
const MAX_QUERY_LEN = 200;

/** Only lowercase letters, digits, hyphens — no traversal, no injection */
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (raw === null) return fallback;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function errorResponse(
  message: string,
  code: string,
  status: 400 | 404 | 405 | 500,
): NextResponse {
  return NextResponse.json({ error: { message, code } }, { status });
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;

  // ── Common params ──────────────────────────────────────────────────────────
  const page = parsePositiveInt(searchParams.get("page"), DEFAULT_PAGE);
  const limit = clamp(
    parsePositiveInt(searchParams.get("limit"), DEFAULT_LIMIT),
    MIN_LIMIT,
    MAX_LIMIT,
  );

  // ══════════════════════════════════════════════════════════════════════════
  // MODE 1 — Search
  // Returns a plain Product[] array so clients can do Array.isArray() checks.
  // ══════════════════════════════════════════════════════════════════════════
  const rawQuery = searchParams.get("q") ?? "";
  const query = rawQuery.trim();

  if (query) {
    if (query.length > MAX_QUERY_LEN) {
      return errorResponse(
        `Search query must be ${MAX_QUERY_LEN} characters or fewer.`,
        "QUERY_TOO_LONG",
        400,
      );
    }

    try {
      const products = await searchProducts(query);

      // ── Return array directly (not wrapped in { products }) ──
      // useInstantSearch and SearchResults fetcher both do Array.isArray()
      // checks — wrapping in an object caused results to always be empty.
      return NextResponse.json(products, {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      });
    } catch (err) {
      console.error("[GET /api/products] searchProducts error:", err);
      return errorResponse(
        "An unexpected error occurred. Please try again later.",
        "INTERNAL_ERROR",
        500,
      );
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // MODE 2 — Paginated listing
  // Returns { products, count, page, limit } — clients use .products field.
  // ══════════════════════════════════════════════════════════════════════════
  const gender = searchParams.get("gender")?.toLowerCase().trim() ?? "";

  if (gender) {
    if (!VALID_GENDERS.has(gender)) {
      return errorResponse(
        `Invalid gender. Must be one of: ${[...VALID_GENDERS].join(", ")}.`,
        "INVALID_GENDER",
        400,
      );
    }

    const rawCategory = searchParams.get("category");
    let category: string | undefined;

    if (rawCategory !== null) {
      const trimmed = rawCategory.trim().toLowerCase();
      if (trimmed && !SLUG_RE.test(trimmed)) {
        return errorResponse(
          "Invalid category slug. Use only lowercase letters, digits, and hyphens.",
          "INVALID_CATEGORY",
          400,
        );
      }
      category = trimmed || undefined;
    }

    try {
      const result = category
        ? await getProductsByCategory(gender, category, page, limit)
        : await getProductsByGender(gender, page, limit);

      return NextResponse.json(
        { products: result.products, count: result.count, page, limit },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600",
          },
        },
      );
    } catch (err) {
      console.error("[GET /api/products] listing error:", err);
      return errorResponse(
        "An unexpected error occurred. Please try again later.",
        "INTERNAL_ERROR",
        500,
      );
    }
  }

  // No recognised mode → empty but valid response
  return NextResponse.json([]);
}

// All mutating methods → 405
export function POST() {
  return errorResponse("Method not allowed.", "METHOD_NOT_ALLOWED", 405);
}
export { POST as PUT, POST as PATCH, POST as DELETE };
