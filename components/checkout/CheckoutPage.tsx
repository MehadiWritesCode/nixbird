'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  MapPin, Plus, Loader2, CheckCircle,
  ArrowLeft, MessageCircle, Banknote
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useCartStore } from '@/store/cartStore'
import { UserAddress } from '@/lib/queries/account'
import { ROUTES } from '@/constants/routes'

type PaymentMethod = 'cod' | 'bkash'

type Props = {
  addresses: UserAddress[]
  userId: string
}

export default function CheckoutPage({ addresses, userId }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const { items, totalPrice, clearCart } = useCartStore()

  const [selectedAddress, setSelectedAddress] = useState<string>(
    addresses.find((a) => a.is_default)?.id ?? addresses[0]?.id ?? ''
  )
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
  const [bkashTrxId, setBkashTrxId] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [orderId, setOrderId] = useState('')

  // Add address
  const [showAddAddress, setShowAddAddress] = useState(false)
  const [addressForm, setAddressForm] = useState({
    full_name: '', phone: '', label: 'home' as const,
    address_line: '', area: '', city: '', district: '',
  })
  const [addressLoading, setAddressLoading] = useState(false)

  const shipping = totalPrice() >= 2000 ? 0 : 120
  const total = totalPrice() + shipping

  const selectedAddressData = addresses.find((a) => a.id === selectedAddress)

  const handleAddAddress = async () => {
    if (!addressForm.full_name || !addressForm.phone || !addressForm.address_line) return
    setAddressLoading(true)

    const { data } = await supabase
      .from('addresses')
      .insert({ ...addressForm, user_id: userId })
      .select()
      .single()

    if (data) {
      setSelectedAddress(data.id)
      setShowAddAddress(false)
      setAddressForm({
        full_name: '', phone: '', label: 'home',
        address_line: '', area: '', city: '', district: '',
      })
      router.refresh()
    }
    setAddressLoading(false)
  }

  const generateWhatsAppMessage = (orderId: string) => {
    const itemsText = items
      .map((item) => `• ${item.name} (${item.size}) x${item.quantity} = ৳${(item.price * item.quantity).toLocaleString()}`)
      .join('\n')

    const addr = selectedAddressData
    const addressText = addr
      ? `${addr.full_name}, ${addr.phone}\n${addr.address_line}, ${addr.area}, ${addr.city}, ${addr.district}`
      : 'No address'

    const paymentText = paymentMethod === 'bkash'
      ? `bKash TRX ID: ${bkashTrxId}`
      : 'Cash on Delivery'

    const message = `🛍️ *New Order — Nixbird*\n\nOrder ID: #${orderId.slice(0, 8).toUpperCase()}\n\n*Items:*\n${itemsText}\n\nSubtotal: ৳${totalPrice().toLocaleString()}\nShipping: ৳${shipping}\n*Total: ৳${total.toLocaleString()}*\n\n*Delivery Address:*\n${addressText}\n\n*Payment:* ${paymentText}${notes ? `\n\n*Notes:* ${notes}` : ''}`

    return encodeURIComponent(message)
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { setError('Please select a delivery address'); return }
    if (paymentMethod === 'bkash' && !bkashTrxId.trim()) {
      setError('Please enter your bKash Transaction ID')
      return
    }
    if (items.length === 0) { setError('Your cart is empty'); return }

    setLoading(true)
    setError('')

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: userId,
        address_id: selectedAddress,
        status: 'pending',
        total_price: total,
        notes: notes.trim() || null,
      })
      .select()
      .single()

    if (orderError || !order) {
      setError('Failed to place order. Please try again.')
      setLoading(false)
      return
    }

    // Create order items
    const orderItems = items.map((item) => ({
      order_id: order.id,
      product_id: item.id,
      product_name: item.name,
      product_image: item.image,
      size: item.size,
      quantity: item.quantity,
      price: item.price,
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) {
      setError('Failed to save order items.')
      setLoading(false)
      return
    }

    // Success
    setOrderId(order.id)
    clearCart()
    setSuccess(true)
    setLoading(false)

    // Open WhatsApp
    const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
    const message = generateWhatsAppMessage(order.id)
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`
    window.open(whatsappUrl, '_blank')
  }

  // Success Screen
  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-emerald-500" strokeWidth={1.5} />
        </div>
        <h1
          className="text-[32px] font-light text-stone-800 mb-3 tracking-wide"
          style={{ fontFamily: 'var(--font-cormorant)' }}
        >
          Order Placed!
        </h1>
        <p className="text-[13px] text-stone-500 tracking-wide mb-2">
          Order ID: <span className="font-mono text-stone-700">#{orderId.slice(0, 8).toUpperCase()}</span>
        </p>
        <p className="text-[13px] text-stone-500 tracking-wide mb-8">
          We`ve opened WhatsApp to confirm your order. Please send the message to complete.
        </p>

        {/* Re-open WhatsApp */}
        <button
          onClick={() => {
            const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
            const message = generateWhatsAppMessage(orderId)
            window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank')
          }}
          className="flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#20BD5C] text-white text-[12px] tracking-[0.12em] uppercase py-3.5 transition-colors mb-3"
        >
          <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
          Open WhatsApp
        </button>

        <Link
          href={ROUTES.orders}
          className="block text-center text-[11px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
        >
          View My Orders
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8 pb-20">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href={ROUTES.cart}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          </Link>
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#c4a882] mb-1">
              Almost there
            </p>
            <h1
              className="text-[28px] font-light text-stone-800 tracking-wide leading-none"
              style={{ fontFamily: 'var(--font-cormorant)' }}
            >
              Checkout
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">

          {/* Left — Form */}
          <div className="flex flex-col gap-5">

            {/* Delivery Address */}
            <div className="border border-stone-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-stone-400" strokeWidth={1.5} />
                  <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-600 font-medium">
                    Delivery Address
                  </h2>
                </div>
                <button
                  onClick={() => setShowAddAddress(!showAddAddress)}
                  className="flex items-center gap-1.5 text-[11px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  New
                </button>
              </div>

              {/* Address List */}
              {addresses.length > 0 && (
                <div className="flex flex-col gap-2 mb-3">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex items-start gap-3 p-3 border cursor-pointer transition-colors ${
                        selectedAddress === addr.id
                          ? 'border-stone-800 bg-stone-50'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        value={addr.id}
                        checked={selectedAddress === addr.id}
                        onChange={() => setSelectedAddress(addr.id)}
                        className="mt-0.5 accent-stone-800"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[13px] font-medium text-stone-700">{addr.full_name}</span>
                          <span className="text-[9px] tracking-[0.08em] uppercase text-stone-400 bg-stone-100 px-1.5 py-0.5">
                            {addr.label}
                          </span>
                          {addr.is_default && (
                            <span className="text-[9px] tracking-[0.08em] uppercase text-stone-800 bg-stone-200 px-1.5 py-0.5">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-stone-500">{addr.phone}</p>
                        <p className="text-[12px] text-stone-500">
                          {addr.address_line}, {addr.area}, {addr.city}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {/* Add Address Form */}
              {showAddAddress && (
                <div className="border border-stone-200 p-4 bg-stone-50 mt-2">
                  <p className="text-[10px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-3">
                    New Address
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { key: 'full_name', label: 'Full Name *', placeholder: 'Recipient name' },
                      { key: 'phone', label: 'Phone *', placeholder: '01XXXXXXXXX' },
                      { key: 'address_line', label: 'Address *', placeholder: 'House, Road, Block' },
                      { key: 'area', label: 'Area', placeholder: 'Thana/Area' },
                      { key: 'city', label: 'City', placeholder: 'Dhaka' },
                      { key: 'district', label: 'District', placeholder: 'Dhaka' },
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="text-[10px] tracking-[0.12em] uppercase text-stone-400 block mb-1">
                          {field.label}
                        </label>
                        <input
                          value={addressForm[field.key as keyof typeof addressForm] as string}
                          onChange={(e) => setAddressForm((p) => ({ ...p, [field.key]: e.target.value }))}
                          placeholder={field.placeholder}
                          className="w-full border border-stone-200 px-3 py-2 text-[13px] text-stone-700 outline-none focus:border-stone-400 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={handleAddAddress}
                      disabled={addressLoading}
                      className="flex-1 bg-stone-800 text-white text-[11px] tracking-[0.12em] uppercase py-2.5 hover:bg-black transition-colors disabled:opacity-50"
                    >
                      {addressLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto" strokeWidth={1.5} />
                      ) : 'Save'}
                    </button>
                    <button
                      onClick={() => setShowAddAddress(false)}
                      className="px-4 border border-stone-200 text-stone-400 hover:text-stone-700 text-[11px]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div className="border border-stone-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Banknote className="w-4 h-4 text-stone-400" strokeWidth={1.5} />
                <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-600 font-medium">
                  Payment Method
                </h2>
              </div>

              <div className="flex flex-col gap-2">

                {/* COD */}
                <label className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-stone-800 bg-stone-50'
                    : 'border-stone-200 hover:border-stone-300'
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="accent-stone-800"
                  />
                  <div>
                    <p className="text-[13px] font-medium text-stone-700">Cash on Delivery</p>
                    <p className="text-[11px] text-stone-400">Pay when you receive</p>
                  </div>
                </label>

                {/* bKash */}
                <label className={`flex items-start gap-3 p-3 border cursor-pointer transition-colors ${
                  paymentMethod === 'bkash'
                    ? 'border-stone-800 bg-stone-50'
                    : 'border-stone-200 hover:border-stone-300'
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    value="bkash"
                    checked={paymentMethod === 'bkash'}
                    onChange={() => setPaymentMethod('bkash')}
                    className="mt-0.5 accent-stone-800 shrink-0"
                  />
                  <div className="flex-1">
                    <p className="text-[13px] font-medium text-stone-700">bKash</p>
                    <p className="text-[11px] text-stone-400 mb-2">
                      Send to: <span className="font-medium text-stone-600">
                        {process.env.NEXT_PUBLIC_BKASH_NUMBER}
                      </span>
                    </p>
                    {paymentMethod === 'bkash' && (
                      <input
                        type="text"
                        value={bkashTrxId}
                        onChange={(e) => setBkashTrxId(e.target.value)}
                        placeholder="Enter Transaction ID (TRX)"
                        className="w-full border border-stone-200 px-3 py-2 text-[13px] text-stone-700 outline-none focus:border-stone-400 bg-white"
                      />
                    )}
                  </div>
                </label>
              </div>
            </div>

            {/* Notes */}
            <div className="border border-stone-200 p-5">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-600 font-medium mb-3">
                Order Notes (Optional)
              </h2>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special instructions..."
                rows={3}
                className="w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 bg-white resize-none tracking-wide"
              />
            </div>

          </div>

          {/* Right — Summary */}
          <div className="lg:sticky lg:top-24">
            <div className="border border-stone-200 p-5">
              <h2
                className="text-[18px] font-light text-stone-800 mb-4 pb-4 border-b border-stone-100 tracking-wide"
                style={{ fontFamily: 'var(--font-cormorant)' }}
              >
                Order Summary
              </h2>

              {/* Items */}
              <div className="flex flex-col gap-3 mb-4">
                {items.map((item) => (
                  <div key={`${item.id}-${item.size}`} className="flex gap-3">
                    <div className="relative w-12 h-14 bg-stone-100 shrink-0 overflow-hidden">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-[8px] text-stone-300">IMG</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-stone-700 line-clamp-1">{item.name}</p>
                      <p className="text-[11px] text-stone-400">
                        {item.size} · x{item.quantity}
                      </p>
                      <p className="text-[12px] font-medium text-stone-600">
                        ৳{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="flex flex-col gap-2 py-4 border-t border-stone-100">
                <div className="flex justify-between text-[13px]">
                  <span className="text-stone-500">Subtotal</span>
                  <span className="text-stone-700">৳{totalPrice().toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-stone-500">Shipping</span>
                  <span className={shipping === 0 ? 'text-emerald-600' : 'text-stone-700'}>
                    {shipping === 0 ? 'Free' : `৳${shipping}`}
                  </span>
                </div>
              </div>

              <div className="flex justify-between pt-3 border-t border-stone-200 mb-5">
                <span className="text-[11px] tracking-[0.1em] uppercase text-stone-600 font-medium">
                  Total
                </span>
                <span
                  className="text-[20px] font-light text-stone-800"
                  style={{ fontFamily: 'var(--font-cormorant)' }}
                >
                  ৳{total.toLocaleString()}
                </span>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 px-3 py-2.5 mb-4">
                  <p className="text-[12px] text-red-600 tracking-wide">{error}</p>
                </div>
              )}

              {/* Place Order */}
              <button
                onClick={handlePlaceOrder}
                disabled={loading || items.length === 0}
                className="w-full bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.16em] uppercase py-4 transition-colors flex items-center justify-center gap-2 group disabled:opacity-50 mb-3"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                ) : (
                  <>
                    Place Order
                    <MessageCircle className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" strokeWidth={1.5} />
                  </>
                )}
              </button>

              <p className="text-[11px] text-stone-400 text-center tracking-wide">
                Order confirmed via WhatsApp
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
