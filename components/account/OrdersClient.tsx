// components/account/OrdersClient.tsx
'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ShoppingBag, ArrowRight, Package, ChevronRight } from 'lucide-react'
import { UserOrder } from '@/lib/queries/account'
import { ROUTES } from '@/constants/routes'

const STATUS_CONFIG: Record<string, { bg: string; text: string; dot: string }> = {
  pending:    { bg: 'bg-amber-50 border border-amber-100',   text: 'text-amber-600',   dot: 'bg-amber-400' },
  confirmed:  { bg: 'bg-blue-50 border border-blue-100',     text: 'text-blue-600',    dot: 'bg-blue-400' },
  processing: { bg: 'bg-violet-50 border border-violet-100', text: 'text-violet-600',  dot: 'bg-violet-400' },
  shipped:    { bg: 'bg-cyan-50 border border-cyan-100',     text: 'text-cyan-600',    dot: 'bg-cyan-400' },
  delivered:  { bg: 'bg-emerald-50 border border-emerald-100', text: 'text-emerald-600', dot: 'bg-emerald-400' },
  cancelled:  { bg: 'bg-red-50 border border-red-100',       text: 'text-red-500',     dot: 'bg-red-400' },
}

export default function OrdersClient({ orders }: { orders: UserOrder[] }) {
  return (
    <div className="min-h-screen bg-[#f7f6f3]">

      {/* ── Sticky Top Nav ── */}
      <div className="bg-white/80 backdrop-blur-md border-b border-stone-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 flex items-center h-14">
          <span className="text-[10px] tracking-[0.22em] uppercase text-stone-400 font-medium">My Account</span>
        </div>
      </div>

      {/* ── Hero ── */}
      <div className="bg-white border-b border-stone-100">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 py-10 lg:py-14">
          <div className="flex flex-col sm:flex-row sm:items-end gap-6 sm:gap-8">
            <div className="flex-1">
              <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-2">History</p>
              <h1
                className="text-[28px] lg:text-[36px] font-light text-stone-800 tracking-wide leading-none"
                style={{ fontFamily: 'var(--font-cormorant)' }}
              >
                My Orders
              </h1>
            </div>

            {/* Order count pill */}
            {orders.length > 0 && (
              <div className="hidden sm:flex items-center gap-3 bg-stone-50 border border-stone-100 rounded-2xl px-6 py-4">
                <Package className="w-4 h-4 text-stone-400" strokeWidth={1.5} />
                <div>
                  <p className="text-[22px] font-light text-stone-800 leading-none" style={{ fontFamily: 'var(--font-cormorant)' }}>
                    {orders.length}
                  </p>
                  <p className="text-[9px] tracking-[0.14em] uppercase text-stone-400 mt-0.5">
                    Total Order{orders.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-0 mt-8">
            <Link
              href={ROUTES.profile}
              className="mr-8 pb-4 text-[11px] tracking-[0.14em] uppercase text-stone-400 hover:text-stone-600 border-b-2 border-transparent transition-colors"
            >
              Profile
            </Link>
            <Link
              href={ROUTES.orders}
              className="mr-8 pb-4 text-[11px] tracking-[0.14em] uppercase text-stone-800 border-b-2 border-stone-800 font-semibold"
            >
              Orders
            </Link>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-5xl mx-auto px-6 lg:px-10 py-8 lg:py-10">

        {/* Empty state */}
        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm flex flex-col items-center justify-center py-24 gap-5">
            <div className="w-16 h-16 rounded-2xl bg-stone-50 border border-stone-100 flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-stone-300" strokeWidth={1.5} />
            </div>
            <div className="text-center">
              <p
                className="text-[22px] font-light text-stone-500 mb-1"
                style={{ fontFamily: 'var(--font-cormorant)' }}
              >
                No orders yet
              </p>
              <p className="text-[12px] text-stone-400 tracking-wide">
                Start shopping to see your orders here
              </p>
            </div>
            <Link
              href={ROUTES.men}
              className="flex items-center gap-2 px-6 py-3 bg-stone-800 hover:bg-stone-900 text-white text-[10px] tracking-[0.16em] uppercase rounded-xl transition-all shadow-sm hover:shadow-md"
            >
              Shop Now
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = order.status ?? 'pending'
              const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden"
                >
                  {/* Order header */}
                  <div className="flex items-center justify-between px-6 lg:px-8 py-5 border-b border-stone-50">
                    <div className="flex items-center gap-6 sm:gap-10">
                      <div>
                        <p className="text-[9px] tracking-[0.14em] uppercase text-stone-400 mb-1">Order ID</p>
                        <p className="text-[12px] text-stone-700 font-mono font-semibold tracking-wider">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                      </div>
                      <div className="hidden sm:block">
                        <p className="text-[9px] tracking-[0.14em] uppercase text-stone-400 mb-1">Date</p>
                        <p className="text-[12px] text-stone-600">
                          {order.created_at
                            ? new Date(order.created_at).toLocaleDateString('en-US', {
                                day: 'numeric', month: 'short', year: 'numeric',
                              })
                            : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] tracking-[0.14em] uppercase text-stone-400 mb-1">Total</p>
                        <p className="text-[14px] font-semibold text-stone-800">
                          ৳{order.total_price.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] tracking-[0.14em] uppercase text-stone-400 mb-1">Items</p>
                        <p className="text-[12px] text-stone-600">{order.order_items.length}</p>
                      </div>
                    </div>

                    {/* Status badge */}
                    <span className={`flex items-center gap-1.5 text-[9px] tracking-[0.12em] uppercase px-3 py-1.5 rounded-xl font-semibold ${cfg.bg} ${cfg.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                  </div>

                  {/* Items list */}
                  <div className="px-6 lg:px-8 py-5 divide-y divide-stone-50">
                    {order.order_items.slice(0, 3).map((item) => (
                      <div key={item.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                        {/* Product image */}
                        <div className="relative w-10 h-12 bg-stone-100 rounded-lg shrink-0 overflow-hidden">
                          {item.product_image ? (
                            <Image
                              src={item.product_image}
                              alt={item.product_name}
                              fill
                              className="object-cover"
                              sizes="40px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-3.5 h-3.5 text-stone-300" strokeWidth={1.5} />
                            </div>
                          )}
                        </div>

                        {/* Product info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] text-stone-700 line-clamp-1 tracking-wide font-medium">
                            {item.product_name}
                          </p>
                          <p className="text-[11px] text-stone-400 mt-0.5">
                            Size: {item.size} · Qty: {item.quantity}
                          </p>
                        </div>

                        {/* Price */}
                        <p className="text-[13px] font-semibold text-stone-700 shrink-0">
                          ৳{(item.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    ))}

                    {order.order_items.length > 3 && (
                      <p className="text-[11px] text-stone-400 pt-3 flex items-center gap-1">
                        <ChevronRight className="w-3 h-3" strokeWidth={1.5} />
                        {order.order_items.length - 3} more items in this order
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
