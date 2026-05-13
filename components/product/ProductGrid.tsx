"use client";

import {
  useState,
  useMemo,
  useEffect,
  useTransition,
  useCallback,
} from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "./ProductCard";
import { Product } from "@/lib/queries/products";
import { SIZES } from "@/constants/sizes";
import { Category } from "@/lib/queries/categories";
import { useIntersection } from "@/hooks/useInterSection";

const PAGE_SIZE = 20;

const PRICE_RANGES = [
  { label: "Under ৳500", value: "0-500" },
  { label: "৳500 — ৳1,000", value: "500-1000" },
  { label: "৳1,000 — ৳2,000", value: "1000-2000" },
  { label: "Above ৳2,000", value: "2000-999999" },
] as const;

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
] as const;

type SortOption = (typeof SORT_OPTIONS)[number]["value"];

type Filters = {
  categories: string[];
  sizes: string[];
  price: string | null;
  inStock: boolean;
  onSale: boolean;
};

const DEFAULT_FILTERS: Filters = {
  categories: [],
  sizes: [],
  price: null,
  inStock: false,
  onSale: false,
};

type Props = {
  products: Product[];
  categories: Category[];
  title: string;
  totalCount: number;
  gender: string;
  categorySlug?: string;
};

function toggleItem<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];
}

function effectivePrice(p: Product): number {
  return p.discount_price ?? p.price;
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-stone-100 pb-5 mb-5">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between mb-4"
      >
        <span className="text-[10px] tracking-[0.16em] uppercase text-stone-700 font-medium">
          {title}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-stone-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          strokeWidth={1.5}
        />
      </button>
      {open && children}
    </div>
  );
}

function FilterCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="flex items-center gap-3 cursor-pointer group w-full text-left py-2 px-0"
    >
      <div
        className={`w-4 h-4 border flex items-center justify-center shrink-0 transition-all duration-150 ${
          checked
            ? "bg-stone-800 border-stone-800"
            : "border-stone-300 group-hover:border-stone-500"
        }`}
      >
        {checked && (
          <svg className="w-2.5 h-2.5" viewBox="0 0 8 8" fill="none">
            <path
              d="M1 4l2 2 4-4"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      <span
        className={`text-sm transition-colors ${
          checked
            ? "text-stone-800 font-medium"
            : "text-stone-500 group-hover:text-stone-800"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function ActiveTag({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] text-stone-700 bg-stone-100 px-2.5 py-1 rounded-sm">
      {label}
      <button
        onClick={onRemove}
        className="text-stone-400 hover:text-stone-700 transition-colors"
      >
        <X className="w-3 h-3" strokeWidth={2} />
      </button>
    </div>
  );
}

type FilterPanelProps = {
  categories: Category[];
  filters: Filters;
  hasActiveFilters: boolean;
  updateFilter: (patch: Partial<Filters>) => void;
  clearFilters: () => void;
};

function FilterPanel({
  categories,
  filters,
  hasActiveFilters,
  updateFilter,
  clearFilters,
}: FilterPanelProps) {
  return (
    <aside className="w-full">
      <FilterSection title="Category">
        <div className="flex flex-col">
          {categories.map((cat) => (
            <FilterCheckbox
              key={cat.id}
              label={cat.name}
              checked={filters.categories.includes(cat.slug)}
              onChange={() =>
                updateFilter({
                  categories: toggleItem(filters.categories, cat.slug),
                })
              }
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Size">
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() =>
                updateFilter({ sizes: toggleItem(filters.sizes, size) })
              }
              className={`w-9 h-9 text-[11px] border transition-all duration-150 ${
                filters.sizes.includes(size)
                  ? "bg-stone-800 text-white border-stone-800"
                  : "border-stone-200 text-stone-500 hover:border-stone-500 hover:text-stone-800"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Price">
        <div className="flex flex-col">
          {PRICE_RANGES.map((range) => (
            <FilterCheckbox
              key={range.value}
              label={range.label}
              checked={filters.price === range.value}
              onChange={() =>
                updateFilter({
                  price: filters.price === range.value ? null : range.value,
                })
              }
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Availability">
        <div className="flex flex-col">
          <FilterCheckbox
            label="In Stock"
            checked={filters.inStock}
            onChange={() => updateFilter({ inStock: !filters.inStock })}
          />
          <FilterCheckbox
            label="On Sale"
            checked={filters.onSale}
            onChange={() => updateFilter({ onSale: !filters.onSale })}
          />
        </div>
      </FilterSection>

      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="text-[11px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-700 transition-colors mt-1"
        >
          Clear all filters
        </button>
      )}
    </aside>
  );
}

export default function ProductGrid({
  products: initialProducts,
  categories,
  title,
  totalCount,
  gender,
  categorySlug,
}: Props) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortOption>("newest");
  const [mobileFilterOpen, setMobileOpen] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>(initialProducts);
  const [loadedCount, setLoadedCount] = useState(initialProducts.length);
  const [isFetchingMore, startFetch] = useTransition();

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (mobileFilterOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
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

  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    // Category filter — product level
    if (filters.categories.length > 0)
      result = result.filter((p) =>
        filters.categories.includes(p.categories?.slug ?? ""),
      );

    // Size filter — variant level
    if (filters.sizes.length > 0)
      result = result.filter((p) =>
        p.product_variants?.some((v) => filters.sizes.includes(v.size)),
      );

    // Price filter — product level (effective price)
    if (filters.price) {
      const [min, max] = filters.price.split("-").map(Number);
      result = result.filter((p) => {
        const ep = effectivePrice(p);
        return ep >= min && ep <= max;
      });
    }

    // In Stock filter — variant level (at least one variant with stock > 0)
    if (filters.inStock)
      result = result.filter((p) =>
        p.product_variants?.some((v) => v.stock > 0),
      );

    // On Sale filter — product level
    if (filters.onSale)
      result = result.filter(
        (p) => p.discount_price !== null && p.discount_price < p.price,
      );

    // Sorting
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

  const activeFilterCount =
    filters.categories.length + filters.sizes.length + (filters.price ? 1 : 0);

  const activeTags = [
    ...filters.categories.map((slug) => ({
      key: `cat-${slug}`,
      label: categories.find((c) => c.slug === slug)?.name ?? slug,
      onRemove: () =>
        updateFilter({
          categories: filters.categories.filter((c) => c !== slug),
        }),
    })),
    ...filters.sizes.map((size) => ({
      key: `size-${size}`,
      label: `Size: ${size}`,
      onRemove: () =>
        updateFilter({ sizes: filters.sizes.filter((s) => s !== size) }),
    })),
    ...(filters.price
      ? [
          {
            key: "price",
            label:
              PRICE_RANGES.find((r) => r.value === filters.price)?.label ?? "",
            onRemove: () => updateFilter({ price: null }),
          },
        ]
      : []),
    ...(filters.inStock
      ? [
          {
            key: "inStock",
            label: "In Stock",
            onRemove: () => updateFilter({ inStock: false }),
          },
        ]
      : []),
    ...(filters.onSale
      ? [
          {
            key: "onSale",
            label: "On Sale",
            onRemove: () => updateFilter({ onSale: false }),
          },
        ]
      : []),
  ];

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
      <div className="px-4 lg:px-12 xl:px-16 py-4 border-b border-stone-200">
        <div className="flex items-center justify-between">
          <div className="hidden md:flex items-center gap-3">
            <h1
              className="text-[18px] font-light text-stone-800 tracking-wide"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              {title}
            </h1>
          </div>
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
        <div className="px-4 lg:px-12 xl:px-16 py-3 border-b border-stone-100 flex items-center gap-2 flex-wrap">
          <span className="text-[11px] text-stone-400 tracking-wide">
            Filters:
          </span>
          {activeTags.map((tag) => (
            <ActiveTag
              key={tag.key}
              label={tag.label}
              onRemove={tag.onRemove}
            />
          ))}
          <button
            onClick={clearFilters}
            className="text-[11px] text-stone-400 hover:text-stone-700 transition-colors underline underline-offset-2"
          >
            Clear all
          </button>
        </div>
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
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-0.5 gap-y-0.5 px-3 md:px-0">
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

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/25 z-40 lg:hidden transition-opacity duration-300"
            onClick={() => setMobileOpen(false)}
          />

          {/* Drawer panel */}
          <div className="fixed top-0 right-0 bottom-0 w-[300px] bg-white z-50 lg:hidden flex flex-col border-l border-stone-200">
            {/* Drawer header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 flex-shrink-0">
              <span className="text-[11px] tracking-[0.16em] uppercase font-medium text-stone-700">
                Filters
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="text-stone-400 hover:text-stone-700 transition-colors p-1"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Scrollable filter body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FilterPanel {...filterPanelProps} />
            </div>

            {/* Sticky footer */}
            <div className="flex-shrink-0 px-5 py-4 border-t border-stone-100 flex flex-col gap-2">
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full bg-stone-800 text-white text-[12px] tracking-[0.12em] uppercase py-3 hover:bg-black transition-colors"
              >
                Show {filteredProducts.length} products
              </button>
              {hasActiveFilters && (
                <button
                  onClick={() => {
                    clearFilters();
                    setMobileOpen(false);
                  }}
                  className="w-full text-[11px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-700 transition-colors py-1"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
