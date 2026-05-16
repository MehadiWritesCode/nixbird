"use client";

import {
  useState,
  useMemo,
  useEffect,
  useTransition,
  useCallback,
  useRef,
} from "react";
import { SlidersHorizontal } from "lucide-react";
import ProductCard from "./ProductCard";
import { Product } from "@/lib/queries/products";
import { Category } from "@/lib/queries/categories";
import { useIntersection } from "@/hooks/useInterSection";

import {
  PAGE_SIZE,
  SORT_OPTIONS,
  DEFAULT_FILTERS,
  Filters,
  SortOption,
  FilterPanelProps,
  effectivePrice,
} from "@/lib/utils/filter-utils";
import { ActiveFilters } from "./ProductGridSections/ActiveFilters";
import { FilterPanel } from "./ProductGridSections/FilterPanel";
import { FilterDrawer } from "./ProductGridSections/FilterDrawer";
import { BackLink } from "../ui/BackLink";

type Props = {
  products: Product[];
  categories: Category[];
  title: string;
  totalCount: number;
  gender: string;
  categorySlug?: string;
};

interface ProductsApiResponse {
  products: Product[];
  count: number;
  page: number;
  limit: number;
}

interface ProductsApiError {
  error: { message: string; code: string };
}

export default function ProductGrid({
  products: initialProducts,
  categories,
  totalCount,
  title,
  gender,
  categorySlug,
}: Props) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortOption>("newest");
  const [mobileFilterOpen, setMobileOpen] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>(initialProducts);
  const [loadedCount, setLoadedCount] = useState(initialProducts.length);
  const [isFetchingMore, startFetch] = useTransition();

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    document.body.style.overflow = mobileFilterOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileFilterOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.sizes.length > 0 ||
    filters.price !== null ||
    filters.inStock ||
    filters.onSale;

  const activeFilterCount =
    filters.categories.length + filters.sizes.length + (filters.price ? 1 : 0);

  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    if (filters.categories.length > 0)
      result = result.filter((p) =>
        filters.categories.includes(p.categories?.slug ?? ""),
      );

    if (filters.sizes.length > 0)
      result = result.filter((p) =>
        p.product_variants?.some((v) => filters.sizes.includes(v.size)),
      );

    if (filters.price) {
      const [min, max] = filters.price.split("-").map(Number);
      result = result.filter((p) => {
        const ep = effectivePrice(p);
        return ep >= min && ep <= max;
      });
    }

    if (filters.inStock)
      result = result.filter((p) =>
        p.product_variants?.some((v) => v.stock > 0),
      );

    if (filters.onSale)
      result = result.filter(
        (p) => p.discount_price !== null && p.discount_price < p.price,
      );

    if (sort === "price-asc")
      result.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    if (sort === "price-desc")
      result.sort((a, b) => effectivePrice(b) - effectivePrice(a));

    return result;
  }, [allProducts, filters, sort]);

  const serverHasMore = !hasActiveFilters && loadedCount < totalCount;

  const loadMoreFromServer = useCallback(() => {
    if (isFetchingMore || !serverHasMore) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    startFetch(async () => {
      const nextPage = Math.floor(loadedCount / PAGE_SIZE) + 1;
      const params = new URLSearchParams({
        gender,
        page: String(nextPage),
        limit: String(PAGE_SIZE),
        ...(categorySlug ? { category: categorySlug } : {}),
      });

      try {
        const res = await fetch(`/api/products?${params}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          const body = (await res
            .json()
            .catch(() => null)) as ProductsApiError | null;
          const code = body?.error?.code ?? "UNKNOWN";
          const msg = body?.error?.message ?? res.statusText;
          console.error(
            `[ProductGrid] API error ${res.status} (${code}): ${msg}`,
          );
          return;
        }

        const data = (await res.json()) as ProductsApiResponse;

        if (!Array.isArray(data.products)) {
          console.error("[ProductGrid] Unexpected API response shape:", data);
          return;
        }

        setAllProducts((prev) => {
          const ids = new Set(prev.map((p) => p.id));
          const incoming = data.products.filter((p) => {
            if (ids.has(p.id)) {
              if (process.env.NODE_ENV === "development") {
                console.warn(
                  `[ProductGrid] Duplicate product id skipped: ${p.id}`,
                );
              }
              return false;
            }
            return true;
          });
          return [...prev, ...incoming];
        });

        setLoadedCount((prev) => prev + data.products.length);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("[ProductGrid] Failed to load more products:", err);
      }
    });
  }, [isFetchingMore, serverHasMore, loadedCount, gender, categorySlug]);

  const { ref: loaderRef, isIntersecting } = useIntersection({
    threshold: 0.1,
    rootMargin: "300px",
  });

  useEffect(() => {
    if (!isIntersecting || hasActiveFilters) return;
    loadMoreFromServer();
  }, [isIntersecting, hasActiveFilters, loadMoreFromServer]);

  const updateFilter = (patch: Partial<Filters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));
  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  const filterPanelProps: FilterPanelProps = {
    categories,
    filters,
    hasActiveFilters,
    updateFilter,
    clearFilters,
  };

  return (
    <div className="bg-white min-h-screen">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="px-4 lg:px-6 pt-3 pb-4 border-b border-black/10">
        <div className="hidden md:block mb-1">
          <BackLink />
        </div>

        <div className="flex items-center justify-between gap-3">
          {/* Desktop title */}
          <h1 className="hidden md:block text-[18px] font-light font-serif text-gray-600 tracking-wide">
            {title}
          </h1>

          {/* Mobile: Filter left — Sort right | Desktop: both right */}
          <div className="flex items-center justify-between w-full md:w-auto md:ml-auto md:gap-3">
            {/* Filter button — left on mobile */}
            <button
              onClick={() => setMobileOpen(true)}
              aria-label={`Open filters${hasActiveFilters ? ` (${activeFilterCount} active)` : ""}`}
              className="lg:hidden flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase text-black font-medium border-[1px] border-gray-500 px-4 py-2.5 hover:bg-black hover:text-white active:bg-black/80 active:text-white active:scale-[0.97] transition-all duration-150"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={2} />
              Filter
              {hasActiveFilters && (
                <span className="bg-black text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sort select — right on mobile */}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort products"
              className="text-[11px] font-sans text-black font-medium border-[1px] border-gray-500 px-3 py-2.5 outline-none cursor-pointer bg-white active:bg-gray-300 transition-colors duration-150"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Tags */}
      {hasActiveFilters && (
        <ActiveFilters
          filters={filters}
          categories={categories}
          updateFilter={updateFilter}
          clearFilters={clearFilters}
        />
      )}

      {/* ── Body: Sidebar + Grid ────────────────────────────────── */}
      <div className="flex items-start">
        {/*
          Desktop Sidebar
          ──────────────────────────────────────────────────────
          sticky top-0 + h-screen + overflow-y-auto  →  sidebar
          stays fixed in viewport and scrolls its OWN content.

          scrollbarWidth / msOverflowStyle + [&::-webkit-scrollbar]
          hide the scrollbar on every browser while keeping scroll
          functionality intact.  Premium / Zara-style.
        */}
        <aside
          className="
            hidden lg:block
            w-64 xl:w-72 shrink-0
            sticky top-0
            h-screen
            overflow-y-auto
            border-r border-black/10
            bg-white
            [&::-webkit-scrollbar]:hidden
          "
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <div className="px-6 py-8">
            <FilterPanel {...filterPanelProps} />
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1 min-w-0 overflow-hidden">
          {filteredProducts.length === 0 ? (
            <div className="py-24 text-center">
              <p
                className="text-3xl font-light text-black mb-3"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                No products found
              </p>
              <p className="text-[12px] uppercase tracking-[0.1em] text-black/60 mb-4">
                Try adjusting your filters
              </p>
              <button
                onClick={clearFilters}
                className="text-[11px] tracking-[0.12em] uppercase text-black border-b-2 border-black pb-0.5 hover:border-transparent hover:text-black/50 active:scale-95 active:text-black/30 transition-all duration-150"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-[6px] px-2 md:px-0">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}

              {serverHasMore && (
                <div
                  ref={loaderRef}
                  className="col-span-full flex justify-center py-10"
                  aria-live="polite"
                  aria-label={
                    isFetchingMore ? "Loading more products" : undefined
                  }
                >
                  {isFetchingMore && (
                    <div className="flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase text-black">
                      <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                      Loading more
                    </div>
                  )}
                </div>
              )}

              {!serverHasMore &&
                !hasActiveFilters &&
                allProducts.length > PAGE_SIZE && (
                  <div className="col-span-full text-center py-10">
                    <p className="text-[11px] tracking-[0.1em] uppercase text-black/40">
                      All {totalCount} products shown
                    </p>
                  </div>
                )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      <FilterDrawer
        open={mobileFilterOpen}
        onClose={() => setMobileOpen(false)}
        filteredCount={filteredProducts.length}
        {...filterPanelProps}
      />
    </div>
  );
}
