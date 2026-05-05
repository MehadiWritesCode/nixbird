'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { AdminProduct, updateProduct } from '@/lib/queries/admin'
import { Category } from '@/lib/queries/categories'
import { ROUTES } from '@/constants/routes'
import { SIZES } from '@/constants/sizes'
import ImageUpload from '@/components/admin/ImageUpload'

type Props = {
  product: AdminProduct
  categories: Category[]
}

const GENDERS = ['men', 'women'] as const

export default function EditProductForm({ product, categories }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState(product.name)
  const [description, setDescription] = useState(product.description ?? '')
  const [price, setPrice] = useState(String(product.price))
  const [discountPrice, setDiscountPrice] = useState(String(product.discount_price ?? ''))
  const [categoryId, setCategoryId] = useState(product.category_id ?? '')
  const [gender, setGender] = useState(product.gender)
  const [images, setImages] = useState<string[]>(product.images ?? [])
  const [sizes, setSizes] = useState<string[]>(product.sizes ?? [])
  const [isFeatured, setIsFeatured] = useState(product.is_featured ?? false)
  const [isActive, setIsActive] = useState(product.is_active ?? true)

  const filteredCategories = categories.filter((c) => c.gender === gender)

  const handleToggleSize = (size: string) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !price) return
    setLoading(true)
    setError('')

    if (images.length === 0) {
      setError('At least one image is required')
      setLoading(false)
      return
    }

    const { error } = await updateProduct(product.id, {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      discount_price: discountPrice ? Number(discountPrice) : null,
      category_id: categoryId,
      gender,
      images,
      sizes,
      is_featured: isFeatured,
      is_active: isActive,
    })

    if (error) {
      setError('Failed to update product')
      setLoading(false)
    } else {
      router.push(ROUTES.adminProducts)
      router.refresh()
    }
  }

  const labelClass = "text-[10px] tracking-[0.16em] uppercase text-stone-500 font-medium block mb-2"
  const inputClass = "w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white"

  return (
    <div className="p-6 lg:p-8 bg-white min-h-screen">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">Edit</p>
          <h1
            className="text-[28px] font-light text-stone-800 tracking-wide"
            style={{ fontFamily: 'var(--font-cormorant)' }}
          >
            {product.name}
          </h1>
        </div>
        <button
          onClick={() => router.back()}
          className="text-[11px] tracking-[0.12em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
        >
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl flex flex-col gap-6">

        {/* Name + Gender */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white border border-stone-200 p-6">
          <div>
            <label className={labelClass}>Product Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Gender *</label>
            <select
              value={gender}
              onChange={(e) => {
                setGender(e.target.value)
                setCategoryId('')
              }}
              className={inputClass}
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Images — Cloudinary Upload */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Product Images *</label>
          <ImageUpload
            images={images}
            onChange={setImages}
            maxImages={6}
          />
        </div>

        {/* Price */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white border border-stone-200 p-6">
          <div>
            <label className={labelClass}>Price (৳) *</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              min={0}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Discount Price (৳)</label>
            <input
              type="number"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              min={0}
              placeholder="Leave empty for no discount"
              className={inputClass}
            />
          </div>
        </div>

        {/* Category + Stock */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white border border-stone-200 p-6">
          <div>
            <label className={labelClass}>Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className={inputClass}
            >
              <option value="">Select category</option>
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Stock</label>
            <input
              type="number"
              value={product.stock ?? 0}
              min={0}
              className={inputClass}
              readOnly
            />
          </div>
        </div>

        {/* Sizes */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Available Sizes</label>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handleToggleSize(size)}
                className={`min-w-[48px] h-10 px-3 border text-[12px] tracking-wide transition-all duration-150 ${
                  sizes.includes(size)
                    ? 'bg-stone-800 text-white border-stone-800'
                    : 'border-stone-200 text-stone-500 hover:border-stone-500 bg-white'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Settings</label>
          <div className="flex flex-col gap-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[13px] text-stone-600 tracking-wide">Active</span>
              <div
                onClick={() => setIsActive((prev) => !prev)}
                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                  isActive ? 'bg-stone-800' : 'bg-stone-200'
                }`}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    isActive ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </div>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[13px] text-stone-600 tracking-wide">Featured</span>
              <div
                onClick={() => setIsFeatured((prev) => !prev)}
                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                  isFeatured ? 'bg-stone-800' : 'bg-stone-200'
                }`}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    isFeatured ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </div>
            </label>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 px-4 py-3">
            <p className="text-[12px] text-red-600 tracking-wide">{error}</p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.16em] uppercase py-4 transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
          ) : (
            'Save Changes'
          )}
        </button>

      </form>
    </div>
  )
}
