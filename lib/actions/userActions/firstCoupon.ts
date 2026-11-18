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

interface CouponData {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  valid_until: string | null;
}

interface WelcomeCouponState {
  coupon: CouponData | null;
  isLoggedIn: boolean;
  shouldShow: boolean;
}

// Typed shape of the DB function response
interface ClaimResult {
  already_claimed?: boolean;
  no_coupon?: boolean;
  error?: string;
  success?: boolean;
}

export async function getWelcomeCouponState(): Promise<WelcomeCouponState> {
  const supabase = await createClient();

  // Verify auth on the server — never trust the client
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isLoggedIn = !!user;

  const now = new Date().toISOString();

  // Fetch the latest active welcome coupon
  const { data: couponData } = await supabase
    .from("coupons")
    .select(
      "id, code, discount_type, discount_value, min_order_amount, valid_until",
    )
    .eq("is_active", true)
    .eq("coupon_type", "first_login")
    .lte("valid_from", now)
    .or(`valid_until.is.null,valid_until.gt.${now}`)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!couponData) {
    return { coupon: null, isLoggedIn, shouldShow: false };
  }

  if (isLoggedIn && user) {
    // Profile query runs server-side — protected by RLS
    const { data: profile } = await supabase
      .from("profiles")
      .select("first_login_coupon_claimed, first_login_coupon_id")
      .eq("id", user.id)
      .single();

    // Never claimed before — show the modal
    if (!profile?.first_login_coupon_claimed) {
      return { coupon: couponData, isLoggedIn, shouldShow: true };
    }

    // Admin created a newer coupon — show it again
    if (profile.first_login_coupon_id !== couponData.id) {
      return { coupon: couponData, isLoggedIn, shouldShow: true };
    }

    // Already claimed this exact coupon — nothing to show
    return { coupon: null, isLoggedIn, shouldShow: false };
  }

  // Guest user — let the client decide via localStorage
  return { coupon: couponData, isLoggedIn, shouldShow: true };
}

export async function claimWelcomeCoupon(): Promise<{
  success: boolean;
  error?: string;
}> {
  const supabase = await createClient();

  // Re-verify auth before writing — never rely on client-passed userId
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "not_authenticated" };
  }

  // DB function uses auth.uid() internally — no userId param needed
  const { data, error } = await supabase.rpc("claim_first_login_coupon");

  if (error) {
    console.error("claim_first_login_coupon error:", error);
    return { success: false, error: error.message };
  }

  // Cast Json response to known shape
  const result = data as ClaimResult | null;

  // Treat already_claimed as success — makes the action idempotent
  if (result?.already_claimed) {
    return { success: true };
  }

  if (result?.no_coupon) {
    return { success: false, error: "no_active_coupon" };
  }

  if (result?.error) {
    return { success: false, error: result.error };
  }

  return { success: true };
}
