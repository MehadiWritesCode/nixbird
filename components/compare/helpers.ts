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

import type { SearchProduct } from "./types";

export function formatPrice(n: number) {
  return `৳${n.toLocaleString("en-BD")}`;
}

export function effectivePrice(p: SearchProduct) {
  return p.discount_price ?? p.price;
}

export function savingsAmount(p: SearchProduct) {
  if (!p.discount_price) return 0;
  return p.price - p.discount_price;
}

export function savingsPct(p: SearchProduct) {
  if (!p.discount_price) return 0;
  return Math.round((1 - p.discount_price / p.price) * 100);
}

export function getAvailableSizes(p: SearchProduct): string[] {
  const seen = new Set<string>();
  return (
    p.product_variants
      ?.filter((v) => v.stock > 0 && !seen.has(v.size) && !!seen.add(v.size))
      .map((v) => v.size) ?? []
  );
}

export function getUniqueColors(p: SearchProduct) {
  const seen = new Set<string>();
  return (
    p.product_variants?.filter((v) => {
      if (seen.has(v.color)) return false;
      seen.add(v.color);
      return true;
    }) ?? []
  );
}

export function getTotalStock(p: SearchProduct) {
  return p.product_variants?.reduce((sum, v) => sum + v.stock, 0) ?? 0;
}

export function resolveColor(color: string, hex: string | null): string {
  if (hex) return hex.startsWith("#") ? hex : `#${hex}`;
  return color.toLowerCase().replace(/\s+/g, "");
}

// ── Winner logic ──────────────────────────────────────────────────────────────

export function priceWinner(
  a: SearchProduct,
  b: SearchProduct,
): "A" | "B" | null {
  const pa = effectivePrice(a),
    pb = effectivePrice(b);
  if (pa < pb) return "A";
  if (pb < pa) return "B";
  return null;
}

export function stockWinner(
  a: SearchProduct,
  b: SearchProduct,
): "A" | "B" | null {
  const sa = getTotalStock(a),
    sb = getTotalStock(b);
  if (sa > sb) return "A";
  if (sb > sa) return "B";
  return null;
}

export function sizeWinner(
  a: SearchProduct,
  b: SearchProduct,
): "A" | "B" | null {
  const sa = getAvailableSizes(a).length,
    sb = getAvailableSizes(b).length;
  if (sa > sb) return "A";
  if (sb > sa) return "B";
  return null;
}

export function colorWinner(
  a: SearchProduct,
  b: SearchProduct,
): "A" | "B" | null {
  const ca = getUniqueColors(a).length,
    cb = getUniqueColors(b).length;
  if (ca > cb) return "A";
  if (cb > ca) return "B";
  return null;
}

export function soldWinner(
  a: SearchProduct,
  b: SearchProduct,
): "A" | "B" | null {
  if (a.sold_count > b.sold_count) return "A";
  if (b.sold_count > a.sold_count) return "B";
  return null;
}
