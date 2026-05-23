"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useWishlistStore } from "@/store/wishlistStore";
import { Product } from "@/lib/queries/products";

function getUniqueColors(product: Product): string[] {
  const variants = product.product_variants ?? [];
  const seen = new Set<string>();
  const colors: string[] = [];
  for (const v of variants) {
    if (v.stock > 0 && !seen.has(v.color.toLowerCase())) {
      seen.add(v.color.toLowerCase());
      colors.push(v.color);
    }
  }
  return colors;
}

function toSwatchColor(color: string): string {
  return color;
}

const MAX_SWATCHES = 4;

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, removeItem, isWishlisted } = useWishlistStore();

  const category = product.categories;
  const wishlisted = isWishlisted(product.id);

  const departmentSlug = category?.departments?.slug ?? "clothing";
  // Fix: gender কখনো empty string হবে না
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

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (wishlisted) {
      removeItem(product.id);
    } else {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images?.[0] ?? "",
        department: departmentSlug,
        gender,
        category: category?.slug ?? "",
        slug: product.slug,
      });
    }
  };

  const colors = getUniqueColors(product);
  const showColors = colors.slice(0, MAX_SWATCHES);
  const extraColors =
    colors.length > MAX_SWATCHES ? colors.length - MAX_SWATCHES : 0;

  return (
    <Link href={href} className="group block">
      {/* Image */}
      <div className="relative aspect-[3/4] bg-stone-100 overflow-hidden">
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-stone-100">
            <span
              className="text-[11px] tracking-[0.2em] uppercase text-stone-300"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              Nixbird
            </span>
          </div>
        )}

        {/* Badges */}
        {discountPercent && (
          <span className="absolute top-2.5 left-2.5 bg-black text-white text-[9px] tracking-[0.08em] uppercase px-2 py-1">
            -{discountPercent}%
          </span>
        )}
        {!discountPercent && product.is_featured && (
          <span className="absolute top-2.5 left-2.5 bg-[#c4a882] text-white text-[9px] tracking-[0.08em] uppercase px-2 py-1">
            New
          </span>
        )}

        {/* Wishlist */}
        <button
          onClick={toggleWishlist}
          className="absolute top-2.5 right-2.5 bg-white w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm"
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            className="w-3.5 h-3.5"
            strokeWidth={1.5}
            fill={wishlisted ? "#0a0a0a" : "none"}
            stroke="#0a0a0a"
          />
        </button>
      </div>

      {/* Info */}
      <div className="p-3 lg:p-4 space-y-0.5">
        <p className="text-[10px] tracking-[0.12em] uppercase text-stone-400">
          {category?.name ?? "Men"}
        </p>

        {/* Name + Price row */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between lg:gap-3 pt-0.5">
          <p className="text-[13px] text-stone-800 tracking-wide group-hover:text-stone-400 transition-colors duration-200 line-clamp-1 min-w-0">
            {product.name}
          </p>
          <div className="flex items-center gap-1.5 shrink-0 mt-0.5 lg:mt-0">
            {hasDiscount ? (
              <>
                <span className="text-[13px] font-medium text-stone-800">
                  ৳{product.discount_price!.toLocaleString()}
                </span>
                <span className="text-[11px] text-stone-400 line-through">
                  ৳{product.price.toLocaleString()}
                </span>
              </>
            ) : (
              <span className="text-[13px] font-medium text-stone-800">
                ৳{product.price.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        {/* Color swatches */}
        {showColors.length > 0 && (
          <div className="flex items-center gap-1.5 pt-2">
            {showColors.map((color) => (
              <span
                key={color}
                title={color}
                className="w-3 h-3 rounded-full border border-black/10 shrink-0 ring-offset-1 ring-stone-200"
                style={{ backgroundColor: toSwatchColor(color) }}
              />
            ))}
            {extraColors > 0 && (
              <span className="text-[10px] text-stone-400 tracking-wide leading-none">
                +{extraColors}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
