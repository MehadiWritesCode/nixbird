'use client'

import { useState, useMemo } from 'react'
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import ProductCard from './ProductCard'
import { Product } from '@/lib/queries/products'
import { SIZES } from '@/constants/sizes'
import { Category } from '@/lib/queries/categories'

type SortOption = 'newest' | 'price-asc' | 'price-desc'

type Props = {
  products: Product[]
  categories: Category[]
  title: string
}

// ── Helper Components ──

function FilterSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(true)
  return (
    <div className="border-b border-stone-100 pb-5 mb-5">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between mb-4"
      >
        <span className="text-[10px] tracking-[0.16em] uppercase text-stone-700 font-medium">
          {title}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-stone-400 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          strokeWidth={1.5}
        />
      </button>
      {open && children}
    </div>
  )
}

function FilterCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <div
        className={`w-3.5 h-3.5 border rounded-sm flex items-center justify-center shrink-0 transition-all duration-150 ${
          checked
            ? 'bg-stone-800 border-stone-800'
            : 'border-stone-300 group-hover:border-stone-500'
        }`}
      >
        {checked && (
          <svg className="w-2 h-2" viewBox="0 0 8 8" fill="none">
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
        className={`text-[13px] transition-colors ${
          checked
            ? 'text-stone-800 font-medium'
            : 'text-stone-500 group-hover:text-stone-800'
        }`}
      >
        {label}
      </span>
    </label>
  )
}

function ActiveTag({
  label,
  onRemove,
}: {
  label: string
  onRemove: () => void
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
  )
}

type FilterPanelProps = {
  categories: Category[]
  selectedCategories: string[]
  selectedSizes: string[]
  selectedPrice: string | null
  onlyInStock: boolean
  onlyOnSale: boolean
  hasActiveFilters: boolean
  toggleCategory: (slug: string) => void
  toggleSize: (size: string) => void
  setSelectedPrice: (price: string | null) => void
  setOnlyInStock: (val: boolean) => void
  setOnlyOnSale: (val: boolean) => void
  clearFilters: () => void
}

function FilterPanel({
  categories,
  selectedCategories,
  selectedSizes,
  selectedPrice,
  onlyInStock,
  onlyOnSale,
  hasActiveFilters,
  toggleCategory,
  toggleSize,
  setSelectedPrice,
  setOnlyInStock,
  setOnlyOnSale,
  clearFilters,
}: FilterPanelProps) {
  const priceRanges = [
    { label: 'Under ৳500', value: '0-500' },
    { label: '৳500 — ৳1,000', value: '500-1000' },
    { label: '৳1,000 — ৳2,000', value: '1000-2000' },
    { label: 'Above ৳2,000', value: '2000-999999' },
  ]

  return (
    <aside className="w-full">

      {/* Category */}
      <FilterSection title="Category">
        <div className="flex flex-col gap-2.5">
          {categories.map((cat) => (
            <FilterCheckbox
              key={cat.id}
              label={cat.name}
              checked={selectedCategories.includes(cat.slug)}
              onChange={() => toggleCategory(cat.slug)}
            />
          ))}
        </div>
      </FilterSection>

      {/* Size */}
      <FilterSection title="Size">
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() => toggleSize(size)}
              className={`w-9 h-9 text-[11px] border transition-all duration-150 ${
                selectedSizes.includes(size)
                  ? 'bg-stone-800 text-white border-stone-800'
                  : 'border-stone-200 text-stone-500 hover:border-stone-500 hover:text-stone-800'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Price */}
      <FilterSection title="Price">
        <div className="flex flex-col gap-2.5">
          {priceRanges.map((range) => (
            <FilterCheckbox
              key={range.value}
              label={range.label}
              checked={selectedPrice === range.value}
              onChange={() =>
                setSelectedPrice(
                  selectedPrice === range.value ? null : range.value
                )
              }
            />
          ))}
        </div>
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability">
        <div className="flex flex-col gap-2.5">
          <FilterCheckbox
            label="In Stock"
            checked={onlyInStock}
            onChange={() => setOnlyInStock(!onlyInStock)}
          />
          <FilterCheckbox
            label="On Sale"
            checked={onlyOnSale}
            onChange={() => setOnlyOnSale(!onlyOnSale)}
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
  )
}

// ── Main Component ──
export default function ProductGrid({ products, categories, title }: Props) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedSizes, setSelectedSizes] = useState<string[]>([])
  const [selectedPrice, setSelectedPrice] = useState<string | null>(null)
  const [onlyInStock, setOnlyInStock] = useState(false)
  const [onlyOnSale, setOnlyOnSale] = useState(false)
  const [sort, setSort] = useState<SortOption>('newest')
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  const toggleCategory = (slug: string) =>
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    )

  const toggleSize = (size: string) =>
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    )

  const clearFilters = () => {
    setSelectedCategories([])
    setSelectedSizes([])
    setSelectedPrice(null)
    setOnlyInStock(false)
    setOnlyOnSale(false)
  }

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedSizes.length > 0 ||
    selectedPrice !== null ||
    onlyInStock ||
    onlyOnSale

  const priceRanges = [
    { label: 'Under ৳500', value: '0-500' },
    { label: '৳500 — ৳1,000', value: '500-1000' },
    { label: '৳1,000 — ৳2,000', value: '1000-2000' },
    { label: 'Above ৳2,000', value: '2000-999999' },
  ]

  const filteredProducts = useMemo(() => {
    let result = [...products]

    if (selectedCategories.length > 0) {
      result = result.filter((p) =>
        selectedCategories.includes(p.categories?.slug ?? '')
      )
    }

    if (selectedSizes.length > 0) {
      result = result.filter((p) =>
        selectedSizes.some((s) => p.sizes?.includes(s))
      )
    }

    if (selectedPrice) {
      const [min, max] = selectedPrice.split('-').map(Number)
      result = result.filter((p) => {
        const price = p.discount_price ?? p.price
        return price >= min && price <= max
      })
    }

    if (onlyInStock) {
      result = result.filter((p) => (p.stock ?? 0) > 0)
    }

    if (onlyOnSale) {
      result = result.filter(
        (p) => p.discount_price !== null && p.discount_price < p.price
      )
    }

    if (sort === 'price-asc') {
      result.sort(
        (a, b) =>
          (a.discount_price ?? a.price) - (b.discount_price ?? b.price)
      )
    } else if (sort === 'price-desc') {
      result.sort(
        (a, b) =>
          (b.discount_price ?? b.price) - (a.discount_price ?? a.price)
      )
    }

    return result
  }, [
    products,
    selectedCategories,
    selectedSizes,
    selectedPrice,
    onlyInStock,
    onlyOnSale,
    sort,
  ])

  const filterPanelProps: FilterPanelProps = {
    categories,
    selectedCategories,
    selectedSizes,
    selectedPrice,
    onlyInStock,
    onlyOnSale,
    hasActiveFilters,
    toggleCategory,
    toggleSize,
    setSelectedPrice,
    setOnlyInStock,
    setOnlyOnSale,
    clearFilters,
  }

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 pb-20 bg-white">

      {/* Header */}
      <div className="flex items-end justify-between py-6 border-b border-stone-200 mb-6">
        <div>
          <h1
            className="text-3xl font-light text-stone-800 tracking-wide"
            style={{ fontFamily: 'var(--font-cormorant)' }}
          >
            {title}
          </h1>
          <p className="text-[12px] text-stone-400 tracking-wide mt-1">
            {filteredProducts.length} products
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase text-stone-500 hover:text-stone-800 border border-stone-200 px-3 py-2 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
            Filter
            {hasActiveFilters && (
              <span className="bg-stone-800 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                {selectedCategories.length +
                  selectedSizes.length +
                  (selectedPrice ? 1 : 0)}
              </span>
            )}
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="text-[12px] font-sans text-stone-500 border border-stone-200 px-3 py-2 outline-none cursor-pointer hover:border-stone-400 transition-colors bg-white"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Active Filter Tags */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <span className="text-[11px] text-stone-400 tracking-wide">
            Filters:
          </span>
          {selectedCategories.map((slug) => (
            <ActiveTag
              key={slug}
              label={categories.find((c) => c.slug === slug)?.name ?? slug}
              onRemove={() => toggleCategory(slug)}
            />
          ))}
          {selectedSizes.map((size) => (
            <ActiveTag
              key={size}
              label={`Size: ${size}`}
              onRemove={() => toggleSize(size)}
            />
          ))}
          {selectedPrice && (
            <ActiveTag
              label={
                priceRanges.find((r) => r.value === selectedPrice)?.label ?? ''
              }
              onRemove={() => setSelectedPrice(null)}
            />
          )}
          {onlyInStock && (
            <ActiveTag
              label="In Stock"
              onRemove={() => setOnlyInStock(false)}
            />
          )}
          {onlyOnSale && (
            <ActiveTag
              label="On Sale"
              onRemove={() => setOnlyOnSale(false)}
            />
          )}
          <button
            onClick={clearFilters}
            className="text-[11px] text-stone-400 hover:text-stone-700 transition-colors underline underline-offset-2"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Layout */}
      <div className="flex gap-8 items-start">

        {/* Desktop Filter */}
        <div className="hidden lg:block w-52 shrink-0 sticky top-24">
          <FilterPanel {...filterPanelProps} />
        </div>

        {/* Products */}
        {filteredProducts.length === 0 ? (
          <div className="flex-1 py-24 text-center">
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
          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/20 z-40 lg:hidden"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="fixed bottom-0 left-0 right-0 bg-white z-50 lg:hidden rounded-t-xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
              <span className="text-[12px] tracking-[0.12em] uppercase font-medium text-stone-700">
                Filters
              </span>
              <button onClick={() => setMobileFilterOpen(false)}>
                <X className="w-5 h-5 text-stone-400" strokeWidth={1.5} />
              </button>
            </div>
            <div className="px-5 py-4">
              <FilterPanel {...filterPanelProps} />
            </div>
            <div className="px-5 py-4 border-t border-stone-100">
              <button
                onClick={() => setMobileFilterOpen(false)}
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
