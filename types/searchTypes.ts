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

import type { RefObject } from "react";
import type { Product } from "@/lib/queries/products";

// ─── Constants ────────────────────────────────────────────────────────────────

export const MAX_QUERY_LEN = 100;
export const INSTANT_LIMIT = 48;
export const DEBOUNCE_MS = 280;
export const MIN_QUERY_LEN = 2;

// ─── Sort ─────────────────────────────────────────────────────────────────────

export type SortKey = "relevance" | "price_asc" | "price_desc" | "newest";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "price_asc", label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
  { value: "newest", label: "Newest" },
];

// ─── Prop types ───────────────────────────────────────────────────────────────

export type SearchOverlayProps = {
  open: boolean;
  onClose: () => void;
};

export type SearchBarProps = {
  inputRef: RefObject<HTMLInputElement | null>;
  query: string;
  onQueryChange: (val: string) => void;
  onActionClick: () => void;
  onSubmit: (e?: React.FormEvent) => void;
  actionLabel: string;
  inputId: string;
};

export type SortToolbarProps = {
  isSearching: boolean;
  loading: boolean;
  resultCount: number;
  sortKey: SortKey;
  sortOpen: boolean;
  statusId: string;
  onSortToggle: () => void;
  onSortSelect: (key: SortKey) => void;
  onSortClose: () => void;
};

export type ResultsBodyProps = {
  isSearching: boolean;
  loading: boolean;
  sortedResults: Product[];
  safeQuery: string;
  onClose: () => void;
  bottomPad?: string;
};

export type ProductCardProps = {
  product: Product;
  onClose: () => void;
};
