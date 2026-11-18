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

import Link from "next/link";
import type { FullProduct } from "./types";
import { formatPrice, effectivePrice, savingsPct } from "./helpers";
import { ImageSwiper } from "./ImageSwiper";
import { DescriptionCell } from "./Ui";

type Props = {
  product: FullProduct;
  borderRight?: boolean;
};

export function ProductCard({ product: p, borderRight }: Props) {
  return (
    <div
      className={`bg-white flex flex-col gap-1.5 sm:gap-2 ${
        borderRight ? "border-r border-black/[0.06]" : ""
      }`}
    >
      {/* Image — full bleed, no padding */}
      <ImageSwiper images={p.images ?? []} name={p.name} />

      {/* Everything below has padding */}
      <div className="px-2 sm:px-3 flex flex-col gap-1.5 sm:gap-2 pb-2 sm:pb-3">
        <div>
          <p className="text-[10px] sm:text-[12px] font-semibold text-black leading-snug line-clamp-2">
            {p.name}
          </p>
          <div className="flex items-baseline gap-1 sm:gap-1.5 mt-0.5 sm:mt-1 flex-wrap">
            <span className="text-[12px] sm:text-[14px] font-bold text-black">
              {formatPrice(effectivePrice(p))}
            </span>
            {p.discount_price && (
              <span className="text-[9px] sm:text-[10px] text-black/30 line-through">
                {formatPrice(p.price)}
              </span>
            )}
          </div>
          {p.discount_price && (
            <span className="inline-block mt-0.5 sm:mt-1 text-[8px] tracking-[0.06em] uppercase bg-black text-white px-1.5 py-0.5 font-bold">
              {savingsPct(p)}% off
            </span>
          )}
        </div>

        <DescriptionCell text={p.description} />

        <Link
          href={`/products/${p.slug}`}
          className="block text-center text-[9px] tracking-[0.1em] uppercase border border-black py-1.5 sm:py-2 text-black font-semibold hover:bg-black hover:text-white transition-all duration-150 active:scale-[0.98] mt-auto"
        >
          View Product
        </Link>
      </div>
    </div>
  );
}
