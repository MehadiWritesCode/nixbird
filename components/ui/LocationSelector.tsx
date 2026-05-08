// components/ui/LocationSelector.tsx
'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Loader2, ChevronDown, Search, X } from 'lucide-react'
import { useBangladeshLocation, LocationState } from '@/hooks/useBangladeshLocation'

// ─────────────────────────────────────────
// Types
// ─────────────────────────────────────────
type LocationItem = { id: string; name: string; bn_name: string }

type SearchableSelectProps = {
  label: string
  value: string
  options: LocationItem[]
  placeholder: string
  disabled?: boolean
  loading?: boolean
  onChange: (id: string) => void
}

// ─────────────────────────────────────────
// SearchableSelect — reusable dropdown with search
// ─────────────────────────────────────────
function SearchableSelect({
  label,
  value,
  options,
  placeholder,
  disabled = false,
  loading = false,
  onChange,
}: SearchableSelectProps) {
  const [open, setOpen]   = useState(false)
  const [query, setQuery] = useState('')
  const containerRef      = useRef<HTMLDivElement>(null)
  const searchRef         = useRef<HTMLInputElement>(null)

  const selected = options.find(o => o.id === value)

  // Search both English and Bangla
  const filtered = query.trim()
    ? options.filter(o =>
        o.name.toLowerCase().includes(query.toLowerCase()) ||
        o.bn_name.includes(query)
      )
    : options

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Auto-focus search on open
  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 50)
  }, [open])

  const handleSelect = (id: string) => {
    onChange(id)
    setOpen(false)
    setQuery('')
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange('')
    setQuery('')
  }

  const labelClass = 'text-[10px] tracking-[0.14em] uppercase text-stone-400 block mb-1 font-medium'

  return (
    <div ref={containerRef} className="relative">
      <label className={labelClass}>
        {label}
        {loading && (
          <Loader2
            className="inline w-2.5 h-2.5 ml-1.5 animate-spin text-stone-300"
            strokeWidth={2}
          />
        )}
      </label>

      {/* Trigger button */}
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => !disabled && !loading && setOpen(prev => !prev)}
        className={`
          w-full flex items-center justify-between
          border-b px-0 py-3 text-[13px] outline-none transition-all text-left
          ${open ? 'border-stone-800' : 'border-stone-200'}
          ${disabled || loading
            ? 'text-stone-300 cursor-not-allowed'
            : 'text-stone-700 cursor-pointer hover:border-stone-400'}
        `}
      >
        <span className={selected ? 'text-stone-700' : 'text-stone-300'}>
          {loading ? 'Loading...' : selected ? selected.name : placeholder}
        </span>

        <div className="flex items-center gap-1 shrink-0 ml-2">
          {selected && !disabled && (
            <span
              onClick={handleClear}
              className="p-0.5 text-stone-300 hover:text-stone-600 transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" strokeWidth={2} />
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-stone-300 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            strokeWidth={1.5}
          />
        </div>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-stone-100 shadow-lg shadow-stone-900/5">

          {/* Search input */}
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-stone-100">
            <Search className="w-3 h-3 text-stone-300 shrink-0" strokeWidth={1.5} />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search in English or বাংলা..."
              className="flex-1 text-[12px] text-stone-700 placeholder:text-stone-300 outline-none bg-transparent"
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-stone-300 hover:text-stone-500">
                <X className="w-3 h-3" strokeWidth={2} />
              </button>
            )}
          </div>

          {/* Options list */}
          <div className="max-h-52 overflow-y-auto overscroll-contain">
            {filtered.length === 0 ? (
              <p className="px-3 py-4 text-[11px] text-stone-300 text-center tracking-wide">
                No results found
              </p>
            ) : (
              filtered.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelect(opt.id)}
                  className={`
                    w-full text-left px-3 py-2.5 text-[12px] transition-colors
                    ${opt.id === value
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'}
                  `}
                >
                  {opt.name}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────
// Props
// ─────────────────────────────────────────
type Props = {
  onChange: (loc: LocationState) => void
  initial?: Partial<LocationState>
  addressLineLabel?: string
  addressLineValue?: string
  onAddressLineChange?: (val: string) => void
  addressLineError?: string
  addressLinePlaceholder?: string
}

// ─────────────────────────────────────────
// LocationSelector
// ─────────────────────────────────────────
export default function LocationSelector({
  onChange,
  initial,
  addressLineLabel       = 'House / Road / Area',
  addressLineValue       = '',
  onAddressLineChange,
  addressLineError,
  addressLinePlaceholder = 'House no, Road, Block...',
}: Props) {
  const {
    location,
    divisions, districts, upazilas, unions,
    loadingDivisions, loadingDistricts, loadingUpazilas, loadingUnions,
    selectDivision, selectDistrict, selectUpazila, selectUnion,
  } = useBangladeshLocation(initial)

  const labelClass = 'text-[10px] tracking-[0.14em] uppercase text-stone-400 block mb-1 font-medium'
  const inputBase  = 'w-full bg-transparent border-b px-0 py-3 text-[13px] text-stone-700 outline-none transition-all placeholder:text-stone-300 rounded-none'
  const inputClass = (hasError?: boolean) =>
    `${inputBase} ${hasError ? 'border-red-400 focus:border-red-500' : 'border-stone-200 focus:border-stone-800'}`

  // ── Handlers (no stale state) ──

  const handleDivision = useCallback((id: string) => {
    const name = divisions.find(d => d.id === id)?.name ?? ''
    selectDivision(id)
    onChange({
      divisionId: id,   division:   name,
      districtId: '',   district:   '',
      upazilaId:  '',   upazila:    '',
      unionId:    '',   union_name: '',
    })
  }, [divisions, selectDivision, onChange])

  const handleDistrict = useCallback((id: string) => {
    const name = districts.find(d => d.id === id)?.name ?? ''
    selectDistrict(id)
    onChange({
      divisionId: location.divisionId, division:   location.division,
      districtId: id,                  district:   name,
      upazilaId:  '',                  upazila:    '',
      unionId:    '',                  union_name: '',
    })
  }, [districts, location.divisionId, location.division, selectDistrict, onChange])

  const handleUpazila = useCallback((id: string) => {
    const name = upazilas.find(u => u.id === id)?.name ?? ''
    selectUpazila(id)
    onChange({
      divisionId: location.divisionId, division:   location.division,
      districtId: location.districtId, district:   location.district,
      upazilaId:  id,                  upazila:    name,
      unionId:    '',                  union_name: '',
    })
  }, [upazilas, location, selectUpazila, onChange])

  const handleUnion = useCallback((id: string) => {
    const name = unions.find(u => u.id === id)?.name ?? ''
    selectUnion(id)
    onChange({ ...location, unionId: id, union_name: name })
  }, [unions, location, selectUnion, onChange])

  return (
    <div className="space-y-6">

      {/* 4 searchable dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
        <SearchableSelect
          label="Division"
          value={location.divisionId}
          options={divisions}
          placeholder="Select division"
          loading={loadingDivisions}
          onChange={handleDivision}
        />

        <SearchableSelect
          label="District"
          value={location.districtId}
          options={districts}
          placeholder={!location.divisionId ? 'Select division first' : 'Select district'}
          disabled={!location.divisionId}
          loading={loadingDistricts}
          onChange={handleDistrict}
        />

        <SearchableSelect
          label="Upazila"
          value={location.upazilaId}
          options={upazilas}
          placeholder={!location.districtId ? 'Select district first' : 'Select upazila'}
          disabled={!location.districtId}
          loading={loadingUpazilas}
          onChange={handleUpazila}
        />

        <SearchableSelect
          label="Union"
          value={location.unionId}
          options={unions}
          placeholder={!location.upazilaId ? 'Select upazila first' : 'Select union'}
          disabled={!location.upazilaId}
          loading={loadingUnions}
          onChange={handleUnion}
        />
      </div>

      {/* Address line input */}
      {onAddressLineChange && (
        <div>
          <label className={labelClass}>{addressLineLabel} *</label>
          <input
            type="text"
            value={addressLineValue}
            onChange={e => onAddressLineChange(e.target.value)}
            placeholder={addressLinePlaceholder}
            className={inputClass(!!addressLineError)}
          />
          {addressLineError && (
            <p className="text-[10px] text-red-400 mt-1">{addressLineError}</p>
          )}
        </div>
      )}

    </div>
  )
}
