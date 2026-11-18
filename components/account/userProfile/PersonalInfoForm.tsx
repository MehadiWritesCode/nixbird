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

import { useId, useRef, useState } from "react";
import { User, Loader2, Check, AlertCircle } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthUser {
  email?: string;
}

interface PersonalInfoFormProps {
  user: AuthUser;
  fullName: string;
  phone: string;
  saving: boolean;
  saved: boolean;
  saveError?: string | null;
  onFullNameChange: (v: string) => void;
  onPhoneChange: (v: string) => void;
  onSave: () => void;
}

// ─── Validation ───────────────────────────────────────────────────────────────

interface FormErrors {
  fullName?: string;
  phone?: string;
}

const BD_PHONE_RE = /^(?:\+?88)?01[3-9]\d{8}$/;

function validate(fullName: string, phone: string): FormErrors {
  const errors: FormErrors = {};

  if (!fullName.trim()) {
    errors.fullName = "Full name is required.";
  } else if (fullName.trim().length < 2) {
    errors.fullName = "Name must be at least 2 characters.";
  }

  if (!phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!BD_PHONE_RE.test(phone.trim())) {
    errors.phone = "Enter a valid Bangladeshi number (e.g. 01XXXXXXXXX).";
  }

  return errors;
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const labelClass =
  "text-[11px] tracking-[0.14em] uppercase text-stone-500 block mb-1 font-medium";

const inputBase =
  "w-full bg-transparent border-b-[1.5px] px-0 pb-2.5 pt-[8px] text-[15px] text-stone-900 outline-none transition-all placeholder:text-stone-400 rounded-none tracking-wide";

// ─── Sub-components ───────────────────────────────────────────────────────────

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {error && (
        <p
          role="alert"
          id={`${id}-error`}
          className="mt-1.5 flex items-center gap-1 text-[11px] text-red-500"
        >
          <AlertCircle className="w-3 h-3 shrink-0" strokeWidth={2} />
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function PersonalInfoForm({
  user,
  fullName,
  phone,
  saving,
  saved,
  saveError,
  onFullNameChange,
  onPhoneChange,
  onSave,
}: PersonalInfoFormProps) {
  const uid = useId();
  const emailId = `${uid}-email`;
  const nameId = `${uid}-name`;
  const phoneId = `${uid}-phone`;

  // touched — only show errors after first submit or blur
  const [touched, setTouched] = useState(false);
  const firstErrorRef = useRef<HTMLInputElement | null>(null);

  // Derived — no useState/useEffect needed
  const errors: FormErrors = touched ? validate(fullName, phone) : {};

  function handleSubmit() {
    setTouched(true);
    const validationErrors = validate(fullName, phone);

    if (Object.keys(validationErrors).length > 0) {
      // Move focus to the first invalid field for accessibility
      firstErrorRef.current?.focus();
      return;
    }

    onSave();
  }

  // Allow submitting via Enter key from any field
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleSubmit();
  }

  const hasErrors = touched && Object.keys(errors).length > 0;

  return (
    <div className="bg-white overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 lg:px-10 py-5">
        <User className="w-4 h-4 text-stone-300" strokeWidth={1.5} />
        <p className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium">
          Personal Information
        </p>
      </div>

      <div className="h-px bg-stone-100 mx-6 lg:mx-10" />

      {/* Body */}
      <div className="px-6 lg:px-10 py-7">
        {/* Screen-reader live region for save errors */}
        {saveError && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-2 rounded border border-red-100 bg-red-50 px-4 py-3 text-[13px] text-red-600"
          >
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            {saveError}
          </div>
        )}

        <div
          className="grid grid-cols-1 lg:grid-cols-3 gap-x-8 gap-y-8"
          onKeyDown={handleKeyDown}
        >
          {/* Email — read only */}
          <Field id={emailId} label="Email Address">
            <input
              id={emailId}
              type="email"
              value={user.email ?? ""}
              disabled
              readOnly
              aria-readonly="true"
              className={`${inputBase} border-stone-200 text-stone-300 cursor-not-allowed`}
            />
          </Field>

          {/* Full Name */}
          <Field id={nameId} label="Full Name" error={errors.fullName}>
            <input
              id={nameId}
              ref={errors.fullName ? firstErrorRef : null}
              type="text"
              value={fullName}
              onChange={(e) => onFullNameChange(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="Your full name"
              autoComplete="name"
              aria-invalid={!!errors.fullName}
              aria-describedby={errors.fullName ? `${nameId}-error` : undefined}
              className={`${inputBase} ${
                errors.fullName
                  ? "border-red-400 focus:border-red-500"
                  : "border-stone-400 hover:border-stone-700 focus:border-stone-800"
              }`}
            />
          </Field>

          {/* Phone */}
          <Field id={phoneId} label="Phone Number" error={errors.phone}>
            <input
              id={phoneId}
              ref={!errors.fullName && errors.phone ? firstErrorRef : null}
              type="tel"
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="01XXXXXXXXX"
              autoComplete="tel"
              inputMode="tel"
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? `${phoneId}-error` : undefined}
              className={`${inputBase} ${
                errors.phone
                  ? "border-red-400 focus:border-red-500"
                  : "border-stone-400 hover:border-stone-700 focus:border-stone-800"
              }`}
            />
          </Field>
        </div>

        {/* Actions */}
        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || (touched && hasErrors)}
            aria-busy={saving}
            className="px-8 py-3 bg-stone-900 hover:bg-stone-800 text-white text-[11px] tracking-[0.14em] uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader2
                  className="w-3.5 h-3.5 animate-spin"
                  strokeWidth={1.5}
                />
                Saving…
              </>
            ) : saved ? (
              <>
                <Check
                  className="w-3.5 h-3.5 text-emerald-400"
                  strokeWidth={2}
                />
                Saved
              </>
            ) : (
              "Save Changes"
            )}
          </button>

          {/* Inline success hint (non-intrusive) */}
          {saved && (
            <p
              role="status"
              aria-live="polite"
              className="text-[12px] text-emerald-600 tracking-wide"
            >
              Changes saved successfully.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
