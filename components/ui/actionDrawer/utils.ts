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

import { Product } from "@/types/product";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

export function getUniqueSizes(product: Product): string[] {
  const seen = new Set<string>();
  const sizes: string[] = [];
  for (const v of product.product_variants ?? []) {
    if (!seen.has(v.size)) {
      seen.add(v.size);
      sizes.push(v.size);
    }
  }
  return sizes.sort((a, b) => {
    const ai = SIZE_ORDER.indexOf(a),
      bi = SIZE_ORDER.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
}

export function getColorsForSize(product: Product, size: string) {
  return (product.product_variants ?? []).filter((v) => v.size === size);
}

export function getSizeStock(product: Product, size: string): number {
  return (product.product_variants ?? [])
    .filter((v) => v.size === size)
    .reduce((s, v) => s + v.stock, 0);
}
