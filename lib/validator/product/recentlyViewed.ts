/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// lib/validator/recentlyViewedValidator.ts

export type RecentProduct = {
  id: string;
  name: string;
  price: number;
  discountPrice?: number | null;
  image: string;
  department: string;
  gender: string;
  category: string;
  slug: string;
};

// ─── Trusted image origins ────────────────────────────────────────────────────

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
  const department = sanitizeSlug(obj.department, 80);
  const gender = sanitizeSlug(obj.gender, 40);
  const category = sanitizeSlug(obj.category, 80);
  const slug = sanitizeSlug(obj.slug, 120);

  if (
    !id ||
    !name ||
    price === null ||
    !department ||
    !gender ||
    !category ||
    !slug
  ) {
    return null;
  }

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
    department,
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
