"use client";

import { useState } from "react";
import { Category } from "@/lib/queries/categories";
import {
  Filters,
  SortOption,
  SORT_OPTIONS,
  toggleItem,
} from "@/lib/utils/filter-utils";

interface Props {
  categories: Category[];
  filters: Filters;
  sort: SortOption;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  onSortChange: (s: SortOption) => void;
  onFilterChange: (patch: Partial<Filters>) => void;
  onClearFilters: () => void;
  onFilterOpen: () => void;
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

function SortDropdown({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (s: SortOption) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = SORT_OPTIONS.find((o) => o.value === value);

  return (
    <div className="relative h-full flex items-center">
      <button
        onClick={() => setOpen((p) => !p)}
        className="
          flex items-center gap-1.5 h-full
          text-[13px] text-[#3A3830] font-medium
          bg-transparent border-none cursor-pointer outline-none
          whitespace-nowrap select-none
          transition-all duration-150
          hover:text-[#1A1916]
          active:scale-[0.97] active:text-[#0D0C0A]
        "
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        {current?.label ?? value}
        <svg
          width="9"
          height="6"
          viewBox="0 0 9 6"
          fill="none"
          aria-hidden
          style={{
            flexShrink: 0,
            transition: "transform 0.2s cubic-bezier(0.34,1.2,0.64,1)",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            color: "#9A9689",
          }}
        >
          <path
            d="M1 1L4.5 5L8 1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} className="fixed inset-0 z-40" />
          <div
            className="
              absolute top-[calc(100%+8px)] left-0
              bg-[#FAFAF8] border border-[#ECEAE4] rounded-lg
              z-50 shadow-[0_4px_20px_rgba(58,56,48,0.10)]
              min-w-[160px] p-1
              animate-in fade-in slide-in-from-top-1 duration-150
            "
          >
            {SORT_OPTIONS.map((o) => (
              <button
                key={o.value}
                onClick={() => {
                  onChange(o.value as SortOption);
                  setOpen(false);
                }}
                className={`
                  relative block w-full px-3 py-2 text-left text-[13px]
                  rounded-md border-none cursor-pointer outline-none
                  whitespace-nowrap overflow-hidden
                  select-none
                  transition-all duration-150
                  ${
                    o.value === value
                      ? "text-[#3A3830] font-medium bg-[#F0EDE6]"
                      : "text-[#9A9689] font-normal bg-transparent hover:bg-[#F0EDE6] hover:text-[#3A3830] active:bg-[#E8E4DB] active:text-[#1A1916] active:scale-[0.98]"
                  }
                `}
                style={{ WebkitTapHighlightColor: "transparent" }}
              >
                {/* Sliding left accent for non-active items on hover */}
                {o.value !== value && (
                  <span
                    className="
                      absolute left-0 top-1/2 -translate-y-1/2
                      w-[2px] rounded-full bg-[#3A3830]
                      transition-all duration-150
                      h-0 group-hover:h-[50%]
                    "
                  />
                )}
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function TopProductFilter({
  categories,
  filters,
  sort,
  totalCount,
  filteredCount,
  hasActiveFilters,
  activeFilterCount,
  onSortChange,
  onFilterChange,
  onClearFilters,
  onFilterOpen,
}: Props) {
  const shownCount = hasActiveFilters ? filteredCount : totalCount;

  return (
    <div className="sticky top-0 z-30 bg-white">
      {/* ── Bar ── */}
      <div className="flex items-center justify-between h-12 px-4">
        {/* Left: count + sort */}
        <div className="flex items-center gap-4">
          <span className="text-[13px] text-[#9A9689] font-normal select-none whitespace-nowrap tabular-nums font-mono">
            {shownCount.toLocaleString()} items
          </span>
          <SortDropdown value={sort} onChange={onSortChange} />
        </div>

        {/* Right: Filter button */}
        <button
          onClick={onFilterOpen}
          className="
            group flex items-center gap-2
            text-[13px] text-[#3A3830] font-medium
            bg-transparent border-none cursor-pointer select-none outline-none
            transition-all duration-150
            hover:text-[#1A1916]
            active:scale-[0.95] active:text-[#0D0C0A]
          "
          style={{ WebkitTapHighlightColor: "transparent" }}
        >
          {/* Icon shifts down slightly on active (press feel) */}
          <span
            className="
              transition-transform duration-150
              group-active:translate-y-[1px]
            "
          >
            <SlidersIcon />
          </span>
          <span
            className="
              transition-transform duration-150
              group-active:translate-y-[1px]
            "
          >
            Filter
          </span>
          {hasActiveFilters && activeFilterCount > 0 && (
            <span
              className="
                flex items-center justify-center
                w-4 h-4 rounded-full
                bg-[#3A3830] text-[#F7F6F3]
                text-[9px] font-semibold leading-none flex-shrink-0
                transition-transform duration-150
                group-hover:scale-110
                group-active:scale-95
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
            const cat = categories.find((c) => c.slug === slug);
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

          {/* Clear all */}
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
            <span
              className="
                transition-transform duration-150
                group-active:rotate-90
              "
            >
              <XIcon />
            </span>
            {/* Underline animates in on hover */}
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
