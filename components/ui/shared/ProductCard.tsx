"use client";

import { useState, useMemo, useCallback, useId, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Plus, Minus, ShoppingBag, X, ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { Product } from "@/types/product";
import DrawerTransition from "@/components/ui/shared/DrawerTransition";

// ─── Constants ────────────────────────────────────────────────────────────────

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];
const MAX_SWATCHES = 4;

const COLOR_MAP: Record<string, string> = {
  black: "#1a1a1a",
  white: "#f5f5f5",
  red: "#e53e3e",
  blue: "#3182ce",
  navy: "#1a365d",
  "navy blue": "#1a365d",
  green: "#38a169",
  "dark green": "#276749",
  yellow: "#d69e2e",
  orange: "#dd6b20",
  pink: "#d53f8c",
  purple: "#805ad5",
  grey: "#718096",
  gray: "#718096",
  brown: "#744210",
  beige: "#d4b483",
  cream: "#fdf6e3",
  maroon: "#742a2a",
  olive: "#6b7c3a",
  teal: "#2c7a7b",
  cyan: "#0987a0",
};

function resolveColor(color: string): string {
  if (!color) return "#a0aec0";
  const lower = color.toLowerCase().trim();
  if (COLOR_MAP[lower]) return COLOR_MAP[lower];
  if (/^#[0-9a-f]{3,8}$/i.test(lower) || /^(rgb|hsl)/.test(lower)) return color;
  return "#a0aec0";
}

function useDrawerWidth(): number | string {
  const [width, setWidth] = useState<number | string>(390);
  useEffect(() => {
    const update = () => setWidth(window.innerWidth < 640 ? "100vw" : 390);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return width;
}

function getUniqueSizes(product: Product): string[] {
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

function getUniqueColors(product: Product): string[] {
  const seen = new Set<string>();
  const colors: string[] = [];
  for (const v of product.product_variants ?? []) {
    if (v.stock > 0 && !seen.has(v.color.toLowerCase())) {
      seen.add(v.color.toLowerCase());
      colors.push(v.color);
    }
  }
  return colors;
}

function getColorsForSize(product: Product, size: string) {
  return (product.product_variants ?? []).filter((v) => v.size === size);
}

function getSizeStock(product: Product, size: string): number {
  return (product.product_variants ?? [])
    .filter((v) => v.size === size)
    .reduce((s, v) => s + v.stock, 0);
}

// ─── Drawer Content ───────────────────────────────────────────────────────────

type ActionDrawerContentProps = {
  product: Product;
  hasDiscount: boolean;
  discountPercent: number | null;
  departmentSlug: string;
  gender: string;
  titleId: string;
  handleClose: () => void;
};

function ActionDrawerContent({
  product,
  hasDiscount,
  discountPercent,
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
  const { addItem, items } = useCartStore();
  const { addItem: addWishlist, removeItem, isWishlisted } = useWishlistStore();

  const isWishlistedNow = isWishlisted(product.id);
  const sizes = useMemo(() => getUniqueSizes(product), [product]);
  const colorsForSize = useMemo(
    () => (selectedSize ? getColorsForSize(product, selectedSize) : []),
    [product, selectedSize],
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
        image: (product.images ?? [])[0] ?? "",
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
  ]);

  const handleToggleWishlist = useCallback(() => {
    if (isWishlistedNow) {
      removeItem(product.id);
    } else {
      addWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images?.[0] ?? "",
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
  ]);

  const productHref = ROUTES.product(
    departmentSlug,
    gender,
    product.categories?.slug ?? "uncategorized",
    product.slug,
  );

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Swipe hint — mobile */}
      <div className="flex justify-center pt-3 pb-1 sm:hidden shrink-0">
        <div className="w-9 h-[3px] rounded-full bg-black/10" />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-black/10 shrink-0">
        <h2
          id={titleId}
          className="text-[18px] font-normal text-black leading-none"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Select Options
        </h2>
        <button
          onClick={handleClose}
          aria-label="Close"
          className="w-10 h-10 flex items-center justify-center text-black hover:bg-black/5 active:scale-90 transition-all duration-150 rounded-sm"
        >
          <X size={20} strokeWidth={2} />
        </button>
      </div>

      {/* Product summary */}
      <div className="flex gap-4 px-6 py-4 border-b border-black/10 shrink-0">
        {product.images?.[0] && (
          <div className="relative w-[72px] h-[90px] shrink-0 bg-black/5 overflow-hidden">
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover"
              sizes="72px"
            />
          </div>
        )}
        <div className="flex-1 min-w-0 flex flex-col justify-center gap-1.5">
          <p className="text-[11px] tracking-[0.12em] uppercase text-black/50">
            {product.categories?.name ?? ""}
          </p>
          <p className="text-[14px] font-medium text-black leading-snug line-clamp-2">
            {product.name}
          </p>
          <div className="flex items-center gap-2">
            {hasDiscount ? (
              <>
                <span className="text-[14px] font-semibold text-black tabular-nums">
                  ৳{product.discount_price!.toLocaleString()}
                </span>
                <span className="text-[12px] text-red-500 line-through tabular-nums">
                  ৳{product.price.toLocaleString()}
                </span>
                {discountPercent && (
                  <span className="text-[9px] tracking-[0.06em] uppercase bg-black text-white px-1.5 py-0.5">
                    -{discountPercent}%
                  </span>
                )}
              </>
            ) : (
              <span className="text-[14px] font-semibold text-black tabular-nums">
                ৳{product.price.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="px-6 py-5 space-y-6">
          {/* Size */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] tracking-[0.14em] uppercase text-black font-medium">
                Size
              </p>
              {selectedSize && (
                <span className="text-[11px] text-black/60">
                  {selectedSize}
                </span>
              )}
            </div>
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
                    className={[
                      "min-w-[44px] px-3 py-2 text-[12px] font-medium border transition-all duration-150",
                      isSelected
                        ? "bg-black text-white border-black"
                        : outOfStock
                          ? "border-black/15 text-black/25 cursor-not-allowed line-through"
                          : "border-black/20 text-black hover:border-black active:bg-black/5 active:scale-[0.97]",
                    ].join(" ")}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] tracking-[0.14em] uppercase text-black font-medium">
                Color
              </p>
              {selectedColor && (
                <span className="text-[11px] text-black/60">
                  {selectedColor}
                </span>
              )}
            </div>
            {!selectedSize ? (
              <p className="text-[12px] text-black/40">Select a size first</p>
            ) : colorsForSize.length === 0 ? (
              <p className="text-[12px] text-black/40">No colors available</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {colorsForSize.map((variant) => {
                  const isSelected = selectedColor === variant.color;
                  const outOfStock = variant.stock === 0;
                  return (
                    <button
                      key={variant.id}
                      disabled={outOfStock}
                      onClick={() => handleColorChange(variant.color)}
                      title={variant.color}
                      className={[
                        "flex items-center gap-2 px-3 py-2 border text-[12px] font-medium transition-all duration-150",
                        isSelected
                          ? "border-black bg-black/5 text-black"
                          : outOfStock
                            ? "border-black/15 text-black/25 cursor-not-allowed"
                            : "border-black/20 text-black hover:border-black active:bg-black/5 active:scale-[0.97]",
                      ].join(" ")}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: resolveColor(variant.color) }}
                      />
                      <span className={outOfStock ? "line-through" : ""}>
                        {variant.color}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quantity */}
          {selectedSize &&
            selectedColor &&
            selectedVariant &&
            selectedVariant.stock > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-black font-medium">
                    Quantity
                  </p>
                  {selectedVariant.stock <= 5 && (
                    <span className="text-[11px] text-amber-600 font-medium">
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
                    className="w-9 h-9 flex items-center justify-center text-black hover:bg-black/5 active:bg-black/10 disabled:text-black/20 disabled:cursor-not-allowed transition-all"
                    aria-label="Decrease"
                  >
                    <Minus size={11} strokeWidth={2} />
                  </button>
                  <span className="w-9 h-9 flex items-center justify-center text-[13px] font-semibold text-black border-x border-black/20 tabular-nums select-none">
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity((q) => Math.min(maxAllowed, q + 1))
                    }
                    disabled={quantity >= maxAllowed}
                    className="w-9 h-9 flex items-center justify-center text-black hover:bg-black/5 active:bg-black/10 disabled:text-black/20 disabled:cursor-not-allowed transition-all"
                    aria-label="Increase"
                  >
                    <Plus size={11} strokeWidth={2} />
                  </button>
                </div>
              </div>
            )}

          {/* Error */}
          {errorMsg && (
            <p className="text-[11px] text-red-500 font-medium">{errorMsg}</p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 pt-4 pb-6 border-t border-black/10 shrink-0 space-y-3">
        <button
          onClick={handleAddToCart}
          className={[
            "w-full py-4 text-[11px] tracking-[0.2em] uppercase font-semibold transition-all duration-150 flex items-center justify-center gap-2",
            added
              ? "bg-black/40 text-white cursor-default"
              : "bg-black hover:bg-black/85 active:scale-[0.99] text-white",
          ].join(" ")}
        >
          {added ? (
            "Added ✓"
          ) : (
            <>
              <ShoppingBag size={13} strokeWidth={2} />
              Add to Cart
            </>
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleWishlist}
            className="flex-1 py-3 border border-black/20 hover:border-black text-black text-[10px] tracking-[0.16em] uppercase font-medium active:bg-black/5 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-1.5"
          >
            <Heart
              size={12}
              strokeWidth={2}
              fill={isWishlistedNow ? "currentColor" : "none"}
            />
            {isWishlistedNow ? "Wishlisted" : "Wishlist"}
          </button>
          <Link
            href={productHref}
            onClick={handleClose}
            className="flex-1 py-3 border border-black/20 hover:border-black text-black text-[10px] tracking-[0.16em] uppercase font-medium active:bg-black/5 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-1"
          >
            Details
            <ArrowRight size={11} strokeWidth={2} />
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────

export default function ProductCard({ product }: { product: Product }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const titleId = useId();
  const drawerWidth = useDrawerWidth();

  const category = product.categories;
  const departmentSlug = category?.departments?.slug ?? "clothing";
  const gender = category?.gender || "men";

  const href = ROUTES.product(
    departmentSlug,
    gender,
    category?.slug ?? "uncategorized",
    product.slug,
  );

  const hasDiscount =
    product.discount_price !== null && product.discount_price < product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.discount_price!) / product.price) * 100,
      )
    : null;

  const openDrawer = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDrawerOpen(true);
  };

  const colors = getUniqueColors(product);
  const showColors = colors.slice(0, MAX_SWATCHES);
  const extraColors =
    colors.length > MAX_SWATCHES ? colors.length - MAX_SWATCHES : 0;

  return (
    <>
      <Link href={href} className="group block">
        {/* ── Image ── */}
        <div className="relative aspect-[3/4] bg-stone-100 overflow-hidden">
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className={[
                "object-cover transition-opacity duration-500",
                product.images[1] ? "group-hover:opacity-0" : "",
              ].join(" ")}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-stone-100">
              <span className="text-[11px] tracking-[0.2em] uppercase text-stone-300">
                Nixbird
              </span>
            </div>
          )}
          {product.images?.[1] && (
            <Image
              src={product.images[1]}
              alt={`${product.name} alternate view`}
              fill
              className="object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          )}

          {/* Quick action button */}
          <div
            className={[
              "absolute bottom-0 left-0 right-0 z-10",
              "flex items-end justify-end px-3 pb-2.5 pt-8",
              "bg-gradient-to-t from-black/20 to-transparent",
              "opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300",
            ].join(" ")}
          >
            <button
              onClick={openDrawer}
              style={{ WebkitTapHighlightColor: "transparent" }}
              className="w-8 h-8 rounded-full border border-stone-200 bg-white flex items-center justify-center shrink-0 hover:border-stone-400 active:scale-90 active:bg-stone-100 transition-all duration-150"
              aria-label="Quick actions"
            >
              <Plus className="w-4 h-4 text-stone-900" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* ── Info ── */}
        <div className="pt-3 pb-4 space-y-1 px-2">
          <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400">
            {category?.name ?? ""}
          </p>
          <p className="text-[13px] text-stone-800 tracking-wide group-hover:text-stone-400 transition-colors duration-200 line-clamp-1 leading-snug">
            {product.name}
          </p>
          <div className="flex items-center gap-1.5 pt-0.5">
            {hasDiscount ? (
              <>
                <span className="text-[13px] font-medium text-stone-800">
                  ৳{product.discount_price!.toLocaleString()}
                </span>
                <span className="text-[11px] text-red-500 line-through">
                  ৳{product.price.toLocaleString()}
                </span>
                {discountPercent && (
                  <span className="text-[9px] tracking-[0.06em] bg-black text-white px-1.5 py-0.5">
                    -{discountPercent}%
                  </span>
                )}
              </>
            ) : (
              <span className="text-[13px] font-medium text-stone-800">
                ৳{product.price.toLocaleString()}
              </span>
            )}
          </div>
          {showColors.length > 0 && (
            <div className="flex items-center gap-1.5 pt-1.5">
              {showColors.map((color) => (
                <span
                  key={color}
                  title={color}
                  className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                  style={{ backgroundColor: resolveColor(color) }}
                />
              ))}
              {extraColors > 0 && (
                <span className="text-[10px] text-stone-400 leading-none">
                  +{extraColors}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>

      <DrawerTransition
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        side="right"
        width={drawerWidth}
        zIndex={50}
        backdropColor="rgba(0,0,0,0.35)"
        animationDuration={400}
        labelledById={titleId}
        drawerStyle={{ maxWidth: "100%" }}
      >
        {({ handleClose }) => (
          <ActionDrawerContent
            product={product}
            hasDiscount={hasDiscount}
            discountPercent={discountPercent}
            departmentSlug={departmentSlug}
            gender={gender}
            titleId={titleId}
            handleClose={handleClose}
          />
        )}
      </DrawerTransition>
    </>
  );
}
