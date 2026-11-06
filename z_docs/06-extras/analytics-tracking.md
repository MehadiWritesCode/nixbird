# Analytics and Tracking

Three tools: **Google Analytics 4**, **Meta Pixel** (browser) and **Meta Conversions API** (server).

## Cookie Consent

**File:** `components/tracking/CookieConsent.tsx`

- A banner shows 1.5 seconds after the first visit.
- Choice is saved in `localStorage` key `nixbird_cookie_consent` (`accepted` or `declined`).
- Google Analytics and Meta Pixel scripts load **only if the user accepted** (`components/tracking/FGAnalytics.tsx`). On each page change a page view is sent.

## Browser Pixel

Loaded after consent with `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_FB_PIXEL_ID`.

## Server Events (Conversions API)

**Hook:** `useServerTrack()` in `components/tracking/hooks/useServerTrack.ts`

```ts
const { track } = useServerTrack();
track("AddToCart", { customData: { value, currency: "BDT", ... } });
```

It sends `POST /api/track` with a new unique event id, the page URL, and the `_fbc` and `_fbp` cookies.

**Server (`app/api/track/route.ts`):**

1. Event name must be in the allowed list: `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`, `Search`, `AddToWishlist`.
2. Strings are trimmed to 256 characters.
3. IP and user agent are taken from the request.
4. The event is sent to Meta (`lib/tracking/meta-capi.ts`). Email, phone and names are **hashed with SHA-256** first.
5. A log row is saved in `capi_events` (without the raw payload).

## Events Currently Used

| Event | Where |
| --- | --- |
| `ViewContent` | Product page opens |
| `AddToCart` | Add to cart and Buy Now |
| `Purchase` | Sent from the server when the admin sets an order to **confirmed** (`/api/send-order-email`) |

The other event names are allowed but no page sends them yet.

## Notes

- The server track route does **not** check the cookie consent choice. Browser tracking respects it, server events are sent regardless.
- Vercel Analytics is also added in the root layout.
