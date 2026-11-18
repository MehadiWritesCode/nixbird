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

// lib/validations/profile.ts

// ─── Constants ────────────────────────────────────────────────────────────────

export const BD_PHONE_PROFILE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;
export const FULL_NAME_REGEX = /^.{2,80}$/;

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProfilePayload = {
  fullName: string;
  phone: string;
};

export type ProfileValidationErrors = Partial<
  Record<keyof ProfilePayload, string>
>;

// ─── Validators ───────────────────────────────────────────────────────────────

export const profileFieldValidators: Record<
  keyof ProfilePayload,
  (value: string) => string | null
> = {
  fullName: (v) => {
    if (!v.trim()) return "Full name is required.";
    if (!FULL_NAME_REGEX.test(v.trim()))
      return "Name must be between 2 and 80 characters.";
    return null;
  },
  phone: (v) => {
    if (!v.trim()) return "Phone number is required.";
    if (!BD_PHONE_PROFILE_REGEX.test(v.trim()))
      return "Enter a valid Bangladeshi number (e.g. 01XXXXXXXXX).";
    return null;
  },
};

export function validateProfile(
  payload: ProfilePayload,
): ProfileValidationErrors {
  const errors: ProfileValidationErrors = {};
  for (const key of Object.keys(
    profileFieldValidators,
  ) as (keyof ProfilePayload)[]) {
    const error = profileFieldValidators[key](payload[key] ?? "");
    if (error) errors[key] = error;
  }
  return errors;
}

/**
 * Server-action variant — returns first error as string, or null.
 */
export function validateProfileForServer(
  payload: ProfilePayload,
): string | null {
  for (const key of Object.keys(
    profileFieldValidators,
  ) as (keyof ProfilePayload)[]) {
    const error = profileFieldValidators[key](payload[key] ?? "");
    if (error) return error;
  }
  return null;
}
