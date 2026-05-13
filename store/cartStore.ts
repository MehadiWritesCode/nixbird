import { create } from "zustand";
import { persist } from "zustand/middleware";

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

// size + color দিয়ে match
const isMatch = (i: CartItem, id: string, size: string, color: string) =>
  i.id === id && i.size === size && i.color === color;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const cap = item.maxQty ?? Infinity;
        const existing = get().items.find((i) =>
          isMatch(i, item.id, item.size, item.color),
        );

        if (existing) {
          if (existing.quantity >= cap) return;
          set((state) => ({
            items: state.items.map((i) =>
              isMatch(i, item.id, item.size, item.color)
                ? {
                    ...i,
                    quantity: i.quantity + 1,
                    maxQty: item.maxQty ?? i.maxQty,
                  }
                : i,
            ),
          }));
        } else {
          set((state) => ({
            items: [
              ...state.items,
              { ...item, quantity: 1, maxQty: item.maxQty ?? Infinity },
            ],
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
    { name: "nixbird-cart" },
  ),
);
