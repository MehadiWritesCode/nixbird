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

import { SORT_OPTIONS } from "@/types/searchTypes";
import { IconChevron } from "@/components/search/ui/SearchIcons";
import type { SortToolbarProps } from "@/types/searchTypes";

export function SortToolbar({
  isSearching,
  loading,
  resultCount,
  sortKey,
  sortOpen,
  statusId,
  onSortToggle,
  onSortSelect,
  onSortClose,
}: SortToolbarProps) {
  if (!isSearching) return null;

  return (
    <div className="px-5 md:px-8 py-2.5 border-b border-stone-100 flex items-center justify-between gap-3 shrink-0 bg-white">
      {/* aria-live: screen readers announce result count updates */}
      <p
        id={statusId}
        aria-live="polite"
        aria-atomic="true"
        className="text-[11px] text-black tracking-wide"
      >
        {loading ? (
          <span className="text-stone-400">Searching…</span>
        ) : (
          <>
            <span className="font-medium">{resultCount}</span>{" "}
            {resultCount === 1 ? "result" : "results"}
          </>
        )}
      </p>

      {!loading && resultCount > 1 && (
        <div className="relative">
          <button
            onClick={onSortToggle}
            aria-haspopup="listbox"
            aria-expanded={sortOpen}
            className="flex items-center gap-1.5 text-[10px] tracking-[0.1em] uppercase text-black border border-black px-3 py-1.5 transition-colors duration-150 active:bg-stone-50"
          >
            <span>{SORT_OPTIONS.find((o) => o.value === sortKey)?.label}</span>
            <IconChevron open={sortOpen} />
          </button>

          {sortOpen && (
            <>
              {/* Invisible backdrop to close on outside click */}
              <div
                className="fixed inset-0 z-10"
                onClick={onSortClose}
                aria-hidden="true"
              />
              <ul
                role="listbox"
                aria-label="Sort options"
                className="absolute right-0 top-full mt-1 bg-white border border-black shadow-md z-20 min-w-[180px]"
                onKeyDown={(e) => {
                  if (e.key === "Escape") onSortClose();
                }}
              >
                {SORT_OPTIONS.map((opt) => (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={sortKey === opt.value}
                  >
                    <button
                      onClick={() => onSortSelect(opt.value)}
                      className={`w-full text-left px-4 py-2.5 text-[11px] tracking-wide transition-colors duration-100 hover:bg-stone-50 active:bg-stone-100 ${
                        sortKey === opt.value
                          ? "text-black font-medium bg-stone-50"
                          : "text-stone-500 hover:text-black"
                      }`}
                    >
                      {sortKey === opt.value && (
                        <span
                          className="inline-block w-1 h-1 rounded-full bg-black mr-2 mb-0.5"
                          aria-hidden="true"
                        />
                      )}
                      {opt.label}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
