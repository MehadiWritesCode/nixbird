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
- [setup.md](setup.md) — install and run the project
- [environment-variables.md](environment-variables.md) — every `.env` key
- [project-structure.md](project-structure.md) — what each folder does
- [database.md](database.md) — tables and database functions

### Login and Access
- [authentication.md](authentication.md) — how login, sessions and guards work
- [login.md](login.md) — the login page step by step
- [roles-and-permissions.md](roles-and-permissions.md) — user vs admin

### Shopping
- [shop.md](shop.md) — pages, URLs and product lists
- [product-details.md](product-details.md) — the single product page
- [search.md](search.md) — instant search
- [filters-and-sorting.md](filters-and-sorting.md) — filters and load more
- [cart.md](cart.md) — cart page and drawer
- [wishlist.md](wishlist.md) — saved products
- [reviews.md](reviews.md) — product reviews

### Buying
- [checkout.md](checkout.md) — placing an order
- [addresses.md](addresses.md) — saved addresses and the Bangladesh location picker
- [payments.md](payments.md) — COD and bKash
- [coupons.md](coupons.md) — coupon codes and the welcome coupon
- [shipping.md](shipping.md) — shipping fee and Steadfast courier
- [orders.md](orders.md) — order flow, statuses, tracking
- [invoice.md](invoice.md) — PDF invoice
- [email-notifications.md](email-notifications.md) — order status emails

### Customer Account
- [user-account.md](user-account.md) — profile, avatar, addresses, orders

### Admin Panel
- [admin-panel.md](admin-panel.md) — overview, dashboard, notifications
- [admin-products.md](admin-products.md)
- [admin-categories.md](admin-categories.md)
- [admin-orders.md](admin-orders.md)
- [admin-users.md](admin-users.md)
- [admin-reviews.md](admin-reviews.md)

### Extra Features
- [ai-chat-assistant.md](ai-chat-assistant.md) — "Nix" chat bot
- [product-compare.md](product-compare.md) — compare two products
- [outfit-builder.md](outfit-builder.md) — drag and drop outfit canvas
- [analytics-tracking.md](analytics-tracking.md) — GA4, Meta Pixel, CAPI, cookie consent
- [facebook-catalogue.md](facebook-catalogue.md) — product feed for Facebook
- [seo-and-pwa.md](seo-and-pwa.md) — sitemap, robots, offline mode
- [info-pages.md](info-pages.md) — About, FAQ, Returns, etc.

### Technical Reference
- [security.md](security.md) — all protection layers
- [api-reference.md](api-reference.md) — every API route
- [server-actions.md](server-actions.md) — every server action
- [state-and-storage.md](state-and-storage.md) — what is saved in the browser
- [known-issues.md](known-issues.md) — small bugs and gaps found in the code

> These docs were written from the actual code in `nixbird-1.0.0`. Where the old `README.md` and the code disagree, these docs follow the code.
