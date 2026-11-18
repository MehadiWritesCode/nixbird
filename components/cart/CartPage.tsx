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

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useCartStore } from "@/store/cartStore";
import { BackLink } from "@/components/ui/shared/BackLink";
import { CartEmptyState } from "./ui/cartPage/CartEmptyState";
import { CartItem } from "./ui/cartPage/CartItem";
import { CartSummary } from "./ui/cartPage/CartSummary";

export default function CartPage() {
  const {
    items,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    totalItems,
    totalPrice,
  } = useCartStore();

  const subtotal = totalPrice();
  const itemCount = totalItems();

  if (items.length === 0) return <CartEmptyState />;

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-24">
        <div className="mb-6 sm:mb-8">
          <BackLink />
        </div>

        {/* Header */}
        <div className="flex items-end justify-between mb-8 sm:mb-10 pb-5 border-b border-stone-100">
          <div>
            <p className="text-[10px] tracking-[0.22em] uppercase text-[#c4a882] mb-1.5 font-medium">
              Your Selection
            </p>
            <h1
              className="text-[28px] sm:text-[34px] font-light text-stone-800 tracking-wide leading-none"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              Shopping Bag
            </h1>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-[11px] text-stone-600 tracking-wide hidden sm:block">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
            <div className="w-px h-4 bg-stone-200 hidden sm:block" />
            <button
              onClick={clearCart}
              className="text-[11px] tracking-[0.1em] uppercase text-stone-500 hover:text-red-500 transition-colors duration-150"
            >
              Clear all
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10 xl:gap-14 items-start">
          {/* Items */}
          <div>
            <div className="hidden md:grid grid-cols-[1fr_130px_110px_40px] gap-4 pb-3 mb-1">
              {["Product", "Quantity", "Total", ""].map((label, i) => (
                <span
                  key={i}
                  className={`text-[10px] tracking-[0.18em] uppercase text-stone-500 ${i === 2 ? "text-right" : ""}`}
                >
                  {label}
                </span>
              ))}
            </div>

            <div className="divide-y divide-stone-100">
              {items.map((item) => (
                <CartItem
                  key={`${item.id}-${item.size}-${item.color}`}
                  item={item}
                  onRemove={removeItem}
                  onIncrease={increaseQuantity}
                  onDecrease={decreaseQuantity}
                />
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-stone-100">
              <Link
                href={ROUTES.home}
                className="inline-flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-stone-500 hover:text-stone-800 transition-colors duration-150 group"
              >
                <ArrowRight
                  className="w-3.5 h-3.5 rotate-180 group-hover:-translate-x-1 transition-transform duration-200"
                  strokeWidth={1.5}
                />
                Continue Shopping
              </Link>
            </div>
          </div>

          <CartSummary subtotal={subtotal} itemCount={itemCount} />
        </div>
      </div>
    </div>
  );
}
