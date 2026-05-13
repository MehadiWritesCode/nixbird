import { Product, ProductVariant } from "@/lib/queries/products";
import ShareButton from "../SharedButton";
import SizeSelector from "./SizeSelector";
import {
  StockIndicator,
  ProductActions,
  DeliveryInfo,
  ProductAccordion,
} from "./ProductInfoParts";

type Props = {
  product: Product;
  category: Product["categories"];
  // size
  selectedSize: string | null;
  sizes: string[];
  sizeErrorMsg: string;
  getSizeStock: (size: string) => number;
  getCartQty: (size: string, color?: string) => number;
  onSelectSize: (size: string) => void;
  onSizeGuideOpen: () => void;
  // color
  selectedColor: string | null;
  colorsForSize: ProductVariant[];
  onSelectColor: (color: string) => void;
  // stock
  totalStock: number;
  // actions
  wishlisted: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onToggleWishlist: () => void;
  // accordion
  openAccordion: string | null;
  onToggleAccordion: (key: string) => void;
  // computed
  hasDiscount: boolean;
  discountPercent: number | null;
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
}: Props) {
  const accordions = [
    {
      key: "details",
      title: "Product Details",
      content: (
        <p className="text-[13px] text-stone-500 leading-[1.8] tracking-wide">
          {product.description}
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

  return (
    <div className="pt-0 lg:pt-2">
      <p className="text-[10px] tracking-[0.18em] uppercase text-[#c4a882] mb-2">
        {category?.name ?? product.gender}
      </p>
      <h1
        className="text-[32px] lg:text-[38px] font-light text-stone-800 leading-tight mb-4 tracking-wide"
        style={{ fontFamily: "var(--font-cormorant)" }}
      >
        {product.name}
      </h1>

      {/* Price + Share */}
      <div className="flex items-center justify-between mb-5 pb-5 border-b border-stone-200">
        <div className="flex items-center gap-3">
          {hasDiscount ? (
            <>
              <span className="text-[22px] font-medium text-stone-800">
                ৳{product.discount_price!.toLocaleString()}
              </span>
              <span className="text-[16px] text-stone-400 line-through">
                ৳{product.price.toLocaleString()}
              </span>
              <span className="text-[10px] tracking-[0.08em] uppercase bg-stone-800 text-white px-2 py-1">
                -{discountPercent}%
              </span>
            </>
          ) : (
            <span className="text-[22px] font-medium text-stone-800">
              ৳{product.price.toLocaleString()}
            </span>
          )}
        </div>
        <ShareButton
          title={product.name}
          price={product.discount_price ?? product.price}
          slug={product.slug}
        />
      </div>

      {/* Size Selector */}
      <SizeSelector
        sizes={sizes}
        selectedSize={selectedSize}
        sizeErrorMsg={sizeErrorMsg}
        getSizeStock={getSizeStock}
        getCartQty={getCartQty}
        onSelect={onSelectSize}
        onSizeGuideOpen={onSizeGuideOpen}
      />

      {/* Color Selector — size select করলে দেখাবে */}
      {selectedSize && colorsForSize.length > 0 && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] tracking-[0.14em] uppercase text-stone-500">
              Color
              {selectedColor && (
                <span className="ml-2 text-stone-700 normal-case tracking-normal">
                  — {selectedColor}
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
                  className={`relative px-4 py-2 text-[11px] tracking-widest border transition-colors ${
                    isSelected
                      ? "bg-stone-800 text-white border-stone-800"
                      : isOutOfStock
                        ? "bg-stone-50 text-stone-300 border-stone-100 cursor-not-allowed line-through"
                        : "bg-white text-stone-600 border-stone-200 hover:border-stone-400"
                  }`}
                >
                  {variant.color}
                  {!isOutOfStock && (
                    <span className="ml-1.5 text-[9px] opacity-50">
                      ({variant.stock})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Color error — sizeErrorMsg দিয়েই handle হচ্ছে */}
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
