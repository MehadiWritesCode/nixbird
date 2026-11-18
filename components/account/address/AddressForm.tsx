/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { useState } from "react";
import { Loader2 } from "lucide-react";
import LocationSelector from "@/components/ui/shared/LocationSelector";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import type {
  AddressFormState,
  AddressErrors,
  AddressLabel,
} from "../types/types";

// ─── Floating Input ────────────────────────────────────────────────────────────

type FloatingInputProps = {
  label: string;
  value: string;
  placeholder?: string;
  error?: string;
  type?: string;
  onChange: (val: string) => void;
};

function FloatingInput({
  label,
  value,
  placeholder = "",
  error,
  type = "text",
  onChange,
}: FloatingInputProps) {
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
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={isFloated ? placeholder : ""}
        className={[
          "w-full border-b pb-2 pt-[7px] text-[13px] text-stone-900 outline-none bg-transparent",
          "transition-colors duration-150 placeholder:text-stone-400 tracking-wide rounded-none",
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

// ─── Main Form ─────────────────────────────────────────────────────────────────

interface AddressFormProps {
  form: AddressFormState;
  location: LocationState;
  errors: AddressErrors;
  loading: boolean;
  onFormChange: (patch: Partial<AddressFormState>) => void;
  onLocationChange: (loc: LocationState) => void;
  onErrorClear: (field: keyof AddressErrors) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function AddressForm({
  form,
  errors,
  loading,
  onFormChange,
  onLocationChange,
  onErrorClear,
  onSave,
  onCancel,
}: AddressFormProps) {
  return (
    <div className="px-6 lg:px-10 py-6">
      <div className="space-y-6">
        {/* Row 1 — name / phone / label */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6">
          {/*  Floating Name */}
          <FloatingInput
            label="Full Name"
            value={form.full_name}
            placeholder="Recipient name"
            error={errors.full_name}
            onChange={(val) => {
              onFormChange({ full_name: val });
              if (errors.full_name) onErrorClear("full_name");
            }}
          />

          {/*  Floating Phone */}
          <FloatingInput
            label="Phone "
            value={form.phone}
            placeholder="01XXXXXXXXX"
            error={errors.phone}
            type="tel"
            onChange={(val) => {
              onFormChange({ phone: val });
              if (errors.phone) onErrorClear("phone");
            }}
          />

          {/* Label button group — unchanged */}
          <div className="pb-7">
            <p className="text-[10px] tracking-[0.14em] uppercase font-medium text-stone-500 mb-3">
              Label
            </p>
            <div className="flex gap-2">
              {(["home", "office", "other"] as AddressLabel[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onFormChange({ label: opt })}
                  className={`px-4 py-1.5 text-[10px] tracking-[0.15em] uppercase transition-colors border ${
                    form.label === opt
                      ? "bg-stone-800 text-white border-stone-800"
                      : "bg-transparent text-stone-400 border-stone-300 hover:border-stone-500 hover:text-stone-600"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2 — location + address line — unchanged */}
        <LocationSelector
          onChange={onLocationChange}
          addressLineValue={form.address_line}
          onAddressLineChange={(val) => {
            onFormChange({ address_line: val });
            if (errors.address_line) onErrorClear("address_line");
          }}
          addressLineError={errors.address_line}
          addressLinePlaceholder="House no, Road, Block..."
        />

        {/* Default checkbox — unchanged */}
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="is_default"
            checked={form.is_default}
            onChange={(e) => onFormChange({ is_default: e.target.checked })}
            className="accent-stone-800 w-4 h-4"
          />
          <label
            htmlFor="is_default"
            className="text-[11px] text-stone-400 cursor-pointer tracking-wide"
          >
            Set as my default delivery address
          </label>
        </div>

        {/* Actions — unchanged */}
        <div className="flex gap-4 pt-2">
          <button
            onClick={onSave}
            disabled={loading}
            className="px-8 py-3 bg-stone-900 hover:bg-stone-800 text-white text-[10px] tracking-[0.2em] uppercase transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
            ) : (
              "Save Address"
            )}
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
  );
}
