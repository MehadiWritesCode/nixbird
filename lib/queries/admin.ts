"use server"
import { createClient } from '@/lib/supabase/server'
import { Tables } from '@/types/database.types'


export type RecentOrder = {
  id: string
  status: string | null
  total_price: number
  created_at: string | null
  profiles: {
    full_name: string | null
  } | null
}

export type DashboardStats = {
  totalProducts: number
  totalOrders: number
  totalUsers: number
  revenue: number
  recentOrders: RecentOrder[]
  statusCounts: { status: string; count: number }[]
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient()

  const [
    { count: totalProducts },
    { count: totalOrders },
    { count: totalUsers },
    { data: recentOrders },
    { data: ordersByStatus },
  ] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase
      .from('orders')
      .select(`id, status, total_price, created_at, profiles ( full_name )`)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('orders')
      .select('status, total_price'),
  ])

  const revenue = ordersByStatus
    ?.filter((o) => o.status !== 'cancelled')
    .reduce((acc, o) => acc + (o.total_price ?? 0), 0) ?? 0

  const statusCounts = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(
    (status) => ({
      status,
      count: ordersByStatus?.filter((o) => o.status === status).length ?? 0,
    })
  )

  return {
    totalProducts: totalProducts ?? 0,
    totalOrders: totalOrders ?? 0,
    totalUsers: totalUsers ?? 0,
    revenue,
    recentOrders: (recentOrders ?? []) as RecentOrder[],
    statusCounts,
  }
}




//admin products
// existing getDashboardStats এর নিচে add করো

export type AdminProduct = Tables<'products'> & {
  categories: Pick<Tables<'categories'>, 'id' | 'name' | 'slug'> | null
}

export async function getAdminProducts(): Promise<AdminProduct[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .select(`*, categories ( id, name, slug )`)
    .order('created_at', { ascending: false })

  if (error) return []
  return data as AdminProduct[]
}

export async function deleteProduct(id: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)
  return { error }
}

export async function toggleProductActive(id: string, is_active: boolean) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('products')
    .update({ is_active })
    .eq('id', id)
  return { error }
}


// Size stock update
export async function updateSizeStock(
  id: string,
  sizeStock: Record<string, number>
) {
  const supabase = await createClient()
  const stock = Object.values(sizeStock).reduce((sum, qty) => sum + qty, 0)
  const { error } = await supabase
    .from('products')
    .update({ size_stock: sizeStock, stock })
    .eq('id', id)
  return { error }
}

// Size delete
export async function deleteSize(
  id: string,
  sizes: string[],
  sizeStock: Record<string, number>
) {
  const supabase = await createClient()
  const stock = Object.values(sizeStock).reduce((sum, qty) => sum + qty, 0)
  const { error } = await supabase
    .from('products')
    .update({ sizes, size_stock: sizeStock, stock })
    .eq('id', id)
  return { error }
}




// Single product fetch
export async function getProductById(id: string): Promise<AdminProduct | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`*, categories(id, name, slug)`)
    .eq('id', id)
    .single()
  if (error) return null
  return data as AdminProduct
}

// Product update
export async function updateProduct(
  id: string,
  updates: {
    name?: string
    description?: string
    price?: number
    discount_price?: number | null
    category_id?: string
    gender?: string
    images?: string[]
    sizes?: string[]
    is_active?: boolean
    is_featured?: boolean
  }
) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', id)
  return { error }
}
