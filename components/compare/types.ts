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

export type ProductVariant = {
  id: string;
  size: string;
  color: string;
  color_hex: string | null;
  stock: number;
};

export type SearchProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  discount_price: number | null;
  images: string[] | null;
  categories: { id: string; name: string; slug: string } | null;
  product_variants: ProductVariant[] | null;
  description: string | null;
  is_featured: boolean | null;
  sold_count: number;
};

export type FullProduct = SearchProduct & {
  total_stock: number;
};
