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

import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import type { ProductCardProps } from "@/types/searchTypes";

export function ProductCard({ product, onClose }: ProductCardProps) {
  const category = product.categories;
  const departmentSlug = category?.departments?.slug ?? "clothing";
  const gender = category?.gender ?? "";

  const href = ROUTES.product(
    departmentSlug,
    gender,
    category?.slug ?? "uncategorized",
    product.slug,
  );

  const hasDiscount =
    product.discount_price !== null && product.discount_price < product.price;

  return (
    <Link
      href={href}
      onClick={onClose}
      className="group flex flex-col gap-1.5 cursor-pointer"
    >
      <div className="relative w-full aspect-[3/4] bg-stone-100 overflow-hidden">
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 767px) 30vw, (max-width: 1023px) 20vw, 14vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-[8px] tracking-[0.15em] uppercase text-stone-400">
              Nixbird
            </span>
          </div>
        )}
      </div>

      <div className="min-w-0 px-0.5">
        <p className="text-[8px] tracking-[0.12em] uppercase text-stone-500 mb-0.5 truncate">
          {category?.name ?? gender}
        </p>
        <p className="text-[11px] font-normal text-black tracking-wide truncate leading-snug group-hover:text-stone-500 transition-colors duration-150">
          {product.name}
        </p>
        <div className="flex items-center gap-1 mt-0.5 flex-wrap">
          {hasDiscount ? (
            <>
              <span className="text-[11px] font-medium text-black">
                ৳{product.discount_price!.toLocaleString()}
              </span>
              <span className="text-[9px] text-stone-400 line-through">
                ৳{product.price.toLocaleString()}
              </span>
            </>
          ) : (
            <span className="text-[11px] font-medium text-black">
              ৳{product.price.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
