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
import { X, ShoppingBag, ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants/routes";

type WishlistItemType = {
  id: string;
  name: string;
  price: number;
  image: string | null;
  category: string;
  slug: string;
  department: string;
  gender: string;
};

export function WishlistItem({
  item,
  onRemove,
}: {
  item: WishlistItemType;
  onRemove: (id: string) => void;
}) {
  const href = item.department
    ? ROUTES.product(item.department, item.gender, item.category, item.slug)
    : ROUTES.home;

  return (
    <div className="flex gap-5 py-5 group">
      <Link href={href}>
        <div
          className="relative w-20 bg-stone-100 shrink-0 overflow-hidden"
          style={{ height: "104px" }}
        >
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              fill
              className="object-cover hover:scale-105 transition-transform duration-500"
              sizes="80px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-[8px] tracking-[0.15em] uppercase text-stone-300">
                Nixbird
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 items-start justify-between min-w-0">
        <div className="flex flex-col gap-1 min-w-0">
          <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400">
            {item.category}
          </p>
          <Link href={href}>
            <p className="text-[14px] text-stone-800 tracking-wide hover:text-stone-500 transition-colors truncate">
              {item.name}
            </p>
          </Link>
          <p className="text-[13px] font-medium text-stone-800 mt-1">
            ৳{item.price.toLocaleString()}
          </p>
          <Link
            href={href}
            className="mt-3 flex items-center gap-2 text-[10px] tracking-[0.14em] uppercase text-stone-600 hover:text-black transition-colors w-fit border-b border-stone-300 pb-0.5 hover:border-stone-800 group/link"
          >
            <ShoppingBag className="w-3 h-3" strokeWidth={1.5} />
            Add to Cart
            <ArrowRight
              className="w-3 h-3 group-hover/link:translate-x-0.5 transition-transform"
              strokeWidth={1.5}
            />
          </Link>
        </div>

        <button
          onClick={() => onRemove(item.id)}
          className="p-1 text-black hover:text-stone-700 transition-colors shrink-0 ml-4"
          aria-label="Remove from wishlist"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
