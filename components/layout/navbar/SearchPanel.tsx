"use client";

import { useRef, useEffect, useCallback, startTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { useInstantSearch } from "@/hooks/useInstantSearch";

const MAX_QUERY_LEN = 100;

type SearchPanelProps = {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onClose: () => void;
};

export default function SearchPanel({
  searchQuery,
  setSearchQuery,
  onClose,
}: SearchPanelProps) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const dropdownActive = searchQuery.trim().length >= 2;
  const { results, loading } = useInstantSearch(searchQuery, dropdownActive);

  const showDropdown = dropdownActive && (loading || results.length > 0);
  const showNoResults = dropdownActive && !loading && results.length === 0;

  // Auto focus
  useEffect(() => {
    setTimeout(() => searchInputRef.current?.focus(), 50);
  }, []);

  // Click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  // Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSearch = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      //  Cap before pushing to URL
      const trimmed = searchQuery.trim().slice(0, MAX_QUERY_LEN);
      if (!trimmed) return;
      router.push(`${ROUTES.search}?q=${encodeURIComponent(trimmed)}`);
      startTransition(() => {
        setSearchQuery("");
        onClose();
      });
    },
    [searchQuery, router, setSearchQuery, onClose],
  );

  return (
    <>
      {/* Panel */}
      <div
        ref={panelRef}
        className="absolute top-full left-0 right-0 bg-white border-t border-stone-100 shadow-lg z-[51]"
      >
        <div className="max-w-3xl mx-auto px-4 py-5">
          {/* Input row */}
          <form
            role="combobox"
            aria-expanded={showDropdown || showNoResults}
            aria-haspopup="listbox"
            onSubmit={handleSearch}
            className="flex items-center gap-3 border-b border-stone-200 pb-3"
          >
            <Search
              className="w-4 h-4 text-stone-400 shrink-0"
              strokeWidth={1.5}
            />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search products…"
              value={searchQuery}
              maxLength={MAX_QUERY_LEN}
              onChange={(e) =>
                //  Cap at source — belt-and-suspenders with maxLength attr
                setSearchQuery(e.target.value.slice(0, MAX_QUERY_LEN))
              }
              className="flex-1 outline-none text-[14px] text-stone-700 placeholder:text-stone-300 bg-transparent tracking-[0.04em] font-light"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Search"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="text-stone-300 hover:text-stone-600 transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}
          </form>

          {/* Instant results */}
          {(showDropdown || showNoResults) && (
            <div
              className="pt-2 pb-1"
              role="listbox"
              aria-label="Search suggestions"
            >
              {/* Skeleton */}
              {loading && results.length === 0 && (
                <div className="flex flex-col gap-0.5 py-1">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 py-2.5 px-1"
                    >
                      <div className="w-10 h-12 bg-stone-100 animate-pulse shrink-0" />
                      <div className="flex flex-col gap-2 flex-1">
                        <div className="h-2.5 w-24 bg-stone-100 animate-pulse rounded" />
                        <div className="h-3.5 w-40 bg-stone-100 animate-pulse rounded" />
                      </div>
                      <div className="h-3.5 w-12 bg-stone-100 animate-pulse rounded" />
                    </div>
                  ))}
                </div>
              )}

              {/* Results */}
              {!loading && results.length > 0 && (
                <>
                  <ul className="flex flex-col gap-0.5">
                    {results.map((product) => {
                      const category = product.categories;
                      const href = ROUTES.product(
                        product.gender,
                        category?.slug ?? "uncategorized",
                        product.slug,
                      );
                      const price = product.discount_price ?? product.price;
                      return (
                        <li
                          key={product.id}
                          role="option"
                          aria-selected="false"
                        >
                          <Link
                            href={href}
                            onClick={onClose}
                            className="flex items-center gap-3 py-2.5 px-2 hover:bg-stone-50 active:bg-stone-100 transition-colors group rounded-sm -mx-2"
                          >
                            <div className="relative w-10 h-12 bg-stone-100 shrink-0 overflow-hidden">
                              {product.images?.[0] ? (
                                <Image
                                  src={product.images[0]}
                                  alt={product.name}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                                  sizes="40px"
                                />
                              ) : (
                                <div className="w-full h-full bg-stone-100" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[10px] tracking-[0.1em] uppercase text-stone-400 mb-0.5">
                                {category?.name ?? product.gender}
                              </p>
                              <p className="text-[13px] text-stone-800 truncate group-hover:text-stone-500 transition-colors">
                                {product.name}
                              </p>
                            </div>
                            <p className="text-[13px] font-medium text-stone-800 shrink-0">
                              ৳{price.toLocaleString()}
                            </p>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  {/* See all CTA */}
                  <div className="border-t border-stone-100 mt-2 pt-3">
                    <button
                      type="button"
                      onClick={() => handleSearch()}
                      className="flex items-center gap-1.5 text-[11px] tracking-[0.1em] uppercase text-stone-500 hover:text-black transition-colors group"
                    >
                      View all
                      <ArrowRight
                        className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
                        strokeWidth={1.5}
                      />
                    </button>
                  </div>
                </>
              )}

              {/* No results */}
              {showNoResults && (
                <p className="text-[12px] text-stone-400 py-3 px-1 tracking-wide">
                  No products found for &ldquo;{searchQuery}&rdquo;
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Desktop backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/20 hidden md:block"
        onClick={onClose}
        aria-hidden="true"
      />
    </>
  );
}
