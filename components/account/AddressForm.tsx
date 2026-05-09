import { Loader2 } from 'lucide-react'
import LocationSelector from '@/components/ui/LocationSelector'
import type { LocationState } from '@/hooks/useBangladeshLocation'
import type { AddressFormState, AddressErrors, AddressLabel } from './types'

const labelClass = 'text-[10px] tracking-[0.14em] uppercase text-stone-400 block mb-1 font-medium'
const inputBase  = 'w-full bg-transparent border-b px-0 py-3 text-[13px] text-stone-700 outline-none transition-all placeholder:text-stone-300 rounded-none'
const inputClass = (hasError?: boolean) =>
  `${inputBase} ${hasError ? 'border-red-400 focus:border-red-500' : 'border-stone-200 focus:border-stone-800'}`

interface AddressFormProps {
  form:           AddressFormState
  location:       LocationState
  errors:         AddressErrors
  loading:        boolean
  onFormChange:   (patch: Partial<AddressFormState>) => void
  onLocationChange: (loc: LocationState) => void
  onErrorClear:   (field: keyof AddressErrors) => void
  onSave:         () => void
  onCancel:       () => void
}

export function AddressForm({
  form,
  location,
  errors,
  loading,
  onFormChange,
  onLocationChange,
  onErrorClear,
  onSave,
  onCancel,
}: AddressFormProps) {
  return (
    <div className="px-6 lg:px-10 py-8">
      <div className="flex items-center justify-between mb-8">
        <p className="text-[10px] tracking-[0.18em] uppercase text-stone-600 font-semibold">
          New Address
        </p>
        <button
          onClick={onCancel}
          className="text-[10px] tracking-[0.1em] uppercase text-stone-300 hover:text-stone-500 transition-colors"
        >
          Cancel
        </button>
      </div>

      <div className="space-y-6">

        {/* Row 1 — name / phone / label */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-6">

          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              value={form.full_name}
              onChange={(e) => {
                onFormChange({ full_name: e.target.value })
                if (errors.full_name) onErrorClear('full_name')
              }}
              className={inputClass(!!errors.full_name)}
              placeholder="Recipient name"
            />
            {errors.full_name && (
              <p className="text-[10px] text-red-400 mt-1">{errors.full_name}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Phone *</label>
            <input
              value={form.phone}
              onChange={(e) => {
                onFormChange({ phone: e.target.value })
                if (errors.phone) onErrorClear('phone')
              }}
              className={inputClass(!!errors.phone)}
              placeholder="01XXXXXXXXX"
            />
            {errors.phone && (
              <p className="text-[10px] text-red-400 mt-1">{errors.phone}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Label</label>
            <select
              value={form.label}
              onChange={(e) => onFormChange({ label: e.target.value as AddressLabel })}
              className={inputClass()}
            >
              <option value="home">Home</option>
              <option value="office">Office</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {/* Row 2 — location + address line */}
        <LocationSelector
          onChange={onLocationChange}
          addressLineValue={form.address_line}
          onAddressLineChange={(val) => {
            onFormChange({ address_line: val })
            if (errors.address_line) onErrorClear('address_line')
          }}
          addressLineError={errors.address_line}
          addressLinePlaceholder="House no, Road, Block..."
        />

        {/* Default checkbox */}
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="is_default"
            checked={form.is_default}
            onChange={(e) => onFormChange({ is_default: e.target.checked })}
            className="accent-stone-800 w-4 h-4"
          />
          <label htmlFor="is_default" className="text-[11px] text-stone-400 cursor-pointer tracking-wide">
            Set as my default delivery address
          </label>
        </div>

        {/* Actions */}
        <div className="flex gap-4 pt-2">
          <button
            onClick={onSave}
            disabled={loading}
            className="px-8 py-3 bg-stone-900 hover:bg-stone-800 text-white text-[10px] tracking-[0.2em] uppercase transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading
              ? <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
              : 'Save Address'}
          </button>
          <button
            onClick={onCancel}
            className="px-6 py-3 border-b border-stone-300 text-stone-400 hover:text-stone-700 hover:border-stone-600 text-[10px] tracking-[0.12em] uppercase transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
