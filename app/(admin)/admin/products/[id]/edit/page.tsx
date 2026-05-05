import { notFound } from 'next/navigation'
import { getProductById } from '@/lib/queries/admin'
import { getCategories } from '@/lib/queries/categories'
import EditProductForm from './EditProductForm'

type Props = {
  params: Promise<{ id: string }>
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params
  const [product, categories] = await Promise.all([
    getProductById(id),
    getCategories(),
  ])

  if (!product) notFound()

  return <EditProductForm product={product} categories={categories} />
}
