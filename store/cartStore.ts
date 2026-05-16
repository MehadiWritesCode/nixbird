"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Constants ────────────────────────────────────────────────────────────────

/** Hard cap so localStorage never stores Infinity (which serializes to null in JSON) */
const FALLBACK_MAX_QTY = 99;
const ABSOLUTE_MAX_QTY = 10; // mirrors server-side MAX_QUANTITY_PER_ITEM

// ─── Types ────────────────────────────────────────────────────────────────────

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  variantId: string;
  gender: string;
  category: string;
  slug: string;
  quantity: number;
  /** Capped at FALLBACK_MAX_QTY — never stored as Infinity */
  maxQty: number;
};

type AddItemInput = Omit<CartItem, "quantity"> & { maxQty?: number };

type CartStore = {
  items: CartItem[];
  addItem: (item: AddItemInput) => void;
  removeItem: (id: string, size: string, color: string) => void;
  increaseQuantity: (id: string, size: string, color: string) => void;
  decreaseQuantity: (id: string, size: string, color: string) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const isMatch = (i: CartItem, id: string, size: string, color: string) =>
  i.id === id && i.size === size && i.color === color;

/**
 * Resolve maxQty safely:
 * - Clamp to ABSOLUTE_MAX_QTY so users can't bypass the per-item server limit
 * - Replace Infinity / NaN / null / undefined with FALLBACK_MAX_QTY so
 *   JSON.stringify (used by zustand/persist) never writes a null
 */
function resolveMaxQty(raw: number | undefined | null): number {
  if (!raw || !isFinite(raw) || isNaN(raw)) return FALLBACK_MAX_QTY;
  return Math.min(Math.max(1, Math.floor(raw)), ABSOLUTE_MAX_QTY);
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const cap = resolveMaxQty(item.maxQty);
        const existing = get().items.find((i) =>
          isMatch(i, item.id, item.size, item.color),
        );

        if (existing) {
          if (existing.quantity >= cap) return;
          set((state) => ({
            items: state.items.map((i) =>
              isMatch(i, item.id, item.size, item.color)
                ? { ...i, quantity: i.quantity + 1, maxQty: cap }
                : i,
            ),
          }));
        } else {
          set((state) => ({
            items: [...state.items, { ...item, quantity: 1, maxQty: cap }],
          }));
        }
      },

      removeItem: (id, size, color) => {
        set((state) => ({
          items: state.items.filter((i) => !isMatch(i, id, size, color)),
        }));
      },

      increaseQuantity: (id, size, color) => {
        const item = get().items.find((i) => isMatch(i, id, size, color));
        if (!item || item.quantity >= item.maxQty) return;
        set((state) => ({
          items: state.items.map((i) =>
            isMatch(i, id, size, color)
              ? { ...i, quantity: i.quantity + 1 }
              : i,
          ),
        }));
      },

      decreaseQuantity: (id, size, color) => {
        const item = get().items.find((i) => isMatch(i, id, size, color));
        if (!item) return;

        if (item.quantity === 1) {
          set((state) => ({
            items: state.items.filter((i) => !isMatch(i, id, size, color)),
          }));
        } else {
          set((state) => ({
            items: state.items.map((i) =>
              isMatch(i, id, size, color)
                ? { ...i, quantity: i.quantity - 1 }
                : i,
            ),
          }));
        }
      },

      clearCart: () => set({ items: [] }),
      totalItems: () => get().items.reduce((acc, i) => acc + i.quantity, 0),
      totalPrice: () =>
        get().items.reduce((acc, i) => acc + i.price * i.quantity, 0),
    }),
    {
      name: "nixbird-cart",

      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.items = state.items
          .filter((i) => i.id && i.variantId && i.quantity >= 1)
          .map((i) => ({
            ...i,
            maxQty: resolveMaxQty(i.maxQty),
            quantity: Math.min(i.quantity, ABSOLUTE_MAX_QTY),
          }));
      },
    },
  ),
);
