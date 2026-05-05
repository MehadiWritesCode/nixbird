import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import ProductForm from '@/components/admin/ProductForm'

export const metadata: Metadata = {
  title: 'Add Product — Admin',
  robots: { index: false },
}

export default async function NewProductPage() {
  const supabase = await createClient()
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, slug, gender')
    .eq('is_active', true)
    .order('sort_order')

  return <ProductForm categories={categories ?? []} />
}
