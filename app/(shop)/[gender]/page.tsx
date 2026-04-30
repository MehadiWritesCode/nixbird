import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProductGrid from '@/components/product/ProductGrid'
import { getProductsByGender } from '@/lib/queries/products'
import { getCategoriesByGender } from '@/lib/queries/categories'

type Props = {
  params: Promise<{ gender: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { gender } = await params
  if (!['men', 'women'].includes(gender)) return {}
  const label = gender === 'men' ? "Men's" : "Women's"
  return {
    title: `${label} Collection`,
    description: `Shop Nixbird ${label} collection — minimal, premium clothing made for the modern generation.`,
    openGraph: {
      title: `${label} Collection | Nixbird`,
      description: `Shop Nixbird ${label} collection — minimal, premium clothing.`,
    },
  }
}

export default async function GenderPage({ params }: Props) {
  const { gender } = await params

  if (!['men', 'women'].includes(gender)) notFound()

  const [products, categories] = await Promise.all([
    getProductsByGender(gender),
    getCategoriesByGender(gender as 'men' | 'women'),
  ])

  const title = gender === 'men' ? "Men's Collection" : "Women's Collection"

  return (
    <ProductGrid
      products={products}
      categories={categories}
      title={title}
    />
  )
}
