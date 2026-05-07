import { useCallback, useEffect, useState } from "react";

export type RecentProduct = {
  id: string;
  name: string;
  price: number;
  image: string;
  slug: string;
  gender: string;
  category: string;
};

const KEY = "nixbird_recently_viewed";
const MAX = 6;

function loadFromStorage(): RecentProduct[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveToStorage(items: RecentProduct[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
}

export function useRecentlyViewed(currentId?: string) {
  const [items, setItems] = useState<RecentProduct[]>(loadFromStorage);

  // Multi-tab sync
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== KEY || e.storageArea !== localStorage) return;
      setItems(e.newValue ? JSON.parse(e.newValue) : []);
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const addProduct = useCallback((product: RecentProduct) => {
    setItems((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      const updated = [product, ...filtered].slice(0, MAX);
      saveToStorage(updated);
      return updated;
    });
  }, []);

  const displayed = currentId
    ? items.filter((p) => p.id !== currentId)
    : items;

  return { items: displayed, addProduct };
}
