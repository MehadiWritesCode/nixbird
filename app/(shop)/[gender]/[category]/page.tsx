export const revalidate = 3600;
import { getCategoriesByGenderStatic } from "@/lib/queries/categories";

export async function generateStaticParams() {
  const [menCategories, womenCategories] = await Promise.all([
    getCategoriesByGenderStatic("men"),
    getCategoriesByGenderStatic("women"),
  ]);

  return [
    ...menCategories.map((cat) => ({ gender: "men", category: cat.slug })),
    ...womenCategories.map((cat) => ({ gender: "women", category: cat.slug })),
  ];
}

import { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductGrid from "@/components/product/ProductGrid";
import { getProductsByCategory } from "@/lib/queries/products";
import { getCategoriesByGender } from "@/lib/queries/categories";

type Props = {
  params: Promise<{ gender: string; category: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { gender, category } = await params;
  if (!["men", "women"].includes(gender)) return {};
  const label = gender === "men" ? "Men's" : "Women's";
  const catLabel = category
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return {
    title: `${label} ${catLabel}`,
    description: `Shop Nixbird ${label} ${catLabel} — minimal, premium clothing made for the modern generation.`,
    openGraph: {
      title: `${label} ${catLabel} | Nixbird`,
      description: `Shop Nixbird ${label} ${catLabel} — minimal, premium clothing.`,
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { gender, category } = await params;
  if (!["men", "women"].includes(gender)) notFound();

  const [{ products, count }, categories] = await Promise.all([
    getProductsByCategory(gender, category, 1, 20),
    getCategoriesByGender(gender as "men" | "women"),
  ]);

  const catLabel = category
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return (
    <ProductGrid
      products={products}
      categories={categories}
      title={`${gender === "men" ? "Men's" : "Women's"} ${catLabel}`}
      totalCount={count}
      gender={gender}
      categorySlug={category}
    />
  );
}
