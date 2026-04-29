import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'My Orders',
  robots: { index: false },
}

export default function OrdersPage() {
  return (
    <div>
      <h1>My Orders</h1>
    </div>
  )
}
