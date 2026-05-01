'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Minus, Plus, X, ShoppingBag, ArrowRight } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { useCartStore } from '@/store/cartStore'

export default function CartPage() {
  const {
    items,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    totalItems,
    totalPrice,
  } = useCartStore()

  const shipping = totalPrice() >= 2000 ? 0 : 120
  const total = totalPrice() + shipping

  // ── Empty State
  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-8 px-4 bg-white">
        <div className="w-20 h-20 border border-stone-200 rounded-full flex items-center justify-center">
          <ShoppingBag className="w-8 h-8 text-stone-300" strokeWidth={1} />
        </div>
        <div className="text-center">
          <p
            className="text-4xl font-light text-stone-800 mb-3 tracking-wide"
            style={{ fontFamily: 'var(--font-cormorant)' }}
          >
            Your bag is empty
          </p>
          <p className="text-[12px] uppercase tracking-[0.14em] text-stone-400">
            Looks like you haven`t added anything yet
          </p>
        </div>
        <Link
          href={ROUTES.men}
          className="flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-stone-800 border-b border-stone-300 pb-0.5 hover:border-stone-800 transition-colors group"
        >
          Shop Men`s Collection
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" strokeWidth={1.5} />
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10 pb-24">

        {/* Header */}
        <div className="flex items-end justify-between mb-10 pb-6 border-b border-stone-100">
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#c4a882] mb-2">
              Your Selection
            </p>
            <h1
              className="text-[32px] font-light text-stone-800 tracking-wide leading-none"
              style={{ fontFamily: 'var(--font-cormorant)' }}
            >
              Shopping Bag
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[12px] text-stone-400 tracking-wide">
              {totalItems()} {totalItems() === 1 ? 'item' : 'items'}
            </span>
            <div className="w-px h-4 bg-stone-200" />
            <button
              onClick={clearCart}
              className="text-[11px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
            >
              Clear all
            </button>
          </div>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 items-start">

          {/* Items */}
          <div>
            {/* Desktop Header */}
            <div className="hidden md:grid grid-cols-[1fr_130px_130px_48px] gap-4 pb-4 mb-0">
              {['Product', 'Quantity', 'Total', ''].map((label, i) => (
                <span
                  key={i}
                  className={`text-[10px] tracking-[0.16em] uppercase text-stone-400 ${i === 2 ? 'text-right' : ''}`}
                >
                  {label}
                </span>
              ))}
            </div>

            {/* Cart Items */}
            <div className="divide-y divide-stone-100">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_130px_130px_48px] gap-4 items-start md:items-center py-6"
                >
                  {/* Product */}
                  <div className="flex gap-4">
                    <Link
                      href={ROUTES.product(item.gender, item.category, item.slug)}
                      className="shrink-0 group"
                    >
                      <div className="relative w-[72px] h-[90px] bg-stone-50 overflow-hidden">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            sizes="72px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span
                              className="text-[8px] tracking-[0.15em] uppercase text-stone-300"
                              style={{ fontFamily: 'var(--font-cormorant)' }}
                            >
                              Nixbird
                            </span>
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="flex flex-col gap-1.5 min-w-0 pt-1">
                      <Link
                        href={ROUTES.product(item.gender, item.category, item.slug)}
                        className="text-[14px] text-stone-800 hover:text-stone-500 transition-colors tracking-wide leading-snug line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-stone-400 tracking-wide">
                          Size: <span className="text-stone-600">{item.size}</span>
                        </span>
                      </div>
                      <span className="text-[13px] font-medium text-stone-700">
                        ৳{item.price.toLocaleString()}
                      </span>

                      {/* Mobile Quantity */}
                      <div className="flex items-center gap-0 border border-stone-200 w-fit mt-2 md:hidden">
                        <button
                          onClick={() => decreaseQuantity(item.id, item.size)}
                          className="w-9 h-9 flex items-center justify-center text-stone-400 hover:text-stone-800 hover:bg-stone-50 transition-colors"
                        >
                          <Minus className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                        <span className="w-9 text-center text-[13px] text-stone-700 font-medium border-x border-stone-200">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => increaseQuantity(item.id, item.size)}
                          className="w-9 h-9 flex items-center justify-center text-stone-400 hover:text-stone-800 hover:bg-stone-50 transition-colors"
                        >
                          <Plus className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Desktop Quantity */}
                  <div className="hidden md:flex items-center border border-stone-200 w-fit mx-auto">
                    <button
                      onClick={() => decreaseQuantity(item.id, item.size)}
                      className="w-9 h-9 flex items-center justify-center text-stone-400 hover:text-stone-800 hover:bg-stone-50 transition-colors"
                    >
                      <Minus className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                    <span className="w-9 text-center text-[13px] text-stone-700 font-medium border-x border-stone-200">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => increaseQuantity(item.id, item.size)}
                      className="w-9 h-9 flex items-center justify-center text-stone-400 hover:text-stone-800 hover:bg-stone-50 transition-colors"
                    >
                      <Plus className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                  </div>

                  {/* Desktop Total */}
                  <p className="hidden md:block text-right text-[14px] font-medium text-stone-800">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </p>

                  {/* Remove */}
                  <div className="flex justify-end md:justify-center">
                    <button
                      onClick={() => removeItem(item.id, item.size)}
                      className="w-8 h-8 flex items-center justify-center text-stone-300 hover:text-stone-600 transition-colors rounded-full hover:bg-stone-100"
                      aria-label="Remove item"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Continue Shopping */}
            <div className="mt-6 pt-6 border-t border-stone-100">
              <Link
                href={ROUTES.men}
                className="flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-stone-400 hover:text-stone-700 transition-colors group w-fit"
              >
                <ArrowRight
                  className="w-3.5 h-3.5 rotate-180 group-hover:-translate-x-1 transition-transform duration-200"
                  strokeWidth={1.5}
                />
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:sticky lg:top-24">

            {/* Summary Box */}
            <div className="border border-stone-200 p-6 mb-3">
              <h2
                className="text-xl font-light text-stone-800 mb-6 tracking-wide pb-4 border-b border-stone-100"
                style={{ fontFamily: 'var(--font-cormorant)' }}
              >
                Order Summary
              </h2>

              {/* Line Items */}
              <div className="flex flex-col gap-3 mb-5">
                <div className="flex justify-between">
                  <span className="text-[13px] text-stone-500">
                    Subtotal ({totalItems()} items)
                  </span>
                  <span className="text-[13px] text-stone-700 font-medium">
                    ৳{totalPrice().toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[13px] text-stone-500">Shipping</span>
                  <span className="text-[13px] font-medium">
                    {shipping === 0 ? (
                      <span className="text-emerald-600">Free</span>
                    ) : (
                      <span className="text-stone-700">৳{shipping}</span>
                    )}
                  </span>
                </div>

                {/* Free shipping progress */}
                {shipping > 0 && (
                  <div className="mt-1">
                    <div className="flex justify-between mb-1.5">
                      <span className="text-[11px] text-stone-400">
                        ৳{(2000 - totalPrice()).toLocaleString()} away from free shipping
                      </span>
                    </div>
                    <div className="h-0.5 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-stone-800 transition-all duration-300"
                        style={{ width: `${Math.min((totalPrice() / 2000) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="flex justify-between items-center pt-4 border-t border-stone-200 mb-6">
                <span className="text-[11px] tracking-[0.12em] uppercase text-stone-600 font-medium">
                  Total
                </span>
                <span className="text-[20px] font-light text-stone-800"
                  style={{ fontFamily: 'var(--font-cormorant)' }}
                >
                  ৳{total.toLocaleString()}
                </span>
              </div>

              {/* Checkout Button */}
              <button className="w-full bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.16em] uppercase py-4 transition-colors duration-200 flex items-center justify-center gap-2 group mb-4">
                Proceed to Checkout
                <ArrowRight
                  className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200"
                  strokeWidth={1.5}
                />
              </button>

              {/* Payment Methods */}
              <div className="flex items-center justify-center gap-2">
                {['bKash', 'Nagad', 'SSL', 'COD'].map((method) => (
                  <span
                    key={method}
                    className="text-[9px] tracking-[0.06em] uppercase text-stone-400 border border-stone-200 px-2 py-1"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-col gap-2 px-2">
              {[
                'Free returns within 7 days',
                'Secure checkout',
                'Bangladesh wide delivery',
              ].map((text) => (
                <div key={text} className="flex items-center gap-2">
                  <div className="w-1 h-1 bg-stone-300 rounded-full shrink-0" />
                  <span className="text-[11px] text-stone-400 tracking-wide">{text}</span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
