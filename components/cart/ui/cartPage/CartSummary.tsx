/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { RotateCcw, Shield, Truck } from "lucide-react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants/routes";

export function CartSummary({
  subtotal,
  itemCount,
}: {
  subtotal: number;
  itemCount: number;
}) {
  const router = useRouter();
  const shipping = subtotal >= 2000 ? 0 : 120;
  const grandTotal = subtotal + shipping;
  const freeShippingLeft = Math.max(0, 2000 - subtotal);
  const freeShippingPct = Math.min((subtotal / 2000) * 100, 100);

  return (
    <div className="lg:sticky lg:top-24 space-y-3">
      <div className="border border-stone-200 p-5 sm:p-6">
        <h2
          className="text-[22px] font-light text-stone-800 mb-5 tracking-wide pb-4 border-b border-stone-100"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Order Summary
        </h2>

        <div className="space-y-3 mb-5">
          <div className="flex justify-between items-center">
            <span className="text-[12px] text-stone-600 tracking-wide">
              Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
            </span>
            <span className="text-[13px] text-stone-800 font-medium tabular-nums">
              ৳{subtotal.toLocaleString()}
            </span>
          </div>

          {shipping === 0 ? (
            <div className="flex justify-between items-center">
              <span className="text-[12px] text-stone-600 tracking-wide">
                Shipping
              </span>
              <span className="text-[12px] font-semibold text-emerald-600 tracking-wide">
                Free
              </span>
            </div>
          ) : (
            <div className="pt-1 space-y-1.5">
              <p className="text-[11px] text-stone-500 leading-relaxed">
                Add{" "}
                <span className="text-stone-800 font-semibold">
                  ৳{freeShippingLeft.toLocaleString()}
                </span>{" "}
                more for free shipping
              </p>
              <div className="h-[3px] bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-stone-600 to-stone-800 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${freeShippingPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-stone-200 mb-5">
          <span className="text-[11px] tracking-[0.14em] uppercase text-stone-700 font-semibold">
            Total
          </span>
          <span className="text-[22px] font-light text-stone-800 tabular-nums">
            ৳{grandTotal.toLocaleString()}
          </span>
        </div>

        <button
          onClick={() => router.push(ROUTES.checkout)}
          className="w-full bg-stone-800 hover:bg-black active:bg-stone-900 active:scale-[0.99] text-white text-[11px] tracking-[0.16em] uppercase py-4 transition-all duration-150 mb-4 font-medium"
        >
          Proceed to Checkout
        </button>

        <div className="flex items-center justify-center gap-1.5 flex-wrap">
          {["bKash", "Nagad", "SSL", "COD"].map((method) => (
            <span
              key={method}
              className="text-[9px] tracking-[0.08em] uppercase text-stone-500 border border-stone-200 px-2.5 py-1 rounded-sm"
            >
              {method}
            </span>
          ))}
        </div>
      </div>

      <div className="border border-stone-100 p-4 space-y-3">
        {[
          { icon: RotateCcw, text: "Free returns within 7 days" },
          { icon: Shield, text: "Secure checkout" },
          { icon: Truck, text: "Bangladesh wide delivery" },
        ].map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center gap-3">
            <Icon
              className="w-3.5 h-3.5 text-[#c4a882] shrink-0"
              strokeWidth={1.5}
            />
            <span className="text-[11px] text-stone-600 tracking-wide">
              {text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
