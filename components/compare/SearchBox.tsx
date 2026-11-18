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

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import type { SearchProduct, FullProduct } from "./types";
import { formatPrice, effectivePrice } from "./helpers";

type Props = {
  slot: "A" | "B";
  selected: FullProduct | null;
  onSelect: (p: SearchProduct) => void;
  onClear: () => void;
  otherSelected: FullProduct | null;
};

// ── Shimmer skeleton row ──────────────────────────────────────────────────────

const shimmerStyle: React.CSSProperties = {
  animation: "shimmer 1.4s infinite",
};

const shimmerStyleDelayed: React.CSSProperties = {
  animation: "shimmer 1.4s 0.15s infinite",
};

function ShimmerBar({
  style,
  delayed,
}: {
  style?: React.CSSProperties;
  delayed?: boolean;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={style}>
      <div
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent"
        style={delayed ? shimmerStyleDelayed : shimmerStyle}
      />
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-center gap-2 px-2.5 py-2 border-b border-black/[0.04] last:border-b-0">
      {/* thumbnail */}
      <div className="w-6 h-8 bg-black/[0.06] shrink-0 relative overflow-hidden">
        <ShimmerBar />
      </div>
      <div className="flex-1 min-w-0 space-y-1.5">
        {/* name line */}
        <div className="h-2 bg-black/[0.06] rounded-sm w-3/4 relative overflow-hidden">
          <ShimmerBar />
        </div>
        {/* meta line */}
        <div className="h-1.5 bg-black/[0.04] rounded-sm w-1/2 relative overflow-hidden">
          <ShimmerBar delayed />
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function SearchBox({
  slot,
  selected,
  onSelect,
  onClear,
  otherSelected,
}: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const search = useCallback(
    async (q: string) => {
      if (q.length < 2) {
        setResults([]);
        setOpen(false);
        return;
      }
      setLoading(true);
      setOpen(true); // open immediately so shimmer shows while fetching
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setResults(
          (data.products as SearchProduct[]).filter(
            (p) => p.id !== otherSelected?.id,
          ),
        );
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [otherSelected],
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, search]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Selected state ────────────────────────────────────────────────────────

  if (selected) {
    return (
      <div className="border border-black/10 p-2 sm:p-2.5 flex items-center gap-2 bg-white">
        <div className="w-7 h-9 sm:w-8 sm:h-10 shrink-0 overflow-hidden bg-[#F5F5F5]">
          {selected.images?.[0] && (
            <Image
              src={selected.images[0]}
              alt={selected.name}
              width={32}
              height={40}
              className="w-full h-full object-cover"
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] sm:text-[11px] font-semibold text-black leading-tight line-clamp-1">
            {selected.name}
          </p>
          <p className="text-[9px] sm:text-[10px] text-black/40 mt-0.5">
            {formatPrice(effectivePrice(selected))}
          </p>
        </div>
        <button
          onClick={onClear}
          className="shrink-0 w-5 h-5 flex items-center justify-center hover:bg-black/5"
          aria-label="Remove"
        >
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
            <path
              d="M1 1L7 7M7 1L1 7"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    );
  }

  // ── Search input + dropdown ───────────────────────────────────────────────

  const showDropdown = open && query.length >= 2;

  return (
    <div ref={containerRef} className="relative">
      {/* Input */}
      <div className="flex items-center border border-black/15 focus-within:border-black transition-colors bg-white">
        <svg
          className="w-3 h-3 sm:w-3.5 sm:h-3.5 ml-2 sm:ml-2.5 text-black/30 shrink-0"
          viewBox="0 0 16 16"
          fill="none"
        >
          <circle
            cx="6.5"
            cy="6.5"
            r="5"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M10.5 10.5L14 14"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Product ${slot === "A" ? "1" : "2"}…`}
          className="flex-1 px-1.5 sm:px-2 py-2 sm:py-2.5 text-[11px] sm:text-[12px] text-black placeholder:text-black/30 bg-transparent outline-none"
        />
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div
          className="
            absolute top-[calc(100%+2px)] left-0 right-0 z-50
            bg-white border border-black/10
            max-h-56 overflow-y-auto
            shadow-[0_8px_24px_rgba(0,0,0,0.08)]
            [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          "
        >
          {/* Shimmer skeletons while loading */}
          {loading && (
            <>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </>
          )}

          {/* Results */}
          {!loading &&
            results.length > 0 &&
            results.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  onSelect(p);
                  setQuery("");
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-black/[0.03] text-left border-b border-black/[0.04] last:border-b-0"
              >
                <div className="w-6 h-8 bg-[#F5F5F5] shrink-0 overflow-hidden">
                  {p.images?.[0] && (
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      width={24}
                      height={32}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-black line-clamp-1">
                    {p.name}
                  </p>
                  <p className="text-[10px] text-black/40 mt-0.5">
                    {formatPrice(effectivePrice(p))}
                    {p.categories?.name && ` · ${p.categories.name}`}
                  </p>
                </div>
              </button>
            ))}

          {/* Empty */}
          {!loading && results.length === 0 && (
            <div className="px-3 py-2.5">
              <p className="text-[11px] text-black/40">No products found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
