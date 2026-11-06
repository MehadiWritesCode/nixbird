# Setup

## What You Need

- Node.js 18 or newer
- A Supabase project (database + auth)
- A Cloudinary account (product images)
- Optional but used in the code: Resend, Upstash Redis, Cloudflare Turnstile, Groq, Steadfast, Meta Pixel, IPQualityScore

## Run Locally

```bash
npm install
# create .env.local (see environment-variables.md)
npm run dev
```

Open `http://localhost:3000`.

## Other Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` | Build for production |
| `npm run start` | Run the production build |
| `npm run lint` | Check code with ESLint |

## Supabase Setup Checklist

1. Create the tables listed in [database.md](database.md).
2. Create these database functions: `create_order_atomic`, `validate_coupon`, `claim_first_login_coupon`, `search_products_smart`, `deduct_stock`.
3. Turn on **Email (Magic Link)** and **Google** login in Supabase Auth.
4. Turn on **Captcha protection** in Supabase Auth and use your Cloudflare Turnstile secret there. The code sends the Turnstile token to Supabase.
5. Add the redirect URL `YOUR_SITE_URL/auth/callback` in Supabase Auth settings.
6. Create a storage bucket named `avatars` (public) for profile pictures.
7. Turn on Realtime for the `orders` and `order_tracking_events` tables (used for admin notifications and live order timeline).
8. Row Level Security (RLS) must be on. Many reads and writes use the logged-in user's session, so RLS decides what each person can see.

> The `supabase/` folder in the project only has CLI link files. The SQL for tables and functions is **not** in the project, so keep your own copy.

## Make Your First Admin

Admins are users whose `profiles.role` is `1`. After you log in once, open Supabase and set `role = 1` for your profile row. After that you can change other users from the admin Users page.

## Deploy

The project is made for Vercel. Add all environment variables in Vercel, then push to `main`.

Steadfast webhook URL to give to the courier: `YOUR_SITE_URL/api/webhook/steadfast` (see [shipping.md](../04-buying/shipping.md)).
