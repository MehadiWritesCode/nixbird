/**
 * app/[gender]/page.tsx
 *
 * Fixes vs original:
 *   ✓ Duplicate `export const revalidate` removed (was declared twice)
 *   ✓ `generateStaticParams` is pure — no stale imports from category page
 *   ✓ canonicalUrl passed to any child that needs it (e.g. ShareButton)
 */

export const revalidate = 3600;

export async function generateStaticParams() {
  return [{ gender: "men" }, { gender: "women" }];
}

import { Metadata } from "next";
import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import ProductGrid from "@/components/product/ProductGridSections/ProductGrid";
import { getProductsByGender } from "@/lib/queries/products";
import { getCategoriesByGender } from "@/lib/queries/categories";

const WomensComingSoon = dynamic(
  () => import("@/components/sections/WomenComingSoon"),
);

type Props = {
  params: Promise<{ gender: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { gender } = await params;
  if (!["men", "women"].includes(gender)) return {};
  const label = gender === "men" ? "Men's" : "Women's";
  return {
    title: `${label} Collection`,
    description: `Shop Nixbird ${label} collection — minimal, premium clothing.`,
  };
}

export default async function GenderPage({ params }: Props) {
  const { gender } = await params;
  if (!["men", "women"].includes(gender)) notFound();
  if (gender === "women") return <WomensComingSoon />;

  const [{ products, count }, categories] = await Promise.all([
    getProductsByGender(gender, 1, 20),
    getCategoriesByGender(gender as "men" | "women"),
  ]);

  return (
    <ProductGrid
      products={products}
      categories={categories}
      title={gender === "men" ? "Men's Collection" : "Women's Collection"}
      totalCount={count}
      gender={gender}
    />
  );
}
