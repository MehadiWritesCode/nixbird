"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { parseWishlistItem } from "@/lib/validator/store.schema";

const MAX_WISHLIST_ITEMS = 200;

export type WishlistItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  gender: string;
  category: string;
  slug: string;
};

type WishlistStore = {
  items: WishlistItem[];
  addItem: (item: WishlistItem) => void;
  removeItem: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  clearWishlist: () => void;
  totalItems: () => number;
};

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        if (get().items.some((i) => i.id === item.id)) return;
        if (get().items.length >= MAX_WISHLIST_ITEMS) return; // hard cap
        // Validate before writing — catch bad data at write time too
        const safe = parseWishlistItem(item);
        if (!safe) return;
        set((state) => ({ items: [...state.items, safe] }));
      },

      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),

      isWishlisted: (id) => get().items.some((i) => i.id === id),

      clearWishlist: () => set({ items: [] }),

      totalItems: () => get().items.length,
    }),
    {
      name: "nixbird-wishlist",

      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.items = state.items
          .slice(0, MAX_WISHLIST_ITEMS)
          .map(parseWishlistItem)
          .filter((i): i is WishlistItem => i !== null);
      },
    },
  ),
);
