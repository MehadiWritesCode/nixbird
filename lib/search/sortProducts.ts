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

import type { Product } from "@/lib/queries/products";
import type { SortKey } from "@/types/searchTypes";

export function sortProducts(products: Product[], key: SortKey): Product[] {
  const arr = [...products];
  switch (key) {
    case "price_asc":
      return arr.sort(
        (a, b) => (a.discount_price ?? a.price) - (b.discount_price ?? b.price),
      );
    case "price_desc":
      return arr.sort(
        (a, b) => (b.discount_price ?? b.price) - (a.discount_price ?? a.price),
      );
    case "newest":
      return arr.sort(
        (a, b) =>
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime(),
      );
    default:
      return arr;
  }
}
