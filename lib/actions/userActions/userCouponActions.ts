"use server";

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

import { createClient } from "@/lib/supabase/server";

export interface UserCoupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: "fixed" | "percent";
  discount_value: number;
  max_discount_amount: number | null;
  min_order_amount: number;
  valid_until: string | null;
  valid_from: string;
  is_active: boolean;
  coupon_type: string;
  is_claimed: boolean;
}

export type GetUserCouponsResult =
  | { success: true; coupons: UserCoupon[] }
  | { success: false; error: string };

type CouponRow = Omit<UserCoupon, "is_claimed">;

export async function getUserCoupons(): Promise<GetUserCouponsResult> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "not_authenticated" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_login_coupon_id, first_login_coupon_claimed")
    .eq("id", user.id)
    .single();

  const claimedCouponId =
    profile?.first_login_coupon_claimed && profile?.first_login_coupon_id
      ? profile.first_login_coupon_id
      : null;

  const now = new Date().toISOString();

  const { data: coupons, error: couponsError } = await supabase
    .from("coupons")
    .select(
      "id, code, description, discount_type, discount_value, max_discount_amount, min_order_amount, valid_until, valid_from, is_active, coupon_type",
    )
    .eq("is_active", true)
    .eq("coupon_type", "first_login")
    .lte("valid_from", now)
    .or(`valid_until.is.null,valid_until.gt.${now}`)
    .order("created_at", { ascending: false });

  if (couponsError) {
    return { success: false, error: couponsError.message };
  }

  if (!coupons || coupons.length === 0) {
    return { success: true, coupons: [] };
  }

  const result: UserCoupon[] = (coupons as CouponRow[]).map((c) => ({
    ...c,
    is_claimed: c.id === claimedCouponId,
  }));

  return { success: true, coupons: result };
}

export async function claimCouponAction(
  couponId: string,
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "not_authenticated" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      first_login_coupon_id: couponId,
      first_login_coupon_claimed: true,
    })
    .eq("id", user.id);

  if (error) return { success: false, error: error.message };
  return { success: true };
}
