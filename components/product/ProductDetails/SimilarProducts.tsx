"use client";

import { ROUTES } from "@/constants/routes";
import { Product } from "@/lib/queries/products";
import ProductScrollStrip, {
  ScrollStripItem,
} from "@/components/ui/HomePage/ProductScrollTrip";

export default function SimilarProducts({ products }: { products: Product[] }) {
  if (!Array.isArray(products) || products.length === 0) return null;

  const items: ScrollStripItem[] = products
    .filter((p) => p?.id && p?.name && typeof p?.price === "number")
    .map((p) => ({
      id: String(p.id),
      name: p.name,
      price: p.price,
      discountPrice: p.discount_price ?? null,
      image: p.images?.[0] ?? "",
      href: ROUTES.product(
        p.categories?.departments?.slug ?? "",
        p.categories?.gender ?? "",
        p.categories?.slug ?? "",
        p.slug,
      ),
    }));

  if (items.length === 0) return null;

  return <ProductScrollStrip title="Picked for You" items={items} />;
}
