import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CartItem = {
  id: string
  name: string
  price: number
  image: string
  size: string
  gender: string
  category: string
  slug: string
  quantity: number
}

type CartStore = {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (id: string, size: string) => void
  increaseQuantity: (id: string, size: string) => void
  decreaseQuantity: (id: string, size: string) => void
  clearCart: () => void
  totalItems: () => number
  totalPrice: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      // Cart এ product add
      addItem: (item) => {
        const existing = get().items.find(
          (i) => i.id === item.id && i.size === item.size
        )

        if (existing) {
          // Already — quantity ++
          set((state) => ({
            items: state.items.map((i) =>
              i.id === item.id && i.size === item.size
                ? { ...i, quantity: i.quantity + 1 }
                : i
            ),
          }))
        } else {
          // item add
          set((state) => ({
            items: [...state.items, { ...item, quantity: 1 }],
          }))
        }
      },

      // Cart  product remove
      removeItem: (id, size) => {
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.id === id && i.size === size)
          ),
        }))
      },

      // Quantity ++
      increaseQuantity: (id, size) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id && i.size === size
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        }))
      },

      // Quantity --
      // store/cartStore.ts
decreaseQuantity: (id, size) => {
  const item = get().items.find((i) => i.id === id && i.size === size)
  if (!item) return

  if (item.quantity === 1) {
    // Quantity 1 হলে remove করো
    set((state) => ({
      items: state.items.filter((i) => !(i.id === id && i.size === size)),
    }))
  } else {
    set((state) => ({
      items: state.items.map((i) =>
        i.id === id && i.size === size
          ? { ...i, quantity: i.quantity - 1 }
          : i
      ),
    }))
  }
},

      // Cart clear — order complete
      clearCart: () => set({ items: [] }),

      // Total items count — Navbar
      totalItems: () =>
        get().items.reduce((acc, i) => acc + i.quantity, 0),

      // Total price
      totalPrice: () =>
        get().items.reduce((acc, i) => acc + i.price * i.quantity, 0),
    }),
    {
      name: 'nixbird-cart',
    }
  )
)
