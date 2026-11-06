# State and Browser Storage

## Zustand Stores (saved in `localStorage`)

| Store | Key | Doc |
| --- | --- | --- |
| Cart (`store/cartStore.ts`) | `nixbird-cart` | [cart.md](../03-shopping/cart.md) |
| Wishlist (`store/wishlistStore.ts`) | `nixbird-wishlist` | [wishlist.md](../03-shopping/wishlist.md) |

## Other localStorage Keys

| Key | Used for | Limit |
| --- | --- | --- |
| `nixbird_recently_viewed` | Recently viewed products | 6 |
| `nixbird_outfits` | Saved outfits | 20 |
| `nixbird_cookie_consent` | `accepted` / `declined` | |
| `nix_chat` | Chat history | size limited |
| `coupon_seen_<couponId>` | Guest has seen the welcome coupon | |

## sessionStorage

| Key | Used for |
| --- | --- |
| `coupon_pending_id` | Remember a welcome coupon while a guest goes to login |

## Server State

| Tool | Used for |
| --- | --- |
| TanStack Query | Account area (`components/providers/QueryProvider.tsx`). Query keys in `lib/queries/account.queries.ts` |
| SWR | Listed in dependencies |
| React `cache()` | Same data reused in one server render (categories, account queries) |

## Important

Browser storage is **not** private or trusted. Anyone can edit it. That is why prices, stock and coupons are always checked again on the server.
