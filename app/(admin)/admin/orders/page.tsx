import { Metadata } from 'next'
import { getAdminOrders } from '@/lib/queries/admin'
import AdminOrdersClient from '@/components/admin/AdminOrdersClient'

export const metadata: Metadata = {
  title: 'Orders — Admin',
  robots: { index: false },
}

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders()
  return <AdminOrdersClient orders={orders} />
}
