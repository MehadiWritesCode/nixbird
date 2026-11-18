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

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: "fixed" | "percent";
  discount_value: number;
  max_discount_amount: number | null;
  min_order_amount: number;
  valid_from: string;
  valid_until: string | null;
  max_uses_total: number | null;
  max_uses_per_user: number;
  coupon_type: "manual" | "first_login";
  is_active: boolean;
  created_at: string;
  usage_count?: number;
}

export interface CouponRow extends Omit<Coupon, "usage_count"> {
  usage_count: { count: number }[] | null;
}

export type DiscountType = "fixed" | "percent";
export type CouponType = "manual" | "first_login";
export type FilterType = "all" | "active" | "inactive";

export interface FormState {
  code: string;
  description: string;
  discount_type: DiscountType;
  discount_value: number;
  max_discount_amount: string;
  min_order_amount: number;
  valid_from: string;
  valid_until: string;
  max_uses_total: string;
  max_uses_per_user: number;
  coupon_type: CouponType;
  is_active: boolean;
}
