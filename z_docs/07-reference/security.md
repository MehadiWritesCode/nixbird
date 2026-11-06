# Security

Nixbird uses several layers. Each one protects against a different problem.

## 1. Request Gate (`proxy.ts`)

Runs before every page and API request (except static files).

| Step | What it does |
| --- | --- |
| IP fraud check | Asks IPQualityScore about the IP. Blocks with **403 Access Denied** if fraud score ≥ 75, or if the IP is a VPN, Tor, or proxy. If the service fails, the request is allowed. |
| Session refresh | Validates the login token with Supabase and refreshes cookies |
| Rate limits | See table below |
| Auth page redirect | Logged-in users on `/login` go to `/account/profile` |
| Protected routes | `/account`, `/checkout`, `/api/track` need login (guests go to `/login?next=...`) |
| Admin routes | `/admin` needs an admin role, else guest → login, user → home |

### Rate Limits (Upstash Redis)

| Group | Paths | Limit |
| --- | --- | --- |
| Strict | `/api/auth`, `/auth/callback`, `/api/invoice`, `/api/upload`, `/api/fb-catalogue`, `/api/send-order-email`, `/api/revalidate`, `/api/steadfast` (and `/api/newsletter`, which does not exist yet) | 10 per 10 seconds per IP **per path** |
| Search | `/api/products` | 30 per 10 seconds per IP |
| Chat (logged in) | `/api/chat` | 20 per 60 seconds per user |
| Chat (guest) | `/api/chat` | 5 per 60 seconds per IP |

Too many requests → **429** with `Retry-After`. If Redis variables are missing or Redis is down, limits are skipped and requests go through.

## 2. Bot Protection

Cloudflare Turnstile (invisible) on the login page. The token is sent to Supabase as the captcha token.

## 3. Login Safety

- No passwords to steal.
- Disposable emails are blocked.
- Redirect targets after login are checked so they stay on your site.

## 4. Input Validation

| Where | How |
| --- | --- |
| Magic link route | Zod |
| Checkout / orders | Manual checks: UUIDs, quantity, TRX ID, text length (`placeOrder.ts`) |
| Address, profile | Shared validators in `lib/validator/` |
| Product API | Slug regex, gender list, page and limit limits |
| Admin product | Validated in browser and on server |
| Cart, wishlist, recently viewed (from browser storage) | Cleaned when loaded (`lib/validator/store.schema.validator.ts`, `recentlyViewed.ts`) |
| Search | `%`, `_`, `\` escaped; length limited |

## 5. Server Never Trusts the Browser

- **Prices** and **shipping** are recalculated on the server.
- **Stock** is checked on the server and reduced inside a single database step.
- **Coupons** are checked again on the server.
- **Address ownership** is checked (`user_id` must match).
- Admin checks run in every admin action, not only in the layout.

## 6. Admin Safety

- Role check at 4 levels: proxy, layout, page, action.
- Admin cannot change their own role.
- Service role key (`supabaseAdmin`) is used only in server files.

## 7. Secrets on Webhooks and Feeds

| Route | Protection |
| --- | --- |
| `/api/webhook/steadfast` | `Authorization: Bearer <WEBHOOK_SECRET>` |
| `/api/revalidate` | Header `x-webhook-secret` must equal `REVALIDATE_SECRET` |
| `/api/fb-catalogue/feed` | `?token=<FB_FEED_SECRET>`, constant-time compare |

## 8. Output Safety

- Email HTML escapes the customer name.
- Next Image only loads images from allowed hosts (`next.config.ts`): Cloudinary, Supabase, Google, Facebook, Unsplash.
- Meta events hash personal data (SHA-256) before sending.
- `poweredByHeader` is off.

## 9. Database (RLS)

Row Level Security is the last line of defence. Many reads and writes use the user's own session (for example `reviews`, `addresses`, `orders`, `profiles`). Make sure RLS policies exist for every table. They are not part of this project folder.

## Be Aware

- The IP check blocks real customers who use a VPN.
- It calls an outside service on **every** request, which adds delay. Consider limiting it to sensitive routes.
