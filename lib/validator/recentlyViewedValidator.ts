/**
 * Validator for RecentProduct objects read from localStorage.
 *
 * Rule: localStorage is UNTRUSTED user-land storage — any browser extension,
 * injected script, or manual edit can corrupt or poison it.
 * We sanitize here so nothing downstream (href, <Image src>, etc.) ever
 * receives raw, unvalidated input.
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

// ---------------------------------------------------------------------------
// Primitive helpers
// ---------------------------------------------------------------------------

/** Allow only URL-safe path segments: lowercase letters, digits, hyphens. */
const SAFE_SLUG_RE = /^[a-z0-9-]{1,120}$/;

/**
 * Strips everything except lowercase letters, digits, and hyphens.
 * Returns null when the result is empty or exceeds the max length.
 */
function sanitizeSlug(raw: unknown, maxLen = 120): string | null {
  if (typeof raw !== "string") return null;
  const clean = raw.toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (clean.length === 0 || clean.length > maxLen) return null;
  if (!SAFE_SLUG_RE.test(clean)) return null;
  return clean;
}

/**
 * Validates a product name: printable characters only, max 200 chars.
 * Strips control characters and HTML-significant characters.
 */
function sanitizeName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  // Remove control chars and HTML tags
  const clean = raw
    .replace(/[\u0000-\u001F\u007F]/g, "") // control chars
    .replace(/<[^>]*>/g, "") // HTML tags
    .trim();
  if (clean.length === 0 || clean.length > 200) return null;
  return clean;
}

/**
 * Validates a price — must be a finite, non-negative number.
 */
function sanitizePrice(raw: unknown): number | null {
  if (typeof raw !== "number" || !isFinite(raw) || raw < 0) return null;
  // Cap at a sane maximum (adjust to your catalogue)
  if (raw > 1_000_000) return null;
  return Math.round(raw * 100) / 100; // normalise to 2 dp
}

/**
 * Validates an image URL.
 * Accepts:
 *   - Absolute paths starting with "/"       (/images/foo.jpg)
 *   - https:// URLs from your own CDN origin
 *
 * Rejects javascript:, data:, http:, and any unknown origin.
 *
 * Set ALLOWED_IMAGE_ORIGINS to your real CDN domains.
 */
const ALLOWED_IMAGE_ORIGINS: readonly string[] = [
  // e.g. "https://cdn.nixbird.com",
  // e.g. "https://your-supabase-project.supabase.co",
];

function sanitizeImageUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();

  // Local path — safe to pass to Next.js <Image>
  if (trimmed.startsWith("/")) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") return "";
    const allowed = ALLOWED_IMAGE_ORIGINS.some(
      (origin) => url.origin === origin,
    );
    return allowed ? trimmed : "";
  } catch {
    return "";
  }
}

/**
 * Validates a single raw object from localStorage.
 * Returns a clean RecentProduct or null if validation fails.
 */
export function validateRecentProduct(raw: unknown): RecentProduct | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const obj = raw as Record<string, unknown>;

  const id = sanitizeSlug(obj.id, 80);
  const name = sanitizeName(obj.name);
  const price = sanitizePrice(obj.price);
  const gender = sanitizeSlug(obj.gender, 40);
  const category = sanitizeSlug(obj.category, 80);
  const slug = sanitizeSlug(obj.slug, 120);

  // All required fields must pass
  if (!id || !name || price === null || !gender || !category || !slug) {
    return null;
  }

  // Optional discountPrice
  let discountPrice: number | null = null;
  if (obj.discountPrice != null) {
    discountPrice = sanitizePrice(obj.discountPrice);
    // Discount must be strictly less than full price; reject if invalid
    if (discountPrice === null || discountPrice >= price) {
      discountPrice = null;
    }
  }

  const image = sanitizeImageUrl(obj.image);

  return { id, name, price, discountPrice, image, gender, category, slug };
}

/**
 * Parses and validates the full recently-viewed list from localStorage.
 * Always returns an array (empty on any failure).
 */
export function parseRecentlyViewed(raw: string | null): RecentProduct[] {
  if (!raw) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) return [];

  // Cap the list length to avoid DoS from an enormous stored array
  const MAX_ITEMS = 20;
  return parsed
    .slice(0, MAX_ITEMS)
    .map(validateRecentProduct)
    .filter((p): p is RecentProduct => p !== null);
}
