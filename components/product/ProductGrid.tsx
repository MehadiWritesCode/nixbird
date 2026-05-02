'use client'

import { useState, useMemo, useEffect } from 'react'
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import ProductCard from './ProductCard'
import { Product } from '@/lib/queries/products'
import { SIZES } from '@/constants/sizes'
import { Category } from '@/lib/queries/categories'
import { useIntersection } from '@/hooks/useInterSection'

// ── Constants ──

const PAGE_SIZE = 12

const PRICE_RANGES = [
  { label: 'Under ৳500',        value: '0-500'       },
  { label: '৳500 — ৳1,000',    value: '500-1000'    },
  { label: '৳1,000 — ৳2,000',  value: '1000-2000'   },
  { label: 'Above ৳2,000',      value: '2000-999999' },
] as const

const SORT_OPTIONS = [
  { label: 'Newest',             value: 'newest'     },
  { label: 'Price: Low to High', value: 'price-asc'  },
  { label: 'Price: High to Low', value: 'price-desc' },
] as const

// ── Types ──

type SortOption = (typeof SORT_OPTIONS)[number]['value']

type Filters = {
  categories: string[]
  sizes: string[]
  price: string | null
  inStock: boolean
  onSale: boolean
}

const DEFAULT_FILTERS: Filters = {
  categories: [],
  sizes: [],
  price: null,
  inStock: false,
  onSale: false,
}

type Props = {
  products: Product[]
  categories: Category[]
  title: string
}

// ── Generic Helpers ──

/** একটা array থেকে item toggle — category ও size দুটোতেই ব্যবহার হয় */
function toggleItem<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item]
}

/** product-এর effective price (discount থাকলে সেটা, না থাকলে regular) */
function effectivePrice(p: Product): number {
  return p.discount_price ?? p.price
}

// ── Small UI Components ──

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true)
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
          className={`w-3 h-3 text-stone-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          strokeWidth={1.5}
        />
      </button>
      {open && children}
    </div>
  )
}

function FilterCheckbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="flex items-center gap-2.5 cursor-pointer group w-full text-left"
    >
      <div
        className={`w-3.5 h-3.5 border rounded-sm flex items-center justify-center shrink-0 transition-all duration-150 ${
          checked ? 'bg-stone-800 border-stone-800' : 'border-stone-300 group-hover:border-stone-500'
        }`}
      >
        {checked && (
          <svg className="w-2 h-2" viewBox="0 0 8 8" fill="none">
            <path d="M1 4l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <span className={`text-[13px] transition-colors ${checked ? 'text-stone-800 font-medium' : 'text-stone-500 group-hover:text-stone-800'}`}>
        {label}
      </span>
    </button>
  )
}

function ActiveTag({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] text-stone-700 bg-stone-100 px-2.5 py-1 rounded-sm">
      {label}
      <button onClick={onRemove} className="text-stone-400 hover:text-stone-700 transition-colors">
        <X className="w-3 h-3" strokeWidth={2} />
      </button>
    </div>
  )
}

// ── Filter Panel ──

type FilterPanelProps = {
  categories: Category[]
  filters: Filters
  hasActiveFilters: boolean
  updateFilter: (patch: Partial<Filters>) => void
  clearFilters: () => void
}

function FilterPanel({ categories, filters, hasActiveFilters, updateFilter, clearFilters }: FilterPanelProps) {
  return (
    <aside className="w-full">

      <FilterSection title="Category">
        <div className="flex flex-col gap-2.5">
          {categories.map((cat) => (
            <FilterCheckbox
              key={cat.id}
              label={cat.name}
              checked={filters.categories.includes(cat.slug)}
              onChange={() => updateFilter({ categories: toggleItem(filters.categories, cat.slug) })}
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Size">
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() => updateFilter({ sizes: toggleItem(filters.sizes, size) })}
              className={`w-9 h-9 text-[11px] border transition-all duration-150 ${
                filters.sizes.includes(size)
                  ? 'bg-stone-800 text-white border-stone-800'
                  : 'border-stone-200 text-stone-500 hover:border-stone-500 hover:text-stone-800'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Price">
        <div className="flex flex-col gap-2.5">
          {PRICE_RANGES.map((range) => (
            <FilterCheckbox
              key={range.value}
              label={range.label}
              checked={filters.price === range.value}
              onChange={() => updateFilter({ price: filters.price === range.value ? null : range.value })}
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Availability">
        <div className="flex flex-col gap-2.5">
          <FilterCheckbox label="In Stock" checked={filters.inStock} onChange={() => updateFilter({ inStock: !filters.inStock })} />
          <FilterCheckbox label="On Sale"  checked={filters.onSale}  onChange={() => updateFilter({ onSale:  !filters.onSale  })} />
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
  )
}

// ── Main Component ──

export default function ProductGrid({ products, categories, title }: Props) {
  const [filters, setFilters]             = useState<Filters>(DEFAULT_FILTERS)
  const [sort, setSort]                   = useState<SortOption>('newest')
  const [mobileFilterOpen, setMobileOpen] = useState(false)
  const [visibleCount, setVisibleCount]   = useState(PAGE_SIZE)

  // ✅ filter + pagination reset একই handler-এ — React 19 batch করে single render করে
  const updateFilter = (patch: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...patch }))
    setVisibleCount(PAGE_SIZE)
  }

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS)
    setVisibleCount(PAGE_SIZE)
  }

  const handleSortChange = (value: SortOption) => {
    setSort(value)
    setVisibleCount(PAGE_SIZE)
  }

  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.sizes.length > 0      ||
    filters.price !== null        ||
    filters.inStock               ||
    filters.onSale

  const activeFilterCount =
    filters.categories.length + filters.sizes.length + (filters.price ? 1 : 0)

  const filteredProducts = useMemo(() => {
    let result = [...products]

    if (filters.categories.length > 0)
      result = result.filter((p) => filters.categories.includes(p.categories?.slug ?? ''))

    if (filters.sizes.length > 0)
      result = result.filter((p) => filters.sizes.some((s) => p.sizes?.includes(s)))

    if (filters.price) {
      const [min, max] = filters.price.split('-').map(Number)
      result = result.filter((p) => {
        const price = effectivePrice(p)
        return price >= min && price <= max
      })
    }

    if (filters.inStock) result = result.filter((p) => (p.stock ?? 0) > 0)
    if (filters.onSale)  result = result.filter((p) => p.discount_price !== null && p.discount_price < p.price)

    if (sort === 'price-asc')  result.sort((a, b) => effectivePrice(a) - effectivePrice(b))
    if (sort === 'price-desc') result.sort((a, b) => effectivePrice(b) - effectivePrice(a))

    return result
  }, [products, filters, sort])

  const visibleProducts = filteredProducts.slice(0, visibleCount)
  const hasMore         = visibleCount < filteredProducts.length

  // Infinite scroll
  const { ref: loaderRef, isIntersecting } = useIntersection({ threshold: 0.1, rootMargin: '200px' })

  useEffect(() => {
    if (!isIntersecting || !hasMore) return
    const t = setTimeout(
      () => setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredProducts.length)),
      100,
    )
    return () => clearTimeout(t)
  }, [isIntersecting, hasMore, filteredProducts.length])

  // Active tags — data-driven array, JSX-এ একটাই .map()
  const activeTags = [
    ...filters.categories.map((slug) => ({
      key: `cat-${slug}`,
      label: categories.find((c) => c.slug === slug)?.name ?? slug,
      onRemove: () => updateFilter({ categories: filters.categories.filter((c) => c !== slug) }),
    })),
    ...filters.sizes.map((size) => ({
      key: `size-${size}`,
      label: `Size: ${size}`,
      onRemove: () => updateFilter({ sizes: filters.sizes.filter((s) => s !== size) }),
    })),
    ...(filters.price ? [{
      key: 'price',
      label: PRICE_RANGES.find((r) => r.value === filters.price)?.label ?? '',
      onRemove: () => updateFilter({ price: null }),
    }] : []),
    ...(filters.inStock ? [{ key: 'inStock', label: 'In Stock', onRemove: () => updateFilter({ inStock: false }) }] : []),
    ...(filters.onSale  ? [{ key: 'onSale',  label: 'On Sale',  onRemove: () => updateFilter({ onSale:  false }) }] : []),
  ]

  const filterPanelProps: FilterPanelProps = {
    categories, filters, hasActiveFilters, updateFilter, clearFilters,
  }

  return (
    <div className="bg-white min-h-screen">

      {/* Header */}
      <div className="px-4 lg:px-12 xl:px-16 py-4 border-b border-stone-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1
              className="text-[18px] font-light text-stone-800 tracking-wide"
              style={{ fontFamily: 'var(--font-cormorant)' }}
            >
              {title}
            </h1>
            <span className="text-[12px] text-stone-400">({filteredProducts.length})</span>
          </div>

          <div className="flex items-center gap-3">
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
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="text-[11px] font-sans text-stone-500 border border-stone-200 px-3 py-2 outline-none cursor-pointer hover:border-stone-400 transition-colors bg-white"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Tags — একটাই .map() */}
      {hasActiveFilters && (
        <div className="px-4 lg:px-12 xl:px-16 py-3 border-b border-stone-100 flex items-center gap-2 flex-wrap">
          <span className="text-[11px] text-stone-400 tracking-wide">Filters:</span>
          {activeTags.map((tag) => (
            <ActiveTag key={tag.key} label={tag.label} onRemove={tag.onRemove} />
          ))}
          <button
            onClick={clearFilters}
            className="text-[11px] text-stone-400 hover:text-stone-700 transition-colors underline underline-offset-2"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Layout */}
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
                style={{ fontFamily: 'var(--font-cormorant)' }}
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
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 border-l border-t border-stone-200">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}

              {hasMore && (
                <div ref={loaderRef} className="col-span-full flex justify-center py-10 border-r border-b border-stone-200">
                  <div className="flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase text-stone-400">
                    <div className="w-4 h-4 border border-stone-300 border-t-stone-700 rounded-full animate-spin" />
                    Loading more
                  </div>
                </div>
              )}

              {!hasMore && filteredProducts.length > PAGE_SIZE && (
                <div className="col-span-full text-center py-10 border-r border-b border-stone-200">
                  <p className="text-[11px] tracking-[0.1em] uppercase text-stone-300">
                    All {filteredProducts.length} products shown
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
          <div className="fixed inset-0 bg-black/20 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
          <div className="fixed bottom-0 left-0 right-0 bg-white z-50 lg:hidden rounded-t-xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
              <span className="text-[12px] tracking-[0.12em] uppercase font-medium text-stone-700">Filters</span>
              <button onClick={() => setMobileOpen(false)}>
                <X className="w-5 h-5 text-stone-400" strokeWidth={1.5} />
              </button>
            </div>
            <div className="px-5 py-4">
              <FilterPanel {...filterPanelProps} />
            </div>
            <div className="px-5 py-4 border-t border-stone-100">
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full bg-stone-800 text-white text-[12px] tracking-[0.12em] uppercase py-3 hover:bg-black transition-colors"
              >
                Show {filteredProducts.length} products
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
