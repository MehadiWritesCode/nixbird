"use client";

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

type FieldInputProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  onFocus?: () => void;
  type?: string;
};

export const fieldLabelClass =
  "block text-[10px] tracking-[0.12em] uppercase mb-1.5 font-semibold text-black";

export function fieldInputClass(hasError = false) {
  return [
    "w-full bg-transparent border-b py-2.5 text-[14px] outline-none transition-colors tracking-wide",
    hasError
      ? "border-b-red-400 text-red-600"
      : "border-b-zinc-200 text-zinc-900",
  ].join(" ");
}

export function FieldInput({
  label,
  placeholder,
  value,
  onChange,
  error,
  onFocus,
  type = "text",
}: FieldInputProps) {
  return (
    <div className="pb-6">
      <label
        className={fieldLabelClass}
        style={{ color: error ? "#ef4444" : "#000000" }}
      >
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={fieldInputClass(!!error)}
        style={{
          fontFamily: "inherit",
          borderBottomColor: error ? "#f87171" : "#e4e4e7",
        }}
        onFocus={(e) => {
          if (!error) e.currentTarget.style.borderBottomColor = "#18181b";
          onFocus?.();
        }}
        onBlur={(e) => {
          if (!error) e.currentTarget.style.borderBottomColor = "#e4e4e7";
        }}
      />
      {error && (
        <p className="text-[10px] mt-1 tracking-wide text-red-500">{error}</p>
      )}
    </div>
  );
}
