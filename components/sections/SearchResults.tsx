'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, X, ArrowRight } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { Product } from '@/lib/queries/products'

export default function SearchResults() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const query = searchParams.get('q') ?? ''

  const [results, setResults] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      setSearched(false)
      return
    }

    const fetchResults = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(query)}`)
        const data = await res.json()
        setResults(data)
      } catch {
        setResults([])
      } finally {
        setLoading(false)
        setSearched(true)
      }
    }

    fetchResults()
  }, [query])

  // ── Empty Query
  if (!query) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 bg-white">
        <Search className="w-10 h-10 text-stone-200" strokeWidth={1} />
        <p
          className="text-2xl font-light text-stone-300"
          style={{ fontFamily: 'var(--font-cormorant)' }}
        >
          What are you looking for?
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 pb-20">

        {/* Header */}
        <div className="flex items-center justify-between mb-8 pb-5 border-b border-stone-200">
          <div>
            <p className="text-[11px] tracking-[0.14em] uppercase text-stone-400 mb-1">
              Search results for
            </p>
            <h1
              className="text-[28px] font-light text-stone-800 tracking-wide"
              style={{ fontFamily: 'var(--font-cormorant)' }}
            >
              {query}
            </h1>
          </div>
          {searched && (
            <p className="text-[12px] text-stone-400 tracking-wide">
              {results.length} {results.length === 1 ? 'result' : 'results'}
            </p>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex gap-4 py-4 border-b border-stone-100">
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

        {/* No Results */}
        {!loading && searched && results.length === 0 && (
          <div className="py-20 text-center">
            <p
              className="text-3xl font-light text-stone-300 mb-3"
              style={{ fontFamily: 'var(--font-cormorant)' }}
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
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
            </Link>
          </div>
        )}

        {/* Results — List */}
        {!loading && results.length > 0 && (
          <div className="divide-y divide-stone-100">
            {results.map((product) => {
              const category = product.categories
              const href = ROUTES.product(
                product.gender,
                category?.slug ?? 'uncategorized',
                product.slug
              )
              const hasDiscount =
                product.discount_price !== null &&
                product.discount_price < product.price

              return (
                <Link
                  key={product.id}
                  href={href}
                  className="flex gap-5 py-4 hover:bg-stone-50 transition-colors group px-2 -mx-2"
                >
                  {/* Image */}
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
                          style={{ fontFamily: 'var(--font-cormorant)' }}
                        >
                          Nixbird
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Info */}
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
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
