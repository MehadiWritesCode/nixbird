import { Metadata } from 'next'
import { getAdminCategories } from '@/lib/queries/admin'
import AdminCategoriesClient from '@/components/admin/AdminCategoriesClient'

export const metadata: Metadata = {
  title: 'Categories — Admin',
  robots: { index: false },
}

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories()
  return <AdminCategoriesClient categories={categories} />
}
