# Project Structure

```
nixbird/
├── app/            Pages and API routes (Next.js App Router)
├── components/     UI pieces, grouped by feature
├── lib/            Server logic: queries, actions, validators
├── store/          Cart and wishlist (Zustand)
├── hooks/          Small shared React hooks
├── constants/      Fixed values (routes, roles, shipping fee)
├── types/          TypeScript types (including database types)
├── public/         Images, fonts, location data, service worker
├── proxy.ts        Runs before every request (security + redirects)
└── supabase/       Supabase CLI link files only
```

## app/ — Route Groups

Folders in `( )` do not appear in the URL. They only group pages and share a layout.

| Folder | URLs | What it is |
| --- | --- | --- |
| `(shop)` | `/`, `/shop`, `/cart`, `/checkout`, `/wishlist`, `/[department]/[gender]/...` | Store pages with navbar and footer |
| `(auth)` | `/login` | Login page |
| `(account)` | `/account/profile`, `/account/orders` | Logged-in user pages |
| `(admin)` | `/admin/...` | Admin panel |
| `(info)` | `/about`, `/faq`, `/returns`, etc. | Static info pages |
| `api/` | `/api/...` | Backend routes (see [api-reference.md](../07-reference/api-reference.md)) |
| `auth/callback` | `/auth/callback` | Finishes login after email link or Google |
| `compare`, `outfit-builder`, `offline` | same names | Extra pages |

## components/ — By Feature

| Folder | Contains |
| --- | --- |
| `auth/` | Login form and hooks |
| `product/` | Product grid, filters, product details, hooks |
| `cart/`, `wishlist/` | Drawer and page versions |
| `checkout/` | Address, payment, coupon, summary |
| `account/` | Profile, addresses, orders, coupons, invoice |
| `admin/` | Every admin screen |
| `search/` | Search overlay |
| `compare/`, `outfit-builder/` | Extra tools |
| `home/` | Home page sections |
| `layout/` | Navbar, mega menu, mobile menu, footer |
| `tracking/` | Analytics, cookie banner |
| `providers/` | Welcome coupon, PWA, floating widgets loader |
| `ui/` | Shared pieces (chat widget, floating contact, drawers) |

## lib/ — Server Logic

| Folder | Contains |
| --- | --- |
| `supabase/` | 4 Supabase clients (see below) |
| `queries/` | Functions that read data (products, categories, account, admin) |
| `actions/userActions/` | Server actions for customers (place order, profile, coupons) |
| `actions/adminActions/` | Server actions for admins |
| `validator/` | Input checks and auth guards (`requireUser`, `requireAdmin`) |
| `tracking/` | Meta Conversions API sender |
| `utils/` | Steadfast, order helpers, image helpers |
| `ai/tools/` | Order lookup used by chat bot |

### The 4 Supabase clients

| File | Use when |
| --- | --- |
| `server.ts` | Server code that acts as the logged-in user (follows RLS) |
| `client.ts` | Browser code |
| `static.ts` | Build-time code with no cookies (static pages, sitemap) |
| `admin.ts` | Server only. Uses the service role key and **skips RLS**. Use with care. |

## constants/

| File | Value |
| --- | --- |
| `roles.ts` | `USER = 0`, `ADMIN = 1` |
| `routes.ts` | Named URLs like `ROUTES.checkout` |
| `shipping_fee.ts` | Shipping fee rules |
| `coupon.ts` | Coupon type `first_login` |
| `genders.ts` | `men`, `women` |
| `sizes.ts` | `S, M, L, XL, XXL` |
| `sizeguide.ts` | Size tables for t-shirt, shirt, jersey, kids |
