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

import { Minus, Plus } from "lucide-react";

export function QuantityControl({
  quantity,
  maxQty,
  onDecrease,
  onIncrease,
}: {
  quantity: number;
  maxQty?: number;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  const atMax = maxQty !== undefined && quantity >= maxQty;

  return (
    <div className="inline-flex items-center border border-stone-200 hover:border-stone-300 transition-colors duration-150">
      <button
        onClick={onDecrease}
        aria-label="Decrease quantity"
        className="w-9 h-9 flex items-center justify-center text-stone-500 hover:text-stone-800 hover:bg-stone-50 active:bg-stone-100 transition-all duration-100"
      >
        <Minus className="w-3 h-3" strokeWidth={1.5} />
      </button>
      <span className="w-9 text-center text-[13px] text-stone-700 font-medium border-x border-stone-200 select-none tabular-nums">
        {quantity}
      </span>
      <button
        onClick={onIncrease}
        disabled={atMax}
        aria-label="Increase quantity"
        className={`w-9 h-9 flex items-center justify-center transition-all duration-100 ${
          atMax
            ? "text-stone-300 cursor-not-allowed"
            : "text-stone-500 hover:text-stone-800 hover:bg-stone-50 active:bg-stone-100"
        }`}
      >
        <Plus className="w-3 h-3" strokeWidth={1.5} />
      </button>
    </div>
  );
}
