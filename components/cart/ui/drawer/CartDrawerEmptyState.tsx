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

import { ArrowRight, ShoppingBag } from "lucide-react";

export function CartDrawerEmptyState({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8 text-center">
      <div className="w-14 h-14 border border-black/15 flex items-center justify-center">
        <ShoppingBag size={20} strokeWidth={1} className="text-black" />
      </div>
      <div>
        <p
          className="text-[28px] font-normal text-black leading-tight mb-1"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          Bag is empty
        </p>
        <p className="text-[12px] text-black/60">Add something you love</p>
      </div>
      <button
        onClick={onClose}
        className="inline-flex items-center gap-2 text-[10.5px] tracking-[0.18em] uppercase text-white bg-black hover:bg-black/80 px-8 py-3.5 transition-colors duration-200 font-semibold"
      >
        Continue Shopping
        <ArrowRight size={11} strokeWidth={2} />
      </button>
    </div>
  );
}
