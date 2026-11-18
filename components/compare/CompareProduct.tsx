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

import { useState } from "react";
import { BackLink } from "@/components/ui/shared/BackLink";
import type { SearchProduct, FullProduct } from "./types";
import { SearchBox } from "./SearchBox";
import { ProductCard } from "./ProductCard";
import { CompareMetrics } from "./CompareMetrics";
import { enrichProduct } from "./actions";

export default function CompareClient() {
  const [productA, setProductA] = useState<FullProduct | null>(null);
  const [productB, setProductB] = useState<FullProduct | null>(null);

  const bothSelected = productA && productB;

  async function handleSelectA(p: SearchProduct) {
    setProductA(await enrichProduct(p));
  }

  async function handleSelectB(p: SearchProduct) {
    setProductB(await enrichProduct(p));
  }

  return (
    <div className="min-h-screen bg-white">
      {/* ── Header ── */}
      <div className="sticky top-0 z-10 bg-white border-b border-black/[0.07] px-4 sm:px-6 h-12 sm:h-14 flex items-center justify-between">
        <BackLink label="back" fallbackHref="/" />
        <div className="flex flex-col items-center leading-none">
          <span className="text-[15px] sm:text-[17px] font-light tracking-[0.22em] uppercase text-black">
            Compare
          </span>
        </div>
        <div className="w-12" />
      </div>

      {/* ── Body ── */}
      <div className="px-0 sm:px-5 pt-4 sm:pt-6 pb-10 max-w-3xl mx-auto">
        {!productA && !productB && (
          <p className="text-center text-[10px] tracking-[0.16em] uppercase text-black/30 mb-4 px-3 sm:px-0">
            Side by side. Pick with confidence.
          </p>
        )}

        {/* Search boxes */}
        <div className="grid grid-cols-2 gap-1.5 sm:gap-3 mb-3 sm:mb-5 px-3 sm:px-0">
          <SearchBox
            slot="A"
            selected={productA}
            onSelect={handleSelectA}
            onClear={() => setProductA(null)}
            otherSelected={productB}
          />
          <SearchBox
            slot="B"
            selected={productB}
            onSelect={handleSelectB}
            onClear={() => setProductB(null)}
            otherSelected={productA}
          />
        </div>

        {/* Empty state */}
        {!bothSelected && (
          <div className="px-3 sm:px-0">
            <div className="py-16 text-center border border-dashed border-black/10">
              <p className="text-[10px] tracking-[0.12em] uppercase text-black/25">
                {!productA && !productB
                  ? "Search and select two products"
                  : "Select one more product"}
              </p>
            </div>
          </div>
        )}

        {/* Comparison */}
        {bothSelected && (
          <div className="border-y sm:border border-black/[0.08]">
            <div className="grid grid-cols-2 border-b border-black/[0.08]">
              <ProductCard product={productA} borderRight />
              <ProductCard product={productB} />
            </div>
            <CompareMetrics
              key={`${productA.id}-${productB.id}`}
              a={productA}
              b={productB}
            />
            <div className="px-4 py-3 bg-[#FAFAFA] flex items-center justify-center">
              <span className="text-[9px] tracking-[0.16em] uppercase text-black/25 font-medium">
                Nixbird · Compare
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
