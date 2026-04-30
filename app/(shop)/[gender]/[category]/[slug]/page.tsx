import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug, getProductsByCategory } from '@/lib/queries/products'
import ProductDetail from '@/components/product/ProductDetails'

type Props = {
  params: Promise<{ gender: string; category: string; slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return {}

  return {
    title: product.name,
    description: product.description ?? `Shop ${product.name} at Nixbird.`,
    openGraph: {
      title: product.name,
      description: product.description ?? `Shop ${product.name} at Nixbird.`,
      images: product.images?.[0] ? [{ url: product.images[0] }] : [],
    },
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug, gender, category } = await params
  const product = await getProductBySlug(slug)

  if (!product) notFound()

  return <ProductDetail product={product} />
}
