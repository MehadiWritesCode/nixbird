"use client";

import { ROUTES } from "@/constants/routes";
import { RecentProduct } from "@/hooks/useRecentlyViewed";
import ProductScrollStrip, { ScrollStripItem } from "@/components/ui/ProductScrollTrip";

export default function RecentlyViewed({ items: recent }: { items: RecentProduct[] }) {
  const items: ScrollStripItem[] = recent.map((p) => ({
    id:    p.id,
    name:  p.name,
    price: p.price,
    image: p.image,
    href:  ROUTES.product(p.gender, p.category, p.slug),
  }));

  return <ProductScrollStrip title="Recently Viewed" items={items} />;
}
