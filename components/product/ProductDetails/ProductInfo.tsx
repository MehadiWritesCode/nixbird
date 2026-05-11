import { Product } from "@/lib/queries/products";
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
  sizeErrorMsg: string;
  getSizeStock: (size: string) => number;
  getCartQty: (size: string) => number;
  onSelectSize: (size: string) => void;
  onSizeGuideOpen: () => void;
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
  sizeErrorMsg,
  getSizeStock,
  getCartQty,
  onSelectSize,
  onSizeGuideOpen,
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

  const sizes =
    product.sizes && product.sizes.length > 0
      ? product.sizes
      : ["S", "M", "L", "XL", "XXL"];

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

      <SizeSelector
        sizes={sizes}
        selectedSize={selectedSize}
        sizeErrorMsg={sizeErrorMsg}
        getSizeStock={getSizeStock}
        getCartQty={getCartQty}
        onSelect={onSelectSize}
        onSizeGuideOpen={onSizeGuideOpen}
      />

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
