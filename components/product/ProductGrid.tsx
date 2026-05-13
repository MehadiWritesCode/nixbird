"use client";

import {
  useState,
  useMemo,
  useEffect,
  useTransition,
  useCallback,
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

  // body scroll lock
  useEffect(() => {
    document.body.style.overflow = mobileFilterOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileFilterOpen]);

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
    startFetch(async () => {
      const nextPage = Math.floor(loadedCount / PAGE_SIZE) + 1;
      const params = new URLSearchParams({
        gender,
        page: String(nextPage),
        limit: String(PAGE_SIZE),
        ...(categorySlug ? { category: categorySlug } : {}),
      });
      try {
        const res = await fetch(`/api/products?${params}`);
        if (!res.ok) return;
        const { products: newProducts }: { products: Product[] } =
          await res.json();
        setAllProducts((prev) => {
          const ids = new Set(prev.map((p) => p.id));
          return [...prev, ...newProducts.filter((p) => !ids.has(p.id))];
        });
        setLoadedCount((prev) => prev + newProducts.length);
      } catch {
        /* silently fail */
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
      {/* Header */}
      <div className="px-4 lg:px-12 xl:px-16 pt-3 pb-4 border-b border-stone-200">
        {/* Back link — desktop only, above title */}
        <div className="hidden md:block mb-1">
          <BackLink />
        </div>

        {/* Title row */}
        <div className="flex items-center justify-between">
          <h1
            className="hidden md:block text-[18px] font-light text-stone-800 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            {title}
          </h1>

          <div className="flex items-center gap-3">
            {/* Mobile filter button */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase text-stone-500 hover:text-stone-800 border border-stone-200 px-3 py-2 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
              Filter
              {hasActiveFilters && (
                <span className="bg-stone-800 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sort select */}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="text-[11px] font-sans text-stone-500 border border-stone-200 px-3 py-2 outline-none cursor-pointer hover:border-stone-400 transition-colors bg-white"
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

      <div className="flex items-start">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-64 xl:w-72 shrink-0 sticky top-0 self-start h-screen overflow-y-auto border-r border-stone-100 px-6 py-8 bg-white">
          <FilterPanel {...filterPanelProps} />
        </div>

        {/* Products Grid */}
        <div className="flex-1 min-w-0 overflow-hidden">
          {filteredProducts.length === 0 ? (
            <div className="py-24 text-center">
              <p
                className="text-3xl font-light text-stone-300 mb-3"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                No products found
              </p>
              <p className="text-[12px] uppercase tracking-[0.1em] text-stone-400 mb-4">
                Try adjusting your filters
              </p>
              <button
                onClick={clearFilters}
                className="text-[11px] tracking-[0.12em] uppercase text-stone-800 border-b border-stone-800 pb-0.5 hover:opacity-60 transition-opacity"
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
                >
                  {isFetchingMore && (
                    <div className="flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase text-stone-400">
                      <div className="w-4 h-4 border border-stone-300 border-t-stone-700 rounded-full animate-spin" />
                      Loading more
                    </div>
                  )}
                </div>
              )}

              {!serverHasMore &&
                !hasActiveFilters &&
                allProducts.length > PAGE_SIZE && (
                  <div className="col-span-full text-center py-10">
                    <p className="text-[11px] tracking-[0.1em] uppercase text-stone-300">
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
