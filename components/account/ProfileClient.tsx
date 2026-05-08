// components/account/ProfileClient.tsx
'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  MapPin, Plus, Trash2, Loader2, Check,
  LogOut, Camera, User, Shield, ChevronRight, AlertCircle,
  Home,
} from 'lucide-react'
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

type ToastType = 'success' | 'error'

// ─────────────────────────────────────────
// Toast
// ─────────────────────────────────────────
function Toast({ message, type }: { message: string; type: ToastType }) {
  return (
    <div className={`
      fixed bottom-6 left-1/2 -translate-x-1/2 z-50
      flex items-center gap-2.5 px-5 py-3
      text-[11px] tracking-[0.08em] shadow-lg
      ${type === 'success' ? 'bg-stone-900 text-white' : 'bg-red-600 text-white'}
    `}>
      {type === 'success'
        ? <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
        : <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />}
      {message}
    </div>
  )
}

// ─────────────────────────────────────────
// Delete Modal (replaces browser confirm())
// ─────────────────────────────────────────
function DeleteModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/20">
      <div className="bg-white w-full sm:max-w-sm sm:mx-4 p-6 lg:p-8">
        <p className="text-[13px] text-stone-700 font-medium mb-1">Remove address?</p>
        <p className="text-[12px] text-stone-400 mb-6">This action cannot be undone.</p>
        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className="flex-1 py-3 bg-stone-900 hover:bg-black text-white text-[10px] tracking-[0.2em] uppercase transition-colors"
          >
            Remove
          </button>
          <button
            onClick={onCancel}
            className="flex-1 py-3 border-b border-stone-300 text-stone-400 hover:text-stone-700 hover:border-stone-600 text-[10px] tracking-[0.12em] uppercase transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────
// Constants
// ─────────────────────────────────────────
const EMPTY_ADDRESS = {
  full_name: '',
  phone: '',
  label: 'home' as AddressLabel,
  address_line: '',
  area: '',
  city: '',
  district: '',
  is_default: false,
}

// ─────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────
export default function ProfileClient({ user, profile, addresses }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Profile state
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [phone, setPhone] = useState(profile?.phone ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)

  // Address state
  const [showAddAddress, setShowAddAddress] = useState(false)
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS)
  const [addressErrors, setAddressErrors] = useState<Partial<Record<keyof typeof EMPTY_ADDRESS, string>>>({})
  const [addressLoading, setAddressLoading] = useState(false)
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Toast state
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null)

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  // ── Handlers ──────────────────────────

  const handleSaveProfile = async () => {
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        phone: phone.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)
    setSaving(false)

    if (error) {
      showToast('Failed to save profile. Please try again.', 'error')
      return
    }

    setSaved(true)
    showToast('Profile updated successfully')
    setTimeout(() => setSaved(false), 2500)
    router.refresh()
  }

  const handleAvatarClick = () => fileInputRef.current?.click()

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be under 5 MB.', 'error')
      return
    }
    if (!file.type.startsWith('image/')) {
      showToast('Please upload a valid image file.', 'error')
      return
    }

    setAvatarUploading(true)

    const ext = file.name.split('.').pop()
    const path = `avatars/${user.id}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true })

    if (uploadError) {
      showToast('Failed to upload image. Please try again.', 'error')
      setAvatarUploading(false)
      return
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(path)

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: data.publicUrl })
      .eq('id', user.id)

    setAvatarUploading(false)

    if (updateError) {
      showToast('Failed to save avatar. Please try again.', 'error')
      return
    }

    showToast('Avatar updated')
    router.refresh()
  }

  const validateAddress = (): boolean => {
    const errors: Partial<Record<keyof typeof EMPTY_ADDRESS, string>> = {}
    if (!addressForm.full_name.trim()) errors.full_name = 'Required'
    if (!addressForm.phone.trim()) {
      errors.phone = 'Required'
    } else if (!/^01[3-9]\d{8}$/.test(addressForm.phone.trim())) {
      errors.phone = 'Enter a valid BD number'
    }
    if (!addressForm.address_line.trim()) errors.address_line = 'Required'
    setAddressErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleAddAddress = async () => {
    if (!validateAddress()) return

    setAddressLoading(true)
    const { error } = await supabase
      .from('addresses')
      .insert({ ...addressForm, user_id: user.id })
    setAddressLoading(false)

    if (error) {
      showToast('Failed to save address. Please try again.', 'error')
      return
    }

    setShowAddAddress(false)
    setAddressForm(EMPTY_ADDRESS)
    setAddressErrors({})
    showToast('Address saved')
    router.refresh()
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return
    setDeletingId(deleteTargetId)
    setDeleteTargetId(null)

    const { error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', deleteTargetId)

    setDeletingId(null)

    if (error) {
      showToast('Failed to remove address. Please try again.', 'error')
      return
    }

    showToast('Address removed')
    router.refresh()
  }

  const handleSetDefault = async (id: string) => {
    const { error } = await supabase
      .from('addresses')
      .update({ is_default: true })
      .eq('id', id)

    if (error) {
      showToast('Failed to update default address.', 'error')
      return
    }

    router.refresh()
  }

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      showToast('Sign out failed. Please try again.', 'error')
      return
    }
    router.push('/')
    router.refresh()
  }

  const resetAddressForm = () => {
    setShowAddAddress(false)
    setAddressErrors({})
    setAddressForm(EMPTY_ADDRESS)
  }

  const initials = (profile?.full_name ?? user.email ?? 'U')
    .split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

  const inputBase = 'w-full bg-transparent border-b px-0 py-3 text-[13px] text-stone-700 outline-none transition-all placeholder:text-stone-300 rounded-none'
  const inputClass = (hasError?: boolean) =>
    `${inputBase} ${hasError ? 'border-red-400 focus:border-red-500' : 'border-stone-200 focus:border-stone-800'}`

  const labelClass = 'text-[10px] tracking-[0.14em] uppercase text-stone-400 block mb-1 font-medium'

  return (
    <div className="min-h-screen bg-stone-50">

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} />}

      {/* Delete Modal */}
      {deleteTargetId && (
        <DeleteModal
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTargetId(null)}
        />
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarChange}
      />

      {/* ── Sticky Top Nav ── */}
      <div className="bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 flex items-center justify-between h-12">
          <Link
  href="/"
  className="text-[10px] tracking-[0.18em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
>
  ← Back
</Link>
          <button
            onClick={handleSignOut}
            className=" border bg-black  py-2 px-3 group flex items-center gap-2 text-[10px] tracking-[0.12em] uppercase text-white hover:text-red-400 transition-colors"
          >
            <LogOut className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" strokeWidth={1.5} />
            Sign Out
          </button>
        </div>
      </div>

      {/* ── Hero ── */}
      <div className="bg-white">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 pt-8 lg:pt-12 pb-0">

          <div className="flex items-center gap-5 sm:gap-7 pb-8">

            {/* Avatar */}
            <div className="relative shrink-0">
              <div
                className="w-[64px] h-[64px] lg:w-[76px] lg:h-[76px] bg-stone-100 flex items-center justify-center text-[20px] lg:text-[24px] font-light text-stone-500 tracking-widest overflow-hidden"
                style={{ fontFamily: 'var(--font-cormorant)' }}
              >
                {profile?.avatar_url
                  ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.avatar_url}
                      alt="Profile photo"
                      className="w-full h-full object-cover"
                    />
                  )
                  : initials}
              </div>
              <button
                onClick={handleAvatarClick}
                disabled={avatarUploading}
                aria-label="Upload profile photo"
                className="absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-stone-900 flex items-center justify-center hover:bg-black transition-colors disabled:opacity-50"
              >
                {avatarUploading
                  ? <Loader2 className="w-2.5 h-2.5 text-white animate-spin" strokeWidth={1.5} />
                  : <Camera className="w-2.5 h-2.5 text-white" strokeWidth={1.5} />}
              </button>
            </div>

            {/* Name & email */}
            <div className="flex-1 min-w-0">
              <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1.5">Profile</p>
              <h1
                className="text-[28px] lg:text-[36px] font-light text-stone-900 tracking-wide leading-none"
                style={{ fontFamily: 'var(--font-cormorant)' }}
              >
                {profile?.full_name || 'Welcome'}
              </h1>
              <div className="flex items-center gap-1.5 mt-1.5">
                <Shield className="w-3 h-3 text-emerald-500 shrink-0" strokeWidth={1.5} />
                <p className="text-[11px] text-stone-400 tracking-wide truncate">{user.email}</p>
              </div>
            </div>

            {/* Stats — desktop */}
            <div className="hidden lg:flex items-baseline gap-6 pb-1">
              <div>
                <p
                  className="text-[28px] font-light text-stone-900 leading-none"
                  style={{ fontFamily: 'var(--font-cormorant)' }}
                >
                  {addresses.length}
                </p>
                <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400 mt-1">Addresses</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-0">
            <Link
              href={ROUTES.profile}
              className="mr-8 pb-4 text-[10px] tracking-[0.14em] uppercase text-stone-900 border-b-2 border-stone-900 font-semibold"
            >
              Profile
            </Link>
            <Link
              href={ROUTES.orders}
              className="mr-8 pb-4 text-[10px] tracking-[0.14em] uppercase text-stone-400 hover:text-stone-600 border-b-2 border-transparent transition-colors"
            >
              Orders
            </Link>
          </div>
        </div>
      </div>

      {/* ── Page Content ── */}
      <div className="max-w-5xl mx-auto py-6 lg:py-8 space-y-2">

        {/* ── Personal Information ── */}
        <div className="bg-white overflow-hidden">
          <div className="flex items-center gap-3 px-6 lg:px-10 py-5">
            <User className="w-4 h-4 text-stone-300" strokeWidth={1.5} />
            <p className="text-[10px] tracking-[0.18em] uppercase text-stone-500 font-semibold">
              Personal Information
            </p>
          </div>

          <div className="h-px bg-stone-100 mx-6 lg:mx-10" />

          <div className="px-6 lg:px-10 py-7">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-8 gap-y-6">
              <div>
                <label className={labelClass}>Email Address</label>
                <input
                  type="email"
                  value={user.email ?? ''}
                  disabled
                  className={`${inputClass()} text-stone-300 cursor-not-allowed`}
                />
              </div>
              <div>
                <label className={labelClass}>Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className={inputClass()}
                />
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className={inputClass()}
                />
              </div>
            </div>

            <div className="mt-8 flex items-center gap-4">
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="px-8 py-3 bg-stone-900 hover:bg-stone-800 text-white text-[10px] tracking-[0.2em] uppercase transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {saving
                  ? <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                  : saved
                    ? <><Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2} /> Saved</>
                    : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>

        {/* ── Saved Addresses ── */}
        <div className="bg-white overflow-hidden">
          <div className="flex items-center justify-between px-6 lg:px-10 py-5">
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-stone-300" strokeWidth={1.5} />
              <p className="text-[10px] tracking-[0.18em] uppercase text-stone-500 font-semibold">
                Saved Addresses
                {addresses.length > 0 && (
                  <span className="ml-2 text-stone-400 font-normal normal-case tracking-normal">
                    ({addresses.length})
                  </span>
                )}
              </p>
            </div>
            {!showAddAddress && (
              <button
                onClick={() => setShowAddAddress(true)}
                className="flex items-center gap-1.5 text-[10px] tracking-[0.12em] uppercase text-stone-400 hover:text-stone-800 transition-colors"
              >
                <Plus className="w-3 h-3" strokeWidth={2} />
                Add New
              </button>
            )}
          </div>

          <div className="h-px bg-stone-100 mx-6 lg:mx-10" />

          {/* Empty state */}
          {addresses.length === 0 && !showAddAddress && (
            <div className="flex flex-col items-center py-16 gap-4 text-center">
              <MapPin className="w-6 h-6 text-stone-200" strokeWidth={1} />
              <div>
                <p className="text-[13px] text-stone-400 mb-1">No addresses saved yet</p>
                <p className="text-[11px] text-stone-300 tracking-[0.08em] uppercase">
                  Add your first delivery address
                </p>
              </div>
            </div>
          )}

          {/* Address grid */}
          {addresses.length > 0 && (
            <div className="px-6 lg:px-10 py-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`
                      relative p-5 transition-all
                      ${addr.is_default ? 'bg-stone-900' : 'bg-stone-50 hover:bg-stone-100'}
                      ${deletingId === addr.id ? 'opacity-40 pointer-events-none' : ''}
                    `}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className={`text-[9px] tracking-[0.14em] uppercase px-2.5 py-1 font-medium ${
                        addr.is_default
                          ? 'bg-white/10 text-white/70'
                          : 'bg-white text-stone-500'
                      }`}>
                        {addr.label}
                      </span>
                      {addr.is_default && (
                        <span className="text-[9px] tracking-[0.1em] uppercase flex items-center gap-1 text-emerald-400">
                          <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                          Default
                        </span>
                      )}
                    </div>

                    <p className={`text-[13px] font-medium mb-0.5 ${addr.is_default ? 'text-white' : 'text-stone-800'}`}>
                      {addr.full_name}
                    </p>
                    <p className={`text-[12px] mb-3 ${addr.is_default ? 'text-white/50' : 'text-stone-400'}`}>
                      {addr.phone}
                    </p>
                    <p className={`text-[12px] leading-relaxed ${addr.is_default ? 'text-white/60' : 'text-stone-400'}`}>
                      {addr.address_line}<br />
                      {addr.area}, {addr.city}, {addr.district}
                    </p>

                    <div className={`flex items-center gap-3 mt-4 pt-4 border-t ${
                      addr.is_default ? 'border-white/10' : 'border-stone-200'
                    }`}>
                      {!addr.is_default && (
                        <button
                          onClick={() => handleSetDefault(addr.id)}
                          className="text-[10px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-800 transition-colors flex items-center gap-1"
                        >
                          <ChevronRight className="w-3 h-3" strokeWidth={1.5} />
                          Set Default
                        </button>
                      )}
                      <button
                        onClick={() => setDeleteTargetId(addr.id)}
                        className={`ml-auto flex items-center gap-1 text-[10px] tracking-[0.1em] uppercase transition-colors ${
                          addr.is_default
                            ? 'text-white/30 hover:text-red-300'
                            : 'text-stone-300 hover:text-red-400'
                        }`}
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add address form */}
          {showAddAddress && (
            <>
              {addresses.length > 0 && <div className="h-px bg-stone-100" />}
              <div className="px-6 lg:px-10 py-8">
                <div className="flex items-center justify-between mb-8">
                  <p className="text-[10px] tracking-[0.18em] uppercase text-stone-600 font-semibold">
                    New Address
                  </p>
                  <button
                    onClick={resetAddressForm}
                    className="text-[10px] tracking-[0.1em] uppercase text-stone-300 hover:text-stone-500 transition-colors"
                  >
                    Cancel
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6">

                    <div>
                      <label className={labelClass}>Full Name *</label>
                      <input
                        value={addressForm.full_name}
                        onChange={(e) => {
                          setAddressForm(p => ({ ...p, full_name: e.target.value }))
                          if (addressErrors.full_name) setAddressErrors(p => ({ ...p, full_name: undefined }))
                        }}
                        className={inputClass(!!addressErrors.full_name)}
                        placeholder="Recipient name"
                      />
                      {addressErrors.full_name && (
                        <p className="text-[10px] text-red-400 mt-1">{addressErrors.full_name}</p>
                      )}
                    </div>

                    <div>
                      <label className={labelClass}>Phone *</label>
                      <input
                        value={addressForm.phone}
                        onChange={(e) => {
                          setAddressForm(p => ({ ...p, phone: e.target.value }))
                          if (addressErrors.phone) setAddressErrors(p => ({ ...p, phone: undefined }))
                        }}
                        className={inputClass(!!addressErrors.phone)}
                        placeholder="01XXXXXXXXX"
                      />
                      {addressErrors.phone && (
                        <p className="text-[10px] text-red-400 mt-1">{addressErrors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label className={labelClass}>Label</label>
                      <select
                        value={addressForm.label}
                        onChange={(e) => setAddressForm(p => ({ ...p, label: e.target.value as AddressLabel }))}
                        className={inputClass()}
                      >
                        <option value="home">Home</option>
                        <option value="office">Office</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Address Line *</label>
                      <input
                        value={addressForm.address_line}
                        onChange={(e) => {
                          setAddressForm(p => ({ ...p, address_line: e.target.value }))
                          if (addressErrors.address_line) setAddressErrors(p => ({ ...p, address_line: undefined }))
                        }}
                        className={inputClass(!!addressErrors.address_line)}
                        placeholder="House no, Road..."
                      />
                      {addressErrors.address_line && (
                        <p className="text-[10px] text-red-400 mt-1">{addressErrors.address_line}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-6">
                    <div>
                      <label className={labelClass}>Area / Thana</label>
                      <input
                        value={addressForm.area}
                        onChange={(e) => setAddressForm(p => ({ ...p, area: e.target.value }))}
                        className={inputClass()}
                        placeholder="Gulshan"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>City</label>
                      <input
                        value={addressForm.city}
                        onChange={(e) => setAddressForm(p => ({ ...p, city: e.target.value }))}
                        className={inputClass()}
                        placeholder="Dhaka"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>District</label>
                      <input
                        value={addressForm.district}
                        onChange={(e) => setAddressForm(p => ({ ...p, district: e.target.value }))}
                        className={inputClass()}
                        placeholder="Dhaka"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="is_default"
                      checked={addressForm.is_default}
                      onChange={(e) => setAddressForm(p => ({ ...p, is_default: e.target.checked }))}
                      className="accent-stone-800 w-4 h-4"
                    />
                    <label htmlFor="is_default" className="text-[11px] text-stone-400 cursor-pointer tracking-wide">
                      Set as my default delivery address
                    </label>
                  </div>

                  <div className="flex gap-4 pt-2">
                    <button
                      onClick={handleAddAddress}
                      disabled={addressLoading}
                      className="px-8 py-3 bg-stone-900 hover:bg-stone-800 text-white text-[10px] tracking-[0.2em] uppercase transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {addressLoading
                        ? <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                        : 'Save Address'}
                    </button>
                    <button
                      onClick={resetAddressForm}
                      className="px-6 py-3 border-b border-stone-300 text-stone-400 hover:text-stone-700 hover:border-stone-600 text-[10px] tracking-[0.12em] uppercase transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  )
}
