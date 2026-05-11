"use client";

import { FieldInput } from "../ui/CheckoutPageUi/FieldInput";
import { PaymentOption } from "../ui/CheckoutPageUi/PaymentOptions";

type PaymentMethod = "cod" | "bkash";

type Props = {
  paymentMethod: PaymentMethod;
  setPaymentMethod: (m: PaymentMethod) => void;
  bkashTrxId: string;
  setBkashTrxId: (v: string) => void;
};

export function PaymentSection({
  paymentMethod,
  setPaymentMethod,
  bkashTrxId,
  setBkashTrxId,
}: Props) {
  return (
    <section className="px-5 sm:px-0 py-6 sm:py-8 lg:py-0 lg:mb-8">
      <div className="flex items-center gap-2.5 mb-5">
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-stone-900 text-white text-[9px] font-bold shrink-0">
          2
        </span>
        <span className="text-[11px] tracking-[0.18em] uppercase text-stone-700 font-semibold">
          Payment Method
        </span>
      </div>

      <div className="space-y-2">
        <PaymentOption
          value="cod"
          name="Cash on Delivery"
          description="Pay when you receive your order"
          checked={paymentMethod === "cod"}
          onChange={() => setPaymentMethod("cod")}
        />
        <PaymentOption
          value="bkash"
          name="bKash"
          description={`Send to: ${process.env.NEXT_PUBLIC_BKASH_NUMBER ?? ""}`}
          checked={paymentMethod === "bkash"}
          onChange={() => setPaymentMethod("bkash")}
          extra={
            paymentMethod === "bkash" && (
              <div className="mt-4">
                <FieldInput
                  label="Transaction ID (TRX) *"
                  placeholder="e.g. 8N6XXXXXXX"
                  value={bkashTrxId}
                  onChange={setBkashTrxId}
                />
              </div>
            )
          }
        />
      </div>
    </section>
  );
}
