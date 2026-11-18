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

import { Product } from "@/lib/queries/products";
import { Category } from "@/lib/queries/categories";

export const PAGE_SIZE = 20;

export const PRICE_RANGES = [
  { label: "Under ৳500", value: "0-500" },
  { label: "৳500 — ৳1,000", value: "500-1000" },
  { label: "৳1,000 — ৳2,000", value: "1000-2000" },
  { label: "Above ৳2,000", value: "2000-999999" },
] as const;

export const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export type Filters = {
  categories: string[];
  sizes: string[];
  price: string | null;
  inStock: boolean;
  onSale: boolean;
  sort: SortOption | null;
};

export const DEFAULT_FILTERS: Filters = {
  categories: [],
  sizes: [],
  price: null,
  inStock: false,
  onSale: false,
  sort: null,
};

export type FilterPanelProps = {
  categories: Category[];
  filters: Filters;
  hasActiveFilters: boolean;
  updateFilter: (patch: Partial<Filters>) => void;
  clearFilters: () => void;
  gender: string;
  categorySlug?: string;
};

export function toggleItem<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];
}

export function effectivePrice(p: Product): number {
  return p.discount_price ?? p.price;
}

export function buildActiveTags(
  filters: Filters,
  categories: Category[],
  updateFilter: (patch: Partial<Filters>) => void,
) {
  return [
    ...filters.categories.map((slug) => ({
      key: `cat-${slug}`,
      label: categories.find((c) => c.slug === slug)?.name ?? slug,
      onRemove: () =>
        updateFilter({
          categories: filters.categories.filter((c) => c !== slug),
        }),
    })),
    ...filters.sizes.map((size) => ({
      key: `size-${size}`,
      label: `Size: ${size}`,
      onRemove: () =>
        updateFilter({ sizes: filters.sizes.filter((s) => s !== size) }),
    })),
    ...(filters.price
      ? [
          {
            key: "price",
            label:
              PRICE_RANGES.find((r) => r.value === filters.price)?.label ?? "",
            onRemove: () => updateFilter({ price: null }),
          },
        ]
      : []),
    ...(filters.inStock
      ? [
          {
            key: "inStock",
            label: "In Stock",
            onRemove: () => updateFilter({ inStock: false }),
          },
        ]
      : []),
    ...(filters.onSale
      ? [
          {
            key: "onSale",
            label: "On Sale",
            onRemove: () => updateFilter({ onSale: false }),
          },
        ]
      : []),
    ...(filters.sort
      ? [
          {
            key: "sort",
            label:
              SORT_OPTIONS.find((o) => o.value === filters.sort)?.label ?? "",
            onRemove: () => updateFilter({ sort: null }),
          },
        ]
      : []),
  ];
}
