"use client";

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

export function QuantitySelector({
  quantity,
  maxAllowed,
  stock,
  onIncrease,
  onDecrease,
}: {
  quantity: number;
  maxAllowed: number;
  stock: number;
  onIncrease: () => void;
  onDecrease: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p
          className="text-[12px] tracking-[0.12em] uppercase text-black"
          style={{ fontWeight: 400 }}
        >
          Qty
        </p>
        {stock <= 5 && (
          <span className="text-[12px] text-black/50">Only {stock} left</span>
        )}
      </div>
      <div
        className="inline-flex items-center border border-black/20"
        role="group"
        aria-label="Quantity"
      >
        <button
          onClick={onDecrease}
          disabled={quantity <= 1}
          className="w-11 h-11 flex items-center justify-center text-black hover:bg-black/5 disabled:text-black/20 disabled:cursor-not-allowed transition-all"
          aria-label="Decrease"
        >
          <Minus size={12} strokeWidth={1.5} />
        </button>
        <span className="w-11 h-11 flex items-center justify-center text-[14px] text-black border-x border-black/20 tabular-nums select-none">
          {quantity}
        </span>
        <button
          onClick={onIncrease}
          disabled={quantity >= maxAllowed}
          className="w-11 h-11 flex items-center justify-center text-black hover:bg-black/5 disabled:text-black/20 disabled:cursor-not-allowed transition-all"
          aria-label="Increase"
        >
          <Plus size={12} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
