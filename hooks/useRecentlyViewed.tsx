import { useState, useMemo, useCallback } from "react";

export type RecentProduct = {
  id: string;
  name: string;
  price: number;
  image: string;
  slug: string;
  gender: string;
  category: string;
};

const STORAGE_KEY = "nixbird_recently_viewed";
const MAX_ITEMS = 8;

function getStored(): RecentProduct[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function useRecentlyViewed(currentProductId?: string) {
  // Raw stored list — only changes when addProduct is called
  const [stored, setStored] = useState<RecentProduct[]>(() => getStored());

  //Derive filtered list via useMemo — no setState in useEffect
  const items = useMemo(
    () =>
      currentProductId
        ? stored.filter((p) => p.id !== currentProductId)
        : stored,
    [stored, currentProductId]
  );

  const addProduct = useCallback(
    (product: RecentProduct) => {
      const current = getStored();
      const filtered = current.filter((p) => p.id !== product.id);
      const updated = [product, ...filtered].slice(0, MAX_ITEMS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setStored(updated);
    },
    []
  );

  return { items, addProduct };
}
