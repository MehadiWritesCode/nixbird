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

import type { Coupon, CouponRow, FormState } from "@/types/couponTypes";

export const EMPTY_FORM: FormState = {
  code: "",
  description: "",
  discount_type: "fixed",
  discount_value: 50,
  max_discount_amount: "",
  min_order_amount: 399,
  valid_from: new Date().toISOString().slice(0, 16),
  valid_until: "",
  max_uses_total: "",
  max_uses_per_user: 1,
  coupon_type: "manual",
  is_active: true,
};

export function randomCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function fmtDate(d: string | null): string {
  if (!d) return "Never";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function normaliseRows(rows: CouponRow[]): Coupon[] {
  return rows.map((c) => ({
    ...c,
    usage_count: c.usage_count?.[0]?.count ?? 0,
  }));
}

export function isExpired(c: Coupon): boolean {
  return c.valid_until ? new Date(c.valid_until) < new Date() : false;
}

export const inputCls =
  "h-9 w-full bg-white border border-stone-200 px-3 text-[13px] text-stone-700 outline-none transition-colors focus:border-stone-400 placeholder:text-stone-300 font-[inherit]";

export const selectCls =
  "h-9 w-full bg-white border border-stone-200 px-3 text-[13px] text-stone-700 outline-none appearance-none cursor-pointer focus:border-stone-400 font-[inherit]";
