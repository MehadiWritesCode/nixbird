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

// hooks/useCoupon.ts
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface CouponResult {
  valid: boolean;
  error?: string;
  coupon_id: string;
  discount_amount: number;
  discount_type: string;
  discount_value: number;
  description?: string | null;
}

export interface AppliedCoupon {
  coupon_id: string;
  code: string;
  discount_amount: number;
  discount_type: string;
  discount_value: number;
  description: string | null;
}

type UseCouponProps = {
  userId: string;
  orderTotal: number;
  onCouponApplied: (couponId: string, discountAmount: number) => void;
  onCouponRemoved: () => void;
};

export function useCoupon({
  userId,
  orderTotal,
  onCouponApplied,
  onCouponRemoved,
}: UseCouponProps) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applied, setApplied] = useState<AppliedCoupon | null>(null);

  const applyCoupon = async () => {
    if (!code.trim()) {
      setError("Please enter a coupon code");
      return;
    }
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("validate_coupon", {
      p_coupon_code: code.trim().toUpperCase(),
      p_user_id: userId,
      p_order_total: orderTotal,
    });

    setLoading(false);

    if (rpcError || !data) {
      setError("Something went wrong. Please try again.");
      return;
    }

    const result = data as unknown as CouponResult;

    if (!result.valid) {
      setError(result.error ?? "Invalid coupon");
      return;
    }

    const coupon: AppliedCoupon = {
      coupon_id: result.coupon_id,
      code: code.trim().toUpperCase(),
      discount_amount: result.discount_amount,
      discount_type: result.discount_type,
      discount_value: result.discount_value,
      description: result.description ?? null,
    };

    setApplied(coupon);
    onCouponApplied(coupon.coupon_id, coupon.discount_amount);
  };

  const removeCoupon = () => {
    setApplied(null);
    setCode("");
    setError(null);
    onCouponRemoved();
  };

  return {
    code,
    setCode,
    loading,
    error,
    setError,
    applied,
    applyCoupon,
    removeCoupon,
  };
}
