'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { AdminProduct } from '@/lib/queries/admin'
import { createClient } from '@/lib/supabase/client'

type Props = {
  products: AdminProduct[]
}

export default function AdminProductsClient({ products }: Props) {
  const [search, setSearch] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const supabase = createClient()

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.categories?.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return
    setDeletingId(id)

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Failed to delete product')
    } else {
      startTransition(() => router.refresh())
    }
    setDeletingId(null)
  }

  const handleToggleActive = async (id: string, current: boolean) => {
    setTogglingId(id)

    const { error } = await supabase
      .from('products')
      .update({ is_active: !current })
      .eq('id', id)

    if (error) {
      alert('Failed to update product')
    } else {
      startTransition(() => router.refresh())
    }
    setTogglingId(null)
  }

  return (
    <div className="p-6 lg:p-8 bg-stone-50 min-h-screen">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">
            Manage
          </p>
          <h1
            className="text-[28px] font-light text-stone-800 tracking-wide"
            style={{ fontFamily: 'var(--font-cormorant)' }}
          >
            Products
          </h1>
        </div>
        <Link
          href={ROUTES.adminNewProduct}
          className="flex items-center gap-2 bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.12em] uppercase px-4 py-2.5 transition-colors duration-200 group"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
          Add Product
        </Link>
      </div>

      {/* Search + Stats */}
      <div className="flex items-center justify-between mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-[12px] border border-stone-200 bg-white outline-none focus:border-stone-400 transition-colors w-64 tracking-wide"
          />
        </div>
        <p className="text-[12px] text-stone-400 tracking-wide">
          {filtered.length} of {products.length} products
        </p>
      </div>

      {/* Table */}
      <div className="bg-white border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map((h) => (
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
                      No products found
                    </p>
                    <p className="text-[12px] text-stone-400">
                      {search ? 'Try a different search' : 'Add your first product'}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-stone-50 hover:bg-stone-50 transition-colors"
                  >
                    {/* Product */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-12 bg-stone-100 shrink-0 overflow-hidden">
                          {product.images?.[0] ? (
                            <Image
                              src={product.images[0]}
                              alt={product.name}
                              fill
                              className="object-cover"
                              sizes="40px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-[8px] text-stone-300">IMG</span>
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-[13px] text-stone-800 tracking-wide font-medium line-clamp-1">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-stone-400 font-mono">
                            {product.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-4 py-3">
                      <span className="text-[12px] text-stone-500 capitalize">
                        {product.categories?.name ?? '—'}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13px] font-medium text-stone-700">
                          ৳{product.price.toLocaleString()}
                        </span>
                        {product.discount_price && (
                          <span className="text-[11px] text-stone-400 line-through">
                            ৳{product.discount_price.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Stock */}
                    <td className="px-4 py-3">
                      <span
                        className={`text-[12px] font-medium ${
                          (product.stock ?? 0) > 0
                            ? 'text-emerald-600'
                            : 'text-red-500'
                        }`}
                      >
                        {product.stock ?? 0}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] tracking-[0.08em] uppercase px-2 py-1 rounded-sm ${
                          product.is_active
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-stone-100 text-stone-400'
                        }`}
                      >
                        {product.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">

                        {/* View */}
                        <Link
                          href={ROUTES.product(
                            product.gender,
                            product.categories?.slug ?? 'uncategorized',
                            product.slug
                          )}
                          target="_blank"
                          className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
                          title="View"
                        >
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </Link>

                        {/* Toggle Active */}
                        <button
                          onClick={() => handleToggleActive(product.id, product.is_active ?? true)}
                          disabled={togglingId === product.id}
                          className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors disabled:opacity-40"
                          title={product.is_active ? 'Hide' : 'Show'}
                        >
                          {product.is_active ? (
                            <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                          ) : (
                            <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
                          )}
                        </button>

                        {/* Edit */}
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </Link>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          disabled={deletingId === product.id}
                          className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-sm transition-colors disabled:opacity-40"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>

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
