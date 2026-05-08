'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, ChevronDown, Clock } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { AdminOrder } from '@/lib/queries/admin'

type Props = {
  orders: AdminOrder[]
}

const STATUS_OPTIONS = [
  'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled',
]

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-600',
  confirmed: 'bg-blue-50 text-blue-600',
  processing: 'bg-purple-50 text-purple-600',
  shipped: 'bg-cyan-50 text-cyan-600',
  delivered: 'bg-emerald-50 text-emerald-600',
  cancelled: 'bg-red-50 text-red-500',
}

export default function AdminOrdersClient({ orders }: Props) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const supabase = createClient()

  const filtered = orders.filter((o) => {
    const matchSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      o.addresses?.phone?.includes(search)
    const matchStatus = statusFilter === 'all' || o.status === statusFilter
    return matchSearch && matchStatus
  })

  const handleStatusChange = async (id: string, status: string) => {
    setUpdatingId(id)
    const { error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (!error) startTransition(() => router.refresh())
    setUpdatingId(null)
  }

  const StatusSelect = ({ order }: { order: AdminOrder }) => (
    <div className="relative">
      <select
        value={order.status ?? 'pending'}
        onChange={(e) => handleStatusChange(order.id, e.target.value)}
        disabled={updatingId === order.id}
        className={`text-[10px] tracking-[0.08em] uppercase px-2.5 py-1.5 rounded-sm border-none outline-none cursor-pointer appearance-none pr-6 font-medium disabled:opacity-50 ${
          STATUS_COLORS[order.status ?? 'pending']
        }`}
      >
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s} className="text-stone-700 bg-white normal-case text-[12px]">
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none opacity-60" strokeWidth={1.5} />
    </div>
  )

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-stone-50 min-h-screen">

      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">Manage</p>
        <h1
          className="text-[24px] sm:text-[28px] font-light text-stone-800 tracking-wide"
          style={{ fontFamily: 'var(--font-cormorant)' }}
        >
          Orders
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-3 mb-5">
        <div className="relative flex-1 sm:flex-none">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Search orders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-[12px] border border-stone-200 bg-white outline-none focus:border-stone-400 transition-colors w-full sm:w-56 tracking-wide"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-[12px] border border-stone-200 bg-white px-3 py-2 outline-none focus:border-stone-400 transition-colors text-stone-600 flex-1 sm:flex-none"
          >
            <option value="all">All Status</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s} className="capitalize">
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>

          <p className="text-[12px] text-stone-400 tracking-wide sm:ml-auto whitespace-nowrap">
            {filtered.length} orders
          </p>
        </div>
      </div>

      {/* ── DESKTOP TABLE (md+) ── */}
      <div className="hidden md:block bg-white border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                {['Order', 'Customer', 'Address', 'Total', 'Status', 'Date'].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-[10px] tracking-[0.14em] uppercase text-stone-400 font-normal"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16">
                    <p
                      className="text-2xl font-light text-stone-300 mb-2"
                      style={{ fontFamily: 'var(--font-cormorant)' }}
                    >
                      No orders found
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="border-b border-stone-50 hover:bg-stone-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="text-[12px] font-mono text-stone-600 hover:text-stone-900 transition-colors"
                      >
                        #{order.id.slice(0, 8).toUpperCase()}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[13px] text-stone-700">{order.profiles?.full_name ?? 'Guest'}</p>
                      <p className="text-[11px] text-stone-400">{order.addresses?.phone ?? order.profiles?.phone ?? '—'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[12px] text-stone-500 max-w-[180px] line-clamp-2">
  {order.addresses
    ? [order.addresses.upazila, order.addresses.district, order.addresses.division].filter(Boolean).join(', ')
    : '—'}
</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[13px] font-medium text-stone-700">
                        ৳{order.total_price.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusSelect order={order} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-[12px] text-stone-400">
                        <Clock className="w-3 h-3" strokeWidth={1.5} />
                        {order.created_at
                          ? new Date(order.created_at).toLocaleDateString('en-US', {
                              day: 'numeric', month: 'short', year: 'numeric',
                            })
                          : '—'}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── MOBILE CARDS (< md) ── */}
      <div className="md:hidden flex flex-col gap-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-stone-200 py-16 text-center">
            <p
              className="text-2xl font-light text-stone-300"
              style={{ fontFamily: 'var(--font-cormorant)' }}
            >
              No orders found
            </p>
          </div>
        ) : (
          filtered.map((order) => (
            <div key={order.id} className="bg-white border border-stone-200 p-4">
              {/* Card top row */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="text-[13px] font-mono text-stone-700 hover:text-stone-900 transition-colors font-medium"
                >
                  #{order.id.slice(0, 8).toUpperCase()}
                </Link>
                <StatusSelect order={order} />
              </div>

              {/* Customer + address */}
              <div className="mb-3">
                <p className="text-[13px] text-stone-700 font-medium">
                  {order.profiles?.full_name ?? 'Guest'}
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  {order.addresses?.phone ?? order.profiles?.phone ?? '—'}
                </p>
                {order.addresses && (
                  <p className="text-[11px] text-stone-400 mt-0.5">
  {[order.addresses.upazila, order.addresses.district, order.addresses.division].filter(Boolean).join(', ')}
</p>
                )}
              </div>

              {/* Bottom row: total + date */}
              <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                <span className="text-[14px] font-medium text-stone-700">
                  ৳{order.total_price.toLocaleString()}
                </span>
                <div className="flex items-center gap-1.5 text-[11px] text-stone-400">
                  <Clock className="w-3 h-3" strokeWidth={1.5} />
                  {order.created_at
                    ? new Date(order.created_at).toLocaleDateString('en-US', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })
                    : '—'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  )
}
