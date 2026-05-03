import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type WishlistItem = {
  id: string
  name: string
  price: number
  image: string
  gender: string
  category: string
  slug: string
}

type WishlistStore = {
  items: WishlistItem[]
  addItem: (item: WishlistItem) => void
  removeItem: (id: string) => void
  isWishlisted: (id: string) => boolean
  clearWishlist: () => void
  totalItems: () => number
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      // Wishlist  add
      addItem: (item) => {
        const existing = get().items.find((i) => i.id === item.id)
        if (existing) return // Already

        set((state) => ({
          items: [...state.items, item],
        }))
      },

      // Wishlist remove
      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        }))
      },

      // Already wishlist  check
      isWishlisted: (id) => {
        return get().items.some((i) => i.id === id)
      },

      // Wishlist clear
      clearWishlist: () => set({ items: [] }),

      // Total count — Navbar
      totalItems: () => get().items.length,
    }),
    {
      name: 'nixbird-wishlist', // LocalStorage key
      skipHydration: true, 
    }
  )
)
