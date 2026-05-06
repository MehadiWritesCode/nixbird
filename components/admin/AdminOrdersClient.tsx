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
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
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

    if (!error) {
      startTransition(() => router.refresh())
    }
    setUpdatingId(null)
  }

  return (
    <div className="p-6 lg:p-8 bg-stone-50 min-h-screen">

      {/* Header */}
      <div className="mb-8">
        <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">
          Manage
        </p>
        <h1
          className="text-[28px] font-light text-stone-800 tracking-wide"
          style={{ fontFamily: 'var(--font-cormorant)' }}
        >
          Orders
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Search orders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-[12px] border border-stone-200 bg-white outline-none focus:border-stone-400 transition-colors w-56 tracking-wide"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-[12px] border border-stone-200 bg-white px-3 py-2 outline-none focus:border-stone-400 transition-colors text-stone-600"
        >
          <option value="all">All Status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>

        <p className="text-[12px] text-stone-400 tracking-wide ml-auto">
          {filtered.length} orders
        </p>
      </div>

      {/* Table */}
      <div className="bg-white border border-stone-200 overflow-hidden">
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
                  <tr
                    key={order.id}
                    className="border-b border-stone-50 hover:bg-stone-50 transition-colors"
                  >
                    {/* Order ID */}
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="text-[12px] font-mono text-stone-600 hover:text-stone-900 transition-colors"
                      >
                        #{order.id.slice(0, 8).toUpperCase()}
                      </Link>
                    </td>

                    {/* Customer */}
                    <td className="px-4 py-3">
                      <p className="text-[13px] text-stone-700">
                        {order.profiles?.full_name ?? 'Guest'}
                      </p>
                      <p className="text-[11px] text-stone-400">
                        {order.addresses?.phone ?? order.profiles?.phone ?? '—'}
                      </p>
                    </td>

                    {/* Address */}
                    <td className="px-4 py-3">
                      <p className="text-[12px] text-stone-500 max-w-[180px] line-clamp-2">
                        {order.addresses
                          ? `${order.addresses.area}, ${order.addresses.city}`
                          : '—'}
                      </p>
                    </td>

                    {/* Total */}
                    <td className="px-4 py-3">
                      <span className="text-[13px] font-medium text-stone-700">
                        ৳{order.total_price.toLocaleString()}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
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
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-[12px] text-stone-400">
                        <Clock className="w-3 h-3" strokeWidth={1.5} />
                        {order.created_at
                          ? new Date(order.created_at).toLocaleDateString('en-US', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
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

    </div>
  )
}
