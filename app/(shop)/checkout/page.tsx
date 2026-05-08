import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserAddresses } from '@/lib/queries/account'
import CheckoutWrapper from '@/components/checkout/CheckoutWrapper'

export const metadata: Metadata = {
  title: 'Checkout',
  robots: { index: false },
}

export default async function CheckoutPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?next=/checkout')

  const addresses = await getUserAddresses(user.id)

  return <CheckoutWrapper addresses={addresses} userId={user.id} />
}
