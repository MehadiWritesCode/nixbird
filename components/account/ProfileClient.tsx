// components/account/ProfileClient.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, Plus, Trash2, Loader2, Check, LogOut, Camera, User, Shield, ChevronRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { UserProfile, UserAddress } from '@/lib/queries/account'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import Link from 'next/link'
import { ROUTES } from '@/constants/routes'

type AddressLabel = 'home' | 'office' | 'other'

type Props = {
  user: SupabaseUser
  profile: UserProfile | null
  addresses: UserAddress[]
}

export default function ProfileClient({ user, profile, addresses }: Props) {
  const router = useRouter()
  const supabase = createClient()

  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [phone, setPhone] = useState(profile?.phone ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [showAddAddress, setShowAddAddress] = useState(false)
  const [addressForm, setAddressForm] = useState({
    full_name: '',
    phone: '',
    label: 'home' as AddressLabel,
    address_line: '',
    area: '',
    city: '',
    district: '',
    is_default: false,
  })
  const [addressLoading, setAddressLoading] = useState(false)

  const handleSaveProfile = async () => {
    setSaving(true)
    await supabase.from('profiles').update({
      full_name: fullName.trim(),
      phone: phone.trim(),
      updated_at: new Date().toISOString(),
    }).eq('id', user.id)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
    router.refresh()
  }

  const handleAddAddress = async () => {
    if (!addressForm.full_name || !addressForm.phone || !addressForm.address_line) return
    setAddressLoading(true)
    await supabase.from('addresses').insert({ ...addressForm, user_id: user.id })
    setShowAddAddress(false)
    setAddressForm({ full_name: '', phone: '', label: 'home', address_line: '', area: '', city: '', district: '', is_default: false })
    setAddressLoading(false)
    router.refresh()
  }

  const handleDeleteAddress = async (id: string) => {
    if (!confirm('Delete this address?')) return
    await supabase.from('addresses').delete().eq('id', id)
    router.refresh()
  }

  const handleSetDefault = async (id: string) => {
    await supabase.from('addresses').update({ is_default: true }).eq('id', id)
    router.refresh()
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const initials = (profile?.full_name ?? user.email ?? 'U')
    .split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

  const inputClass =
    'w-full bg-white border border-stone-200 rounded-xl px-4 py-3 text-[13px] text-stone-700 outline-none focus:border-stone-400 focus:ring-2 focus:ring-stone-100 transition-all placeholder:text-stone-300'
  const labelClass = 'text-[10px] tracking-[0.14em] uppercase text-stone-400 block mb-2 font-medium'

  return (
    <div className="min-h-screen bg-[#f7f6f3]">

      {/* ── Sticky Top Nav ── */}
      <div className="bg-white/80 backdrop-blur-md border-b border-stone-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 flex items-center justify-between h-14">
          <span className="text-[10px] tracking-[0.22em] uppercase text-stone-400 font-medium">My Account</span>
          <button
            onClick={handleSignOut}
            className="group flex items-center gap-2 text-[10px] tracking-[0.12em] uppercase text-stone-400 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" strokeWidth={1.5} />
            Sign Out
          </button>
        </div>
      </div>

      {/* ── Hero ── */}
      <div className="bg-white border-b border-stone-100">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 py-10 lg:py-14">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8">

            {/* Avatar */}
            <div className="relative w-fit">
              <div
                className="w-[72px] h-[72px] lg:w-[88px] lg:h-[88px] rounded-2xl bg-gradient-to-br from-stone-100 to-stone-200 flex items-center justify-center text-[20px] lg:text-[24px] font-light text-stone-600 tracking-widest shadow-sm"
                style={{ fontFamily: 'var(--font-cormorant)' }}
              >
                {initials}
              </div>
              <button className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-stone-800 flex items-center justify-center shadow-md hover:bg-black hover:scale-105 transition-all">
                <Camera className="w-3 h-3 text-white" strokeWidth={1.5} />
              </button>
            </div>

            {/* Name & email */}
            <div className="flex-1 min-w-0">
              <h1
                className="text-[28px] lg:text-[36px] font-light text-stone-800 tracking-wide leading-none mb-2"
                style={{ fontFamily: 'var(--font-cormorant)' }}
              >
                {profile?.full_name || 'Welcome'}
              </h1>
              <div className="flex items-center gap-2">
                <Shield className="w-3 h-3 text-emerald-500" strokeWidth={1.5} />
                <p className="text-[12px] text-stone-400 tracking-wide truncate">{user.email}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="hidden lg:flex items-center gap-6 bg-stone-50 border border-stone-100 rounded-2xl px-6 py-4">
              <div className="text-center">
                <p className="text-[22px] font-light text-stone-800" style={{ fontFamily: 'var(--font-cormorant)' }}>
                  {addresses.length}
                </p>
                <p className="text-[9px] tracking-[0.14em] uppercase text-stone-400 mt-0.5">Addresses</p>
              </div>
              <div className="w-px h-8 bg-stone-200" />
              <div className="text-center">
                <p className="text-[22px] font-light text-stone-800" style={{ fontFamily: 'var(--font-cormorant)' }}>—</p>
                <p className="text-[9px] tracking-[0.14em] uppercase text-stone-400 mt-0.5">Orders</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-0 mt-8">
            <Link
              href={ROUTES.profile}
              className="mr-8 pb-4 text-[11px] tracking-[0.14em] uppercase text-stone-800 border-b-2 border-stone-800 font-semibold"
            >
              Profile
            </Link>
            <Link
              href={ROUTES.orders}
              className="mr-8 pb-4 text-[11px] tracking-[0.14em] uppercase text-stone-400 hover:text-stone-600 border-b-2 border-transparent transition-colors"
            >
              Orders
            </Link>
          </div>
        </div>
      </div>

      {/* ── Page Content ── */}
      <div className="max-w-5xl mx-auto px-6 lg:px-10 py-8 lg:py-10 space-y-5">

        {/* Personal Information Card */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div className="px-6 lg:px-8 py-5 border-b border-stone-50 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center">
              <User className="w-4 h-4 text-stone-400" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-[11px] tracking-[0.16em] uppercase text-stone-600 font-semibold">Personal Information</p>
              <p className="text-[11px] text-stone-400 mt-0.5">Manage your name and contact details</p>
            </div>
          </div>

          <div className="px-6 lg:px-8 py-7">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div>
                <label className={labelClass}>Email Address</label>
                <input
                  type="email"
                  value={user.email ?? ''}
                  disabled
                  className={`${inputClass} text-stone-400 cursor-not-allowed bg-stone-50`}
                />
              </div>
              <div>
                <label className={labelClass}>Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="px-8 py-3 bg-stone-800 hover:bg-stone-900 text-white text-[10px] tracking-[0.18em] uppercase rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm hover:shadow-md"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                ) : saved ? (
                  <><Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2} /> Saved!</>
                ) : (
                  'Save Changes'
                )}
              </button>
              {saved && (
                <span className="text-[11px] text-emerald-500 tracking-wide">
                  Profile updated successfully
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Addresses Card */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div className="px-6 lg:px-8 py-5 border-b border-stone-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-stone-400" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-[11px] tracking-[0.16em] uppercase text-stone-600 font-semibold">Saved Addresses</p>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  {addresses.length} address{addresses.length !== 1 ? 'es' : ''} saved
                </p>
              </div>
            </div>
            {!showAddAddress && (
              <button
                onClick={() => setShowAddAddress(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 text-[10px] tracking-[0.12em] uppercase text-stone-500 hover:text-stone-800 hover:border-stone-400 hover:bg-stone-50 transition-all"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                Add New
              </button>
            )}
          </div>

          <div className="px-6 lg:px-8 py-7">

            {/* Empty state */}
            {addresses.length === 0 && !showAddAddress && (
              <div className="text-center py-12">
                <div className="w-14 h-14 rounded-2xl bg-stone-50 border border-stone-100 flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-6 h-6 text-stone-300" strokeWidth={1.5} />
                </div>
                <p className="text-[13px] text-stone-400 mb-1">No addresses saved yet</p>
                <p className="text-[11px] text-stone-300">Add your first delivery address</p>
              </div>
            )}

            {/* Address grid */}
            {addresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`relative p-5 rounded-xl border transition-all ${
                      addr.is_default
                        ? 'border-stone-800 bg-stone-800 text-white shadow-lg'
                        : 'border-stone-100 bg-stone-50 hover:border-stone-200 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-[9px] tracking-[0.14em] uppercase px-2.5 py-1 rounded-lg font-medium ${
                        addr.is_default
                          ? 'bg-white/20 text-white'
                          : 'bg-white border border-stone-200 text-stone-500'
                      }`}>
                        {addr.label}
                      </span>
                      {addr.is_default && (
                        <span className="text-[9px] tracking-[0.1em] uppercase flex items-center gap-1 text-emerald-300">
                          <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                          Default
                        </span>
                      )}
                    </div>

                    <p className={`text-[13px] font-medium mb-0.5 ${addr.is_default ? 'text-white' : 'text-stone-700'}`}>
                      {addr.full_name}
                    </p>
                    <p className={`text-[12px] mb-3 ${addr.is_default ? 'text-white/60' : 'text-stone-400'}`}>
                      {addr.phone}
                    </p>
                    <p className={`text-[12px] leading-relaxed ${addr.is_default ? 'text-white/70' : 'text-stone-400'}`}>
                      {addr.address_line}<br />
                      {addr.area}, {addr.city}, {addr.district}
                    </p>

                    <div className={`flex items-center gap-3 mt-4 pt-4 border-t ${addr.is_default ? 'border-white/10' : 'border-stone-100'}`}>
                      {!addr.is_default && (
                        <button
                          onClick={() => handleSetDefault(addr.id)}
                          className="text-[10px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-700 transition-colors flex items-center gap-1"
                        >
                          <ChevronRight className="w-3 h-3" strokeWidth={1.5} />
                          Set Default
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteAddress(addr.id)}
                        className={`ml-auto flex items-center gap-1 text-[10px] tracking-[0.1em] uppercase transition-colors ${
                          addr.is_default ? 'text-white/40 hover:text-red-300' : 'text-stone-300 hover:text-red-400'
                        }`}
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add address form */}
            {showAddAddress && (
              <div className="border border-stone-100 rounded-2xl p-6 bg-stone-50">
                <div className="flex items-center justify-between mb-6">
                  <p className="text-[11px] tracking-[0.16em] uppercase text-stone-600 font-semibold">New Address</p>
                  <button
                    onClick={() => setShowAddAddress(false)}
                    className="text-[10px] tracking-[0.1em] uppercase text-stone-300 hover:text-stone-500 transition-colors"
                  >
                    Cancel
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className={labelClass}>Full Name *</label>
                      <input
                        value={addressForm.full_name}
                        onChange={(e) => setAddressForm(p => ({ ...p, full_name: e.target.value }))}
                        className={inputClass}
                        placeholder="Recipient name"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Phone *</label>
                      <input
                        value={addressForm.phone}
                        onChange={(e) => setAddressForm(p => ({ ...p, phone: e.target.value }))}
                        className={inputClass}
                        placeholder="01XXXXXXXXX"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Label</label>
                      <select
                        value={addressForm.label}
                        onChange={(e) => setAddressForm(p => ({ ...p, label: e.target.value as AddressLabel }))}
                        className={inputClass}
                      >
                        <option value="home">🏠 Home</option>
                        <option value="office">🏢 Office</option>
                        <option value="other">📍 Other</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Address Line *</label>
                      <input
                        value={addressForm.address_line}
                        onChange={(e) => setAddressForm(p => ({ ...p, address_line: e.target.value }))}
                        className={inputClass}
                        placeholder="House no, Road..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelClass}>Area / Thana</label>
                      <input
                        value={addressForm.area}
                        onChange={(e) => setAddressForm(p => ({ ...p, area: e.target.value }))}
                        className={inputClass}
                        placeholder="Gulshan"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>City</label>
                      <input
                        value={addressForm.city}
                        onChange={(e) => setAddressForm(p => ({ ...p, city: e.target.value }))}
                        className={inputClass}
                        placeholder="Dhaka"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>District</label>
                      <input
                        value={addressForm.district}
                        onChange={(e) => setAddressForm(p => ({ ...p, district: e.target.value }))}
                        className={inputClass}
                        placeholder="Dhaka"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-stone-100">
                    <input
                      type="checkbox"
                      id="is_default"
                      checked={addressForm.is_default}
                      onChange={(e) => setAddressForm(p => ({ ...p, is_default: e.target.checked }))}
                      className="accent-stone-800 w-4 h-4"
                    />
                    <label htmlFor="is_default" className="text-[12px] text-stone-500 cursor-pointer">
                      Set as my default delivery address
                    </label>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleAddAddress}
                      disabled={addressLoading}
                      className="px-8 py-3 bg-stone-800 hover:bg-stone-900 text-white text-[10px] tracking-[0.16em] uppercase rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
                    >
                      {addressLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                      ) : (
                        'Save Address'
                      )}
                    </button>
                    <button
                      onClick={() => setShowAddAddress(false)}
                      className="px-6 py-3 rounded-xl border border-stone-200 text-stone-400 hover:text-stone-700 hover:border-stone-300 text-[10px] tracking-[0.1em] uppercase transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
