# API Reference

All routes are in `app/api/` unless noted. "Rate" means the group in [security.md](security.md).

| Method | Route | Who can call | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/magic-link` | Anyone | Send login link (needs Turnstile token) |
| GET | `/api/auth` | Anyone | Old code-exchange route. Redirects to `/`. See [known-issues.md](known-issues.md). |
| GET | `/auth/callback` *(app/auth)* | Anyone | Finish login, then redirect |
| GET | `/api/products` | Anyone | Search (`q`), all (`all=true`), or list by `department`, `gender`, `category`, with `page`, `limit` |
| GET | `/api/search?q=` | Anyone | Up to 8 products with extra info (used by Compare) |
| POST | `/api/chat` | Anyone (limits differ) | AI chat |
| POST | `/api/compare/recommendation` | Anyone | AI comparison of two products |
| POST | `/api/track` | Logged-in (proxy rule) | Send a Meta Conversions API event |
| GET | `/api/invoice/[orderId]` | Owner of the order | Download PDF invoice |
| POST | `/api/send-order-email` | Admin | Send order status email |
| POST | `/api/steadfast/ship` | Admin | Create Steadfast parcel |
| POST | `/api/webhook/steadfast` | Steadfast (Bearer token) | Courier status update |
| POST | `/api/upload` | Admin | Upload an image to Cloudinary (not used by the product form now) |
| POST | `/api/revalidate` | Holder of `REVALIDATE_SECRET` | Refresh all cached pages |
| GET | `/api/fb-catalogue/feed` | Holder of `FB_FEED_SECRET` | Facebook product feed |

## Details

### `GET /api/products`

| Param | Meaning |
| --- | --- |
| `q` | Search text (max 200). If present, other modes are ignored. |
| `all=true` | Every active product, paginated |
| `department`, `gender`, `category` | List mode. `gender` is required for this mode. |
| `page` | Default 1 |
| `limit` | 1–50, default 20 |

Success: `{ products, count, page, limit }` (search returns just an array). Error: `{ error: { message, code } }`. Other HTTP methods return 405.

### `POST /api/track`

Body: `eventName`, `eventId`, `eventSourceUrl`, `userData`, `customData`. Returns `{ ok: true }` or an error.

### `POST /api/send-order-email`

Body: `orderId`, `userId`, `customerName`, `totalPrice`, `status`. Returns `{ success, id }` or `{ skipped: true }`.

### `POST /api/steadfast/ship`

Body: `{ "orderId": "<uuid>" }`. Returns `{ success, tracking_code, consignment_id }`.

### `POST /api/webhook/steadfast`

Header `Authorization: Bearer <WEBHOOK_SECRET>`. Body: `consignment_id`, `status`.

### `POST /api/revalidate`

Header `x-webhook-secret`. Body must be valid JSON (can be `{}`).
