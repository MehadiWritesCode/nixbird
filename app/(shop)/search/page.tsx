import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search Nixbird collection.',
  robots: { index: false },
}

export default function SearchPage() {
  return (
    <div>
      <h1>Search</h1>
    </div>
  )
}
