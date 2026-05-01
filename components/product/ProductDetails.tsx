'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Heart, ChevronDown, RotateCcw, Truck, ArrowRight } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { Product } from '@/lib/queries/products'

export default function ProductDetail({ product }: { product: Product }) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [openAccordion, setOpenAccordion] = useState<string | null>('details')
  const [sizeError, setSizeError] = useState(false)
  const router = useRouter()

  const { addItem } = useCartStore()
  const { addItem: addWishlist, removeItem, isWishlisted } = useWishlistStore()

  const category = product.categories
  const wishlisted = isWishlisted(product.id)

  const hasDiscount =
    product.discount_price !== null &&
    product.discount_price < product.price

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.discount_price!) / product.price) * 100
      )
    : null

  const validateSize = () => {
    if (!selectedSize) {
      setSizeError(true)
      setTimeout(() => setSizeError(false), 2000)
      return false
    }
    return true
  }

  const handleAddToCart = () => {
    if (!validateSize()) return
    addItem({
      id: product.id,
      name: product.name,
      price: product.discount_price ?? product.price,
      image: product.images?.[0] ?? '',
      size: selectedSize!,
      gender: product.gender,
      category: category?.slug ?? '',
      slug: product.slug,
    })
  }

  const handleBuyNow = () => {
    if (!validateSize()) return
    addItem({
      id: product.id,
      name: product.name,
      price: product.discount_price ?? product.price,
      image: product.images?.[0] ?? '',
      size: selectedSize!,
      gender: product.gender,
      category: category?.slug ?? '',
      slug: product.slug,
    })
   // router.push(ROUTES.checkout)
  }

  const toggleWishlist = () => {
    if (wishlisted) {
      removeItem(product.id)
    } else {
      addWishlist({
        id: product.id,
        name: product.name,
        price: product.discount_price ?? product.price,
        image: product.images?.[0] ?? '',
        gender: product.gender,
        category: category?.slug ?? '',
        slug: product.slug,
      })
    }
  }

  const toggleAccordion = (key: string) =>
    setOpenAccordion((prev) => (prev === key ? null : key))

  const accordions = [
    {
      key: 'details',
      title: 'Product Details',
      content: (
        <ul className="flex flex-col gap-1.5">
          {['100% Organic Cotton', 'Oversized fit', 'Dropped shoulders', 'Pre-washed for softness'].map((item) => (
            <li key={item} className="flex items-center gap-2 text-[13px] text-stone-500">
              <span className="text-stone-300">—</span> {item}
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: 'care',
      title: 'Care Instructions',
      content: (
        <ul className="flex flex-col gap-1.5">
          {['Machine wash cold', 'Do not bleach', 'Tumble dry low', 'Iron on low heat'].map((item) => (
            <li key={item} className="flex items-center gap-2 text-[13px] text-stone-500">
              <span className="text-stone-300">—</span> {item}
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: 'shipping',
      title: 'Shipping & Returns',
      content: (
        <div className="flex flex-col gap-2 text-[13px] text-stone-500">
          <p>Free delivery on orders over ৳2,000. Standard delivery 3-5 business days.</p>
          <p>Easy 7-day returns on unworn items with tags attached.</p>
        </div>
      ),
    },
  ]

  return (
    <div className="w-full px-4 lg:px-16 xl:px-24 py-8 bg-white">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-[11px] text-stone-400 tracking-wide mb-8">
        <Link href={ROUTES.home} className="hover:text-stone-700 transition-colors">Home</Link>
        <span>›</span>
        <Link href={ROUTES.men} className="hover:text-stone-700 transition-colors capitalize">
          {product.gender}
        </Link>
        {category && (
          <>
            <span>›</span>
            <Link
              href={ROUTES.category(product.gender, category.slug)}
              className="hover:text-stone-700 transition-colors"
            >
              {category.name}
            </Link>
          </>
        )}
        <span>›</span>
        <span className="text-stone-700">{product.name}</span>
      </nav>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">

        {/* Images */}
        <div className="flex flex-col gap-1">

          {/* Main Image */}
          <div className="relative aspect-[3/4] bg-stone-100 overflow-hidden">
            {product.images?.[selectedImage] ? (
              <Image
                src={product.images[selectedImage]}
                alt={product.name}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-stone-100">
                <span
                  className="text-[13px] tracking-[0.2em] uppercase text-stone-300"
                  style={{ fontFamily: 'var(--font-cormorant)' }}
                >
                  Nixbird
                </span>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative aspect-[3/4] overflow-hidden border-[1.5px] transition-colors ${
                    selectedImage === i
                      ? 'border-stone-800'
                      : 'border-transparent hover:border-stone-300'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} ${i + 1}`}
                    fill
                    className="object-cover"
                    sizes="25vw"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="pt-0 lg:pt-2">

          {/* Category + Name */}
          <p className="text-[10px] tracking-[0.18em] uppercase text-[#c4a882] mb-2">
            {category?.name ?? product.gender}
          </p>
          <h1
            className="text-[32px] lg:text-[38px] font-light text-stone-800 leading-tight mb-4 tracking-wide"
            style={{ fontFamily: 'var(--font-cormorant)' }}
          >
            {product.name}
          </h1>

          {/* Price */}
          <div className="flex items-center gap-3 mb-5 pb-5 border-b border-stone-200">
            {hasDiscount ? (
              <>
                <span className="text-[22px] font-medium text-stone-800">
                  ৳{product.discount_price!.toLocaleString()}
                </span>
                <span className="text-[16px] text-stone-400 line-through">
                  ৳{product.price.toLocaleString()}
                </span>
                <span className="text-[10px] tracking-[0.08em] uppercase bg-stone-800 text-white px-2 py-1">
                  -{discountPercent}%
                </span>
              </>
            ) : (
              <span className="text-[22px] font-medium text-stone-800">
                ৳{product.price.toLocaleString()}
              </span>
            )}
          </div>

          {/* Size Selector */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] tracking-[0.16em] uppercase text-stone-700 font-medium">
                Size {selectedSize && (
                  <span className="text-stone-400 normal-case tracking-normal">— {selectedSize}</span>
                )}
              </span>
              <button className="text-[11px] text-stone-400 hover:text-stone-700 transition-colors underline underline-offset-2">
                Size guide
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {(product.sizes && product.sizes.length > 0
                ? product.sizes
                : ['S', 'M', 'L', 'XL', 'XXL']
              ).map((size) => (
                <button
                  key={size}
                  onClick={() => {
                    setSelectedSize(size)
                    setSizeError(false)
                  }}
                  className={`min-w-[48px] h-12 px-3 border text-[12px] tracking-wide transition-all duration-150 ${
                    selectedSize === size
                      ? 'bg-stone-800 text-white border-stone-800'
                      : 'border-stone-200 text-stone-500 hover:border-stone-500 hover:text-stone-800 bg-white'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            {sizeError && (
              <p className="text-[12px] text-red-500 mt-2 tracking-wide">
                Please select a size
              </p>
            )}
          </div>

          {/* Stock */}
          {product.stock !== null && (
            <div className="flex items-center gap-2 mb-5">
              <div className={`w-1.5 h-1.5 rounded-full ${(product.stock ?? 0) > 0 ? 'bg-green-400' : 'bg-red-400'}`} />
              <span className="text-[12px] text-stone-500 tracking-wide">
                {(product.stock ?? 0) > 0
                  ? `In stock — ${product.stock} left`
                  : 'Out of stock'}
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-white hover:bg-stone-50 text-stone-800 text-[12px] tracking-[0.14em] uppercase py-4 transition-colors duration-200 border border-stone-800"
            >
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              className="flex-1 bg-stone-800 hover:bg-black text-white text-[12px] tracking-[0.14em] uppercase py-4 transition-colors duration-200"
            >
              Buy Now
            </button>
            <button
              onClick={toggleWishlist}
              className="w-14 h-14 border border-stone-200 hover:border-stone-400 flex items-center justify-center transition-colors bg-white shrink-0"
              aria-label="Add to wishlist"
            >
              <Heart
                className="w-4 h-4"
                strokeWidth={1.5}
                fill={wishlisted ? '#292524' : 'none'}
                stroke="#292524"
              />
            </button>
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-[13px] text-stone-500 leading-[1.8] tracking-wide mb-5 pb-5 border-b border-stone-200">
              {product.description}
            </p>
          )}

          {/* Accordions */}
          <div className="mb-6">
            {accordions.map((item) => (
              <div key={item.key} className="border-b border-stone-200">
                <button
                  onClick={() => toggleAccordion(item.key)}
                  className="w-full flex items-center justify-between py-4 text-[11px] tracking-[0.12em] uppercase text-stone-700 hover:text-stone-900 transition-colors"
                >
                  {item.title}
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${
                      openAccordion === item.key ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                {openAccordion === item.key && (
                  <div className="pb-4">{item.content}</div>
                )}
              </div>
            ))}
          </div>

          {/* Delivery Info */}
          <div className="flex flex-col gap-3 p-4 bg-stone-50">
            <div className="flex items-center gap-3 text-[12px] text-stone-500">
              <Truck className="w-4 h-4 text-stone-400 shrink-0" strokeWidth={1.5} />
              Free delivery on orders over ৳2,000
            </div>
            <div className="flex items-center gap-3 text-[12px] text-stone-500">
              <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" strokeWidth={1.5} />
              Delivered within 3-5 business days
            </div>
            <div className="flex items-center gap-3 text-[12px] text-stone-500">
              <RotateCcw className="w-4 h-4 text-stone-400 shrink-0" strokeWidth={1.5} />
              Easy 7-day returns
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
