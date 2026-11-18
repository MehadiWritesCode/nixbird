"use client";

/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { useState, useId, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

import { ROUTES } from "@/constants/routes";
import { Product } from "@/types/product";
import DrawerTransition from "@/components/ui/shared/DrawerTransition";
import ActionDrawerContent from "./ActionDrawerContent";

const MAX_SWATCHES = 4;

function getUniqueColors(product: Product) {
  const seen = new Set<string>();
  const variants: { color: string; color_hex: string | null }[] = [];
  for (const v of product.product_variants ?? []) {
    if (v.stock > 0 && !seen.has(v.color.toLowerCase())) {
      seen.add(v.color.toLowerCase());
      variants.push({ color: v.color, color_hex: v.color_hex });
    }
  }
  return variants;
}

function useDrawerConfig(): {
  side: "right";
  width: number | string;
  height: number | string | undefined;
} {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth < 768);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  if (isMobile) {
    return { side: "right", width: "100vw", height: undefined };
  }
  return { side: "right", width: 780, height: undefined };
}

export default function ProductCard({ product }: { product: Product }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const titleId = useId();
  const drawerConfig = useDrawerConfig();

  const isOutOfStock = !product.product_variants?.some((v) => v.stock > 0);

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

  const openDrawer = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDrawerOpen(true);
  };

  const colorVariants = getUniqueColors(product);
  const showColors = colorVariants.slice(0, MAX_SWATCHES);
  const extraColors =
    colorVariants.length > MAX_SWATCHES
      ? colorVariants.length - MAX_SWATCHES
      : 0;

  return (
    <>
      <Link href={href} className="group block">
        {/* Product image */}
        <div className="relative aspect-[3/4] bg-white overflow-hidden">
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className={[
                "object-cover transition-opacity duration-500",
                isOutOfStock ? "opacity-60" : "",
                !isOutOfStock && product.images[1]
                  ? "group-hover:opacity-0"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-stone-100">
              <span className="text-[11px] tracking-[0.2em] uppercase text-stone-300">
                No Image
              </span>
            </div>
          )}

          {!isOutOfStock && product.images?.[1] && (
            <Image
              src={product.images[1]}
              alt={`${product.name} alternate view`}
              fill
              className="object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          )}

          {/* Stock out overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/20 backdrop-blur-[1.5px]">
              <span className="text-[9px] tracking-[0.18em] uppercase text-stone-800 bg-white/90 px-3 py-2 leading-none">
                Out of Stock
              </span>
            </div>
          )}

          {/* Quick-add button — only when in stock */}
          {!isOutOfStock && (
            <div
              className={[
                "absolute bottom-0 left-0 right-0 z-10",
                "opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300",
              ].join(" ")}
            >
              {/* Mobile: corner button */}
              <div className="flex items-end justify-end px-3 pb-2.5 pt-8 bg-gradient-to-t from-black/20 to-transparent lg:hidden">
                <button
                  onClick={openDrawer}
                  style={{ WebkitTapHighlightColor: "transparent" }}
                  className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0 active:scale-90 transition-all duration-150 shadow-sm"
                  aria-label="Quick add to bag"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M5.5 6V4.5C5.5 3.12 6.62 2 8 2C9.38 2 10.5 3.12 10.5 4.5V6"
                      stroke="#1c1917"
                      strokeWidth="1.1"
                      strokeLinecap="round"
                    />
                    <path
                      d="M3 6H13L12.2 13H3.8L3 6Z"
                      stroke="#1c1917"
                      strokeWidth="1.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {/* Desktop: full width bottom bar */}
              <button
                onClick={openDrawer}
                style={{ WebkitTapHighlightColor: "transparent" }}
                className="hidden lg:flex w-full items-center justify-center gap-2 py-3.5 bg-white text-stone-900 text-[13px] tracking-[0.2em] uppercase transition-all duration-300 hover:bg-stone-100"
                aria-label="Quick add to bag"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M5.5 6V4.5C5.5 3.12 6.62 2 8 2C9.38 2 10.5 3.12 10.5 4.5V6"
                    stroke="#1c1917"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M3 6H13L12.2 13H3.8L3 6Z"
                    stroke="#1c1917"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Quick Add
              </button>
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="pt-3 pb-4 space-y-1 px-2">
          <p
            className={[
              "text-[13px] tracking-wide transition-colors duration-200 line-clamp-1 leading-snug",
              isOutOfStock
                ? "text-stone-400"
                : "text-stone-800 group-hover:text-stone-400",
            ].join(" ")}
          >
            {product.name}
          </p>
          <div className="flex items-center gap-1.5 pt-0.5">
            {hasDiscount ? (
              <>
                <span
                  className={[
                    "text-[13px] font-medium",
                    isOutOfStock ? "text-stone-400" : "text-stone-800",
                  ].join(" ")}
                >
                  ৳{product.discount_price!.toLocaleString()}
                </span>
                <span className="text-[11px] text-stone-400 line-through">
                  ৳{product.price.toLocaleString()}
                </span>
              </>
            ) : (
              <span
                className={[
                  "text-[13px] font-medium",
                  isOutOfStock ? "text-stone-400" : "text-stone-800",
                ].join(" ")}
              >
                ৳{product.price.toLocaleString()}
              </span>
            )}
          </div>

          {/* Color swatches */}
          {showColors.length > 0 && (
            <div className="flex items-center gap-1.5 pt-1.5">
              {showColors.map(({ color, color_hex }) =>
                color_hex ? (
                  <span
                    key={color}
                    title={color}
                    className={[
                      "w-3 h-3 rounded-full border shrink-0",
                      isOutOfStock
                        ? "border-black/5 opacity-40"
                        : "border-black/10",
                    ].join(" ")}
                    style={{ backgroundColor: color_hex }}
                  />
                ) : (
                  <span
                    key={color}
                    title={color}
                    className={[
                      "w-3 h-3 rounded-full border bg-stone-200 shrink-0",
                      isOutOfStock
                        ? "border-black/10 opacity-40"
                        : "border-black/20",
                    ].join(" ")}
                  />
                ),
              )}
              {extraColors > 0 && (
                <span className="text-[10px] text-stone-400 leading-none">
                  +{extraColors}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>

      {/* Drawer */}
      <DrawerTransition
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        side={drawerConfig.side}
        width={drawerConfig.width}
        zIndex={50}
        backdropColor="rgba(0,0,0,0.35)"
        animationDuration={380}
        labelledById={titleId}
        drawerStyle={{ maxWidth: "100%" }}
        enableSwipeToClose
      >
        {({ handleClose }) => (
          <ActionDrawerContent
            product={product}
            hasDiscount={hasDiscount}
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
