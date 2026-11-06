# Email Notifications

**API:** `POST /api/send-order-email` (admin only)
**Service:** Resend (`RESEND_API_KEY`)
**Sender:** `Nixbird <orders@nixbird.com>`

## When an Email Is Sent

Only for these order statuses:

| Status | Subject starts with |
| --- | --- |
| `confirmed` | Order Confirmed |
| `shipped` | Order Shipped |
| `delivered` | Order Delivered |
| `cancelled` | Order Cancelled |

`pending` and `processing` send no email.

The subject ends with the short order number (first 8 characters, uppercase) and `| Nixbird`.

## Who Triggers It

The **admin Orders list** page calls the API after a successful status change (`sendStatusEmail` in `lib/utils/order.ts`). It sends: order id, user id, customer name, total, status.

## What the API Does

1. Checks the caller is admin (403 if not).
2. Validates `orderId` and `userId` (strings, not empty).
3. Skips statuses that have no email.
4. Gets the customer's email from Supabase Auth using the service role key.
5. Builds a clean HTML email (Bangla text) with status badge, customer name, order number, total, and a "view order" button. Customer name is HTML-escaped.
6. Sends it with Resend.
7. For `confirmed` only, it also sends a **Purchase** event to Meta Conversions API (see [analytics-tracking.md](../06-extras/analytics-tracking.md)).

## Email Looks

Each status has its own colour: confirmed (blue), shipped (cyan), delivered (green), cancelled (red). Footer has support email `support@nixbird.com` and an unsubscribe link.

## Notes

- The "view order" button links to `SITE_URL/orders`. See [known-issues.md](../07-reference/known-issues.md).
- Emails are not sent from the order **detail** page or from Steadfast webhook changes. See [known-issues.md](../07-reference/known-issues.md).
