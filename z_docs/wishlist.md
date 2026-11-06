# Wishlist

**Files:** `store/wishlistStore.ts`, `components/wishlist/*`, `app/(shop)/wishlist/page.tsx`

A wishlist is a list of products the visitor likes. It is saved **in the browser only** (`localStorage` key `nixbird-wishlist`). It works for guests and is not synced to the database.

## Where It Shows

| View | Notes |
| --- | --- |
| Drawer | Opens from the heart icon in the navbar. Can be closed by swiping. |
| Page | `/wishlist` |
| Product card / product page | Heart button toggles the item |

## Stored Item

`id, name, price, image, department, gender, category, slug`

## Rules

- Maximum **200** items.
- The same product cannot be added twice.
- Every item is cleaned before saving and when loading (`parseWishlistItem`). Bad items are dropped. Image URLs must be on your own site, Cloudinary, or Supabase.

## Store Functions

`addItem`, `removeItem(id)`, `isWishlisted(id)`, `clearWishlist()`, `totalItems()`
