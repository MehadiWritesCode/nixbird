# Shipping

## Shipping Fee

**File:** `constants/shipping_fee.ts`

| Rule | Value |
| --- | --- |
| Inside Dhaka (district is "Dhaka" or "ঢাকা") | ৳60 |
| Outside Dhaka | ৳120 |
| Free shipping | Subtotal **≥ ৳2,000** |

The fee is based on the **district of the selected address**. `calculateShipping(district, subtotal)` is used in the checkout screen and again on the server in `placeOrder`.

Delivery time shown to customers: Dhaka 2–3 days, outside Dhaka 4–6 days. Orders are processed within 24 hours.

## Courier: Steadfast

Steadfast is a Bangladesh courier. The code is in `lib/utils/steadfast.ts`.

### Ship an Order (admin)

1. Admin opens an order and clicks **Ship via Steadfast**.
2. Browser calls `POST /api/steadfast/ship` with `orderId`.
3. Server checks:
   - caller is admin (403 if not)
   - `STEADFAST_ENABLED === "true"` (503 if not)
   - `orderId` is a UUID
   - order exists and is **not already shipped**
4. Server sends the order to Steadfast: invoice (order id), recipient name, phone, full address, COD amount (`total_price` for COD, `0` for bKash), notes, item list.
5. Server saves on the order: `status = shipped`, `steadfast_consignment_id`, `steadfast_tracking_code`, `delivery_status = in_review`.
6. A tracking event is added: "Tracking: <code>".

### Delivery Updates (webhook)

Steadfast calls `POST /api/webhook/steadfast` when the parcel status changes.

- Must send header `Authorization: Bearer <WEBHOOK_SECRET>`. Otherwise 401.
- Body needs `consignment_id` and `status`.
- If the status is the same as before, nothing happens (`skipped`).
- The order's `delivery_status` is saved and the app `status` is mapped:

| Steadfast status | App status |
| --- | --- |
| `in_review`, `pending`, `hold`, `unknown`, `delivered_approval_pending`, `partial_delivered_approval_pending` | `shipped` |
| `delivered`, `partial_delivered` | `delivered` |
| `cancelled`, `cancelled_approval_pending` | `cancelled` |

- A row is added to `order_tracking_events`.

### Customer Tracking Link

The order timeline shows a link `https://steadfast.com.bd/t/<tracking code>`.

### Other Helpers in `steadfast.ts`

`getSteadfastStatus(consignmentId)` and `getSteadfastBalance()` exist but are not used by any page yet.
