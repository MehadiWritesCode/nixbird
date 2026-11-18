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

// lib/validations/address.ts

// ─── Constants ────────────────────────────────────────────────────────────────

export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;
export const ALLOWED_ADDRESS_LABELS = ["home", "office", "other"] as const;
export type AddressLabel = (typeof ALLOWED_ADDRESS_LABELS)[number];

// ─── Types ────────────────────────────────────────────────────────────────────

export type AddressPayload = {
  full_name: string;
  phone: string;
  address_line: string;
  label: string;
};

export type AddressValidationErrors = Partial<
  Record<keyof AddressPayload, string>
>;

// ─── Validators ───────────────────────────────────────────────────────────────

export const addressFieldValidators: Record<
  keyof AddressPayload,
  (value: string) => string | null
> = {
  full_name: (v) => {
    if (!v.trim()) return "Recipient name is required.";
    if (v.trim().length < 2) return "Name must be at least 2 characters.";
    return null;
  },
  phone: (v) => {
    if (!v.trim()) return "Phone number is required.";
    if (!BD_PHONE_REGEX.test(v.trim()))
      return "Enter a valid BD number (01XXXXXXXXX).";
    return null;
  },
  address_line: (v) => {
    if (!v.trim()) return "Address is required.";
    if (v.trim().length < 5) return "Please enter a more detailed address.";
    return null;
  },
  label: (v) => {
    if (!ALLOWED_ADDRESS_LABELS.includes(v as AddressLabel))
      return "Invalid address label.";
    return null;
  },
};

export function validateAddress(
  payload: AddressPayload,
): AddressValidationErrors {
  const errors: AddressValidationErrors = {};
  for (const key of Object.keys(
    addressFieldValidators,
  ) as (keyof AddressPayload)[]) {
    const error = addressFieldValidators[key](payload[key] ?? "");
    if (error) errors[key] = error;
  }
  return errors;
}

export function validateAddressForServer(
  payload: AddressPayload,
): string | null {
  for (const key of Object.keys(
    addressFieldValidators,
  ) as (keyof AddressPayload)[]) {
    const error = addressFieldValidators[key](payload[key] ?? "");
    if (error) return error;
  }
  return null;
}
