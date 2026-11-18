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
import { revalidatePath } from "next/cache";

// ── Types ─────────────────────────────────────────────────────────────────────

export type CouponPayload = {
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
};

export type ActionResult =
  | { success: true }
  | { success: false; error: string };

// ── Guard — every action calls this first ─────────────────────────────────────

async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Unauthenticated");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== 1) {
    throw new Error("Unauthorized");
  }

  return supabase;
}

// ── Fetch coupons (used by server component or via action) ────────────────────

export async function fetchCoupons() {
  const supabase = await requireAdmin();

  const { data, error } = await supabase
    .from("coupons")
    .select(`*, usage_count:coupon_usages(count)`)
    .order("created_at", { ascending: false });

  if (error) return { success: false as const, error: error.message };
  return { success: true as const, data };
}

// ── Create ────────────────────────────────────────────────────────────────────

export async function createCoupon(
  payload: CouponPayload,
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("coupons").insert(payload);
    if (error) {
      return {
        success: false,
        error: error.message.includes("unique")
          ? "A coupon with this code already exists."
          : error.message,
      };
    }
    revalidatePath("/admin/coupons");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ── Update ────────────────────────────────────────────────────────────────────

export async function updateCoupon(
  id: string,
  payload: CouponPayload,
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase
      .from("coupons")
      .update(payload)
      .eq("id", id);
    if (error) {
      return {
        success: false,
        error: error.message.includes("unique")
          ? "A coupon with this code already exists."
          : error.message,
      };
    }
    revalidatePath("/admin/coupons");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ── Toggle active ─────────────────────────────────────────────────────────────

export async function toggleCouponActive(
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase
      .from("coupons")
      .update({ is_active: isActive })
      .eq("id", id);
    if (error) return { success: false, error: error.message };
    revalidatePath("/admin/coupons");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ── Delete ────────────────────────────────────────────────────────────────────

export async function deleteCoupon(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("coupons").delete().eq("id", id);
    if (error) {
      return {
        success: false,
        error: error.message.includes("foreign key")
          ? "Cannot delete: this coupon has been used in orders."
          : error.message,
      };
    }
    revalidatePath("/admin/coupons");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}
