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

export const SHIPPING_INSIDE_DHAKA = 60;
export const SHIPPING_OUTSIDE_DHAKA = 120;
export const FREE_SHIPPING_THRESHOLD = 2000;

// Dhaka district names (all variants used across BD location data)
const DHAKA_DISTRICT_NAMES = new Set(["dhaka", "ঢাকা"]);

/**
 * Returns the shipping fee based on the selected district.
 * @param district - The district name (English or Bengali)
 * @param subtotal - The order subtotal in BDT
 */

export function calculateShipping(district: string, subtotal: number): number {
  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  const normalized = district.trim().toLowerCase();
  return DHAKA_DISTRICT_NAMES.has(normalized)
    ? SHIPPING_INSIDE_DHAKA
    : SHIPPING_OUTSIDE_DHAKA;
}

/**
 * Human-readable label for shipping fee display.
 */
export function shippingLabel(district: string): string {
  const normalized = district.trim().toLowerCase();
  return DHAKA_DISTRICT_NAMES.has(normalized)
    ? "Inside Dhaka"
    : "Outside Dhaka";
}
