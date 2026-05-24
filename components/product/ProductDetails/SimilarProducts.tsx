"use client";

import { Product } from "@/lib/queries/products";
import ProductScrollStrip from "./ProductScrollTrip";

export default function SimilarProducts({ products }: { products: Product[] }) {
  if (!Array.isArray(products) || products.length === 0) return null;

  const valid = products.filter(
    (p) => p?.id && p?.name && typeof p?.price === "number",
  );

  if (valid.length === 0) return null;

  return <ProductScrollStrip title="Picked for You" items={valid} />;
}
