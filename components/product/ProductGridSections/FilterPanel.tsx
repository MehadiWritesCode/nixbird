"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { SIZES } from "@/constants/sizes";
import {
  PRICE_RANGES,
  FilterPanelProps,
  toggleItem,
} from "@/lib/utils/filter-utils";

// ── Filter Section ────────────────────────────────────────────────────────────

function FilterSection({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-black/10 pb-5 mb-5">
      <button
        onClick={() => setOpen((p) => !p)}
        className="
          w-full flex items-center justify-between mb-4
          py-1 -mx-1 px-1 rounded
          hover:bg-black/5
          active:bg-black/10
          transition-colors duration-100
        "
      >
        <span className="text-[10px] tracking-[0.16em] uppercase text-black font-semibold">
          {title}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-black transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={2}
        />
      </button>

      {/* Smooth open/close with height animation */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0 mb-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

// ── Filter Checkbox ───────────────────────────────────────────────────────────

function FilterCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="
        flex items-center gap-3 w-full text-left
        py-2.5 px-2 -mx-2 rounded
        hover:bg-black/5
        active:bg-black/10
        transition-colors duration-100
      "
    >
      {/* Checkbox box */}
      <div
        className={`
          w-4 h-4 border-[1px] flex items-center justify-center shrink-0
          transition-all duration-150
          ${checked ? "bg-black border-black" : "border-black bg-white"}
        `}
      >
        {checked && (
          <svg className="w-2.5 h-2.5" viewBox="0 0 8 8" fill="none">
            <path
              d="M1 4l2 2 4-4"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>

      {/* Label */}
      <span
        className={`text-[13px] leading-none ${
          checked ? "text-black font-semibold" : "text-black font-normal"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

// ── Filter Panel ──────────────────────────────────────────────────────────────

export function FilterPanel({
  categories,
  filters,
  hasActiveFilters,
  updateFilter,
  clearFilters,
}: FilterPanelProps) {
  return (
    <aside className="w-full">
      {/* Category — open by default (most used) */}
      <FilterSection title="Category" defaultOpen={true}>
        <div className="flex flex-col gap-0.5">
          {categories.map((cat) => (
            <FilterCheckbox
              key={cat.id}
              label={cat.name}
              checked={filters.categories.includes(cat.slug)}
              onChange={() =>
                updateFilter({
                  categories: toggleItem(filters.categories, cat.slug),
                })
              }
            />
          ))}
        </div>
      </FilterSection>

      {/* Size — open by default (second most used) */}
      <FilterSection title="Size" defaultOpen={true}>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() =>
                updateFilter({ sizes: toggleItem(filters.sizes, size) })
              }
              className={`
                w-10 h-10 text-[12px] font-medium border-[1px]
                transition-all duration-150
                hover:bg-black hover:text-white hover:border-black
                active:scale-95 active:bg-black active:text-white active:border-black
                ${
                  filters.sizes.includes(size)
                    ? "bg-black text-white border-black"
                    : "bg-white text-black border-black"
                }
              `}
            >
              {size}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Price — closed by default */}
      <FilterSection title="Price" defaultOpen={false}>
        <div className="flex flex-col gap-0.5">
          {PRICE_RANGES.map((range) => (
            <FilterCheckbox
              key={range.value}
              label={range.label}
              checked={filters.price === range.value}
              onChange={() =>
                updateFilter({
                  price: filters.price === range.value ? null : range.value,
                })
              }
            />
          ))}
        </div>
      </FilterSection>

      {/* Availability — closed by default */}
      <FilterSection title="Availability" defaultOpen={false}>
        <div className="flex flex-col gap-0.5">
          <FilterCheckbox
            label="In Stock"
            checked={filters.inStock}
            onChange={() => updateFilter({ inStock: !filters.inStock })}
          />
          <FilterCheckbox
            label="On Sale"
            checked={filters.onSale}
            onChange={() => updateFilter({ onSale: !filters.onSale })}
          />
        </div>
      </FilterSection>

      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="
            mt-2 text-[11px] tracking-[0.12em] uppercase text-black
            border-b-2 border-black pb-0.5
            hover:border-transparent hover:text-black/60
            active:scale-95 active:text-black/40
            transition-all duration-150
          "
        >
          Clear all filters
        </button>
      )}
    </aside>
  );
}
