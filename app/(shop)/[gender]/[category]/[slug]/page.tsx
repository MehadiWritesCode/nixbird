export const revalidate = 3600

import { getAllProducts, getSimilarProducts } from '@/lib/queries/products'

export async function generateStaticParams() {
  const products = await getAllProducts()
  return products.map((product) => ({
    gender: product.gender,
    category: product.categories?.slug,
    slug: product.slug,
  }))
}

import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug} from '@/lib/queries/products'
import ProductDetail from '@/components/product/ProductDetails/ProductDetails'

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
  const { slug} = await params
  const product = await getProductBySlug(slug)

  if (!product) notFound()
    const similarProducts = await getSimilarProducts(
    product.categories?.slug ?? "",
    product.gender,
    product.id
  )

  return <ProductDetail product={product} similarProducts={similarProducts}/>
}
