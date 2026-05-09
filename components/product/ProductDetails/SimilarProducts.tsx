"use client";

import { ROUTES } from "@/constants/routes";
import { Product } from "@/lib/queries/products";
import ProductScrollStrip, { ScrollStripItem } from "@/components/ui/ProductScrollTrip";

export default function SimilarProducts({ products }: { products: Product[] }) {
  const items: ScrollStripItem[] = products.map((p) => ({
    id:            p.id,
    name:          p.name,
    price:         p.price,
    discountPrice: p.discount_price,
    image:         p.images?.[0] ?? "",
    href:          ROUTES.product(p.gender, p.categories?.slug ?? "", p.slug),
  }));

  return <ProductScrollStrip title="Picked for You" items={items} />;
}
