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

import { useMemo } from "react";
import { Category } from "@/lib/queries/categories";
import {
  Filters,
  SortOption,
  SORT_OPTIONS,
  toggleItem,
} from "@/lib/utils/filter";

interface Props {
  categories: Category[];
  filters: Filters;
  sort: SortOption;
  navbarOffset?: number;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  onSortChange: (s: SortOption) => void;
  onFilterChange: (patch: Partial<Filters>) => void;
  onClearFilters: () => void;
  onFilterOpen: () => void;
  gender: string;
  categorySlug?: string;
}

function XIcon() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden>
      <path
        d="M1 1L7 7M7 1L1 7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SlidersIcon() {
  return (
    <svg width="15" height="12" viewBox="0 0 15 12" fill="none" aria-hidden>
      <path
        d="M1 2h3.5M9 2h5M4.5 2a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0zM1 10h5M10 10h4M6 10a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ActiveChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <button
      onClick={onRemove}
      className="
        inline-flex items-center gap-1.5 rounded-full
        bg-[#F0EDE6] border border-[#E0DDD5]
        text-[11.5px] text-[#5C5950] font-medium
        px-2.5 py-1
        focus:outline-none
        group
        select-none
        transition-all duration-150 ease-out
        hover:bg-[#E2DDD3] hover:border-[#CCC8BF] hover:text-[#2E2C26]
        active:scale-[0.93] active:bg-[#D8D3C8] active:border-[#BEB9B0] active:text-[#1A1916]
      "
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {label}
      <span
        className="
          text-[#B0AC9E]
          group-hover:text-[#5C5950]
          group-active:text-[#3A3830]
          transition-colors duration-150
          flex items-center
        "
      >
        <XIcon />
      </span>
    </button>
  );
}

const PRICE_RANGES = [
  { value: "0-500", label: "Under ৳500" },
  { value: "500-1000", label: "৳500 – ৳1000" },
  { value: "1000-2000", label: "৳1000 – ৳2000" },
  { value: "2000-9999", label: "৳2000+" },
];

export default function TopProductFilter({
  categories,
  filters,
  hasActiveFilters,
  activeFilterCount,
  filteredCount,
  onFilterChange,
  onClearFilters,
  onFilterOpen,
  gender,
  navbarOffset = 64,
}: Props) {
  const visibleCategories = useMemo(
    () =>
      gender === "all"
        ? categories
        : categories.filter((cat) => !cat.gender || cat.gender === gender),
    [categories, gender],
  );

  return (
    <div
      className="sticky z-30 bg-white border-b border-black/[0.06]"
      style={{ top: navbarOffset }}
    >
      {/* ── Bar ── */}
      <div className="flex items-center justify-between h-12 px-4 ">
        {/* Left: count + sort */}
        <span className="text-[13px] text-black font-normal">
          {filteredCount} items
        </span>

        {/* Right: Filter & Sort button */}
        <button
          onClick={onFilterOpen}
          className="
            flex items-center gap-1.5
            text-[14px] text-black font-normal
            bg-transparent border-none cursor-pointer select-none outline-none
            transition-all duration-150
            hover:text-black/60
            active:scale-[0.95]
          "
          style={{ WebkitTapHighlightColor: "transparent" }}
        >
          <SlidersIcon />
          <span>Filter & Sort</span>
          {hasActiveFilters && activeFilterCount > 0 && (
            <span
              className="
                flex items-center justify-center
                w-4 h-4 rounded-full
                bg-[#3A3830] text-[#F7F6F3]
                text-[9px] font-semibold leading-none flex-shrink-0
              "
            >
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* ── Active chips row ── */}
      {hasActiveFilters && (
        <div className="flex items-center gap-1.5 px-4 py-2.5 flex-wrap border-b border-[#ECEAE4]">
          {filters.categories.map((slug) => {
            const cat = visibleCategories.find((c) => c.slug === slug);
            return cat ? (
              <ActiveChip
                key={slug}
                label={cat.name}
                onRemove={() =>
                  onFilterChange({
                    categories: toggleItem(filters.categories, slug),
                  })
                }
              />
            ) : null;
          })}
          {filters.sizes.map((s) => (
            <ActiveChip
              key={s}
              label={`Size ${s}`}
              onRemove={() =>
                onFilterChange({ sizes: toggleItem(filters.sizes, s) })
              }
            />
          ))}
          {filters.price && (
            <ActiveChip
              label={
                PRICE_RANGES.find((r) => r.value === filters.price)?.label ??
                filters.price
              }
              onRemove={() => onFilterChange({ price: null })}
            />
          )}
          {filters.inStock && (
            <ActiveChip
              label="In stock"
              onRemove={() => onFilterChange({ inStock: false })}
            />
          )}
          {filters.onSale && (
            <ActiveChip
              label="On sale"
              onRemove={() => onFilterChange({ onSale: false })}
            />
          )}

          <button
            onClick={onClearFilters}
            className="
              group flex items-center gap-1
              text-[11.5px] text-[#B0AC9E]
              bg-transparent border-none cursor-pointer outline-none
              px-1 py-1 select-none
              transition-all duration-150
              hover:text-[#5C5950]
              active:scale-[0.95] active:text-[#3A3830]
            "
            style={{ WebkitTapHighlightColor: "transparent" }}
          >
            <span className="transition-transform duration-150 group-active:rotate-90">
              <XIcon />
            </span>
            <span className="relative">
              Clear all
              <span
                className="
                  absolute left-0 -bottom-px h-px w-0 bg-[#5C5950]
                  group-hover:w-full
                  transition-all duration-200 ease-out
                "
              />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
