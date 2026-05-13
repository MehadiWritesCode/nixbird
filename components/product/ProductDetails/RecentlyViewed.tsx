"use client";

import { useEffect, useState } from "react";
import { ROUTES } from "@/constants/routes";
import { RecentProduct } from "@/hooks/useRecentlyViewed";
import ProductScrollStrip, {
  ScrollStripItem,
} from "@/components/ui/ProductScrollTrip";

export default function RecentlyViewed({
  currentProductId,
}: {
  currentProductId: string;
}) {
  const [recent, setRecent] = useState<RecentProduct[] | null>(null);

  useEffect(() => {
    let products: RecentProduct[] = [];
    try {
      const raw = localStorage.getItem("nixbird_recently_viewed");
      const parsed: RecentProduct[] = raw ? JSON.parse(raw) : [];
      products = parsed.filter((p) => p.id !== currentProductId);
    } catch {
      products = [];
    }
    setRecent(products);
  }, [currentProductId]);

  if (!recent || recent.length === 0) return null;

  const items: ScrollStripItem[] = recent.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    image: p.image,
    href: ROUTES.product(p.gender, p.category, p.slug),
  }));

  return <ProductScrollStrip title="Recently Viewed" items={items} />;
}
