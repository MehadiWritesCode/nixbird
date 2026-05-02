import { createClient } from '@/lib/supabase/server'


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
