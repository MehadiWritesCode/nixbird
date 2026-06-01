"use client";

import { Heart, RotateCcw, Truck, ArrowRight, ChevronDown } from "lucide-react";

// ─── StockIndicator ───────────────────────────────────────────────
export function StockIndicator({ totalStock }: { totalStock: number }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <div
        className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
          totalStock > 0
            ? "bg-green-400 shadow-[0_0_4px_rgba(74,222,128,0.6)]"
            : "bg-red-400"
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
      {/* Add to Cart */}
      <button
        onClick={onAddToCart}
        disabled={totalStock === 0}
        className="
          flex-1
          bg-white text-stone-800
          text-[12px] tracking-[0.14em] uppercase
          py-4
          border border-stone-800
          disabled:opacity-40 disabled:cursor-not-allowed
          /* hover */
          hover:bg-stone-50
          /* active / tap feedback */
          active:scale-[0.97] active:bg-stone-100
          /* transition */
          transition-all duration-150 ease-out
          /* iOS tap highlight off */
          [-webkit-tap-highlight-color:transparent]
          /* touch-action for snappier response */
          touch-action-manipulation
          select-none
        "
        style={{
          WebkitTapHighlightColor: "transparent",
          touchAction: "manipulation",
        }}
      >
        Add to Cart
      </button>

      {/* Buy Now */}
      <button
        onClick={onBuyNow}
        disabled={totalStock === 0}
        className="
          flex-1
          bg-stone-800 text-white
          text-[12px] tracking-[0.14em] uppercase
          py-4
          disabled:opacity-40 disabled:cursor-not-allowed
          /* hover */
          hover:bg-black
          /* active / tap feedback */
          active:scale-[0.97] active:bg-stone-950
          /* transition */
          transition-all duration-150 ease-out
          [-webkit-tap-highlight-color:transparent]
          select-none
        "
        style={{
          WebkitTapHighlightColor: "transparent",
          touchAction: "manipulation",
        }}
      >
        Buy Now
      </button>

      {/* Wishlist */}
      <button
        onClick={onToggleWishlist}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className="
          relative
          w-14 h-14
          border border-stone-200
          flex items-center justify-center
          bg-white shrink-0
          overflow-hidden
          /* hover */
          hover:border-stone-400
          /* active / tap feedback */
          active:scale-[0.92] active:bg-stone-100
          /* transition */
          transition-all duration-150 ease-out
          [-webkit-tap-highlight-color:transparent]
          select-none
        "
        style={{
          WebkitTapHighlightColor: "transparent",
          touchAction: "manipulation",
        }}
      >
        <Heart
          className={`
            w-4 h-4
            transition-transform duration-200
            ${wishlisted ? "scale-110" : "scale-100"}
          `}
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
  const rows = [
    {
      icon: Truck,
      text: "Free delivery on orders over ৳2,000",
    },
    {
      icon: ArrowRight,
      text: "Delivered within 3–5 business days",
    },
    {
      icon: RotateCcw,
      text: "Easy 7-day returns",
    },
  ];

  return (
    <div className="flex flex-col gap-3 p-4 bg-stone-50">
      {rows.map(({ icon: Icon, text }) => (
        <div
          key={text}
          className="flex items-center gap-3 text-[12px] text-stone-500"
        >
          <Icon className="w-4 h-4 text-stone-400 shrink-0" strokeWidth={1.5} />
          {text}
        </div>
      ))}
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
            className="
              w-full flex items-center justify-between
              py-4
              text-[11px] tracking-[0.12em] uppercase text-stone-700
              /* hover */
              hover:text-stone-900
              /* active / tap feedback */
              active:text-stone-900 active:bg-stone-50
              /* transition */
              transition-all duration-150 ease-out
              [-webkit-tap-highlight-color:transparent]
              select-none
              px-0.5
            "
            style={{
              WebkitTapHighlightColor: "transparent",
              touchAction: "manipulation",
            }}
          >
            {item.title}
            <ChevronDown
              className={`
                w-3.5 h-3.5 text-stone-400
                transition-transform duration-200 ease-out
                ${openKey === item.key ? "rotate-180" : "rotate-0"}
              `}
              strokeWidth={1.5}
            />
          </button>

          {/* Smooth expand/collapse */}
          <div
            className={`
              overflow-hidden
              transition-all duration-200 ease-out
              ${openKey === item.key ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"}
            `}
          >
            <div className="pb-4">{item.content}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
