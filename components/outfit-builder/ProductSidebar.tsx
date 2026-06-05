"use client";

import { useState } from "react";
import Image from "next/image";
import type { OutfitProduct } from "./types";

type Props = {
  products: OutfitProduct[];
  isSearching: boolean;
  onSearch: (query: string) => void;
  onDragStart: (product: OutfitProduct) => void;
  onTapAdd: (product: OutfitProduct) => void;
};

export function ProductSidebar({
  products,
  isSearching,
  onSearch,
  onDragStart,
  onTapAdd,
}: Props) {
  const [query, setQuery] = useState("");

  return (
    <aside className="flex flex-col border-r border-black/[0.08] overflow-hidden bg-white">
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-black/[0.06]">
        <p className="text-[9px] tracking-[0.14em] uppercase text-black/30 font-semibold mb-2">
          Products
        </p>
        <div className="flex items-center border border-black/12 focus-within:border-black/40 transition-colors bg-white">
          <svg
            className="w-3 h-3 ml-2 text-black/25 shrink-0"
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
            onChange={(e) => {
              setQuery(e.target.value);
              onSearch(e.target.value);
            }}
            placeholder="Search…"
            className="flex-1 px-1.5 py-1.5 text-[11px] text-black placeholder:text-black/25 bg-transparent outline-none"
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                onSearch("");
              }}
              className="mr-1.5 text-black/25 hover:text-black transition-colors"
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
          )}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {isSearching && (
          <p className="text-[10px] text-black/25 text-center py-8 px-3">
            Searching…
          </p>
        )}
        {!isSearching && !query.trim() && (
          <p className="text-[10px] text-black/25 text-center py-8 px-3">
            Search to find products
          </p>
        )}
        {!isSearching && query.trim() && products.length === 0 && (
          <p className="text-[10px] text-black/25 text-center py-8 px-3">
            No products found
          </p>
        )}
        {!isSearching &&
          products.map((p) => (
            <ProductRow
              key={p.id}
              product={p}
              onDragStart={onDragStart}
              onTapAdd={onTapAdd}
            />
          ))}
      </div>
    </aside>
  );
}

function ProductRow({
  product: p,
  onDragStart,
  onTapAdd,
}: {
  product: OutfitProduct;
  onDragStart: (product: OutfitProduct) => void;
  onTapAdd: (product: OutfitProduct) => void;
}) {
  const price = p.discount_price ?? p.price;

  return (
    <div
      draggable
      onDragStart={() => onDragStart(p)}
      className="group flex items-center gap-2 px-3 py-2 border-b border-black/[0.04] hover:bg-black/[0.02] transition-colors cursor-grab active:cursor-grabbing select-none"
    >
      <div className="w-8 h-10 shrink-0 overflow-hidden bg-[#F5F5F5]">
        {p.images?.[0] ? (
          <Image
            src={p.images[0]}
            alt={p.name}
            width={32}
            height={40}
            className="w-full h-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="w-full h-full bg-black/[0.04]" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-medium text-black leading-tight line-clamp-1">
          {p.name}
        </p>
        <p className="text-[10px] text-black/40 mt-0.5">
          ৳{price.toLocaleString("en-BD")}
        </p>
      </div>

      <button
        onClick={() => onTapAdd(p)}
        className="shrink-0 w-5 h-5 border border-black/15 flex items-center justify-center text-black/30 hover:border-black/40 hover:text-black transition-colors opacity-0 group-hover:opacity-100"
        title="Add to board"
      >
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
          <path
            d="M4 1v6M1 4h6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
