import { User, Loader2, Check } from 'lucide-react'
import type { User as SupabaseUser } from '@supabase/supabase-js'

interface PersonalInfoFormProps {
  user:       SupabaseUser
  fullName:   string
  phone:      string
  saving:     boolean
  saved:      boolean
  onFullNameChange: (v: string) => void
  onPhoneChange:    (v: string) => void
  onSave:           () => void
}

const labelClass = 'text-[10px] tracking-[0.14em] uppercase text-stone-400 block mb-1 font-medium'
const inputBase  = 'w-full bg-transparent border-b px-0 py-3 text-[13px] text-stone-700 outline-none transition-all placeholder:text-stone-300 rounded-none'
const inputClass = 'border-stone-200 focus:border-stone-800'

export function PersonalInfoForm({
  user,
  fullName,
  phone,
  saving,
  saved,
  onFullNameChange,
  onPhoneChange,
  onSave,
}: PersonalInfoFormProps) {
  return (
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

          {/* Email — read only */}
          <div>
            <label className={labelClass}>Email Address</label>
            <input
              type="email"
              value={user.email ?? ''}
              disabled
              className={`${inputBase} border-stone-200 text-stone-300 cursor-not-allowed`}
            />
          </div>

          {/* Full Name */}
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => onFullNameChange(e.target.value)}
              placeholder="Your full name"
              className={`${inputBase} ${inputClass}`}
            />
          </div>

          {/* Phone */}
          <div>
            <label className={labelClass}>Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              placeholder="01XXXXXXXXX"
              className={`${inputBase} ${inputClass}`}
            />
          </div>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <button
            onClick={onSave}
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
  )
}
