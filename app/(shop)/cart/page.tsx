import { Metadata } from 'next'
import CartPage from '@/components/cart/CartPage'

export const metadata: Metadata = {
  title: 'Cart',
  robots: { index: false },
}

export default function Cart() {
  return <CartPage />
}
