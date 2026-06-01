import { Product, ProductVariant } from "@/lib/queries/products";
import ShareButton from "../ui/SharedButton";
import SizeSelector from "./SizeSelector";
import dynamic from "next/dynamic";
import {
  StockIndicator,
  ProductActions,
  DeliveryInfo,
  ProductAccordion,
} from "./ProductInfoParts";

const ReactMarkdown = dynamic(() => import("react-markdown"), {
  ssr: false,
  loading: () => (
    <p className="text-[13px] text-stone-400 italic animate-pulse">
      Loading details...
    </p>
  ),
});

type Props = {
  product: Product;
  category: Product["categories"];
  selectedSize: string | null;
  sizes: string[];
  sizeErrorMsg: string;
  getSizeStock: (size: string) => number;
  getCartQty: (size: string, color?: string) => number;
  onSelectSize: (size: string) => void;
  onSizeGuideOpen: () => void;
  selectedColor: string | null;
  colorsForSize: ProductVariant[];
  onSelectColor: (color: string) => void;
  totalStock: number;
  wishlisted: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onToggleWishlist: () => void;
  openAccordion: string | null;
  onToggleAccordion: (key: string) => void;
  hasDiscount: boolean;
  discountPercent: number | null;
  canonicalUrl?: string;
};

export default function ProductInfo({
  product,
  category,
  selectedSize,
  sizes,
  sizeErrorMsg,
  getSizeStock,
  getCartQty,
  onSelectSize,
  onSizeGuideOpen,
  selectedColor,
  colorsForSize,
  onSelectColor,
  totalStock,
  wishlisted,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  openAccordion,
  onToggleAccordion,
  hasDiscount,
  discountPercent,
  canonicalUrl,
}: Props) {
  const accordions = [
    {
      key: "details",
      title: "Product Details",
      content: product.description ? (
        <div className="text-[13px] text-stone-500 leading-[1.8] tracking-wide prose prose-sm max-w-none prose-p:text-stone-500 prose-li:text-stone-500 prose-headings:text-stone-700 prose-headings:font-medium prose-headings:tracking-wide">
          <ReactMarkdown>{product.description}</ReactMarkdown>
        </div>
      ) : (
        <p className="text-[13px] text-stone-500 italic">
          No description available.
        </p>
      ),
    },
    {
      key: "care",
      title: "Care Instructions",
      content: (
        <ul className="flex flex-col gap-1.5">
          {[
            "Machine wash cold",
            "Do not bleach",
            "Tumble dry low",
            "Iron on low heat",
          ].map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-[13px] text-stone-500"
            >
              <span className="text-stone-300">—</span> {item}
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "shipping",
      title: "Shipping & Returns",
      content: (
        <div className="flex flex-col gap-2 text-[13px] text-stone-500">
          <p>
            Free delivery on orders over ৳2,000. Standard delivery 3–5 business
            days.
          </p>
          <p>Easy 7-day returns on unworn items with tags attached.</p>
        </div>
      ),
    },
  ];

  const categoryLabel =
    category?.name?.trim() || category?.gender?.trim() || null;

  // Find color_hex for the currently selected color
  const selectedColorHex =
    colorsForSize.find((v) => v.color === selectedColor)?.color_hex ?? null;

  return (
    <div className="pt-0 lg:pt-2">
      {categoryLabel && (
        <p className="text-[10px] tracking-[0.18em] uppercase text-[#c4a882] mb-2">
          {categoryLabel}
        </p>
      )}

      <h1
        className="text-[28px] sm:text-[32px] lg:text-[38px] font-light text-stone-800 leading-tight mb-4 tracking-wide break-words hyphens-auto"
        style={{ fontFamily: "var(--font-cormorant)" }}
      >
        {product.name}
      </h1>

      <div className="flex items-start justify-between gap-x-3 gap-y-2 flex-wrap mb-5 pb-5 border-b border-stone-200">
        <div className="flex items-center flex-wrap gap-x-3 gap-y-1">
          {hasDiscount ? (
            <>
              <span className="text-[22px] font-medium text-stone-800">
                ৳{product.discount_price!.toLocaleString()}
              </span>
              <span className="text-[16px] text-stone-400 line-through">
                ৳{product.price.toLocaleString()}
              </span>
              {discountPercent != null && discountPercent > 0 && (
                <span className="text-[10px] tracking-[0.08em] uppercase bg-stone-800 text-white px-2 py-1 whitespace-nowrap">
                  -{discountPercent}%
                </span>
              )}
            </>
          ) : (
            <span className="text-[22px] font-medium text-stone-800">
              ৳{product.price.toLocaleString()}
            </span>
          )}
        </div>

        <div className="flex-shrink-0">
          <ShareButton
            title={product.name}
            price={product.discount_price ?? product.price}
            slug={product.slug}
            canonicalUrl={canonicalUrl}
          />
        </div>
      </div>

      <SizeSelector
        sizes={sizes}
        selectedSize={selectedSize}
        sizeErrorMsg={sizeErrorMsg}
        getSizeStock={getSizeStock}
        getCartQty={getCartQty}
        onSelect={onSelectSize}
        onSizeGuideOpen={onSizeGuideOpen}
      />

      {selectedSize && colorsForSize.length > 0 && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-3">
            {/* Color label with swatch for selected color */}
            <p className="text-[10px] tracking-[0.14em] uppercase text-stone-500 flex items-center gap-1.5">
              Color
              {selectedColor && (
                <span className="ml-2 text-stone-700 normal-case tracking-normal font-medium flex items-center gap-1.5">
                  —
                  {selectedColorHex && (
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full border border-stone-300 shrink-0"
                      style={{ backgroundColor: selectedColorHex }}
                    />
                  )}
                  {selectedColor}
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {colorsForSize.map((variant) => {
              const isSelected = selectedColor === variant.color;
              const isOutOfStock = variant.stock === 0;

              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => !isOutOfStock && onSelectColor(variant.color)}
                  disabled={isOutOfStock}
                  aria-pressed={isSelected}
                  aria-label={`${variant.color}${isOutOfStock ? " — out of stock" : ` — ${variant.stock} in stock`}`}
                  className={[
                    "relative px-4 py-2 min-h-[44px] text-[11px] tracking-widest uppercase border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-1 flex items-center gap-2",
                    isSelected
                      ? "bg-stone-800 text-white border-stone-800"
                      : isOutOfStock
                        ? "bg-stone-50 text-stone-300 border-stone-100 cursor-not-allowed line-through"
                        : "bg-white text-stone-600 border-stone-200 hover:border-stone-400 active:bg-stone-50",
                  ].join(" ")}
                >
                  {/* Color swatch dot */}
                  {variant.color_hex && (
                    <span
                      className={`w-3 h-3 rounded-full shrink-0 border ${
                        isSelected ? "border-white/40" : "border-stone-300"
                      } ${isOutOfStock ? "opacity-40" : ""}`}
                      style={{ backgroundColor: variant.color_hex }}
                    />
                  )}

                  {variant.color}

                  {!isOutOfStock && (
                    <span className="ml-0.5 text-[9px] opacity-50 normal-case">
                      ({variant.stock})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <StockIndicator totalStock={totalStock} />

      <ProductActions
        totalStock={totalStock}
        wishlisted={wishlisted}
        onAddToCart={onAddToCart}
        onBuyNow={onBuyNow}
        onToggleWishlist={onToggleWishlist}
      />

      <ProductAccordion
        items={accordions}
        openKey={openAccordion}
        onToggle={onToggleAccordion}
      />

      <DeliveryInfo />
    </div>
  );
}
