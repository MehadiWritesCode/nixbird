# Orders

## Order Life

```
Customer places order
        │  status = pending (set by the database function)
        ▼
Admin changes status:  pending → confirmed → processing → shipped → delivered
                                                   │
                                                   └──────────────► cancelled
```

| Status | Meaning |
| --- | --- |
| `pending` | Order received, waiting for the shop |
| `confirmed` | Shop accepted the order |
| `processing` | Preparing the parcel |
| `shipped` | Handed to the courier |
| `delivered` | Customer received it |
| `cancelled` | Order cancelled |

The list of statuses is in `lib/utils/order.ts` and is checked again in `adminUpdateOrderStatus`.

## Who Changes the Status

| Who | How |
| --- | --- |
| Admin | Orders list (dropdown) or Order detail page |
| Steadfast | Webhook sets `shipped`, `delivered` or `cancelled` (see [shipping.md](shipping.md)) |
| Admin (ship button) | "Ship via Steadfast" sets `shipped` |

## What Is Saved for Each Order

`orders` row: total, status, payment method, bKash TRX ID, notes, address, Steadfast ids, `delivery_status`.
`order_items` rows: a **copy** of name, image, size, color, price and quantity. So if a product is edited or deleted later, the order still reads correctly.

## Tracking Events

Table `order_tracking_events` is the timeline. Rows are added by:

- Steadfast ship (`status: shipped`, note "Tracking: ...")
- Steadfast webhook (note "Steadfast: <status>")

Plain admin status changes do **not** add a tracking event, but the timeline still moves because it also reads `orders.status`.

## Customer View

**Where:** Profile page → Orders tab (`/account/orders` redirects to `/account/profile`)
**Files:** `components/account/userOrders/OrdersClient.tsx`, `OrderTimeline.tsx`

- List of orders, newest first, each with items, total, payment method and status colour.
- **Timeline** with 5 steps: Order Placed → Confirmed → Processing → Shipped → Delivered. A cancelled order shows a cancelled message instead.
- The timeline **updates live** (Supabase Realtime on `order_tracking_events`).
- When there is a courier status, a friendly label is shown (for example "Parcel in review", "Out for delivery", "On hold").
- Courier tracking link when a tracking code exists.
- **Invoice** button for `confirmed`, `shipped`, `delivered` orders. See [invoice.md](invoice.md).

## Track Order Page

`/track-order` (in the info pages) is a **demo screen only**. It asks for an order id and phone, then shows a fixed example timeline. It does **not** look up a real order. Real tracking is in the profile Orders tab, the chat bot, and Steadfast. See [known-issues.md](../07-reference/known-issues.md).

## Admin View

See [admin-orders.md](../05-admin/admin-orders.md).

## Emails

Status emails are covered in [email-notifications.md](email-notifications.md).
