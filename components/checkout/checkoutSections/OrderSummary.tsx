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

import Image from "next/image";
import { Loader2, Minus, Plus, Trash2, ChevronRight } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import {
  FREE_SHIPPING_THRESHOLD,
  shippingLabel,
} from "@/constants/shipping_fee";

type CartItem = {
  id: string;
  name: string;
  image: string;
  size: string;
  color: string;
  color_hex?: string | null;
  quantity: number;
  price: number;
  maxQty: number;
};

type Props = {
  items: CartItem[];
  totalPrice: number;
  shipping: number;
  discount?: number;
  total: number;
  error: string;
  loading: boolean;
  onPlaceOrder: () => void;

  onOpenWhatsApp: () => void;
  selectedDistrict: string;
};

export function OrderSummary({
  items,
  totalPrice,
  shipping,
  discount = 0,
  total,
  error,
  loading,
  onPlaceOrder,
  onOpenWhatsApp,
  selectedDistrict,
}: Props) {
  const { increaseQuantity, decreaseQuantity, removeItem } = useCartStore();

  return (
    <div className="lg:sticky lg:top-6">
      {/* ── ITEMS ─────────────────────────────────────────── */}
      <div className="border border-zinc-200">
        {/* Header */}
        <div className="flex items-center justify-between px-2 py-3.5 border-b border-zinc-200 bg-zinc-50">
          <span className="text-[9px] tracking-[0.25em] uppercase font-bold text-zinc-900">
            Order Summary
          </span>
          <span className="text-[9px] tracking-[0.15em] uppercase text-zinc-400 font-medium">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
        </div>

        {/* Item list */}
        <div className="divide-y divide-zinc-100">
          {items.map((item) => (
            <div
              key={`${item.id}-${item.size}-${item.color}`}
              className="flex group"
            >
              {/* Image */}
              <div className="relative w-[72px] h-[90px] shrink-0 overflow-hidden bg-zinc-100">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="72px"
                  />
                ) : (
                  <div className="w-full h-full bg-zinc-100" />
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0 px-2 py-3 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-zinc-900 tracking-wide leading-tight line-clamp-2 uppercase">
                      {item.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] text-zinc-500 tracking-widest uppercase">
                        {item.size}
                      </span>
                      <span className="text-zinc-300 text-[10px]">/</span>
                      <div className="flex items-center gap-1">
                        <span
                          className="inline-block w-2.5 h-2.5 border border-zinc-200 rounded-full"
                          style={{
                            backgroundColor:
                              item.color_hex ?? item.color.toLowerCase(),
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Remove btn */}
                  <button
                    onClick={() => removeItem(item.id, item.size, item.color)}
                    className="shrink-0 p-1 text-zinc-400 hover:text-red-500 transition-colors duration-150"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>

                {/* Qty + price */}
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-zinc-200">
                    <button
                      onClick={() =>
                        decreaseQuantity(item.id, item.size, item.color)
                      }
                      className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50 transition-colors"
                      aria-label="Decrease"
                    >
                      <Minus className="w-2.5 h-2.5" strokeWidth={2} />
                    </button>
                    <span className="w-7 h-7 flex items-center justify-center text-[11px] font-semibold text-zinc-900 border-x border-zinc-200 tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        increaseQuantity(item.id, item.size, item.color)
                      }
                      disabled={item.quantity >= item.maxQty}
                      className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50 transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                      aria-label="Increase"
                    >
                      <Plus className="w-2.5 h-2.5" strokeWidth={2} />
                    </button>
                  </div>

                  <span className="text-[13px] font-bold tabular-nums text-zinc-900">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>

                {item.quantity >= item.maxQty && (
                  <p className="text-[9px] tracking-widest uppercase mt-1.5 text-amber-500 font-medium">
                    Max qty reached
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── PRICING ───────────────────────────────────────── */}
      <div className="px-2 py-4 space-y-3 border-x border-b border-zinc-200">
        {/* Subtotal */}
        <div className="flex justify-between items-center">
          <span className="text-[11px] tracking-[0.1em] uppercase text-zinc-500 font-medium">
            Subtotal
          </span>
          <span className="text-[13px] tabular-nums text-zinc-900 font-semibold">
            ৳{totalPrice.toLocaleString()}
          </span>
        </div>

        {/* Shipping */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-[11px] tracking-[0.1em] uppercase text-zinc-500 font-medium">
              Shipping
            </span>
            {selectedDistrict && (
              <span className="text-[9px] tracking-[0.08em] uppercase text-zinc-400 font-medium border border-zinc-200 bg-zinc-50 px-1.5 py-0.5">
                {shippingLabel(selectedDistrict)}
              </span>
            )}
          </div>
          {shipping === 0 ? (
            <span className="text-[11px] font-bold tracking-widest uppercase text-emerald-600">
              Free
            </span>
          ) : (
            <span className="text-[13px] tabular-nums text-zinc-900 font-semibold">
              ৳{shipping}
            </span>
          )}
        </div>

        {/* Discount row — only shown when a coupon is applied */}
        {discount > 0 && (
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-[11px] tracking-[0.1em] uppercase text-emerald-600 font-medium">
                Discount
              </span>
              <span className="text-[9px] tracking-[0.08em] uppercase text-emerald-600 font-medium border border-emerald-200 bg-emerald-50 px-1.5 py-0.5">
                Coupon
              </span>
            </div>
            <span className="text-[13px] tabular-nums text-emerald-600 font-semibold">
              −৳{discount.toLocaleString()}
            </span>
          </div>
        )}

        {/* Free shipping progress */}
        {shipping > 0 && (
          <div className="pt-0.5">
            <div className="w-full bg-zinc-100 h-[2px] rounded-full">
              <div
                className="h-full bg-zinc-900 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((totalPrice / FREE_SHIPPING_THRESHOLD) * 100, 100)}%`,
                }}
              />
            </div>
            <p className="text-[9px] tracking-widest uppercase mt-1.5 text-zinc-400 font-medium">
              ৳{(FREE_SHIPPING_THRESHOLD - totalPrice).toLocaleString()} away
              from free shipping
            </p>
          </div>
        )}
      </div>

      {/* ── TOTAL ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-5 py-5 border-x border-b border-zinc-200 bg-zinc-50">
        <span className="text-[9px] tracking-[0.3em] uppercase font-bold text-zinc-400">
          Total
        </span>
        <div className="flex items-baseline gap-1">
          <span className="text-[13px] text-zinc-400 font-medium">৳</span>
          <span className="text-[36px] font-light leading-none tabular-nums text-zinc-900">
            {total.toLocaleString()}
          </span>
        </div>
      </div>

      {/* ── CTA ───────────────────────────────────────────── */}
      <div className="border-x border-b border-zinc-200">
        {/* Error */}
        {error && (
          <div className="px-5 py-3 border-b border-red-100 bg-red-50 flex items-start gap-2">
            <span className="text-red-400 text-[10px] shrink-0 mt-0.5">✕</span>
            <p className="text-[11px] tracking-wide leading-relaxed text-red-600">
              {error}
            </p>
          </div>
        )}

        {/* Place Order */}
        <button
          onClick={onPlaceOrder}
          disabled={loading || items.length === 0}
          className="w-full flex items-center justify-center gap-3 bg-zinc-900 hover:bg-zinc-800 active:bg-black text-white transition-colors duration-200 disabled:opacity-40"
          style={{ minHeight: "56px" }}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
          ) : (
            <>
              <span className="text-[10px] tracking-[0.3em] uppercase font-bold">
                Place Order
              </span>
              <ChevronRight
                className="w-3.5 h-3.5 opacity-40"
                strokeWidth={2}
              />
            </>
          )}
        </button>

        <button
          onClick={onOpenWhatsApp}
          disabled={loading || items.length === 0}
          className="group w-full flex items-center justify-center gap-2.5 py-4 border-t border-zinc-100 hover:bg-emerald-50 transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-3.5 h-3.5 shrink-0 fill-black/50 group-hover:fill-emerald-500 transition-colors duration-200"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          <span className="text-[9px] tracking-[0.2em] uppercase text-black group-hover:text-emerald-600 transition-colors duration-200 font-medium">
            Order via WhatsApp
          </span>
        </button>
      </div>

      {/* ── TRUST ─────────────────────────────────────────── */}
      <div className="px-5 pt-5 pb-4 grid grid-cols-3 gap-3 border-x border-b border-zinc-200">
        {[
          { label: "7-Day\nReturns", icon: "↩" },
          { label: "Secure\nCheckout", icon: "⚷" },
          { label: "BD-Wide\nDelivery", icon: "◎" },
        ].map(({ label, icon }) => (
          <div
            key={label}
            className="flex flex-col items-center text-center gap-1.5"
          >
            <span className="text-black text-[12px]">{icon}</span>
            <p className="text-[9px] tracking-[0.12em] uppercase text-black font-medium leading-tight whitespace-pre-line">
              {label}
            </p>
          </div>
        ))}
      </div>

      <div className="block lg:hidden h-8" />
    </div>
  );
}
