# Nixbird Fashion 🛍️

A modern, full-stack e-commerce platform for fashion retail built with Next.js, Supabase, and Vercel — designed for the Bangladesh market with COD and bKash payment support.

## 📄 License

[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)

Copyright © 2026 **Md. Mehadi Hasan**.

nixbird is licensed under the [GNU Affero General Public License v3.0](./LICENSE) (AGPL-3.0-only), with additional attribution and naming terms under Section 7 of the AGPL-3.0. See the [NOTICE.md](./NOTICE.md) file for details.

## Created by **Md. Mehadi Hasan**.

## 🚀 Tech Stack

| Layer           | Technology                                |
| --------------- | ----------------------------------------- |
| Framework       | Next.js 16 (App Router)                   |
| Language        | TypeScript 5                              |
| Database        | Supabase (PostgreSQL)                     |
| Auth            | Supabase Auth (Magic Link + Google OAuth) |
| Hosting         | Vercel                                    |
| Styling         | Tailwind CSS 4                            |
| Animation       | Framer Motion 12                          |
| State           | Zustand 5                                 |
| Server State    | TanStack Query 5 + SWR 2                  |
| Validation      | Zod                                       |
| Rate Limiting   | Upstash Redis + Ratelimit                 |
| Bot Protection  | Cloudflare Turnstile                      |
| Image CDN       | Cloudinary + next-cloudinary              |
| Email           | Resend                                    |
| Analytics       | Google Analytics 4 + Meta Pixel (CAPI)    |
| Fraud Detection | IPQualityScore                            |
| PDF             | @react-pdf/renderer                       |
| Charts          | Recharts                                  |
| Toast           | Sonner                                    |
| Icons           | Lucide React + Tabler Icons               |
| UI Primitives   | Radix UI                                  |

---

## 📁 Project Structure

```
nixbird/
├── app/
│   ├── (account)/          # User account pages
│   │   └── account/
│   │       ├── orders/     # Order history
│   │       └── profile/    # Profile management
│   ├── (admin)/            # Admin dashboard (protected)
│   │   └── admin/
│   │       ├── categories/ # Category management
│   │       ├── cupons/     # Coupon management
│   │       ├── dashboard/  # Sales overview
│   │       ├── orders/     # Order management
│   │       ├── products/   # Product management
│   │       └── users/      # User management
│   ├── (auth)/
│   │   └── login/          # Magic link + Google auth
│   ├── (info)/             # Static pages
│   │   ├── about/
│   │   ├── contact/
│   │   ├── faq/
│   │   ├── privacy-policy/
│   │   ├── returns/
│   │   ├── shipping-info/
│   │   ├── size-guide/
│   │   ├── terms-of-service/
│   │   └── track-order/
│   ├── (shop)/             # Main shopping experience
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── wishlist/
│   │   └── [department]/[gender]/[category]/[slug]/
│   └── api/
│       ├── auth/           # Auth endpoints + magic link
│       ├── fb-catalogue/   # Facebook product feed
│       ├── invoice/        # PDF invoice generation
│       ├── products/       # Product search API
│       ├── send-order-email/ # Order confirmation emails
│       ├── track/          # Order tracking
│       └── upload/         # Cloudinary image upload
├── components/
│   ├── account/            # Account UI components
│   ├── admin/              # Admin dashboard components
│   ├── auth/               # Auth hooks & components
│   ├── cart/               # Cart drawer & logic
│   ├── checkout/           # Full checkout flow
│   ├── layout/navbar/      # Navbar & navigation
│   ├── pixel-google/       # Meta Pixel + Google Analytics
│   ├── product/            # Product cards & details
│   ├── search/             # Search UI
│   ├── sections/           # Homepage sections
│   ├── ui/                 # Reusable UI components
│   └── wishlist/           # Wishlist drawer
├── hooks/                  # Custom React hooks
│   ├── admin/
│   ├── coupon/
│   ├── product-details/
│   └── ss-tracking/
├── lib/
│   ├── actions/            # Server actions
│   │   ├── adminActions/   # Admin CRUD operations
│   │   └── userActions/    # User order/profile actions
│   ├── queries/            # Supabase query functions
│   ├── search/             # Search logic
│   ├── supabase/           # Supabase client setup
│   ├── tracking/           # Meta CAPI tracking
│   ├── utils/
│   │   ├── auth-validation/ # Admin role checks
│   │   ├── images-utils/   # Cloudinary helpers
│   │   └── product-validation/
│   └── validator/          # Zod schemas
├── store/                  # Zustand stores (cart, wishlist)
├── types/                  # Global TypeScript types
├── constants/              # App-wide constants
└── public/                 # Static assets
    ├── data/
    ├── fonts/
    ├── icons/
    └── images/
```

---

## ✨ Features

### 🛒 Shopping

- Dynamic product catalog with department → gender → category → product routing
- Size & color variant selection with stock tracking
- Cart with quantity management (Zustand, persisted)
- Wishlist with swipe-to-close drawer UI
- Real-time shipping fee calculation by district
- Free shipping threshold progress bar

### 💳 Checkout

- Saved delivery addresses with Bangladesh location selector
- COD (Cash on Delivery) support
- bKash payment with Transaction ID verification
- Coupon/discount code system with Supabase RPC validation
- WhatsApp order confirmation integration
- PDF invoice generation (@react-pdf/renderer)

### 🔐 Auth & Security

- Magic link authentication (passwordless)
- Google OAuth login
- Disposable email blocking
- Cloudflare Turnstile bot protection
- IP fraud detection (IPQualityScore)
- Rate limiting on all sensitive routes (Upstash Redis)
- Zod input validation throughout

### 📦 Admin Dashboard

- Order management with status updates
- Product CRUD with Cloudinary image upload
- Category management
- User management
- Coupon creation & management
- Notifications system
- Role-based access control

### 📊 Marketing & Analytics

- Meta Pixel + Conversions API (server-side CAPI)
- Google Analytics 4
- Facebook Product Catalogue feed (`/api/fb-catalogue/feed`)
- Order tracking page

### 📧 Communication

- Order confirmation emails (Resend)
- WhatsApp order notifications

---

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+
- Supabase project
- Vercel account
- Cloudinary account

### Installation

```bash
git clone https://github.com/your-username/nixbird.git
cd nixbird
npm install
```

### Environment Variables

Create a `.env.local` file:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Site
NEXT_PUBLIC_SITE_URL=

# Resend (Email)
RESEND_API_KEY=

# Cloudflare Turnstile
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Revalidation
REVALIDATE_SECRET=

# Google Analytics
NEXT_PUBLIC_GA_ID=

# WhatsApp & bKash
NEXT_PUBLIC_WHATSAPP_NUMBER=
NEXT_PUBLIC_BKASH_NUMBER=

# Upstash Redis (Rate Limiting)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Meta Pixel & CAPI
NEXT_PUBLIC_FB_PIXEL_ID=
FB_CAPI_ACCESS_TOKEN=

# Branding
NEXT_PUBLIC_BRAND_NAME=

# Facebook Feed
FB_FEED_SECRET=

# Fraud Detection
IPQS_API_KEY=
```

### Run Locally

```bash
npm run dev
```

### Build

```bash
npm run build
npm run start
```

---

## 🌍 Deployment

Deployed on **Vercel**. Push to `main` branch triggers auto-deployment.

---

## 🔒 Security Layers

| Layer              | Tool                 | Coverage          |
| ------------------ | -------------------- | ----------------- |
| Bot protection     | Cloudflare Turnstile | Checkout, Auth    |
| Rate limiting      | Upstash Ratelimit    | All API routes    |
| IP fraud detection | IPQualityScore       | Checkout, Orders  |
| Input validation   | Zod                  | All forms & APIs  |
| Auth guard         | Supabase JWT         | Account, Checkout |
| Admin guard        | Role-based check     | All admin routes  |
| Disposable email   | Custom validation    | Registration      |

---

## 📦 Dependencies

```json
{
  "next": "^16.2.6",
  "react": "19.2.4",
  "@supabase/ssr": "^0.10.2",
  "@supabase/supabase-js": "^2.105.1",
  "@upstash/ratelimit": "^2.0.8",
  "@upstash/redis": "^1.38.0",
  "@marsidev/react-turnstile": "^1.5.1",
  "framer-motion": "^12.39.0",
  "zustand": "^5.0.12",
  "@tanstack/react-query": "^5.100.10",
  "swr": "^2.4.1",
  "recharts": "^3.8.1",
  "cloudinary": "^2.10.0",
  "next-cloudinary": "^6.17.5",
  "resend": "^6.12.3",
  "@react-pdf/renderer": "^4.5.1",
  "sonner": "^2.0.7",
  "lucide-react": "^1.12.0",
  "@tabler/icons-react": "^3.44.0",
  "@radix-ui/react-popover": "^1.1.15",
  "tailwind-merge": "^3.5.0",
  "uuid": "^14.0.0"
}
```

---
