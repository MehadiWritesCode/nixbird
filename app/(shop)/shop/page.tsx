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
