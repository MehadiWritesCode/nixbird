import { Check, ChevronRight, Trash2 } from 'lucide-react'
import { UserAddress } from '@/lib/queries/account'

interface AddressCardProps {
  address:        UserAddress
  isDeleting:     boolean
  onSetDefault:   (id: string) => void
  onDeleteTarget: (id: string) => void
}

export function AddressCard({
  address: addr,
  isDeleting,
  onSetDefault,
  onDeleteTarget,
}: AddressCardProps) {
  return (
    <div
      className={`
        relative p-5 transition-all
        ${addr.is_default ? 'bg-stone-900' : 'bg-stone-50 hover:bg-stone-100'}
        ${isDeleting ? 'opacity-40 pointer-events-none' : ''}
      `}
    >
      {/* Label row */}
      <div className="flex items-center justify-between mb-4">
        <span className={`text-[9px] tracking-[0.14em] uppercase px-2.5 py-1 font-medium ${
          addr.is_default ? 'bg-white/10 text-white/70' : 'bg-white text-stone-500'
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

      {/* Details */}
      <p className={`text-[13px] font-medium mb-0.5 ${addr.is_default ? 'text-white' : 'text-stone-800'}`}>
        {addr.full_name}
      </p>
      <p className={`text-[12px] mb-3 ${addr.is_default ? 'text-white/50' : 'text-stone-400'}`}>
        {addr.phone}
      </p>
      <p className={`text-[12px] leading-relaxed ${addr.is_default ? 'text-white/60' : 'text-stone-400'}`}>
        {addr.address_line}<br />
        {[addr.upazila, addr.district, addr.division].filter(Boolean).join(', ')}
      </p>

      {/* Actions */}
      <div className={`flex items-center gap-3 mt-4 pt-4 border-t ${
        addr.is_default ? 'border-white/10' : 'border-stone-200'
      }`}>
        {!addr.is_default && (
          <button
            onClick={() => onSetDefault(addr.id)}
            className="text-[10px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-800 transition-colors flex items-center gap-1"
          >
            <ChevronRight className="w-3 h-3" strokeWidth={1.5} />
            Set Default
          </button>
        )}
        <button
          onClick={() => onDeleteTarget(addr.id)}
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
  )
}
