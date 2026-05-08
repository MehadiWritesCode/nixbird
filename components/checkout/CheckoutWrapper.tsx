'use client'

import dynamic from 'next/dynamic'
import { UserAddress } from '@/lib/queries/account'

const CheckoutPage = dynamic(() => import('./CheckoutPage'), {
  ssr: false,
  loading: () => (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="h-8 w-48 bg-stone-100 animate-pulse rounded mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 bg-stone-100 animate-pulse rounded" />
        <div className="h-64 bg-stone-100 animate-pulse rounded" />
      </div>
    </div>
  ),
})

type Props = {
  addresses: UserAddress[]
  userId: string
}

export default function CheckoutWrapper({ addresses, userId }: Props) {
  return <CheckoutPage addresses={addresses} userId={userId} />
}
