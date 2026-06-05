"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";

// ── Types ────────────────────────────────────────────────────────────────────

type SearchProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  discount_price: number | null;
  images: string[] | null;
  categories: { id: string; name: string; slug: string } | null;
  product_variants:
    | {
        id: string;
        size: string;
        color: string;
        color_hex: string | null;
        stock: number;
      }[]
    | null;
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatPrice(n: number) {
  return `৳${n.toLocaleString("en-BD")}`;
}

function effectivePrice(p: SearchProduct) {
  return p.discount_price ?? p.price;
}

function getAvailableSizes(p: SearchProduct) {
  return (
    p.product_variants
      ?.filter((v) => v.stock > 0)
      .map((v) => v.size)
      .filter(Boolean) ?? []
  );
}

function getAllSizes(p: SearchProduct) {
  return p.product_variants?.map((v) => v.size).filter(Boolean) ?? [];
}

function getColors(p: SearchProduct) {
  const seen = new Set<string>();
  return (
    p.product_variants?.filter((v) => {
      if (seen.has(v.color)) return false;
      seen.add(v.color);
      return true;
    }) ?? []
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SizeChips({ sizes }: { sizes: string[] }) {
  if (!sizes.length) return <span className="text-black/30">—</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {sizes.map((s) => (
        <span
          key={s}
          className="border border-black/20 text-[11px] px-1.5 py-0.5"
        >
          {s}
        </span>
      ))}
    </div>
  );
}

function ColorDots({ product }: { product: SearchProduct }) {
  const colors = getColors(product);
  if (!colors.length) return <span className="text-black/30">—</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {colors.map((v) => (
        <span
          key={v.color}
          title={v.color}
          className="w-4 h-4 rounded-full border border-black/10 inline-block"
          style={{ backgroundColor: v.color_hex ?? "#ccc" }}
        />
      ))}
    </div>
  );
}

function SearchBox({
  slot,
  selected,
  onSelect,
  onClear,
  otherSelected,
}: {
  slot: "A" | "B";
  selected: SearchProduct | null;
  onSelect: (p: SearchProduct) => void;
  onClear: () => void;
  otherSelected: SearchProduct | null;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const search = useCallback(
    async (q: string) => {
      if (q.length < 2) {
        setResults([]);
        setOpen(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        const filtered = (data.products as SearchProduct[]).filter(
          (p) => p.id !== otherSelected?.id,
        );
        setResults(filtered);
        setOpen(true);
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

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (selected) {
    return (
      <div className="relative">
        {/* Selected product card */}
        <div className="border border-black/10 p-3 flex items-center gap-3">
          <div className="w-10 h-12 bg-[#F7F6F3] shrink-0 overflow-hidden">
            {selected.images?.[0] && (
              <Image
                src={selected.images[0]}
                alt={selected.name}
                width={40}
                height={48}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] text-black font-medium leading-snug line-clamp-1">
              {selected.name}
            </p>
            <p className="text-[12px] text-black/50 mt-0.5">
              {formatPrice(effectivePrice(selected))}
            </p>
          </div>
          <button
            onClick={onClear}
            className="shrink-0 w-7 h-7 flex items-center justify-center hover:bg-black/5 rounded transition-colors"
            aria-label="Remove"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path
                d="M1 1L9 9M9 1L1 9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center border border-black/20 focus-within:border-black transition-colors duration-150">
        <svg
          className="w-4 h-4 ml-3 text-black/30 shrink-0"
          viewBox="0 0 16 16"
          fill="none"
        >
          <circle
            cx="6.5"
            cy="6.5"
            r="5"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <path
            d="M10.5 10.5L14 14"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search product ${slot}…`}
          className="flex-1 px-3 py-3 text-[13px] text-black placeholder:text-black/30 bg-transparent outline-none"
        />
        {loading && (
          <div className="mr-3 w-3.5 h-3.5 border border-black/20 border-t-black rounded-full animate-spin shrink-0" />
        )}
      </div>

      {/* Dropdown */}
      {open && results.length > 0 && (
        <div className="absolute top-[calc(100%+4px)] left-0 right-0 z-50 bg-white border border-black/10 shadow-[0_4px_20px_rgba(0,0,0,0.08)] max-h-64 overflow-y-auto">
          {results.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                onSelect(p);
                setQuery("");
                setOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-black/[0.03] active:bg-black/[0.06] transition-colors text-left"
            >
              <div className="w-8 h-10 bg-[#F7F6F3] shrink-0 overflow-hidden">
                {p.images?.[0] && (
                  <Image
                    src={p.images[0]}
                    alt={p.name}
                    width={32}
                    height={40}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] text-black leading-snug line-clamp-1">
                  {p.name}
                </p>
                <p className="text-[11px] text-black/40 mt-0.5">
                  {formatPrice(effectivePrice(p))}
                  {p.categories?.name && ` · ${p.categories.name}`}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {open && query.length >= 2 && results.length === 0 && !loading && (
        <div className="absolute top-[calc(100%+4px)] left-0 right-0 z-50 bg-white border border-black/10 px-4 py-3">
          <p className="text-[12px] text-black/40">No products found</p>
        </div>
      )}
    </div>
  );
}

// ── Compare Row ───────────────────────────────────────────────────────────────

function CompareRow({
  label,
  a,
  b,
  highlight,
}: {
  label: string;
  a: React.ReactNode;
  b: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`border-b border-black/[0.06] ${highlight ? "bg-[#FAFAF9]" : ""}`}
    >
      <div className="px-4 pt-3 pb-1">
        <span className="text-[10px] tracking-[0.14em] uppercase text-black/35 font-medium">
          {label}
        </span>
      </div>
      <div className="grid grid-cols-2">
        <div className="px-4 pb-3 text-[13px] text-black border-r border-black/[0.06]">
          {a}
        </div>
        <div className="px-4 pb-3 text-[13px] text-black">{b}</div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function CompareClient() {
  const [productA, setProductA] = useState<SearchProduct | null>(null);
  const [productB, setProductB] = useState<SearchProduct | null>(null);

  const bothSelected = productA && productB;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-black/[0.07] px-4 h-12 flex items-center justify-between">
        <Link
          href="/"
          className="text-[11px] tracking-[0.12em] uppercase text-black/50 hover:text-black transition-colors duration-150"
        >
          ← Back
        </Link>
        <span className="text-[12px] tracking-[0.14em] uppercase text-black font-medium">
          Compare
        </span>
        <div className="w-12" />
      </div>

      <div className="px-4 pt-5 pb-4 max-w-2xl mx-auto">
        {/* Search boxes */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <SearchBox
            slot="A"
            selected={productA}
            onSelect={setProductA}
            onClear={() => setProductA(null)}
            otherSelected={productB}
          />
          <SearchBox
            slot="B"
            selected={productB}
            onSelect={setProductB}
            onClear={() => setProductB(null)}
            otherSelected={productA}
          />
        </div>

        {/* Empty state */}
        {!bothSelected && (
          <div className="py-16 text-center">
            <p className="text-[11px] tracking-[0.12em] uppercase text-black/30">
              {!productA && !productB
                ? "Search and select two products to compare"
                : "Select one more product to compare"}
            </p>
          </div>
        )}

        {/* Comparison table */}
        {bothSelected && (
          <div className="border border-black/[0.08]">
            {/* Product headers */}
            <div className="grid grid-cols-2 border-b border-black/10">
              {[productA, productB].map((p) => (
                <div
                  key={p.id}
                  className="p-4 flex flex-col gap-3 border-r last:border-r-0 border-black/[0.06]"
                >
                  <div className="aspect-[3/4] bg-[#F7F6F3] overflow-hidden">
                    {p.images?.[0] && (
                      <Image
                        src={p.images[0]}
                        alt={p.name}
                        width={300}
                        height={400}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-[13px] text-black font-medium leading-snug line-clamp-2">
                      {p.name}
                    </p>
                    <div className="flex items-baseline gap-1.5 mt-1">
                      <span className="text-[14px] text-black">
                        {formatPrice(effectivePrice(p))}
                      </span>
                      {p.discount_price && (
                        <span className="text-[12px] text-black/30 line-through">
                          {formatPrice(p.price)}
                        </span>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/products/${p.slug}`}
                    className="block text-center text-[11px] tracking-[0.1em] uppercase border border-black py-2.5 hover:bg-black hover:text-white transition-all duration-150"
                  >
                    View Product
                  </Link>
                </div>
              ))}
            </div>

            {/* Rows */}
            <CompareRow
              label="Category"
              a={productA.categories?.name ?? "—"}
              b={productB.categories?.name ?? "—"}
            />
            <CompareRow
              label="Price"
              a={
                <span className={productA.discount_price ? "text-red-600" : ""}>
                  {formatPrice(effectivePrice(productA))}
                </span>
              }
              b={
                <span className={productB.discount_price ? "text-red-600" : ""}>
                  {formatPrice(effectivePrice(productB))}
                </span>
              }
              highlight
            />
            <CompareRow
              label="On Sale"
              a={productA.discount_price ? "Yes" : "No"}
              b={productB.discount_price ? "Yes" : "No"}
            />
            <CompareRow
              label="Available Sizes"
              a={<SizeChips sizes={getAvailableSizes(productA)} />}
              b={<SizeChips sizes={getAvailableSizes(productB)} />}
              highlight
            />
            <CompareRow
              label="All Sizes"
              a={<SizeChips sizes={getAllSizes(productA)} />}
              b={<SizeChips sizes={getAllSizes(productB)} />}
            />
            <CompareRow
              label="Colors"
              a={<ColorDots product={productA} />}
              b={<ColorDots product={productB} />}
              highlight
            />
            <CompareRow
              label="In Stock"
              a={
                getAvailableSizes(productA).length > 0
                  ? `Yes (${getAvailableSizes(productA).length} sizes)`
                  : "Out of stock"
              }
              b={
                getAvailableSizes(productB).length > 0
                  ? `Yes (${getAvailableSizes(productB).length} sizes)`
                  : "Out of stock"
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
