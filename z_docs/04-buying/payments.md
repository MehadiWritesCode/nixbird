# Payments

There is **no online payment gateway**. Two manual methods are supported.

| Method | Value saved in `orders.payment_method` |
| --- | --- |
| Cash on Delivery | `cod` |
| bKash | `bkash` |

## Cash on Delivery (COD)

- Customer pays when the parcel arrives.
- When the order is shipped with Steadfast, the order total is sent as `cod_amount` so the courier collects it.

## bKash

1. Checkout shows the shop's bKash number (`NEXT_PUBLIC_BKASH_NUMBER`).
2. Customer sends money from their bKash app.
3. Customer types the **Transaction ID (TRX ID)** in the checkout.
4. TRX ID rule: 8–20 letters or numbers. It is saved in uppercase in `orders.bkash_trx_id`.
5. The admin sees the TRX ID in the order and checks it in the bKash merchant account by hand. **The app does not verify it automatically.**
6. For bKash orders, Steadfast `cod_amount` is `0` (already paid).

## Notes

- The TRX ID format check only checks the shape, not whether the payment is real.
- Order confirmation is also done over WhatsApp (the checkout opens a WhatsApp message to the shop).
