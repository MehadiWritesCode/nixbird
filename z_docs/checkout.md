# Checkout

**URL:** `/checkout` (login required)
**Files:** `app/(shop)/checkout/page.tsx`, `components/checkout/*`, `lib/actions/userActions/placeOrder.ts`

## Steps for the Customer

1. **Address** — pick a saved address or add a new one.
2. **Payment** — Cash on Delivery or bKash (see [payments.md](payments.md)).
3. **Coupon** — optional (see [coupons.md](coupons.md)).
4. **Notes** — optional message for the seller (max 500 characters).
5. **Place order** — button in the order summary on the right.

After success the cart is cleared, a **success screen** shows the order number, and a **WhatsApp** window opens with a ready order message to the shop. A button on the success screen can open WhatsApp again.

## Who Can Open It

- `proxy.ts` sends guests to `/login`.
- The page also checks `requireUser()`.
- The page loads the user's saved addresses on the server and passes them to the form.

## Price Summary

```
Subtotal  = sum of (price × quantity)
Shipping  = by district, free if subtotal >= ৳2,000   (see shipping.md)
Discount  = coupon discount
Total     = Subtotal + Shipping − Discount
```

The screen shows this for the customer. The **server calculates it again** and uses its own numbers.

## Place Order — What the Server Does

`placeOrder(input)` is a server action. In order:

| # | Check | Fails with |
| --- | --- | --- |
| 1 | User is logged in | "You must be logged in..." |
| 2 | Address id is a valid UUID, cart not empty, max **20** lines, payment is `cod` or `bkash` | specific message |
| 3 | Each line: valid ids, whole-number quantity 1–**10** | "Invalid quantity..." |
| 4 | bKash: TRX ID present and matches `^[A-Z0-9]{8,20}$` | "Invalid bKash TRX ID..." |
| 5 | Notes and text fields are trimmed and cut to safe length | |
| 6 | **Address belongs to this user** (blocks using someone else's address) | "Invalid delivery address." |
| 7 | Every variant exists, belongs to the product, has enough stock; no duplicate variants | "...only N left in stock." |
| 8 | **Prices are read from the database.** Client price is ignored. Shipping is calculated from the address district. | |
| 9 | Coupon is checked again with `validate_coupon`. If it fails, the order still goes through **without** discount. | |
| 10 | `create_order_atomic` creates the order + items and reduces stock in one safe step | "...ran out of stock just now..." |
| 11 | If a coupon was used, a row is added to `coupon_usages` | |

Returns `{ success: true, orderId }` or `{ success: false, error }`.

## Why This Is Safe

- Price and stock cannot be faked from the browser.
- Two people buying the last item at the same time: the database step fails for one of them with `insufficient_stock`.
- One user cannot order to another user's address.

## Order Limits

| Limit | Value |
| --- | --- |
| Lines per order | 20 |
| Quantity per line | 10 |
| Notes length | 500 |
| bKash TRX ID | 8–20 letters/numbers |

## WhatsApp Message

Built in the browser. Contains order number (first 8 characters), items, subtotal, discount, shipping, total, address, payment, notes. Sent to `NEXT_PUBLIC_WHATSAPP_NUMBER`.

## Files

| File | Job |
| --- | --- |
| `CheckoutPage.tsx` | Main logic and state |
| `address/AddressSection.tsx`, `AddressForm.tsx` | Address picker and new address form |
| `checkoutSections/PaymentSection.tsx` | COD / bKash |
| `checkoutSections/CouponInput.tsx` + `hooks/useCupon.ts` | Coupon box |
| `checkoutSections/NotesSection.tsx` | Notes |
| `checkoutSections/OrderSummary.tsx` | Totals and button |
| `ui/SuccessScreen.tsx` | Thank-you screen |
| `ui/CheckoutSkeleton.tsx` | Loading placeholder |
