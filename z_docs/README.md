# Nixbird — Project Docs

Nixbird is an online fashion store built for Bangladesh. Customers can browse products, add to cart, and order with **Cash on Delivery** or **bKash**. Admins manage everything from an admin panel.

## Tech Stack

| Part | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Database + Login | Supabase (PostgreSQL + Auth) |
| Styling | Tailwind CSS 4 |
| State (cart, wishlist) | Zustand (saved in the browser) |
| Images | Cloudinary |
| Email | Resend |
| Rate limit | Upstash Redis |
| Bot protection | Cloudflare Turnstile |
| Courier | Steadfast |
| AI chat | Groq API |
| Analytics | Google Analytics 4, Meta Pixel + Conversions API |

## How to Read These Docs

Start with **setup.md** to run the project. Then read the feature you need.

### Basics
- [setup.md](./01-basics/setup.md) — install and run the project
- [environment-variables.md](./01-basics/environment-variables.md) — every `.env` key
- [project-structure.md](./01-basics/project-structure.md) — what each folder does
- [database.md](./01-basics/database.md) — tables and database functions

### Login and Access
- [authentication.md](./02-auth-and-account/authentication.md) — how login, sessions and guards work
- [login.md](./02-auth-and-account/login.md) — the login page step by step
- [roles-and-permissions.md](./02-auth-and-account/roles-and-permissions.md) — user vs admin

### Shopping
- [shop.md](./03-shopping/shop.md) — pages, URLs and product lists
- [product-details.md](./03-shopping/product-details.md) — the single product page
- [search.md](./03-shopping/search.md) — instant search
- [filters-and-sorting.md](./03-shopping/filters-and-sorting.md) — filters and load more
- [cart.md](./03-shopping/cart.md) — cart page and drawer
- [wishlist.md](./03-shopping/wishlist.md) — saved products
- [reviews.md](./03-shopping/reviews.md) — product reviews

### Buying
- [checkout.md](./04-buying/checkout.md) — placing an order
- [addresses.md](./04-buying/addresses.md) — saved addresses and the Bangladesh location picker
- [payments.md](./04-buying/payments.md) — COD and bKash
- [coupons.md](./04-buying/coupons.md) — coupon codes and the welcome coupon
- [shipping.md](./04-buying/shipping.md) — shipping fee and Steadfast courier
- [orders.md](./04-buying/orders.md) — order flow, statuses, tracking
- [invoice.md](./04-buying/invoice.md) — PDF invoice
- [email-notifications.md](./04-buying/email-notifications.md) — order status emails

### Customer Account
- [user-account.md](./02-auth-and-account/user-account.md) — profile, avatar, addresses, orders

### Admin Panel
- [admin-panel.md](./05-admin/admin-panel.md) — overview, dashboard, notifications
- [admin-products.md](./05-admin/admin-products.md)
- [admin-categories.md](./05-admin/admin-categories.md)
- [admin-orders.md](./05-admin/admin-orders.md)
- [admin-users.md](./05-admin/admin-users.md)
- [admin-reviews.md](./05-admin/admin-reviews.md)

### Extra Features
- [ai-chat-assistant.md](./06-extras/ai-chat-assistant.md) — "Nix" chat bot
- [product-compare.md](./06-extras/product-compare.md) — compare two products
- [outfit-builder.md](./06-extras/outfit-builder.md) — drag and drop outfit canvas
- [analytics-tracking.md](./06-extras/analytics-tracking.md) — GA4, Meta Pixel, CAPI, cookie consent
- [facebook-catalogue.md](./06-extras/facebook-catalogue.md) — product feed for Facebook
- [seo-and-pwa.md](./06-extras/seo-and-pwa.md) — sitemap, robots, offline mode
- [info-pages.md](./06-extras/info-pages.md) — About, FAQ, Returns, etc.

### Technical Reference
- [security.md](./07-reference/security.md) — all protection layers
- [api-reference.md](./07-reference/api-reference.md) — every API route
- [server-actions.md](./07-reference/server-actions.md) — every server action
- [state-and-storage.md](./07-reference/state-and-storage.md) — what is saved in the browser
- [known-issues.md](./07-reference/known-issues.md) — small bugs and gaps found in the code

> These docs were written from the actual code in `nixbird-1.0.0`. Where the old `README.md` and the code disagree, these docs follow the code.
