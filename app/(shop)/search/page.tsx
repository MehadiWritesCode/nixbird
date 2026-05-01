import { Metadata } from 'next'
import { Suspense } from 'react'
import SearchResults from '@/components/sections/SearchResults'

export const metadata: Metadata = {
  title: 'Search',
  robots: { index: false },
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchResults />
    </Suspense>
  )
}

function SearchSkeleton() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="h-6 w-48 bg-stone-100 rounded mb-8 animate-pulse" />
      <div className="flex flex-col gap-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex gap-4 py-4 border-b border-stone-100">
            <div className="w-16 h-20 bg-stone-100 rounded animate-pulse shrink-0" />
            <div className="flex flex-col gap-2 flex-1 pt-1">
              <div className="h-4 w-32 bg-stone-100 rounded animate-pulse" />
              <div className="h-3 w-48 bg-stone-100 rounded animate-pulse" />
              <div className="h-4 w-16 bg-stone-100 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
