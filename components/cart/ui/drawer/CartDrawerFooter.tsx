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

import { ArrowRight } from "lucide-react";

export function CartDrawerFooter({
  total,
  itemCount,
  onCheckout,
  onViewCart,
}: {
  total: number;
  itemCount: number;
  onCheckout: () => void;
  onViewCart: () => void;
}) {
  return (
    <div className="px-6 pt-4 pb-6 border-t border-black/10 shrink-0 space-y-3">
      <div className="flex items-baseline justify-between">
        <span className="text-[12px] text-black">
          Total ({itemCount} {itemCount === 1 ? "item" : "items"})
        </span>
        <span
          className="text-[28px] font-normal text-black tabular-nums leading-none"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          ৳{total.toLocaleString()}
        </span>
      </div>

      <button
        onClick={onCheckout}
        className="w-full bg-black hover:bg-black/85 active:scale-[0.99] text-white text-[11px] tracking-[0.2em] uppercase py-4 flex items-center justify-center gap-2 transition-all duration-150 font-semibold mt-1"
      >
        Checkout
        <ArrowRight size={12} strokeWidth={2} />
      </button>

      <button
        onClick={onViewCart}
        className="w-full border border-black/20 hover:border-black text-black text-[10px] tracking-[0.16em] uppercase py-3 transition-all duration-200 font-medium"
      >
        View Full Cart
      </button>
    </div>
  );
}
