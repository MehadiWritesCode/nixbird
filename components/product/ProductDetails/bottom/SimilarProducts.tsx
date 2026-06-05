"use client";

import { useMemo } from "react";
import { Product } from "@/lib/queries/products";
import ProductScrollStrip from "./ProductScrollTrip";

type Props = {
  products: Product[];
  currentPrice: number;
};

function getEffectivePrice(p: Product) {
  return p.discount_price !== null && p.discount_price < p.price
    ? p.discount_price
    : p.price;
}

export default function SimilarProducts({ products, currentPrice }: Props) {
  const valid = useMemo(
    () =>
      (Array.isArray(products) ? products : []).filter(
        (p) => p?.id && p?.name && typeof p?.price === "number",
      ),
    [products],
  );

  const sorted = useMemo(() => {
    if (valid.length === 0) return [];

    const low = currentPrice * 0.7;
    const high = currentPrice * 1.3;

    const inRange: Product[] = [];
    const outOfRange: Product[] = [];

    for (const p of valid) {
      const ep = getEffectivePrice(p);
      if (ep >= low && ep <= high) {
        inRange.push(p);
      } else {
        outOfRange.push(p);
      }
    }

    inRange.sort(
      (a, b) =>
        Math.abs(getEffectivePrice(a) - currentPrice) -
        Math.abs(getEffectivePrice(b) - currentPrice),
    );

    return [...inRange, ...outOfRange];
  }, [valid, currentPrice]);

  if (sorted.length === 0) return null;

  return <ProductScrollStrip title="You May Also Like" items={sorted} />;
}
