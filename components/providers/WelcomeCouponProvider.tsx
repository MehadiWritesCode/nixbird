"use client";

import { useEffect, useState } from "react";
import { getWelcomeCouponState } from "@/lib/actions/userActions/firstCoupon";
import WelcomeCouponModal from "../sections/WelcomeCuponModal";

interface CouponData {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  valid_until: string | null;
}

const GUEST_SEEN_KEY = (id: string) => `coupon_seen_${id}`;
const SESSION_PENDING_KEY = "coupon_pending_id";

export default function WelcomeCouponProvider() {
  const [coupon, setCoupon] = useState<CouponData | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    async function load() {
      const {
        coupon: couponData,
        isLoggedIn: loggedIn,
        shouldShow,
      } = await getWelcomeCouponState();

      setIsLoggedIn(loggedIn);

      if (!couponData || !shouldShow) return;

      // ── LOGGED-IN USER ───────────────────────────────────────────────────
      if (loggedIn) {
        sessionStorage.removeItem(SESSION_PENDING_KEY);
        setCoupon(couponData);
        return;
      }

      // ── GUEST USER ───────────────────────────────────────────────────────

      const pendingId = sessionStorage.getItem(SESSION_PENDING_KEY);
      if (pendingId === couponData.id) {
        sessionStorage.removeItem(SESSION_PENDING_KEY);
        setCoupon(couponData);
        return;
      }

      const alreadySeen = localStorage.getItem(GUEST_SEEN_KEY(couponData.id));
      if (!alreadySeen) {
        setCoupon(couponData);
      }
    }

    load();
  }, []);

  if (!coupon) return null;

  const handleDismiss = () => {
    localStorage.setItem(GUEST_SEEN_KEY(coupon.id), "1");
    setCoupon(null);
  };

  const handleBeforeLoginRedirect = () => {
    sessionStorage.setItem(SESSION_PENDING_KEY, coupon.id);
  };

  return (
    <WelcomeCouponModal
      coupon={coupon}
      isLoggedIn={isLoggedIn}
      onDismiss={handleDismiss}
      onBeforeLoginRedirect={handleBeforeLoginRedirect}
    />
  );
}
