"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Loader2, ChevronDown, X, Search } from "lucide-react";
import {
  useBangladeshLocation,
  LocationState,
} from "@/hooks/useBangladeshLocation";

type LocationItem = { id: string; name: string; bn_name: string };

type SearchableSelectProps = {
  label: string;
  value: string;
  options: LocationItem[];
  placeholder: string;
  disabled?: boolean;
  loading?: boolean;
  onChange: (id: string) => void;
};

const labelClass =
  "block text-[11px] tracking-[0.14em] uppercase text-stone-600 mb-2 font-medium";

function SearchableSelect({
  label,
  value,
  options,
  placeholder,
  disabled = false,
  loading = false,
  onChange,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.id === value);

  const filtered = query.trim()
    ? options.filter(
        (o) =>
          o.name.toLowerCase().includes(query.toLowerCase()) ||
          o.bn_name.includes(query),
      )
    : options;

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Focus search input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const handleOpen = () => {
    if (disabled || loading) return;
    setQuery("");
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setQuery("");
  };

  const handleSelect = (id: string) => {
    onChange(id);
    handleClose();
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setQuery("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") handleClose();
    if (e.key === "Enter" && filtered.length === 1)
      handleSelect(filtered[0].id);
  };

  return (
    <div className="pb-5" ref={containerRef}>
      <label className={labelClass}>
        {label}
        {loading && (
          <Loader2
            className="inline w-3 h-3 ml-1.5 animate-spin text-stone-400"
            strokeWidth={2}
          />
        )}
      </label>

      <div className="relative">
        {/* Trigger */}
        <div
          onClick={handleOpen}
          className={[
            "w-full flex items-center pb-2 bg-transparent border-b transition-colors",
            open
              ? "border-stone-700"
              : disabled || loading
                ? "border-stone-200"
                : "border-stone-300 hover:border-stone-500",
            disabled || loading ? "cursor-not-allowed" : "cursor-pointer",
          ].join(" ")}
        >
          {/* Inline search input when open */}
          {open ? (
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={handleKeyDown}
              placeholder="Search..."
              className="flex-1 text-[13px] text-stone-800 placeholder:text-stone-300 outline-none bg-transparent tracking-wide"
            />
          ) : (
            <span
              className={`flex-1 text-[13px] tracking-wide ${
                disabled || loading
                  ? "text-stone-300"
                  : selected
                    ? "text-stone-800"
                    : "text-stone-400"
              }`}
            >
              {loading ? "Loading..." : selected ? selected.name : placeholder}
            </span>
          )}

          <div className="flex items-center gap-1 shrink-0 ml-2">
            {selected && !disabled && !open && (
              <span
                onClick={handleClear}
                className="p-0.5 text-stone-400 hover:text-stone-600 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" strokeWidth={1.5} />
              </span>
            )}
            <ChevronDown
              className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              strokeWidth={1.5}
            />
          </div>
        </div>

        {/* Dropdown */}
        {open && (
          <div className="absolute top-full left-0 right-0 z-50 bg-white border border-stone-200 shadow-sm mt-0.5">
            <div className="max-h-52 overflow-y-auto overscroll-contain">
              {filtered.length === 0 ? (
                <p className="px-3 py-4 text-[12px] text-stone-400 text-center tracking-wide">
                  No results found
                </p>
              ) : (
                filtered.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(opt.id)}
                    className={[
                      "w-full text-left px-3 py-2.5 text-[13px] tracking-wide transition-colors",
                      opt.id === value
                        ? "bg-stone-800 text-white"
                        : "text-stone-700 hover:bg-stone-50",
                    ].join(" ")}
                  >
                    {opt.name}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────── */
/*  LocationSelector                           */
/* ─────────────────────────────────────────── */

type Props = {
  onChange: (loc: LocationState) => void;
  initial?: Partial<LocationState>;
  addressLineLabel?: string;
  addressLineValue?: string;
  onAddressLineChange?: (val: string) => void;
  addressLineError?: string;
  addressLinePlaceholder?: string;
};

export default function LocationSelector({
  onChange,
  initial,
  addressLineLabel = "House / Road / Area",
  addressLineValue = "",
  onAddressLineChange,
  addressLineError,
  addressLinePlaceholder = "House no, Road, Block...",
}: Props) {
  const {
    location,
    divisions,
    districts,
    upazilas,
    unions,
    loadingDivisions,
    loadingDistricts,
    loadingUpazilas,
    loadingUnions,
    selectDivision,
    selectDistrict,
    selectUpazila,
    selectUnion,
  } = useBangladeshLocation(initial);

  const handleDivision = useCallback(
    (id: string) => {
      const name = divisions.find((d) => d.id === id)?.name ?? "";
      selectDivision(id);
      onChange({
        divisionId: id,
        division: name,
        districtId: "",
        district: "",
        upazilaId: "",
        upazila: "",
        unionId: "",
        union_name: "",
      });
    },
    [divisions, selectDivision, onChange],
  );

  const handleDistrict = useCallback(
    (id: string) => {
      const name = districts.find((d) => d.id === id)?.name ?? "";
      selectDistrict(id);
      onChange({
        divisionId: location.divisionId,
        division: location.division,
        districtId: id,
        district: name,
        upazilaId: "",
        upazila: "",
        unionId: "",
        union_name: "",
      });
    },
    [
      districts,
      location.divisionId,
      location.division,
      selectDistrict,
      onChange,
    ],
  );

  const handleUpazila = useCallback(
    (id: string) => {
      const name = upazilas.find((u) => u.id === id)?.name ?? "";
      selectUpazila(id);
      onChange({
        divisionId: location.divisionId,
        division: location.division,
        districtId: location.districtId,
        district: location.district,
        upazilaId: id,
        upazila: name,
        unionId: "",
        union_name: "",
      });
    },
    [upazilas, location, selectUpazila, onChange],
  );

  const handleUnion = useCallback(
    (id: string) => {
      const name = unions.find((u) => u.id === id)?.name ?? "";
      selectUnion(id);
      onChange({ ...location, unionId: id, union_name: name });
    },
    [unions, location, selectUnion, onChange],
  );

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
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
          placeholder="Select district"
          disabled={!location.divisionId}
          loading={loadingDistricts}
          onChange={handleDistrict}
        />
        <SearchableSelect
          label="Upazila"
          value={location.upazilaId}
          options={upazilas}
          placeholder="Select upazila"
          disabled={!location.districtId}
          loading={loadingUpazilas}
          onChange={handleUpazila}
        />
        <SearchableSelect
          label="Union"
          value={location.unionId}
          options={unions}
          placeholder="Select union"
          disabled={!location.upazilaId}
          loading={loadingUnions}
          onChange={handleUnion}
        />
      </div>

      {onAddressLineChange && (
        <div className="pb-5">
          <label className={labelClass}>{addressLineLabel} *</label>
          <input
            type="text"
            value={addressLineValue}
            onChange={(e) => onAddressLineChange(e.target.value)}
            placeholder={addressLinePlaceholder}
            className={[
              "w-full border-b pb-2 text-[13px] text-stone-800 outline-none bg-transparent transition-colors placeholder:text-stone-300 tracking-wide",
              addressLineError
                ? "border-red-400 focus:border-red-500"
                : "border-stone-300 focus:border-stone-700",
            ].join(" ")}
          />
          {addressLineError && (
            <p className="text-[11px] text-red-500 mt-1 tracking-wide">
              {addressLineError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
