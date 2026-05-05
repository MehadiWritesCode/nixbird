'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Loader2 } from 'lucide-react'
import { AdminProduct, updateProduct } from '@/lib/queries/admin'
import { Category } from '@/lib/queries/categories'
import { ROUTES } from '@/constants/routes'

type Props = {
  product: AdminProduct
  categories: Category[]
}

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']
const GENDERS = ['men', 'women', 'unisex']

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
  const [newImage, setNewImage] = useState('')
  const [sizes, setSizes] = useState<string[]>(product.sizes ?? [])
  const [isFeatured, setIsFeatured] = useState(product.is_featured ?? false)
  const [isActive, setIsActive] = useState(product.is_active ?? true)

  const handleAddImage = () => {
    if (!newImage.trim()) return
    setImages((prev) => [...prev, newImage.trim()])
    setNewImage('')
  }

  const handleRemoveImage = (i: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== i))
  }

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

    const { error } = await updateProduct(product.id, {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      discount_price: discountPrice ? Number(discountPrice) : null,
      category_id: categoryId || undefined,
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
    <div className="p-6 lg:p-8 bg-stone-50 min-h-screen">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">Edit</p>
          <h1 className="text-[28px] font-light text-stone-800 tracking-wide" style={{ fontFamily: 'var(--font-cormorant)' }}>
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
            <label className={labelClass}>Product Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className={inputClass}
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>{g}</option>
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

        {/* Price */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white border border-stone-200 p-6">
          <div>
            <label className={labelClass}>Price (৳)</label>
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

        {/* Category */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Category</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={inputClass}
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        {/* Images */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Images</label>
          <div className="flex gap-2 mb-4">
            <input
              type="url"
              value={newImage}
              onChange={(e) => setNewImage(e.target.value)}
              placeholder="https://..."
              className={`${inputClass} flex-1`}
            />
            <button
              type="button"
              onClick={handleAddImage}
              className="px-4 py-2.5 bg-stone-800 text-white text-[11px] tracking-[0.1em] uppercase hover:bg-black transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              Add
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {images.map((img, i) => (
              <div key={i} className="flex items-center gap-3 bg-stone-50 px-3 py-2 border border-stone-100">
                <span className="text-[12px] text-stone-500 truncate flex-1">{img}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveImage(i)}
                  className="text-stone-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Sizes */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Sizes</label>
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
        <div className="bg-white border border-stone-200 p-6 flex gap-8">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 accent-stone-800"
            />
            <span className="text-[12px] tracking-[0.1em] uppercase text-stone-600">Active</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-4 h-4 accent-stone-800"
            />
            <span className="text-[12px] tracking-[0.1em] uppercase text-stone-600">Featured</span>
          </label>
        </div>

        {error && (
          <p className="text-[12px] text-red-500 tracking-wide">{error}</p>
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
