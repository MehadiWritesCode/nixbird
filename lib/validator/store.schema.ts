// lib/validators/store.schema.ts

import type { CartItem } from "@/store/cartStore";
import type { WishlistItem } from "@/store/wishlistStore";

// ─── Constants (must match cartStore.ts) ─────────────────────────────────────

const ABSOLUTE_MAX_QTY = 10;
const FALLBACK_MAX_QTY = 99;

// ─── Shared field rules ───────────────────────────────────────────────────────

/** a–z, 0–9, hyphens only — covers id / slug / category / gender / variantId */
const SAFE_SLUG_RE = /^[a-zA-Z0-9_-]{1,200}$/;

const ALLOWED_GENDERS = ["men", "women", "unisex", "kids"] as const;
type Gender = (typeof ALLOWED_GENDERS)[number];

const SAFE_COLOR_RE = /^(#[0-9a-fA-F]{3,6}|[a-zA-Z]{2,30})$/;

/** Only relative paths or known CDN origins */
const TRUSTED_IMAGE_ORIGINS = [
  "https://cdn.nixbird.com", // ← replace with your real CDN
];

// ─── Individual sanitizers ────────────────────────────────────────────────────

export function safeSlug(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim();
  return SAFE_SLUG_RE.test(s) ? s : null;
}

export function safeGender(raw: unknown): Gender | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toLowerCase();
  return (ALLOWED_GENDERS as readonly string[]).includes(s)
    ? (s as Gender)
    : null;
}

export function safeName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw
    .replace(/<[^>]*>/g, "")
    .trim()
    .slice(0, 200);
  return s.length > 0 ? s : null;
}

export function safePrice(raw: unknown): number | null {
  if (typeof raw !== "number" || !isFinite(raw) || raw < 0) return null;
  // Max realistic price ৳1,000,000 — reject anything absurd
  if (raw > 1_000_000) return null;
  return Math.round(raw * 100) / 100;
}

export function safeColor(raw: unknown): string {
  if (typeof raw !== "string") return "transparent";
  const s = raw.trim();
  return SAFE_COLOR_RE.test(s) ? s : "transparent";
}

export function safeImage(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const s = raw.trim();
  if (s.startsWith("/")) return s; // relative path — always safe
  try {
    const url = new URL(s);
    if (
      (url.protocol === "https:" || url.protocol === "http:") &&
      TRUSTED_IMAGE_ORIGINS.some((origin) => s.startsWith(origin))
    ) {
      return s;
    }
  } catch {
    // not a valid URL
  }
  return "";
}

export function safeSize(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toUpperCase().slice(0, 10);
  // Sizes like S, M, L, XL, XXL, 28, 30, 32 …
  return /^[A-Z0-9]{1,10}$/.test(s) ? s : null;
}

export function safeQty(raw: unknown, max = ABSOLUTE_MAX_QTY): number | null {
  if (typeof raw !== "number" || !isFinite(raw) || raw < 1) return null;
  return Math.min(Math.floor(raw), max);
}

export function safeMaxQty(raw: unknown): number {
  if (typeof raw !== "number" || !isFinite(raw) || raw < 1)
    return FALLBACK_MAX_QTY;
  return Math.min(Math.max(1, Math.floor(raw)), ABSOLUTE_MAX_QTY);
}

// ─── Cart item validator ──────────────────────────────────────────────────────

export function parseCartItem(raw: unknown): CartItem | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;

  const id = safeSlug(o.id);
  const name = safeName(o.name);
  const price = safePrice(o.price);
  const gender = safeGender(o.gender);
  const category = safeSlug(o.category);
  const slug = safeSlug(o.slug);
  const variantId = safeSlug(o.variantId);
  const size = safeSize(o.size);
  const color = safeColor(o.color); // never null — fallback "transparent"
  const quantity = safeQty(o.quantity);
  const maxQty = safeMaxQty(o.maxQty);

  // All required fields must pass
  if (
    !id ||
    !name ||
    price === null ||
    !gender ||
    !category ||
    !slug ||
    !variantId ||
    !size ||
    !quantity
  )
    return null;

  return {
    id,
    name,
    price,
    gender,
    category,
    slug,
    variantId,
    size,
    color,
    image: safeImage(o.image),
    quantity: Math.min(quantity, maxQty), // quantity never exceeds maxQty
    maxQty,
  };
}

// ─── Wishlist item validator ──────────────────────────────────────────────────

export function parseWishlistItem(raw: unknown): WishlistItem | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;

  const id = safeSlug(o.id);
  const name = safeName(o.name);
  const price = safePrice(o.price);
  const gender = safeGender(o.gender);
  const category = safeSlug(o.category);
  const slug = safeSlug(o.slug);

  if (!id || !name || price === null || !gender || !category || !slug)
    return null;

  return {
    id,
    name,
    price,
    gender,
    category,
    slug,
    image: safeImage(o.image),
  };
}
