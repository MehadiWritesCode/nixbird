// hooks/useCoupon.ts
// Use this in your checkout page to validate & apply coupons

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface CouponResult {
  valid: boolean;
  coupon_id?: string;
  discount_amount?: number;
  discount_type?: string;
  discount_value?: number;
  description?: string;
  error?: string;
}

export function useCoupon(userId: string | null, orderTotal: number) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<CouponResult | null>(null);
  const [loading, setLoading] = useState(false);

  const applyCoupon = async () => {
    if (!code.trim() || !userId) return;
    setLoading(true);
    setResult(null);

    const supabase = createClient();
    const { data, error } = await supabase.rpc("validate_coupon", {
      p_coupon_code: code.trim().toUpperCase(),
      p_user_id: userId,
      p_order_total: orderTotal,
    });

    setLoading(false);

    if (error) {
      setResult({
        valid: false,
        error: "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।",
      });
      return;
    }

    // Supabase rpc() returns Json type — cast via unknown first
    setResult(data as unknown as CouponResult);
  };

  const removeCoupon = () => {
    setCode("");
    setResult(null);
  };

  const finalTotal =
    result?.valid && result.discount_amount
      ? Math.max(0, orderTotal - result.discount_amount)
      : orderTotal;

  return {
    code,
    setCode,
    result,
    loading,
    applyCoupon,
    removeCoupon,
    discountAmount: result?.valid ? (result.discount_amount ?? 0) : 0,
    finalTotal,
  };
}
