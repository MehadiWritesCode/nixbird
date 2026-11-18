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
import { notFound } from "next/navigation";
import ProductGrid from "@/components/product/ProductGrid/ProductGrid";
import { getProductsByCategory } from "@/lib/queries/products";
import { getCategoriesByDepartmentAndGender } from "@/lib/queries/categories";
import { getCategoriesStatic } from "@/lib/queries/categories";
import { getDepartments } from "@/lib/queries/categories";

type Props = {
  params: Promise<{ department: string; gender: string; category: string }>;
};

const VALID_GENDERS = ["men", "women"] as const;

function toTitleCase(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateStaticParams() {
  const departments = await getDepartments();

  const results = await Promise.all(
    departments.flatMap((dept) =>
      VALID_GENDERS.map(async (gender) => {
        const cats = await getCategoriesStatic(dept.slug, gender);
        return cats.map((cat) => ({
          department: dept.slug,
          gender,
          category: cat.slug,
        }));
      }),
    ),
  );

  return results.flat();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { department, gender, category } = await params;
  if (!VALID_GENDERS.includes(gender as (typeof VALID_GENDERS)[number]))
    return {};

  const label = gender === "men" ? "Men's" : "Women's";
  const catLabel = toTitleCase(category);

  return {
    title: `${label} ${catLabel}`,
    description: `Shop Nixbird ${label} ${catLabel} — minimal, premium fashion made for the modern generation.`,
    openGraph: {
      title: `${label} ${catLabel} | Nixbird`,
      description: `Shop Nixbird ${label} ${catLabel} — minimal, premium fashion.`,
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { department, gender, category } = await params;

  if (!VALID_GENDERS.includes(gender as (typeof VALID_GENDERS)[number]))
    notFound();

  const [{ products, count }, categories] = await Promise.all([
    getProductsByCategory(
      department,
      gender as "men" | "women",
      category,
      1,
      20,
    ),
    getCategoriesByDepartmentAndGender(department, gender as "men" | "women"),
  ]);

  const label = gender === "men" ? "Men's" : "Women's";
  const catLabel = toTitleCase(category);

  return (
    <ProductGrid
      products={products}
      categories={categories}
      title={`${label} ${catLabel}`}
      totalCount={count}
      gender={gender}
      department={department}
      categorySlug={category}
    />
  );
}
