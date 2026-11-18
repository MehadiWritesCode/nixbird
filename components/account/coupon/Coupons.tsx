"use client";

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

import { useEffect, useState } from "react";
import { getUserCoupons } from "@/lib/actions/userActions/userCouponActions";
import type { UserCoupon } from "@/lib/actions/userActions/userCouponActions";
import { CouponCard } from "./CouponCard";
import { CouponSkeleton } from "../ui/CouponSkeleton";
import { CouponEmptyState } from "../ui/CouponEmptyState";

function isCouponExpired(c: UserCoupon) {
  if (!c.valid_until) return false;
  return new Date(c.valid_until) < new Date();
}

export default function MyCouponsSection() {
  const [coupons, setCoupons] = useState<UserCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getUserCoupons().then((res) => {
      if (res.success) setCoupons(res.coupons);
      else setError("Could not load offers. Please refresh.");
      setLoading(false);
    });
  }, []);

  const handleClaimed = (id: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, is_claimed: true } : c)),
    );
  };

  return (
    <section className="min-h-[40vh]">
      <div className="border-t border-stone-100" />

      {/* Content */}
      {loading ? (
        <CouponSkeleton />
      ) : error ? (
        <p className="px-6 lg:px-10 py-4 text-[11px] text-red-400 tracking-wide">
          {error}
        </p>
      ) : coupons.length === 0 ? (
        <CouponEmptyState />
      ) : (
        <div>
          {coupons.map((c, i) => (
            <CouponCard
              key={c.id}
              coupon={c}
              onClaimed={handleClaimed}
              index={i}
            />
          ))}
        </div>
      )}
    </section>
  );
}
