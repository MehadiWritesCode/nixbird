"use client";

import { useEffect, useState } from "react";
import { ROUTES } from "@/constants/routes";
import ProductScrollStrip, {
  ScrollStripItem,
} from "@/components/ui/HomePage/ProductScrollTrip";
import { parseRecentlyViewed } from "@/lib/validator/recentlyViewedValidator";

const LS_KEY = "nixbird_recently_viewed";

export default function RecentlyViewed({
  currentProductId,
}: {
  currentProductId: string;
}) {
  const [items, setItems] = useState<ScrollStripItem[] | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);

    // 2. Parse + validate in one call; result is always clean or []
    const products = parseRecentlyViewed(raw).filter(
      (p) => p.id !== currentProductId,
    );

    const stripItems: ScrollStripItem[] = products.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      discountPrice: p.discountPrice,
      image: p.image,

      href: ROUTES.product(p.gender, p.category, p.slug),
    }));

    setItems(stripItems);
  }, [currentProductId]);

  // Show nothing until localStorage is read (avoids hydration mismatch)
  if (!items || items.length === 0) return null;

  return <ProductScrollStrip title="Recently Viewed" items={items} />;
}
