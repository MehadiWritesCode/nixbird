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
import { X, Minus, Plus } from "lucide-react";
import { ROUTES } from "@/constants/routes";

type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string | null;
  size: string;
  color: string;
  quantity: number;
  maxQty?: number | null;
  slug: string;
  category: string;
  department: string;
  gender: string;
};

function isValidCssColor(color: string): boolean {
  if (typeof window === "undefined") return false;
  return CSS.supports("color", color);
}

export function CartDrawerItem({
  item,
  onRemove,
  onIncrease,
  onDecrease,
  onClose,
}: {
  item: CartItem;
  onRemove: (id: string, size: string, color: string) => void;
  onIncrease: (id: string, size: string, color: string) => void;
  onDecrease: (id: string, size: string, color: string) => void;
  onClose: () => void;
}) {
  const atMax = item.maxQty != null ? item.quantity >= item.maxQty : false;
  const swatchColor = isValidCssColor(item.color) ? item.color : undefined;
  const productHref = ROUTES.product(
    item.department,
    item.gender,
    item.category,
    item.slug,
  );

  return (
    <div className="flex gap-4 px-6 py-4 group">
      <Link
        href={productHref}
        onClick={onClose}
        className="shrink-0"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="relative w-[72px] h-[90px] bg-black/5 overflow-hidden">
          {item.image ? (
            <Image
              src={item.image}
              alt=""
              fill
              className="object-cover group-hover:scale-[1.04] transition-transform duration-500"
              sizes="72px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[9px] uppercase text-black/40">
              No image
            </div>
          )}
        </div>
      </Link>

      <div className="flex-1 min-w-0 flex flex-col gap-1 pt-0.5">
        <Link
          href={productHref}
          onClick={onClose}
          className="text-[13px] text-black hover:opacity-50 transition-opacity leading-snug line-clamp-2 font-medium"
        >
          {item.name}
        </Link>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] text-black/70">{item.size}</span>
          <span className="text-black/25 select-none">·</span>
          <span className="flex items-center gap-1 text-[11px] text-black/70">
            {swatchColor ? (
              <span
                className="w-2 h-2 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: swatchColor }}
                aria-hidden="true"
              />
            ) : (
              <span
                className="w-2 h-2 rounded-full bg-black/15 border border-black/20 shrink-0"
                aria-hidden="true"
              />
            )}
            <span className="capitalize">{item.color}</span>
          </span>
        </div>

        <span className="text-[14px] font-semibold text-black tabular-nums">
          ৳{(item.price * item.quantity).toLocaleString()}
        </span>

        <div className="flex items-center gap-2.5 mt-1">
          <div
            className="inline-flex items-center border border-black/20"
            role="group"
            aria-label={`Quantity for ${item.name}`}
          >
            <button
              onClick={() => onDecrease(item.id, item.size, item.color)}
              aria-label={`Decrease quantity of ${item.name}`}
              className="w-7 h-7 flex items-center justify-center text-black hover:bg-black/5 transition-all"
            >
              <Minus size={9} strokeWidth={2} />
            </button>
            <span
              className="w-8 text-center text-[12px] text-black font-semibold border-x border-black/20 leading-7 tabular-nums select-none"
              aria-live="polite"
              aria-label={`Quantity: ${item.quantity}`}
            >
              {item.quantity}
            </span>
            <button
              onClick={() => onIncrease(item.id, item.size, item.color)}
              disabled={atMax}
              aria-label={`Increase quantity of ${item.name}`}
              aria-disabled={atMax}
              className={`w-7 h-7 flex items-center justify-center transition-all ${
                atMax
                  ? "text-black/20 cursor-not-allowed"
                  : "text-black hover:bg-black/5"
              }`}
            >
              <Plus size={9} strokeWidth={2} />
            </button>
          </div>
          {atMax && (
            <span
              className="text-[9.5px] text-black uppercase font-medium tracking-wider"
              role="status"
            >
              Max
            </span>
          )}
        </div>
      </div>

      <button
        onClick={() => onRemove(item.id, item.size, item.color)}
        aria-label={`Remove ${item.name} from cart`}
        className="w-8 h-8 flex items-center justify-center text-red-500 hover:bg-red-500 transition-all shrink-0 mt-0.5 rounded-sm"
      >
        <X size={16} strokeWidth={2} />
      </button>
    </div>
  );
}
