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
import { ShoppingBag, X, ArrowRight } from "lucide-react";
import { Product } from "@/types/product";
import { SizeSelector } from "./SizeSelector";
import { ColorSelector } from "./ColorSelector";
import { QuantitySelector } from "./QuantitySelector";

export function OptionsColumn({
  product,
  hasDiscount,
  discountPct,
  titleId,
  sizes,
  selectedSize,
  selectedColor,
  selectedVariant,
  allUniqueColors,
  quantity,
  maxAllowed,
  errorMsg,
  added,
  productHref,
  onSizeChange,
  onColorChange,
  onIncrease,
  onDecrease,
  onAddToCart,
  onClose,
}: {
  product: Product;
  hasDiscount: boolean;
  discountPct: number;
  titleId: string;
  sizes: string[];
  selectedSize: string | null;
  selectedColor: string | null;
  selectedVariant: NonNullable<Product["product_variants"]>[number] | null;
  allUniqueColors: NonNullable<Product["product_variants"]>;
  quantity: number;
  maxAllowed: number;
  errorMsg: string;
  added: boolean;
  productHref: string;
  onSizeChange: (size: string) => void;
  onColorChange: (color: string) => void;
  onIncrease: () => void;
  onDecrease: () => void;
  onAddToCart: () => void;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col w-full md:w-105 md:h-full md:border-l md:border-black/8">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-black/8 shrink-0">
        <div className="flex items-start justify-between px-6 pt-5 pb-4">
          <div className="flex-1 min-w-0 pr-4">
            <h2
              id={titleId}
              className="text-[20px] leading-snug text-black line-clamp-2"
              style={{ fontWeight: 400, letterSpacing: "-0.01em" }}
            >
              {product.name}
            </h2>
            <div className="flex items-baseline gap-2 mt-2 flex-wrap">
              {hasDiscount ? (
                <>
                  <span
                    className="text-[16px] text-black tabular-nums"
                    style={{ fontWeight: 400 }}
                  >
                    ৳{product.discount_price!.toLocaleString()}
                  </span>
                  <span className="text-[14px] text-black/40 line-through tabular-nums">
                    ৳{product.price.toLocaleString()}
                  </span>
                  <span className="text-[12px] text-black/60 tabular-nums">
                    {discountPct}% off
                  </span>
                </>
              ) : (
                <span
                  className="text-[16px] text-black tabular-nums"
                  style={{ fontWeight: 400 }}
                >
                  ৳{product.price.toLocaleString()}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 flex items-center justify-center text-black hover:bg-black/5 active:scale-90 transition-all duration-150 shrink-0"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Scrollable options */}
      <div className="md:flex-1 md:overflow-y-auto md:overscroll-contain [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="px-6 pt-5 pb-6 space-y-7">
          <SizeSelector
            product={product}
            sizes={sizes}
            selectedSize={selectedSize}
            onSizeChange={onSizeChange}
          />
          <ColorSelector
            product={product}
            selectedSize={selectedSize}
            selectedColor={selectedColor}
            onColorChange={onColorChange}
            allUniqueColors={allUniqueColors}
          />
          {selectedSize &&
            selectedColor &&
            selectedVariant &&
            selectedVariant.stock > 0 && (
              <QuantitySelector
                quantity={quantity}
                maxAllowed={maxAllowed}
                stock={selectedVariant.stock}
                onIncrease={onIncrease}
                onDecrease={onDecrease}
              />
            )}
          {errorMsg && <p className="text-[12px] text-red-500">{errorMsg}</p>}
        </div>
      </div>

      {/* CTA */}
      <div className="md:shrink-0 px-6 pt-4 pb-6 border-t border-black/8 bg-white space-y-3">
        <button
          onClick={onAddToCart}
          className="w-full transition-all duration-150 flex items-center justify-center gap-2"
          style={{
            height: 52,
            fontSize: 14,
            fontWeight: 400,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            background: added ? "rgba(0,0,0,0.35)" : "#000",
            color: "#fff",
            cursor: added ? "default" : "pointer",
          }}
        >
          {added ? (
            "Added ✓"
          ) : (
            <>
              <ShoppingBag size={14} strokeWidth={1.5} />
              Add to Cart
            </>
          )}
        </button>

        <Link
          href={productHref}
          onClick={onClose}
          className="w-full flex items-center justify-center gap-1.5 transition-all duration-150 hover:bg-black/3 active:scale-[0.99]"
          style={{
            height: 48,
            fontSize: 13,
            fontWeight: 400,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            border: "1px solid rgba(0,0,0,0.2)",
            color: "#000",
          }}
        >
          View Full Product Details
          <ArrowRight size={12} strokeWidth={1.5} />
        </Link>
      </div>
    </div>
  );
}
