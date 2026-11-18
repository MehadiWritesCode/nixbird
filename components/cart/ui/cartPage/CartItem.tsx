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

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { safeColor } from "@/lib/validator/store.schema.validator";
import { QuantityControl } from "./QuantityControl";

type CartItemType = {
  id: string;
  name: string;
  price: number;
  image: string | null;
  size: string;
  color: string;
  quantity: number;
  maxQty?: number;
  slug: string;
  category: string;
  department: string;
  gender: string;
};

export function CartItem({
  item,
  onRemove,
  onIncrease,
  onDecrease,
}: {
  item: CartItemType;
  onRemove: (id: string, size: string, color: string) => void;
  onIncrease: (id: string, size: string, color: string) => void;
  onDecrease: (id: string, size: string, color: string) => void;
}) {
  const atMax = item.quantity >= (item.maxQty ?? Infinity);
  const displayColor = safeColor(item.color);
  const productHref = item.department
    ? ROUTES.product(item.department, item.gender, item.category, item.slug)
    : ROUTES.home;

  return (
    <div className="group grid grid-cols-[1fr_auto] md:grid-cols-[1fr_130px_110px_40px] gap-4 items-start md:items-center py-5 sm:py-6 transition-colors duration-150 hover:bg-stone-50/60 -mx-2 px-2 rounded-sm">
      {/* Product Info */}
      <div className="flex gap-3 sm:gap-4">
        <Link href={productHref} className="shrink-0">
          <div className="relative w-[68px] h-[85px] sm:w-[76px] sm:h-[95px] bg-stone-50 overflow-hidden border border-stone-100">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="80px"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span
                  className="text-[8px] tracking-[0.15em] uppercase text-stone-400"
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  Nixbird
                </span>
              </div>
            )}
          </div>
        </Link>

        <div className="flex flex-col gap-1 min-w-0 pt-0.5">
          <Link
            href={productHref}
            className="text-[13px] sm:text-[14px] text-stone-800 hover:text-[#c4a882] transition-colors duration-150 tracking-wide leading-snug line-clamp-2"
          >
            {item.name}
          </Link>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-stone-500 tracking-wide">
              Size:{" "}
              <span className="text-stone-700 font-medium">{item.size}</span>
            </span>
            <span className="text-stone-300">·</span>
            <span className="flex items-center gap-1.5 text-[11px] text-stone-500 tracking-wide">
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                style={{ backgroundColor: displayColor }}
              />
              <span className="text-stone-700 font-medium capitalize">
                {item.color}
              </span>
            </span>
          </div>
          <span className="text-[13px] font-medium text-stone-700 mt-0.5">
            ৳{item.price.toLocaleString()}
          </span>

          {/* Mobile Quantity */}
          <div className="flex items-center gap-2 mt-2.5 md:hidden">
            <QuantityControl
              quantity={item.quantity}
              maxQty={item.maxQty}
              onDecrease={() => onDecrease(item.id, item.size, item.color)}
              onIncrease={() => onIncrease(item.id, item.size, item.color)}
            />
            {atMax && (
              <span className="text-[10px] text-amber-600 tracking-wide">
                Max stock
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Quantity */}
      <div className="hidden md:flex items-center gap-2">
        <QuantityControl
          quantity={item.quantity}
          maxQty={item.maxQty}
          onDecrease={() => onDecrease(item.id, item.size, item.color)}
          onIncrease={() => onIncrease(item.id, item.size, item.color)}
        />
        {atMax && (
          <span className="text-[9px] text-amber-600 tracking-wide whitespace-nowrap">
            Max
          </span>
        )}
      </div>

      {/* Desktop Total */}
      <p className="hidden md:block text-right text-[14px] font-medium text-stone-800 tabular-nums">
        ৳{(item.price * item.quantity).toLocaleString()}
      </p>

      {/* Remove */}
      <div className="flex justify-end md:justify-center">
        <button
          onClick={() => onRemove(item.id, item.size, item.color)}
          aria-label={`Remove ${item.name}`}
          className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-red-400 hover:bg-red-50 transition-all duration-150 rounded-full active:scale-95"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
