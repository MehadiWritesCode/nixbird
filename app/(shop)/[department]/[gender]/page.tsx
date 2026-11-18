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
import { getProductsByDepartmentAndGender } from "@/lib/queries/products";
import { getCategoriesByDepartmentAndGender } from "@/lib/queries/categories";

type Props = {
  params: Promise<{ department: string; gender: string }>;
};

const VALID_GENDERS = ["men", "women"] as const;

export async function generateStaticParams() {
  const { getDepartments } = await import("@/lib/queries/categories");
  const departments = await getDepartments();

  return departments.flatMap((dept) =>
    VALID_GENDERS.map((gender) => ({
      department: dept.slug,
      gender,
    })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { department, gender } = await params;
  if (!VALID_GENDERS.includes(gender as (typeof VALID_GENDERS)[number]))
    return {};

  const label = gender === "men" ? "Men's" : "Women's";
  const deptLabel = department.charAt(0).toUpperCase() + department.slice(1);

  return {
    title: `${label} ${deptLabel}`,
    description: `Shop Nixbird ${label} ${deptLabel} — minimal, premium fashion.`,
    openGraph: {
      title: `${label} ${deptLabel} | Nixbird`,
      description: `Shop Nixbird ${label} ${deptLabel} — minimal, premium fashion.`,
    },
  };
}

export default async function DepartmentGenderPage({ params }: Props) {
  const { department, gender } = await params;

  if (!VALID_GENDERS.includes(gender as (typeof VALID_GENDERS)[number]))
    notFound();

  const [{ products, count }, categories] = await Promise.all([
    getProductsByDepartmentAndGender(
      department,
      gender as "men" | "women",
      1,
      20,
    ),
    getCategoriesByDepartmentAndGender(department, gender as "men" | "women"),
  ]);

  const label = gender === "men" ? "Men's" : "Women's";
  const deptLabel = department.charAt(0).toUpperCase() + department.slice(1);

  return (
    <ProductGrid
      products={products}
      categories={categories}
      title={`${label} ${deptLabel}`}
      totalCount={count}
      gender={gender}
      department={department}
    />
  );
}
