# Admin: Orders

**URLs:** `/admin/orders`, `/admin/orders/[id]`
**Files:** `components/admin/orders/*`, `lib/actions/adminActions/adminUpdateOrderStatus.ts`, `lib/queries/admin.ts`

## Order List

- Search by order id, status filter.
- Each row: order number, customer, address (upazila, district, division), total, payment method, date, status dropdown.
- Changing the status calls `adminUpdateOrderStatus`, then **sends the customer email** (see [email-notifications.md](../04-buying/email-notifications.md)).

## Order Detail

Shows customer, phone, full address, items with images, payment method and bKash TRX ID, notes, totals, delivery status, and the Steadfast consignment id and tracking code.

Buttons:

- **Status dropdown** — update status.
- **Ship via Steadfast** — creates the courier parcel. Asks for confirmation first. Shows tracking code after success. See [shipping.md](../04-buying/shipping.md).

## Server Action

`adminUpdateOrderStatus(orderId, status)`

1. Admin check.
2. Status must be one of the 6 valid statuses.
3. Updates `status` and `updated_at`.
4. Refreshes the admin order pages.

## What Admin Should Check

| Payment | Check |
| --- | --- |
| COD | Confirm by phone or WhatsApp, then confirm the order |
| bKash | Match the TRX ID in the bKash account before confirming |
