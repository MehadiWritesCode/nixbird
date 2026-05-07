import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserOrders } from '@/lib/queries/account'
import OrdersClient from '@/components/account/OrdersClient'

export const metadata: Metadata = {
  title: 'My Orders',
  robots: { index: false },
}

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const orders = await getUserOrders(user.id)

  return <OrdersClient orders={orders} />
}
