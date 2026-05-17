// hooks/useFirstLoginCoupon.ts
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface CouponData {
  coupon_id: string;
  code: string;
  discount_type: "fixed" | "percent";
  discount_value: number;
  min_order_amount: number;
  description: string;
  valid_until: string | null;
}

// Shape returned by claim_first_login_coupon RPC
interface ClaimCouponResult extends CouponData {
  success: boolean;
  already_claimed?: boolean;
  no_coupon?: boolean;
}

export function useFirstLoginCoupon(userId: string | null) {
  const [coupon, setCoupon] = useState<CouponData | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const claimCoupon = async () => {
      setLoading(true);
      const supabase = createClient();

      const { data, error } = await supabase.rpc("claim_first_login_coupon", {
        p_user_id: userId,
      });

      setLoading(false);

      if (error || !data) return;

      // Cast via unknown — Supabase rpc() returns Json, not our typed shape
      const result = data as unknown as ClaimCouponResult;

      if (result.success && !result.already_claimed && !result.no_coupon) {
        setCoupon(result);
        setShowModal(true);
      }
    };

    claimCoupon();
  }, [userId]);

  return { coupon, showModal, setShowModal, loading };
}
