"use client";

import {
  useState,
  useMemo,
  useEffect,
  useTransition,
  useCallback,
  useRef,
} from "react";
import ProductCard from "@/components/ui/shared/ProductCard";
import { Product } from "@/lib/queries/products";
import { Category } from "@/lib/queries/categories";
import { useIntersection } from "@/hooks/useInterSection";

import {
  PAGE_SIZE,
  DEFAULT_FILTERS,
  Filters,
  SortOption,
  effectivePrice,
} from "@/lib/utils/filter";
import TopProductFilter from "./TopProductFilter";
import { FilterDrawer } from "./FilterDrawer";
import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  products: Product[];
  categories: Category[];
  title: string;
  totalCount: number;
  gender: string; // "men" | "women" | "all"
  department: string; // dept slug | "all"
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

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProductGrid({
  products: initialProducts,
  categories,
  totalCount,
  title,
  gender,
  department,
  categorySlug,
}: Props) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortOption>("newest");
  const [filterOpen, setFilterOpen] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>(initialProducts);
  const [loadedCount, setLoadedCount] = useState(initialProducts.length);
  const [isFetchingMore, startFetch] = useTransition();
  const [fetchError, setFetchError] = useState(false);
  const [navbarOffset, setNavbarOffset] = useState(92);

  const isShopAll = department === "all";

  useEffect(() => {
    const measure = () => {
      const navbar = document.querySelector(
        "nav[aria-label='Main navigation']",
      ) as HTMLElement | null;
      if (navbar) setNavbarOffset(navbar.getBoundingClientRect().bottom);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const abortRef = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  useEffect(() => {
    setFilters(DEFAULT_FILTERS);
    setAllProducts(initialProducts);
    setLoadedCount(initialProducts.length);
    setFetchError(false);
  }, [categorySlug, gender, department, initialProducts]);

  // ── Derived filter state ──
  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.sizes.length > 0 ||
    filters.price !== null ||
    filters.inStock ||
    filters.onSale;

  const activeFilterCount =
    filters.categories.length +
    filters.sizes.length +
    (filters.price ? 1 : 0) +
    (filters.inStock ? 1 : 0) +
    (filters.onSale ? 1 : 0);

  // ── Client-side filtering + sorting ──
  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    if (categorySlug)
      result = result.filter((p) => p.categories?.slug === categorySlug);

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
  }, [allProducts, filters, sort, categorySlug]);

  // ── Infinite scroll ──
  const serverHasMore = loadedCount < totalCount;

  const loadMoreFromServer = useCallback(() => {
    if (isFetchingMore || !serverHasMore) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    startFetch(async () => {
      const nextPage = Math.floor(loadedCount / PAGE_SIZE) + 1;

      // ✅ /shop (all) uses different API param
      const params = new URLSearchParams({
        page: String(nextPage),
        limit: String(PAGE_SIZE),
        ...(isShopAll
          ? { all: "true" }
          : {
              department,
              gender,
              ...(categorySlug ? { category: categorySlug } : {}),
            }),
      });

      try {
        const res = await fetch(`/api/products?${params}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          const body = (await res
            .json()
            .catch(() => null)) as ProductsApiError | null;
          console.error(
            `[ProductGrid] API error ${res.status} (${body?.error?.code ?? "UNKNOWN"}): ${body?.error?.message ?? res.statusText}`,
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
          return [
            ...prev,
            ...data.products.filter((p) => {
              if (ids.has(p.id)) return false;
              return true;
            }),
          ];
        });
        setLoadedCount((prev) => prev + data.products.length);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("[ProductGrid] Failed to load more products:", err);
        setFetchError(true);
      }
    });
  }, [
    isFetchingMore,
    serverHasMore,
    loadedCount,
    department,
    gender,
    categorySlug,
    isShopAll,
  ]);

  const { ref: loaderRef, isIntersecting } = useIntersection({
    threshold: 0.1,
    rootMargin: "300px",
  });

  useEffect(() => {
    if (!isIntersecting) return;
    loadMoreFromServer();
  }, [isIntersecting, loadMoreFromServer]);

  const updateFilter = (patch: Partial<Filters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));
  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  // ── Breadcrumb ──
  const breadcrumb = isShopAll ? (
    <nav
      aria-label="Breadcrumb"
      className="px-4 lg:px-8 flex items-center gap-2 h-10 font-serif"
    >
      <Link
        href="/"
        className="text-[13px] tracking-wide text-gray-500 hover:text-black transition-colors duration-150"
      >
        Home
      </Link>
      <span className="text-[13px] text-gray-600">/</span>
      <span className="text-[13px] tracking-wide text-gray-500 font-semibold">
        Shop All
      </span>
    </nav>
  ) : (
    <nav
      aria-label="Breadcrumb"
      className="px-4 lg:px-8 flex items-center gap-2 h-10 font-serif"
    >
      <Link
        href="/"
        className="text-[13px] tracking-wide text-gray-500 hover:text-black transition-colors duration-150"
      >
        Home
      </Link>
      <span className="text-[13px] text-gray-600">/</span>
      <Link
        href={`/${department}/${gender}`}
        className="text-[13px] tracking-wide text-gray-500 hover:text-black transition-colors duration-150"
      >
        {gender.charAt(0).toUpperCase() + gender.slice(1)}
      </Link>
      {categorySlug && (
        <>
          <span className="text-[13px] text-gray-600">/</span>
          <span className="text-[13px] tracking-wide text-gray-500 font-semibold">
            {title}
          </span>
        </>
      )}
    </nav>
  );

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="bg-white min-h-screen">
      {breadcrumb}

      {/* Top filter bar */}
      <TopProductFilter
        categories={categories}
        filters={filters}
        sort={sort}
        totalCount={totalCount}
        filteredCount={filteredProducts.length}
        hasActiveFilters={hasActiveFilters}
        activeFilterCount={activeFilterCount}
        onSortChange={setSort}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
        onFilterOpen={() => setFilterOpen(true)}
        gender={gender}
        categorySlug={categorySlug}
      />

      {/* Product grid */}
      <div className="md:px-0">
        {filteredProducts.length === 0 ? (
          <div className="py-28 text-center">
            <p
              className="text-3xl font-light text-black mb-3"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              No products found
            </p>
            <p className="text-[11px] uppercase tracking-[0.12em] text-black/50 mb-5">
              Try adjusting your filters
            </p>
            <button
              onClick={clearFilters}
              className="text-[11px] tracking-[0.12em] uppercase text-black border-b border-black pb-0.5 hover:text-black/40 hover:border-transparent transition-all duration-150"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-[2px] gap-y-[6px]">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}

            {serverHasMore && (
              <div
                ref={loaderRef}
                className="col-span-full flex justify-center py-12"
                aria-live="polite"
                aria-label={
                  isFetchingMore ? "Loading more products" : undefined
                }
              >
                {fetchError ? (
                  <div className="flex flex-col items-center gap-3">
                    <p className="text-[11px] tracking-[0.12em] uppercase text-black/40">
                      Failed to load products
                    </p>
                    <button
                      onClick={() => {
                        setFetchError(false);
                        loadMoreFromServer();
                      }}
                      className="text-[11px] tracking-[0.12em] uppercase text-black border-b border-black pb-0.5 hover:text-black/40 transition-all"
                    >
                      Try again
                    </button>
                  </div>
                ) : isFetchingMore ? (
                  <div className="flex items-center gap-2.5 text-[11px] tracking-[0.12em] uppercase text-black/40">
                    <div className="w-3.5 h-3.5 border border-black/20 border-t-black rounded-full animate-spin" />
                    Loading
                  </div>
                ) : null}
              </div>
            )}

            {!serverHasMore &&
              !hasActiveFilters &&
              allProducts.length > PAGE_SIZE && (
                <div className="col-span-full text-center py-10">
                  <span className="text-[11px] tracking-[0.12em] uppercase text-black/25">
                    All {totalCount.toLocaleString()} items shown
                  </span>
                </div>
              )}
          </div>
        )}
      </div>

      {/* Filter Drawer */}
      <FilterDrawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        categories={categories}
        filters={filters}
        filteredCount={filteredProducts.length}
        hasActiveFilters={hasActiveFilters}
        updateFilter={updateFilter}
        clearFilters={clearFilters}
        topOffset={navbarOffset}
        gender={gender}
        categorySlug={categorySlug}
      />
    </div>
  );
}
