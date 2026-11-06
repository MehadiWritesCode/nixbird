# PDF Invoice

**API:** `GET /api/invoice/[orderId]`
**Files:** `app/api/invoice/[orderId]/route.ts`, `components/account/userOrders/InvoicePDF.tsx`
**Library:** `@react-pdf/renderer`

## How It Works

1. Customer clicks **Invoice** on an order (only for `confirmed`, `shipped`, `delivered`).
2. Browser calls `/api/invoice/<orderId>`.
3. Server checks:
   - `orderId` is a valid UUID (else 400)
   - user is logged in (else 401)
   - the order belongs to this user (else 404)
4. Server loads the order, items, address and profile name and phone.
5. The PDF is built on the server and sent as a download: `nixbird-invoice-<first 8 chars>.pdf`.
6. Cache header is `private, no-cache`.

## PDF Contains

Order number, date, status, customer name / email / phone, shipping address, item list (name, size, color, quantity, price), total, payment method, bKash TRX ID (if any), Steadfast tracking code and delivery status (if any). Logo file: `public/invoice_logo.jpg`.

## Rate Limit

`/api/invoice` is in the strict rate limit list: 10 requests per 10 seconds per IP.
