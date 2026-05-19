"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Minus,
  Plus,
  X,
  ShoppingBag,
  ArrowRight,
  Shield,
  RotateCcw,
  Truck,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useCartStore } from "@/store/cartStore";
import { useRouter } from "next/navigation";
import { BackLink } from "@/components/ui/reusableUI/BackLink";
import { safeColor } from "@/lib/validator/store.schema.validator";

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

  const router = useRouter();

  // ── Compute once — avoids inconsistency if store updates mid-render ──
  const subtotal = totalPrice();
  const itemCount = totalItems();
  const shipping = subtotal >= 2000 ? 0 : 120;
  const grandTotal = subtotal + shipping;
  const freeShippingLeft = Math.max(0, 2000 - subtotal);
  const freeShippingPct = Math.min((subtotal / 2000) * 100, 100);

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        <div className="px-4 sm:px-6 pt-5">
          <BackLink />
        </div>
        <div className="min-h-[80vh] flex flex-col items-center justify-center gap-8 px-4">
          <div className="relative">
            <div className="w-24 h-24 border border-stone-200 rounded-full flex items-center justify-center bg-stone-50">
              <ShoppingBag className="w-9 h-9 text-stone-400" strokeWidth={1} />
            </div>
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-stone-900 rounded-full flex items-center justify-center">
              <span className="text-white text-[10px] font-medium">0</span>
            </div>
          </div>
          <div className="text-center space-y-2">
            <p
              className="text-[38px] font-light text-stone-800 tracking-wide leading-tight"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              Your bag is empty
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-stone-500">
              Looks like you haven&apos;t added anything yet
            </p>
          </div>
          <Link
            href={ROUTES.home}
            className="group inline-flex items-center gap-2.5 text-[11px] tracking-[0.16em] uppercase text-white bg-stone-800 hover:bg-black px-8 py-3.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-800 focus-visible:ring-offset-2"
          >
            Shop Collection
            <ArrowRight
              className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200"
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </div>
    );
  }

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

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10 xl:gap-14 items-start">
          {/* Items Column */}
          <div>
            {/* Desktop Table Header */}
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

            {/* Cart Items */}
            <div className="divide-y divide-stone-100">
              {items.map((item) => {
                const atMax = item.quantity >= (item.maxQty ?? Infinity);
                const displayColor = safeColor(item.color);

                // ✅ department আছে — সঠিক 4-argument ROUTES.product() call
                // পুরনো stored item এ department="" হলে link broken হবে না,
                // শুধু URL টা /men/... এর বদলে //men/... হওয়ার সম্ভাবনা নেই
                // কারণ ROUTES.product() সব arg join করে
                const productHref = item.department
                  ? ROUTES.product(
                      item.department,
                      item.gender,
                      item.category,
                      item.slug,
                    )
                  : ROUTES.home; // graceful fallback for old stored items

                return (
                  <div
                    key={`${item.id}-${item.size}-${item.color}`}
                    className="group grid grid-cols-[1fr_auto] md:grid-cols-[1fr_130px_110px_40px] gap-4 items-start md:items-center py-5 sm:py-6 transition-colors duration-150 hover:bg-stone-50/60 -mx-2 px-2 rounded-sm"
                  >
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
                            <span className="text-stone-700 font-medium">
                              {item.size}
                            </span>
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
                            onDecrease={() =>
                              decreaseQuantity(item.id, item.size, item.color)
                            }
                            onIncrease={() =>
                              increaseQuantity(item.id, item.size, item.color)
                            }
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
                        onDecrease={() =>
                          decreaseQuantity(item.id, item.size, item.color)
                        }
                        onIncrease={() =>
                          increaseQuantity(item.id, item.size, item.color)
                        }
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
                        onClick={() =>
                          removeItem(item.id, item.size, item.color)
                        }
                        aria-label={`Remove ${item.name}`}
                        className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-red-400 hover:bg-red-50 transition-all duration-150 rounded-full active:scale-95"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Continue Shopping */}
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

          {/* Order Summary */}
          <div className="lg:sticky lg:top-24 space-y-3">
            <div className="border border-stone-200 p-5 sm:p-6">
              <h2
                className="text-[22px] font-light text-stone-800 mb-5 tracking-wide pb-4 border-b border-stone-100"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                Order Summary
              </h2>

              <div className="space-y-3 mb-5">
                {/* Subtotal */}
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

              {/* Total */}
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

            {/* Trust Signals */}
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
        </div>
      </div>
    </div>
  );
}

/* ─── Quantity Control ─────────────────────────────────────────────────────── */
function QuantityControl({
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
