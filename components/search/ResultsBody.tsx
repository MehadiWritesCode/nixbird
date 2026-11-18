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

import { ProductCard } from "./ui/SearchProductCard";
import { SkeletonCard } from "./ui/SkeletonCard";
import type { ResultsBodyProps } from "@/types/searchTypes";

export function ResultsBody({
  isSearching,
  loading,
  sortedResults,
  safeQuery,
  onClose,
  bottomPad = "pb-20",
}: ResultsBodyProps) {
  return (
    <div className="flex-1 overflow-y-auto overscroll-contain">
      {/* IDLE */}
      {!isSearching && (
        <div
          className="flex flex-col items-center justify-center h-full gap-3"
          style={{ minHeight: 200 }}
        >
          <span style={{ color: "#d6d3d1" }} aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <circle
                cx="18"
                cy="18"
                r="12"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M27 27l8 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <p
            className="text-[12px] tracking-[0.1em] uppercase"
            style={{ color: "#d6d3d1" }}
          >
            Start typing to search
          </p>
        </div>
      )}

      {/* LOADING */}
      {isSearching && loading && (
        <div
          className="px-5 md:px-8 py-6"
          aria-busy="true"
          aria-label="Loading results"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-5">
            {[...Array(12)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      )}

      {/* RESULTS */}
      {isSearching && !loading && sortedResults.length > 0 && (
        <div className={`px-5 md:px-8 py-6 ${bottomPad}`}>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-5">
            {sortedResults.map((p) => (
              <ProductCard key={p.id} product={p} onClose={onClose} />
            ))}
          </div>
        </div>
      )}

      {/* NO RESULTS */}
      {isSearching && !loading && sortedResults.length === 0 && (
        <div
          className="flex flex-col items-center justify-center h-full gap-2"
          style={{ minHeight: 200 }}
        >
          <p className="text-[13px] text-black tracking-wide">
            No results for &ldquo;{safeQuery}&rdquo;
          </p>
          <p className="text-[10px] tracking-[0.1em] uppercase text-stone-400">
            Try a different term
          </p>
        </div>
      )}
    </div>
  );
}
