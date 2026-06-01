"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Plus, Minus, ShoppingBag, X, ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { Product } from "@/types/product";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

function resolveSwatchColor(color_hex: string | null, color: string): string {
  if (color_hex) return color_hex;

  return "";
}

export function getUniqueSizes(product: Product): string[] {
  const seen = new Set<string>();
  const sizes: string[] = [];
  for (const v of product.product_variants ?? []) {
    if (!seen.has(v.size)) {
      seen.add(v.size);
      sizes.push(v.size);
    }
  }
  return sizes.sort((a, b) => {
    const ai = SIZE_ORDER.indexOf(a),
      bi = SIZE_ORDER.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
}

export function getColorsForSize(product: Product, size: string) {
  return (product.product_variants ?? []).filter((v) => v.size === size);
}

export function getSizeStock(product: Product, size: string): number {
  return (product.product_variants ?? [])
    .filter((v) => v.size === size)
    .reduce((s, v) => s + v.stock, 0);
}

// color swatch — hex থাকলে color, না থাকলে initials
function ColorSwatch({
  color,
  color_hex,
  size = 30,
  isSelected = false,
  outOfStock = false,
  onClick,
  disabled,
  dimmed = false,
}: {
  color: string;
  color_hex: string | null;
  size?: number;
  isSelected?: boolean;
  outOfStock?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  dimmed?: boolean;
}) {
  const hex = color_hex || null;
  const initials = color.trim().slice(0, 2).toUpperCase();

  const baseStyle: React.CSSProperties = {
    width: size,
    height: size,
    opacity: dimmed ? 0.35 : outOfStock ? 0.3 : 1,
    outline: isSelected ? "2px solid #000" : "2px solid transparent",
    outlineOffset: "2px",
    flexShrink: 0,
  };

  const inner = hex ? (
    <span
      className="w-full h-full rounded-full block"
      style={{ backgroundColor: hex }}
    />
  ) : (
    <span className="w-full h-full rounded-full border border-black/20 bg-stone-100 flex items-center justify-center">
      <span className="text-[8px] text-black/50 font-medium leading-none">
        {initials}
      </span>
    </span>
  );

  if (!onClick) {
    return (
      <span
        title={color}
        className="rounded-full inline-flex"
        style={baseStyle}
      >
        {inner}
      </span>
    );
  }

  return (
    <button
      disabled={disabled}
      onClick={onClick}
      title={color}
      aria-label={color}
      className="relative rounded-full transition-all duration-150 inline-flex"
      style={baseStyle}
    >
      {inner}
      {outOfStock && (
        <span className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-full">
          <span className="w-full h-px bg-black/40 rotate-45 block" />
        </span>
      )}
    </button>
  );
}

export type ActionDrawerContentProps = {
  product: Product;
  hasDiscount: boolean;
  departmentSlug: string;
  gender: string;
  titleId: string;
  handleClose: () => void;
};

export default function ActionDrawerContent({
  product,
  hasDiscount,
  departmentSlug,
  gender,
  titleId,
  handleClose,
}: ActionDrawerContentProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [errorMsg, setErrorMsg] = useState("");
  const [added, setAdded] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const touchStartX = useRef<number>(0);

  const { addItem, items } = useCartStore();
  const { addItem: addWishlist, removeItem, isWishlisted } = useWishlistStore();

  const isWishlistedNow = isWishlisted(product.id);
  const sizes = useMemo(() => getUniqueSizes(product), [product]);
  const images = product.images ?? [];

  const colorsForSize = useMemo(
    () => (selectedSize ? getColorsForSize(product, selectedSize) : []),
    [product, selectedSize],
  );

  const allUniqueColors = useMemo(
    () =>
      Array.from(
        new Map(
          (product.product_variants ?? []).map((v) => [
            v.color.toLowerCase(),
            v,
          ]),
        ).values(),
      ),
    [product],
  );

  const selectedVariant = useMemo(() => {
    if (!selectedSize || !selectedColor) return null;
    return (
      (product.product_variants ?? []).find(
        (v) => v.size === selectedSize && v.color === selectedColor,
      ) ?? null
    );
  }, [product, selectedSize, selectedColor]);

  const getCartQty = useCallback(
    (size: string, color: string) =>
      items
        .filter(
          (i) => i.id === product.id && i.size === size && i.color === color,
        )
        .reduce((s, i) => s + i.quantity, 0),
    [items, product.id],
  );

  const maxAllowed = useMemo(() => {
    if (!selectedVariant) return 10;
    const inCart = getCartQty(selectedSize!, selectedColor!);
    return Math.max(0, Math.min(selectedVariant.stock - inCart, 10));
  }, [selectedVariant, selectedSize, selectedColor, getCartQty]);

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    setSelectedColor(null);
    setQuantity(1);
    setErrorMsg("");
  };

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    setQuantity(1);
    setErrorMsg("");
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(""), 2500);
  };

  const handleAddToCart = useCallback(() => {
    if (!selectedSize) return showError("Please select a size");
    if (!selectedColor) return showError("Please select a color");
    if (maxAllowed === 0) {
      const inCart = getCartQty(selectedSize, selectedColor);
      return showError(
        selectedVariant?.stock === 0
          ? "Out of stock"
          : `Only ${selectedVariant?.stock} left — you have ${inCart} in your cart`,
      );
    }
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: product.discount_price ?? product.price,
        image: images[0] ?? "",
        size: selectedSize,
        color: selectedColor,
        department: departmentSlug,
        gender,
        category: product.categories?.slug ?? "",
        slug: product.slug,
        maxQty: selectedVariant?.stock ?? 1,
        variantId: selectedVariant?.id ?? "",
      });
    }
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      handleClose();
    }, 900);
  }, [
    selectedSize,
    selectedColor,
    selectedVariant,
    quantity,
    maxAllowed,
    product,
    addItem,
    departmentSlug,
    gender,
    getCartQty,
    handleClose,
    images,
  ]);

  const handleToggleWishlist = useCallback(() => {
    if (isWishlistedNow) {
      removeItem(product.id);
    } else {
      addWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: images[0] ?? "",
        department: departmentSlug,
        gender,
        category: product.categories?.slug ?? "",
        slug: product.slug,
      });
    }
    setTimeout(() => handleClose(), 600);
  }, [
    isWishlistedNow,
    product,
    addWishlist,
    removeItem,
    departmentSlug,
    gender,
    handleClose,
    images,
  ]);

  const productHref = ROUTES.product(
    departmentSlug,
    gender,
    product.categories?.slug ?? "uncategorized",
    product.slug,
  );

  const prevImage = () =>
    setActiveImageIndex((i) => (i > 0 ? i - 1 : images.length - 1));
  const nextImage = () =>
    setActiveImageIndex((i) => (i < images.length - 1 ? i + 1 : 0));

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.changedTouches[0].screenX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 40) diff > 0 ? nextImage() : prevImage();
  };

  const discountPct = hasDiscount
    ? Math.round(
        ((product.price - product.discount_price!) / product.price) * 100,
      )
    : 0;

  return (
    <div className="flex flex-col md:flex-row w-full h-full bg-white overflow-y-auto md:overflow-hidden">
      {/* IMAGE COLUMN */}
      <div className="relative shrink-0 w-full md:flex-1 md:h-full md:overflow-y-auto md:overscroll-contain [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {images.length > 0 ? (
          <>
            <div className="hidden md:block">
              {images.map((src, idx) => (
                <div
                  key={idx}
                  className="relative w-full aspect-[3/4] bg-stone-50"
                >
                  <Image
                    src={src}
                    alt={`${product.name} ${idx + 1}`}
                    fill
                    className="object-cover"
                    sizes="50vw"
                    priority={idx === 0}
                  />
                </div>
              ))}
            </div>

            <div
              className="relative w-full aspect-[3/4] bg-stone-50 md:hidden"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <Image
                src={images[activeImageIndex]}
                alt={product.name}
                fill
                className="object-cover select-none"
                sizes="100vw"
                priority
                draggable={false}
              />
              {images.length > 1 && (
                <span className="absolute bottom-3 left-3 bg-black/50 text-white text-[11px] px-2 py-1 tracking-wide">
                  {activeImageIndex + 1} / {images.length}
                </span>
              )}
              {images.length > 1 && (
                <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`Image ${idx + 1}`}
                      className={[
                        "w-1.5 h-1.5 rounded-full transition-all duration-200",
                        idx === activeImageIndex
                          ? "bg-white scale-125"
                          : "bg-white/50",
                      ].join(" ")}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="w-full aspect-[3/4] bg-stone-50 flex items-center justify-center">
            <span className="text-[11px] tracking-[0.2em] uppercase text-stone-300">
              No Image
            </span>
          </div>
        )}

        <button
          onClick={handleToggleWishlist}
          aria-label={
            isWishlistedNow ? "Remove from wishlist" : "Add to wishlist"
          }
          className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-white border border-black/12 transition-all duration-150 active:scale-90 z-10"
        >
          <Heart
            size={15}
            strokeWidth={1.5}
            className="text-black"
            fill={isWishlistedNow ? "currentColor" : "none"}
          />
        </button>
      </div>

      {/* OPTIONS COLUMN */}
      <div className="flex flex-col w-full md:w-[420px] md:h-full md:border-l md:border-black/8">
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
              onClick={handleClose}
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
            {/* SIZE */}
            <div>
              <p
                className="text-[12px] tracking-[0.12em] uppercase text-black mb-3"
                style={{ fontWeight: 400 }}
              >
                Size
              </p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const stock = getSizeStock(product, size);
                  const isSelected = selectedSize === size;
                  const outOfStock = stock === 0;
                  return (
                    <button
                      key={size}
                      disabled={outOfStock}
                      onClick={() => handleSizeChange(size)}
                      className="transition-all duration-150"
                      style={{
                        minWidth: 52,
                        height: 44,
                        padding: "0 12px",
                        fontSize: 14,
                        fontWeight: 400,
                        letterSpacing: "0.01em",
                        border: isSelected
                          ? "1.5px solid #000"
                          : "1px solid rgba(0,0,0,0.2)",
                        background: isSelected ? "#000" : "#fff",
                        color: isSelected
                          ? "#fff"
                          : outOfStock
                            ? "rgba(0,0,0,0.2)"
                            : "#000",
                        cursor: outOfStock ? "not-allowed" : "pointer",
                        textDecoration: outOfStock ? "line-through" : "none",
                      }}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* COLOR */}
            <div>
              <p
                className="text-[12px] tracking-[0.12em] uppercase text-black mb-1"
                style={{ fontWeight: 400 }}
              >
                Color
                {selectedColor && (
                  <span className="ml-2 normal-case tracking-normal text-black/50">
                    {selectedColor}
                  </span>
                )}
              </p>

              {!selectedSize ? (
                <div className="flex flex-wrap gap-2 mt-3">
                  {allUniqueColors.map((variant) => (
                    <ColorSwatch
                      key={variant.color}
                      color={variant.color}
                      color_hex={variant.color_hex}
                      dimmed
                    />
                  ))}
                  <p className="w-full text-[12px] text-black/40 mt-1">
                    Select a size first
                  </p>
                </div>
              ) : colorsForSize.length === 0 ? (
                <p className="text-[12px] text-black/40 mt-3">
                  No colors available
                </p>
              ) : (
                <div className="flex flex-wrap gap-2 mt-3">
                  {colorsForSize.map((variant) => (
                    <ColorSwatch
                      key={variant.id}
                      color={variant.color}
                      color_hex={variant.color_hex}
                      isSelected={selectedColor === variant.color}
                      outOfStock={variant.stock === 0}
                      disabled={variant.stock === 0}
                      onClick={() => handleColorChange(variant.color)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* QUANTITY */}
            {selectedSize &&
              selectedColor &&
              selectedVariant &&
              selectedVariant.stock > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p
                      className="text-[12px] tracking-[0.12em] uppercase text-black"
                      style={{ fontWeight: 400 }}
                    >
                      Qty
                    </p>
                    {selectedVariant.stock <= 5 && (
                      <span className="text-[12px] text-black/50">
                        Only {selectedVariant.stock} left
                      </span>
                    )}
                  </div>
                  <div
                    className="inline-flex items-center border border-black/20"
                    role="group"
                    aria-label="Quantity"
                  >
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-11 h-11 flex items-center justify-center text-black hover:bg-black/5 disabled:text-black/20 disabled:cursor-not-allowed transition-all"
                      aria-label="Decrease"
                    >
                      <Minus size={12} strokeWidth={1.5} />
                    </button>
                    <span className="w-11 h-11 flex items-center justify-center text-[14px] text-black border-x border-black/20 tabular-nums select-none">
                      {quantity}
                    </span>
                    <button
                      onClick={() =>
                        setQuantity((q) => Math.min(maxAllowed, q + 1))
                      }
                      disabled={quantity >= maxAllowed}
                      className="w-11 h-11 flex items-center justify-center text-black hover:bg-black/5 disabled:text-black/20 disabled:cursor-not-allowed transition-all"
                      aria-label="Increase"
                    >
                      <Plus size={12} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              )}

            {errorMsg && <p className="text-[12px] text-red-500">{errorMsg}</p>}
          </div>
        </div>

        {/* CTA */}
        <div className="md:shrink-0 px-6 pt-4 pb-6 border-t border-black/8 bg-white space-y-3">
          <button
            onClick={handleAddToCart}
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
            onClick={handleClose}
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
    </div>
  );
}
