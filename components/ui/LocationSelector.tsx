"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Loader2, ChevronDown, ChevronUp, X, Search } from "lucide-react";
import {
  useBangladeshLocation,
  LocationState,
} from "@/hooks/useBangladeshLocation";

type LocationItem = { id: string; name: string; bn_name: string };

type SearchableSelectProps = {
  label: string;
  value: string;
  options: LocationItem[];
  disabled?: boolean;
  loading?: boolean;
  onChange: (id: string) => void;
};

function SearchableSelect({
  label,
  value,
  disabled = false,
  loading = false,
  options,
  onChange,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.id === value);
  const hasValue = Boolean(selected);
  // label floats when value selected OR when open (search mode)
  const isFloated = hasValue || open;

  const filtered = query.trim()
    ? options.filter((o) => o.name.toLowerCase().includes(query.toLowerCase()))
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
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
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

  const handleToggle = () => {
    if (open) handleClose();
    else handleOpen();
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
    <div className="relative pb-7" ref={containerRef}>
      {/* Floating label — sits above search input when open, above value when filled */}
      <label
        className={[
          "absolute left-0 pointer-events-none select-none transition-all duration-150 ease-in-out z-10",
          isFloated
            ? "top-[-14px] text-[10px] tracking-[0.14em] uppercase font-medium"
            : "top-[7px] text-[13px] tracking-wide font-normal",
          open
            ? "text-stone-800"
            : disabled || loading
              ? "text-stone-300"
              : isFloated
                ? "text-stone-500"
                : "text-stone-400",
        ].join(" ")}
      >
        {label}
        {loading && (
          <Loader2
            className="inline w-3 h-3 ml-1.5 animate-spin text-stone-300"
            strokeWidth={2}
          />
        )}
      </label>

      {/* Open state: search bar inline where trigger was */}
      {open ? (
        <div
          className="w-full flex items-center pb-2 pt-[7px] border-b border-stone-800
                      transition-colors duration-150"
        >
          <Search
            className="w-3.5 h-3.5 text-stone-400 shrink-0 mr-2"
            strokeWidth={1.5}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search..."
            className="flex-1 min-w-0 text-[13px] text-stone-800 placeholder:text-stone-400
                       outline-none bg-transparent tracking-wide"
          />
          {/* Arrow up — click to close */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClose}
            className="ml-2 p-0.5 text-stone-600 hover:text-stone-900 transition-colors shrink-0"
          >
            <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      ) : (
        /* Closed state: value display row */
        <div
          onClick={handleOpen}
          className={[
            "w-full flex items-center pb-2 pt-[7px] bg-transparent border-b transition-colors duration-150",
            disabled || loading
              ? "border-stone-200 cursor-not-allowed"
              : "border-stone-300 hover:border-stone-600 cursor-pointer",
          ].join(" ")}
        >
          <span
            className={[
              "flex-1 text-[13px] tracking-wide truncate",
              hasValue ? "text-stone-900 font-medium" : "text-transparent",
            ].join(" ")}
          >
            {selected?.name ?? "\u00A0"}
          </span>

          <div className="flex items-center gap-1 shrink-0 ml-2">
            {hasValue && !disabled && (
              <button
                type="button"
                onClick={handleClear}
                className="p-0.5 text-stone-400 hover:text-stone-700 transition-colors"
              >
                <X className="w-3 h-3" strokeWidth={1.5} />
              </button>
            )}
            <ChevronDown
              className="w-3.5 h-3.5 text-stone-400"
              strokeWidth={1.5}
            />
          </div>
        </div>
      )}

      {/* Dropdown list — appears directly below the search/trigger row */}
      {open && (
        <div
          className="absolute left-0 right-0 z-50 bg-white
                      border border-stone-200 border-t-0 shadow-sm"
          style={{ top: "100%" }}
        >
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
                    "border-b border-stone-100 last:border-none",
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
  );
}

// ─── Address line field ────────────────────────────────────────────────────────

type AddressLineProps = {
  label: string;
  value: string;
  placeholder?: string;
  error?: string;
  onChange: (val: string) => void;
};

function AddressLine({
  label,
  value,
  placeholder = "House no, Road, Block...",
  error,
  onChange,
}: AddressLineProps) {
  const [focused, setFocused] = useState(false);
  const hasValue = value.length > 0;
  const isFloated = hasValue || focused;

  return (
    <div className="relative pb-7">
      <label
        className={[
          "absolute left-0 pointer-events-none select-none transition-all duration-150 ease-in-out z-10",
          isFloated
            ? "top-[-14px] text-[10px] tracking-[0.14em] uppercase font-medium"
            : "top-[7px] text-[13px] tracking-wide font-normal",
          focused
            ? "text-stone-800"
            : isFloated
              ? "text-stone-500"
              : "text-stone-400",
        ].join(" ")}
      >
        {label}
      </label>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={isFloated ? placeholder : ""}
        className={[
          "w-full border-b pb-2 pt-[7px] text-[13px] text-stone-900 outline-none bg-transparent",
          "transition-colors duration-150 placeholder:text-stone-400 tracking-wide",
          focused
            ? "border-stone-800"
            : error
              ? "border-red-400"
              : "border-stone-300 hover:border-stone-600",
        ].join(" ")}
      />

      {error && (
        <p className="text-[11px] text-red-500 mt-1 tracking-wide">{error}</p>
      )}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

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
          loading={loadingDivisions}
          onChange={handleDivision}
        />
        <SearchableSelect
          label="District"
          value={location.districtId}
          options={districts}
          disabled={!location.divisionId}
          loading={loadingDistricts}
          onChange={handleDistrict}
        />
        <SearchableSelect
          label="Upazila"
          value={location.upazilaId}
          options={upazilas}
          disabled={!location.districtId}
          loading={loadingUpazilas}
          onChange={handleUpazila}
        />
        <SearchableSelect
          label="Union"
          value={location.unionId}
          options={unions}
          disabled={!location.upazilaId}
          loading={loadingUnions}
          onChange={handleUnion}
        />
      </div>

      {onAddressLineChange && (
        <AddressLine
          label={`${addressLineLabel}`}
          value={addressLineValue}
          placeholder={addressLinePlaceholder}
          error={addressLineError}
          onChange={onAddressLineChange}
        />
      )}
    </div>
  );
}
