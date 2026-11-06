# Known Issues and Gaps

These were found by reading the code. None of them stops the shop from running, but they are worth fixing. Priority: **High** = affects customers or money, **Medium** = affects features, **Low** = cleanup.

## High

### 1. After login, the user does not return to checkout
- `proxy.ts` and the checkout page redirect guests to `/login?next=/checkout`.
- The login form reads `callbackUrl`, not `next`, so it falls back to `/account/profile`.
- The magic link and Google login send `callbackUrl` to `/auth/callback`, but that route reads `next`.
- Result: the person always lands on `/account/profile`.
- Fix: use one name (`next` or `callbackUrl`) in the proxy, login form, magic-link route and callback route. The welcome coupon modal also uses a third name (`/login?redirect=/`).

### 2. Editing a product re-creates all its variants
- `updateProductWithVariants` deletes every variant and inserts new ones, so **variant ids change**.
- Customers who already have that product in their cart will get "no longer available" at checkout. It may also conflict with `order_items.variant_id`, depending on your foreign key rules.
- Fix: update existing variants by id, insert only new ones, delete only removed ones.

### 3. Coupon use may not be recorded
- `placeOrder` inserts into `coupon_usages` after the order is created and does not check for an error.
- `orders.coupon_id` and `orders.discount_amount` exist but are not filled by the app.
- Fix: do this inside `create_order_atomic`, or check the error and retry.

### 4. Service worker may fail to install
- `public/sw.js` pre-caches `/men` and `/women`. Real shop URLs have two parts (`/clothing/men`), so these two likely return 404.
- `cache.addAll` fails if any URL fails, so the service worker would not install and offline mode would not work.
- Fix: cache only URLs that exist (`/`, `/offline`, `/manifest.json`).

### 5. Site is set to "noindex"
- `app/layout.tsx` has `robots: { index: false, follow: false }` for the whole site.
- Google will not list the site. Change to `true` when you are ready to go live.

## Medium

### 6. Broken links
| Where | Problem |
| --- | --- |
| Order emails | The button links to `/orders`. There is no `/orders` page (it is `/account/profile`). |
| `placeOrder` | `revalidatePath("/orders")` refreshes a path that does not exist. |
| Facebook feed | Links use `/products/<slug>`. Real product URLs are `/<department>/<gender>/<category>/<slug>`. Facebook will open a 404. |
| `/api/auth` | On error redirects to `/auth?error=...`, which has no page. This route looks like an old version of `/auth/callback`. |

### 7. Order emails are not always sent
- Emails are sent only when the status is changed from the admin **Orders list**.
- The **Order detail** page, the **Ship via Steadfast** button and the **Steadfast webhook** change the status without sending an email.

### 8. Track Order page is a demo
`/track-order` shows a fixed example timeline and does not read any order. Either connect it to real data or point customers to the profile Orders tab.

### 9. Guest tracking events are lost
`/api/track` is listed as a protected route in `proxy.ts`, so a guest's request is redirected to the login page and the event is never sent. Most visitors are guests. Remove `/api/track` from `PROTECTED_ROUTES` (the route has its own event whitelist and the rate limit still applies if you add it).

### 10. `getAdminReviews` has no admin check
It is exported from a `"use server"` file and does not call `requireAdmin()`. The page is protected by the admin layout, but add the check to be safe, like the other admin functions.

### 11. Verified purchase badge is never set
The review form does not set `is_verified_purchase`. Set it in the database (trigger or policy) or in code by checking the user's orders.

### 12. Cart can stay stale
The cart saves prices and stock limits in the browser. If a price or stock changes later, the cart still shows the old numbers until checkout, where the server uses the real price. Consider refreshing cart data when the cart opens.

## Low

- **README mismatch:** the old `README.md` folder tree and env list do not match the code (see [environment-variables.md](../01-basics/environment-variables.md)).
- **Spelling:** the coupon admin route is `/admin/cupons`, but `adminCupon.ts` refreshes `/admin/coupons`, so the coupon list may not refresh after a change.
- **Unused routes in config:** `proxy.ts` lists `/api/newsletter`, `/signup` and `/forgot-password`, which do not exist.
- **Unused code:** `/api/upload` (product form uploads straight to Cloudinary), `updateOrderStatus` in `lib/queries/admin.ts` (the action `adminUpdateOrderStatus` is used instead), `getSteadfastStatus`, `getSteadfastBalance`, `deduct_stock`, SWR.
- **Duplicate code:** `revalidateShop()` and `VALID_GENDERS` are written in several files. `types/product.ts` and `lib/queries/products.ts` both define `Product` and `ProductVariant`.
- **Hard-coded values:** contact numbers and email are written directly in the contact page, the chat widget and the chat prompt.
- **Sitemap date:** `lastModified` for static, department and category pages is fixed to `2026-04-01`.
- **IP check on every request:** adds an outside call and blocks VPN users. Limit it to checkout and login if you want less friction.
- **bKash:** the TRX ID is only checked for format. The admin must verify the payment by hand.
- **Server events ignore cookie consent:** Meta server events are sent even when the visitor declined cookies.
