import { Metadata } from 'next'
import { getAdminProducts } from '@/lib/queries/admin'
import AdminProductsClient from '@/components/admin/AdminProductsClient'

export const metadata: Metadata = {
  title: 'Products — Admin',
  robots: { index: false },
}

export default async function AdminProductsPage() {
  const products = await getAdminProducts()
  return <AdminProductsClient products={products} />
}
