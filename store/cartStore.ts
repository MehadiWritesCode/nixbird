import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  size: string;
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
  removeItem: (id: string, size: string) => void;
  increaseQuantity: (id: string, size: string) => void;
  decreaseQuantity: (id: string, size: string) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const cap = item.maxQty ?? Infinity;
        const existing = get().items.find(
          (i) => i.id === item.id && i.size === item.size,
        );

        if (existing) {
          if (existing.quantity >= cap) return;

          set((state) => ({
            items: state.items.map((i) =>
              i.id === item.id && i.size === item.size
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

      removeItem: (id, size) => {
        set((state) => ({
          items: state.items.filter((i) => !(i.id === id && i.size === size)),
        }));
      },

      increaseQuantity: (id, size) => {
        const item = get().items.find((i) => i.id === id && i.size === size);
        if (!item) return;
        if (item.quantity >= item.maxQty) return;

        set((state) => ({
          items: state.items.map((i) =>
            i.id === id && i.size === size
              ? { ...i, quantity: i.quantity + 1 }
              : i,
          ),
        }));
      },

      decreaseQuantity: (id, size) => {
        const item = get().items.find((i) => i.id === id && i.size === size);
        if (!item) return;

        if (item.quantity === 1) {
          set((state) => ({
            items: state.items.filter((i) => !(i.id === id && i.size === size)),
          }));
        } else {
          set((state) => ({
            items: state.items.map((i) =>
              i.id === id && i.size === size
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
    },
  ),
);
