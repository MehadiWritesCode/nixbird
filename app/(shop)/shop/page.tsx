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

export const revalidate = 3600;

import { Metadata } from "next";
import ProductGrid from "@/components/product/ProductGrid/ProductGrid";
import { getAllProductsPaginated } from "@/lib/queries/products";
import { getCategories } from "@/lib/queries/categories";

export const metadata: Metadata = {
  title: "Shop All",
  description:
    "Shop all Nixbird collections — clothing, shoes, watches, perfume.",
  openGraph: {
    title: "Shop All | Nixbird",
    description:
      "Shop all Nixbird collections — clothing, shoes, watches, perfume.",
  },
};

export default async function ShopAllPage() {
  const [{ products, count }, categories] = await Promise.all([
    getAllProductsPaginated(1, 20),
    getCategories(),
  ]);

  return (
    <ProductGrid
      products={products}
      categories={categories}
      title="All Products"
      totalCount={count}
      gender="all"
      department="all"
    />
  );
}
