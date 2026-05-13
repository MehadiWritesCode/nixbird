"use client";

import Image from "next/image";
import {
  Loader2,
  RotateCcw,
  Shield,
  Truck,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";

type CartItem = {
  id: string;
  name: string;
  image: string;
  size: string;
  color: string; // ✅ যোগ হয়েছে
  quantity: number;
  price: number;
  maxQty: number;
};

type Props = {
  items: CartItem[];
  totalPrice: number;
  shipping: number;
  total: number;
  error: string;
  loading: boolean;
  onPlaceOrder: () => void;
};

export function OrderSummary({
  items,
  totalPrice,
  shipping,
  total,
  error,
  loading,
  onPlaceOrder,
}: Props) {
  const { increaseQuantity, decreaseQuantity, removeItem } = useCartStore();

  return (
    <div className="lg:sticky lg:top-6 mt-0 pt-6 border-t border-stone-100 lg:border-t-0 lg:pt-0 px-5 sm:px-0">
      <div className="bg-stone-50 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200/60">
          <p className="text-[9px] tracking-[0.22em] uppercase text-stone-400 mb-0.5 font-medium">
            Your Selection
          </p>
          <h2
            className="text-[22px] font-light text-stone-800 leading-tight tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            {items.length} {items.length === 1 ? "Item" : "Items"}
          </h2>
        </div>

        {/* Items */}
        <div className="px-5 py-1 divide-y divide-stone-200/50">
          {items.map((item) => (
            <div
              key={`${item.id}-${item.size}-${item.color}`}
              className="flex gap-3 py-3.5"
            >
              {/* Image */}
              <div className="relative w-11 h-14 bg-stone-200 shrink-0 overflow-hidden">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="44px"
                  />
                ) : (
                  <div className="w-full h-full bg-stone-200" />
                )}
              </div>

              {/* Info + controls */}
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-stone-700 tracking-wide leading-snug line-clamp-1">
                      {item.name}
                    </p>
                    {/* Size + Color */}
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <p className="text-[11px] text-stone-400 tracking-wide">
                        {item.size}
                      </p>
                      <span className="text-stone-300 text-[10px]">·</span>
                      <div className="flex items-center gap-1">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                          style={{ backgroundColor: item.color.toLowerCase() }}
                        />
                        <span className="text-[11px] text-stone-400 tracking-wide capitalize">
                          {item.color}
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Remove button */}
                  <button
                    onClick={() => removeItem(item.id, item.size, item.color)}
                    className="shrink-0 text-stone-300 hover:text-red-400 transition-colors duration-150 mt-0.5"
                  >
                    <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                  </button>
                </div>

                {/* Quantity stepper + price */}
                <div className="flex items-center justify-between mt-2.5">
                  <div className="flex items-center border border-stone-200 bg-white">
                    <button
                      onClick={() =>
                        decreaseQuantity(item.id, item.size, item.color)
                      }
                      className="w-7 h-7 flex items-center justify-center text-stone-400 hover:text-stone-800 hover:bg-stone-50 transition-colors duration-150"
                    >
                      <Minus className="w-2.5 h-2.5" strokeWidth={2} />
                    </button>
                    <span className="w-7 h-7 flex items-center justify-center text-[12px] text-stone-700 font-medium tabular-nums border-x border-stone-200">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        increaseQuantity(item.id, item.size, item.color)
                      }
                      disabled={item.quantity >= item.maxQty}
                      className="w-7 h-7 flex items-center justify-center text-stone-400 hover:text-stone-800 hover:bg-stone-50 transition-colors duration-150 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-2.5 h-2.5" strokeWidth={2} />
                    </button>
                  </div>

                  <p className="text-[13px] text-stone-600 font-medium tabular-nums">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>

                {/* Max stock warning */}
                {item.quantity >= item.maxQty && (
                  <p className="text-[10px] text-amber-500 tracking-wide mt-1.5">
                    Max stock reached
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="px-5 py-3 space-y-2 border-t border-stone-200/60">
          <div className="flex justify-between items-center">
            <span className="text-[12px] text-stone-500 tracking-wide">
              Subtotal
            </span>
            <span className="text-[12px] text-stone-600 tabular-nums">
              ৳{totalPrice.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[12px] text-stone-500 tracking-wide">
              Shipping
            </span>
            {shipping === 0 ? (
              <span className="text-[12px] font-semibold text-emerald-600">
                Free
              </span>
            ) : (
              <span className="text-[12px] text-stone-600 tabular-nums">
                ৳{shipping}
              </span>
            )}
          </div>
          {shipping > 0 && (
            <p className="text-[10px] text-[#c4a882] tracking-wide pt-0.5">
              ৳{(2000 - totalPrice).toLocaleString()} more for free shipping
            </p>
          )}
        </div>

        {/* Grand total */}
        <div className="flex justify-between items-center px-5 py-4 border-t border-stone-300/60 bg-white">
          <span className="text-[10px] tracking-[0.14em] uppercase text-stone-600 font-semibold">
            Total
          </span>
          <span
            className="text-[26px] font-light text-stone-800 tabular-nums"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            ৳{total.toLocaleString()}
          </span>
        </div>

        {/* CTA */}
        <div className="px-5 pb-5 bg-white">
          {error && (
            <div className="border-l-2 border-red-400 bg-red-50 px-4 py-3 mb-4">
              <p className="text-[12px] text-red-600 tracking-wide leading-relaxed">
                {error}
              </p>
            </div>
          )}

          <button
            onClick={onPlaceOrder}
            disabled={loading || items.length === 0}
            className="w-full flex items-center justify-center bg-stone-900 hover:bg-black active:scale-[0.99] text-white text-[10px] tracking-[0.2em] uppercase py-4 transition-all duration-150 disabled:opacity-40 mb-2.5"
            style={{ minHeight: "50px" }}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
            ) : (
              "Place Order"
            )}
          </button>

          {/* WhatsApp button */}
          <button
            onClick={onPlaceOrder}
            className="group w-full flex items-center justify-center gap-2 p-3 bg-stone-50 hover:bg-[#f0faf3] active:bg-[#dcf5e4] active:scale-[0.98] transition-all duration-200 border border-stone-100 hover:border-[#b7e8c8]"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-3.5 h-3.5 shrink-0 fill-stone-400 transition-colors duration-200 group-hover:fill-[#25D366]"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            <span className="text-[10px] text-stone-500 tracking-[0.14em] uppercase transition-colors duration-200 group-hover:text-[#1a9e4f]">
              Order via WhatsApp
            </span>
          </button>
        </div>
      </div>

      {/* Trust signals */}
      <div className="mt-4 space-y-2.5 px-1">
        {[
          { icon: RotateCcw, text: "Free returns within 7 days" },
          { icon: Shield, text: "Secure checkout" },
          { icon: Truck, text: "Bangladesh wide delivery" },
        ].map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center gap-2.5">
            <Icon
              className="w-3.5 h-3.5 text-[#c4a882] shrink-0"
              strokeWidth={1.5}
            />
            <span className="text-[12px] text-stone-400 tracking-wide">
              {text}
            </span>
          </div>
        ))}
      </div>

      <div className="block lg:hidden h-8" />
    </div>
  );
}
