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
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-stone-100 pb-5 mb-5">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between mb-4"
      >
        <span className="text-[10px] tracking-[0.16em] uppercase text-stone-700 font-medium">
          {title}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-stone-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.5}
        />
      </button>
      {open && children}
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
      className="flex items-center gap-3 cursor-pointer group w-full text-left py-2 px-0"
    >
      <div
        className={`w-4 h-4 border flex items-center justify-center shrink-0 transition-all duration-150 ${
          checked
            ? "bg-stone-800 border-stone-800"
            : "border-stone-300 group-hover:border-stone-500"
        }`}
      >
        {checked && (
          <svg className="w-2.5 h-2.5" viewBox="0 0 8 8" fill="none">
            <path
              d="M1 4l2 2 4-4"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      <span
        className={`text-sm transition-colors ${
          checked
            ? "text-stone-800 font-medium"
            : "text-stone-500 group-hover:text-stone-800"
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
      <FilterSection title="Category">
        <div className="flex flex-col">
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

      <FilterSection title="Size">
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() =>
                updateFilter({ sizes: toggleItem(filters.sizes, size) })
              }
              className={`w-9 h-9 text-[11px] border transition-all duration-150 ${
                filters.sizes.includes(size)
                  ? "bg-stone-800 text-white border-stone-800"
                  : "border-stone-200 text-stone-500 hover:border-stone-500 hover:text-stone-800"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Price">
        <div className="flex flex-col">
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

      <FilterSection title="Availability">
        <div className="flex flex-col">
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
          className="text-[11px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-700 transition-colors mt-1"
        >
          Clear all filters
        </button>
      )}
    </aside>
  );
}
