"use client";

import useSWR from "swr";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Search, ArrowRight, ChevronDown } from "lucide-react";
import { useState, useMemo } from "react";
import { ROUTES } from "@/constants/routes";
import { Product } from "@/lib/queries/products";

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_QUERY_LEN = 100;

// ─── Fetcher ──────────────────────────────────────────────────────────────────

/**
 * Search mode — /api/products?q=... returns a plain Product[] array.
 * Listing mode — /api/products?gender=... returns { products, count, ... }.
 * This fetcher is only used for search, so we expect an array.
 */
const fetcher = async (url: string): Promise<Product[]> => {
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Search request failed: ${res.status}`);
  }

  const data: unknown = await res.json();

  // API search mode returns array directly
  if (Array.isArray(data)) return data;

  // Fallback: handle { products: [...] } shape defensively
  if (
    data &&
    typeof data === "object" &&
    "products" in data &&
    Array.isArray((data as { products: unknown }).products)
  ) {
    return (data as { products: Product[] }).products;
  }

  return [];
};

// ─── Sort ─────────────────────────────────────────────────────────────────────

type SortKey = "relevance" | "price_asc" | "price_desc" | "newest";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
];

function sortProducts(products: Product[], key: SortKey): Product[] {
  const arr = [...products];
  switch (key) {
    case "price_asc":
      return arr.sort(
        (a, b) => (a.discount_price ?? a.price) - (b.discount_price ?? b.price),
      );
    case "price_desc":
      return arr.sort(
        (a, b) => (b.discount_price ?? b.price) - (a.discount_price ?? a.price),
      );
    case "newest":
      return arr.sort(
        (a, b) =>
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime(),
      );
    default:
      return arr;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SearchResults() {
  const searchParams = useSearchParams();

  // Cap raw query before using it anywhere
  const rawQuery = searchParams.get("q") ?? "";
  const query = rawQuery.slice(0, MAX_QUERY_LEN).trim();

  const [sortKey, setSortKey] = useState<SortKey>("relevance");
  const [sortOpen, setSortOpen] = useState(false);

  const {
    data: results,
    isLoading,
    error,
  } = useSWR<Product[]>(
    query ? `/api/products?q=${encodeURIComponent(query)}` : null,
    fetcher,
    { shouldRetryOnError: false },
  );

  const searched = results !== undefined || error !== undefined;
  const sortedResults = useMemo(
    () => (results ? sortProducts(results, sortKey) : []),
    [results, sortKey],
  );

  // ── Empty query ──────────────────────────────────────────────────────────────
  if (!query) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 bg-white">
        <Search className="w-10 h-10 text-stone-200" strokeWidth={1} />
        <p
          className="text-2xl font-light text-stone-300"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          What are you looking for?
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 pb-20">
        {/* Header */}
        <div className="flex items-end justify-between mb-8 pb-5 border-b border-stone-200 gap-4">
          <div>
            <p className="text-[11px] tracking-[0.14em] uppercase text-stone-400 mb-1">
              Search results for
            </p>
            {/* React escapes JSX text — XSS safe */}
            <h1
              className="text-[28px] font-light text-stone-800 tracking-wide"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              {query}
            </h1>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {searched && !isLoading && !error && (
              <p className="text-[12px] text-stone-400 tracking-wide">
                {results!.length} {results!.length === 1 ? "result" : "results"}
              </p>
            )}

            {searched && !error && results && results.length > 1 && (
              <div className="relative">
                <button
                  onClick={() => setSortOpen((p) => !p)}
                  className="flex items-center gap-1.5 text-[11px] tracking-[0.08em] uppercase text-stone-600 hover:text-black transition-colors border border-stone-200 hover:border-stone-400 px-3 py-2"
                >
                  <span>
                    {SORT_OPTIONS.find((o) => o.value === sortKey)?.label}
                  </span>
                  <ChevronDown
                    className={`w-3 h-3 text-stone-400 transition-transform duration-200 ${
                      sortOpen ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>

                {sortOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setSortOpen(false)}
                    />
                    <div className="absolute right-0 top-full mt-1 bg-white border border-stone-200 shadow-md z-20 min-w-[180px]">
                      {SORT_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => {
                            setSortKey(opt.value);
                            setSortOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-[12px] tracking-wide transition-colors ${
                            sortKey === opt.value
                              ? "text-black font-medium bg-stone-50"
                              : "text-stone-500 hover:text-black hover:bg-stone-50"
                          }`}
                        >
                          {opt.value === sortKey && (
                            <span className="inline-block w-1 h-1 rounded-full bg-black mr-2 mb-0.5" />
                          )}
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex flex-col gap-3">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="flex gap-4 py-4 border-b border-stone-100"
              >
                <div className="w-16 h-20 bg-stone-100 animate-pulse shrink-0" />
                <div className="flex flex-col gap-2 flex-1 pt-1">
                  <div className="h-4 w-40 bg-stone-100 animate-pulse rounded" />
                  <div className="h-3 w-24 bg-stone-100 animate-pulse rounded" />
                  <div className="h-4 w-16 bg-stone-100 animate-pulse rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="py-20 text-center">
            <p
              className="text-3xl font-light text-stone-300 mb-3"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              Something went wrong
            </p>
            <p className="text-[12px] uppercase tracking-[0.1em] text-stone-400">
              Please try again in a moment
            </p>
          </div>
        )}

        {/* No Results */}
        {!isLoading && !error && searched && results!.length === 0 && (
          <div className="py-20 text-center">
            <p
              className="text-3xl font-light text-stone-300 mb-3"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              No results found
            </p>
            <p className="text-[12px] uppercase tracking-[0.1em] text-stone-400 mb-6">
              Try a different search term
            </p>
            <Link
              href={ROUTES.men}
              className="flex items-center justify-center gap-2 text-[11px] tracking-[0.12em] uppercase text-stone-800 border-b border-stone-300 pb-0.5 hover:border-stone-800 transition-colors group w-fit mx-auto"
            >
              Browse All Products
              <ArrowRight
                className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
                strokeWidth={1.5}
              />
            </Link>
          </div>
        )}

        {/* Results */}
        {!isLoading && !error && sortedResults.length > 0 && (
          <div className="divide-y divide-stone-100">
            {sortedResults.map((product) => {
              const category = product.categories;
              const href = ROUTES.product(
                product.gender,
                category?.slug ?? "uncategorized",
                product.slug,
              );
              const hasDiscount =
                product.discount_price !== null &&
                product.discount_price < product.price;

              return (
                <Link
                  key={product.id}
                  href={href}
                  className="flex gap-5 py-4 hover:bg-stone-50 transition-colors group px-2 -mx-2"
                >
                  <div className="relative w-16 h-20 bg-stone-100 shrink-0 overflow-hidden">
                    {product.images?.[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="64px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span
                          className="text-[8px] tracking-[0.15em] uppercase text-stone-300"
                          style={{ fontFamily: "var(--font-cormorant)" }}
                        >
                          Nixbird
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 items-center justify-between min-w-0">
                    <div className="flex flex-col gap-1 min-w-0">
                      <p className="text-[10px] tracking-[0.12em] uppercase text-stone-400">
                        {category?.name ?? product.gender}
                      </p>
                      <p className="text-[15px] text-stone-800 tracking-wide group-hover:text-stone-500 transition-colors line-clamp-1">
                        {product.name}
                      </p>
                      {product.description && (
                        <p className="text-[12px] text-stone-400 line-clamp-1 tracking-wide">
                          {product.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        {hasDiscount ? (
                          <>
                            <span className="text-[13px] font-medium text-stone-800">
                              ৳{product.discount_price!.toLocaleString()}
                            </span>
                            <span className="text-[11px] text-stone-400 line-through">
                              ৳{product.price.toLocaleString()}
                            </span>
                          </>
                        ) : (
                          <span className="text-[13px] font-medium text-stone-800">
                            ৳{product.price.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <ArrowRight
                      className="w-4 h-4 text-stone-300 group-hover:text-stone-600 group-hover:translate-x-1 transition-all duration-200 shrink-0 ml-4"
                      strokeWidth={1.5}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
