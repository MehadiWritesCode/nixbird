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

import { useState, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { SIZES } from "@/constants/sizes";
import { PRICE_RANGES, FilterPanelProps, toggleItem } from "@/lib/utils/filter";
import { SORT_OPTIONS } from "@/lib/utils/filter";
// Sort options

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
    <div className="border-b border-black/10 mb-0">
      <button
        onClick={() => setOpen((p) => !p)}
        className="
          w-full flex items-center justify-between
          py-[18px] rounded
          hover:bg-black/5
          active:bg-black/10
          transition-colors duration-100
        "
      >
        <span className="text-[15px] text-black font-normal">{title}</span>
        <ChevronDown
          className={`w-4 h-4 text-black transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.5}
        />
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          open ? "max-h-[800px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="mt-1 pb-4">{children}</div>
      </div>
    </div>
  );
}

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
        py-2.5 rounded
        hover:bg-black/5
        active:bg-black/10
        transition-colors duration-100
      "
    >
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
      <span
        className={`text-[14px] leading-none ${
          checked ? "text-black font-semibold" : "text-black font-normal"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

// Radio-style checkbox (single select) for Sort
function FilterRadio({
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
        py-2.5 rounded
        hover:bg-black/5
        active:bg-black/10
        transition-colors duration-100
      "
    >
      <div
        className={`
          w-4 h-4 rounded-full border-[1px] flex items-center justify-center shrink-0
          transition-all duration-150
          ${checked ? "border-black" : "border-black bg-white"}
        `}
      >
        {checked && <div className="w-2 h-2 rounded-full bg-black" />}
      </div>
      <span
        className={`text-[14px] leading-none ${
          checked ? "text-black font-semibold" : "text-black font-normal"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function GenderToggle({
  gender,
  onChange,
}: {
  gender: "men" | "women";
  onChange: (g: "men" | "women") => void;
}) {
  return (
    <div className="flex mb-2 border border-black/10">
      {(["men", "women"] as const).map((g) => (
        <button
          key={g}
          onClick={() => onChange(g)}
          className={`
            flex-1 py-[7px] text-[10px] tracking-[0.16em] uppercase font-semibold
            cursor-pointer transition-all duration-150
            ${
              gender === g
                ? "bg-[#1A1A18] text-white"
                : "bg-transparent text-black/40 hover:text-black/70"
            }
          `}
        >
          {g}
        </button>
      ))}
    </div>
  );
}

function DeptAccordion({
  deptName,
  cats,
  filters,
  updateFilter,
}: {
  deptName: string;
  cats: { id: string; name: string; slug: string; gender?: string | null }[];
  filters: { categories: string[] };
  updateFilter: (patch: { categories: string[] }) => void;
}) {
  const hasActive = cats.some((c) => filters.categories.includes(c.slug));
  const [open, setOpen] = useState(false);
  const [gender, setGender] = useState<"men" | "women">("men");

  const menCats = cats.filter((c) => c.gender === "men");
  const womenCats = cats.filter((c) => c.gender === "women");
  const hasBothGenders = menCats.length > 0 && womenCats.length > 0;

  const visibleCats = hasBothGenders
    ? gender === "men"
      ? menCats
      : womenCats
    : cats;

  return (
    <div className="border-b border-black/10">
      <button
        onClick={() => setOpen((p) => !p)}
        className="
          w-full flex items-center justify-between
          py-3
          hover:bg-black/5 active:bg-black/10
          transition-colors duration-100
        "
      >
        <span className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-[15px] font-normal text-black truncate">
            {deptName}
          </span>
          {hasActive && (
            <span className="w-1.5 h-1.5 rounded-full bg-black shrink-0" />
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-black shrink-0 ml-2 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.5}
        />
      </button>

      <div
        className={`overflow-hidden transition-all duration-200 ease-in-out ${
          open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="pb-2">
          {hasBothGenders && (
            <GenderToggle gender={gender} onChange={setGender} />
          )}
          <div className="flex flex-col">
            {visibleCats.map((cat) => (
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
        </div>
      </div>
    </div>
  );
}

export function FilterPanel({
  categories,
  filters,
  hasActiveFilters,
  updateFilter,
  clearFilters,
  gender,
  categorySlug,
}: FilterPanelProps) {
  const isShopAll = gender === "all";

  const visibleCategories = useMemo(
    () =>
      isShopAll
        ? categories
        : categories.filter((cat) => !cat.gender || cat.gender === gender),
    [categories, gender, isShopAll],
  );

  const groupedCategories = useMemo(() => {
    if (!isShopAll) return null;

    const map: Record<
      string,
      {
        deptName: string;
        cats: (typeof categories)[number][];
      }
    > = {};

    for (const cat of categories) {
      const deptSlug = cat.departments?.slug ?? "other";
      const deptName = cat.departments?.name ?? "Other";

      if (!map[deptSlug]) {
        map[deptSlug] = { deptName, cats: [] };
      }
      map[deptSlug].cats.push(cat);
    }

    return Object.entries(map).map(([slug, { deptName, cats }]) => ({
      slug,
      deptName,
      cats,
    }));
  }, [categories, isShopAll]);

  const showCategorySection = !categorySlug;

  return (
    <aside className="w-full">
      {/* Sort — সবার উপরে, বাকিদের মতো accordion */}
      <FilterSection title="Sort By" defaultOpen={false}>
        <div className="flex flex-col gap-0.5">
          {SORT_OPTIONS.map((option) => (
            <FilterRadio
              key={option.value}
              label={option.label}
              checked={filters.sort === option.value}
              onChange={() =>
                updateFilter({
                  sort: filters.sort === option.value ? null : option.value,
                })
              }
            />
          ))}
        </div>
      </FilterSection>

      {showCategorySection && isShopAll && groupedCategories && (
        <FilterSection title="Category" defaultOpen={false}>
          <div className="flex flex-col">
            {groupedCategories.map(({ slug, deptName, cats }) => (
              <DeptAccordion
                key={slug}
                deptName={deptName}
                cats={cats}
                filters={filters}
                updateFilter={updateFilter}
              />
            ))}
          </div>
        </FilterSection>
      )}

      {showCategorySection && !isShopAll && visibleCategories.length > 0 && (
        <FilterSection title="Category" defaultOpen={false}>
          <div className="flex flex-col gap-0.5">
            {visibleCategories.map((cat) => (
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
      )}

      <FilterSection title="Size" defaultOpen={false}>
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
            mt-4 text-[11px] tracking-[0.12em] uppercase text-black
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
