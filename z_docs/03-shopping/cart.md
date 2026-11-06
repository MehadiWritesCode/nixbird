# Cart

**Files:** `store/cartStore.ts`, `components/cart/*`, `app/(shop)/cart/page.tsx`

The cart lives **in the browser** (Zustand + `localStorage` key `nixbird-cart`). It is not saved in the database. Guests can use it. It stays after refresh.

## Two Ways to See the Cart

| View | Where |
| --- | --- |
| **Drawer** | Slides in from the side. Opens after "Add to Cart". |
| **Page** | `/cart` — bigger view with summary |

Both have an empty state, quantity buttons, and a checkout button.

## Cart Item

```
id, name, price, image, size, color, color_hex,
variantId, department, gender, category, slug,
quantity, maxQty
```

One item = one product + one size + one color. The same product in another size is a different line.

## Rules

| Rule | Value |
| --- | --- |
| Max quantity per line | **10** (also checked on the server) |
| Cannot go above stock | `maxQty` is set to the variant stock (limited to 10) |
| Decrease at quantity 1 | Removes the line |
| Add same item again | Adds +1 until the limit |

## Store Functions

| Function | Does |
| --- | --- |
| `addItem(item)` | Add or +1 |
| `removeItem(id, size, color)` | Remove line |
| `increaseQuantity(...)` / `decreaseQuantity(...)` | Change quantity |
| `clearCart()` | Empty cart (called after a successful order) |
| `totalItems()` | Total number of pieces |
| `totalPrice()` | Sum of `price × quantity` |

## Safety When Loading

When the cart is loaded from storage, bad lines are removed (missing id, missing variant, quantity < 1), and quantities are capped at 10. This protects the site if someone edits `localStorage`.

## Price Warning

The price saved in the cart is only for display. At checkout the server **ignores it** and reads the real price from the database. See [checkout.md](../04-buying/checkout.md).

## Going to Checkout

The checkout button goes to `/checkout`. If the user is not logged in, they are sent to `/login` first.
