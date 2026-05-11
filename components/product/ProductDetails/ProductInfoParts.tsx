"use client";

import { Heart, RotateCcw, Truck, ArrowRight, ChevronDown } from "lucide-react";

// ─── StockIndicator ───────────────────────────────────────────────
export function StockIndicator({ totalStock }: { totalStock: number }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <div
        className={`w-1.5 h-1.5 rounded-full ${
          totalStock > 0 ? "bg-green-400" : "bg-red-400"
        }`}
      />
      <span className="text-[12px] text-stone-500 tracking-wide">
        {totalStock > 0 ? `In stock — ${totalStock} left` : "Out of stock"}
      </span>
    </div>
  );
}

// ─── ProductActions ───────────────────────────────────────────────
type ProductActionsProps = {
  totalStock: number;
  wishlisted: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onToggleWishlist: () => void;
};

export function ProductActions({
  totalStock,
  wishlisted,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
}: ProductActionsProps) {
  return (
    <div className="flex gap-2 mb-6">
      <button
        onClick={onAddToCart}
        disabled={totalStock === 0}
        className="flex-1 bg-white hover:bg-stone-50 text-stone-800 text-[12px] tracking-[0.14em] uppercase py-4 transition-colors duration-200 border border-stone-800 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Add to Cart
      </button>
      <button
        onClick={onBuyNow}
        disabled={totalStock === 0}
        className="flex-1 bg-stone-800 hover:bg-black text-white text-[12px] tracking-[0.14em] uppercase py-4 transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Buy Now
      </button>
      <button
        onClick={onToggleWishlist}
        className="w-14 h-14 border border-stone-200 hover:border-stone-400 flex items-center justify-center transition-colors bg-white shrink-0"
        aria-label="Add to wishlist"
      >
        <Heart
          className="w-4 h-4"
          strokeWidth={1.5}
          fill={wishlisted ? "#292524" : "none"}
          stroke="#292524"
        />
      </button>
    </div>
  );
}

// ─── DeliveryInfo ─────────────────────────────────────────────────
export function DeliveryInfo() {
  return (
    <div className="flex flex-col gap-3 p-4 bg-stone-50">
      <div className="flex items-center gap-3 text-[12px] text-stone-500">
        <Truck className="w-4 h-4 text-stone-400 shrink-0" strokeWidth={1.5} />
        Free delivery on orders over ৳2,000
      </div>
      <div className="flex items-center gap-3 text-[12px] text-stone-500">
        <ArrowRight
          className="w-4 h-4 text-stone-400 shrink-0"
          strokeWidth={1.5}
        />
        Delivered within 3–5 business days
      </div>
      <div className="flex items-center gap-3 text-[12px] text-stone-500">
        <RotateCcw
          className="w-4 h-4 text-stone-400 shrink-0"
          strokeWidth={1.5}
        />
        Easy 7-day returns
      </div>
    </div>
  );
}

// ─── ProductAccordion ─────────────────────────────────────────────
type AccordionItem = {
  key: string;
  title: string;
  content: React.ReactNode;
};

type ProductAccordionProps = {
  items: AccordionItem[];
  openKey: string | null;
  onToggle: (key: string) => void;
};

export function ProductAccordion({
  items,
  openKey,
  onToggle,
}: ProductAccordionProps) {
  return (
    <div className="mb-6">
      {items.map((item) => (
        <div key={item.key} className="border-b border-stone-200">
          <button
            onClick={() => onToggle(item.key)}
            className="w-full flex items-center justify-between py-4 text-[11px] tracking-[0.12em] uppercase text-stone-700 hover:text-stone-900 transition-colors"
          >
            {item.title}
            <ChevronDown
              className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${
                openKey === item.key ? "rotate-180" : ""
              }`}
              strokeWidth={1.5}
            />
          </button>
          {openKey === item.key && <div className="pb-4">{item.content}</div>}
        </div>
      ))}
    </div>
  );
}
