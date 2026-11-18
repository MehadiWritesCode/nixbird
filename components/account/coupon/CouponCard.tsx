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

import { useState, useEffect, useMemo } from "react";
import { Tag } from "lucide-react";
import { claimCouponAction } from "@/lib/actions/userActions/userCouponActions";
import type { UserCoupon } from "@/lib/actions/userActions/userCouponActions";

function isCouponExpired(c: UserCoupon) {
  if (!c.valid_until) return false;
  return new Date(c.valid_until) < new Date();
}

function formatDiscount(c: UserCoupon) {
  return c.discount_type === "fixed"
    ? `৳${c.discount_value}`
    : `${c.discount_value}%`;
}

function formatDate(d: string | null) {
  if (!d) return "No expiry";
  return new Date(d).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function isExpiringSoon(validUntil: string | null): boolean {
  if (!validUntil) return false;
  const diff = new Date(validUntil).getTime() - new Date().getTime();
  return diff < 7 * 24 * 60 * 60 * 1000;
}

interface CouponCardProps {
  coupon: UserCoupon;
  onClaimed: (id: string) => void;
  index: number;
}

export function CouponCard({ coupon, onClaimed, index }: CouponCardProps) {
  const [copied, setCopied] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), index * 80);
    return () => clearTimeout(t);
  }, [index]);

  const expired = isCouponExpired(coupon);
  const status = expired ? "expired" : coupon.is_claimed ? "claimed" : "avail";

  const handleClaim = async () => {
    setClaimError(null);
    setClaiming(true);
    const res = await claimCouponAction(coupon.id);
    setClaiming(false);
    if (res.success) onClaimed(coupon.id);
    else setClaimError(res.error ?? "Failed to claim. Please try again.");
  };

  const handleCopy = async () => {
    if (!coupon.is_claimed) return;
    try {
      await navigator.clipboard.writeText(coupon.code);
    } catch {
      const el = document.createElement("textarea");
      el.value = coupon.code;
      el.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`border-b border-stone-100 px-6 lg:px-10 py-5 transition-colors ${
        expired ? "opacity-40" : "hover:bg-stone-50/60"
      }`}
      style={{
        opacity: mounted ? (expired ? 0.4 : 1) : 0,
        transform: mounted ? "translateY(0)" : "translateY(8px)",
        transition: "opacity 0.35s ease, transform 0.35s ease",
      }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-baseline gap-2">
          <p
            className="leading-none font-light"
            style={{
              fontFamily: "var(--font-cormorant)",
              fontSize: "26px",
              color:
                status === "expired"
                  ? "#d6d3d1"
                  : status === "claimed"
                    ? "#a8a29e"
                    : "#1c1917",
            }}
          >
            {formatDiscount(coupon)}
          </p>
          <p className="text-[9px] tracking-[0.16em] uppercase text-stone-400">
            {coupon.discount_type === "fixed" ? "Off" : "Discount"}
          </p>
        </div>

        {status === "avail" && (
          <span className="flex items-center gap-1.5 text-[8px] tracking-[0.16em] uppercase text-emerald-600 font-medium mt-1">
            <span className="w-[5px] h-[5px] bg-emerald-500 rounded-full animate-pulse" />
            Available
          </span>
        )}
        {status === "claimed" && (
          <span className="text-[8px] tracking-[0.16em] uppercase text-stone-400 font-medium mt-1">
            Claimed
          </span>
        )}
        {status === "expired" && (
          <span className="text-[8px] tracking-[0.16em] uppercase text-stone-300 font-medium mt-1">
            Expired
          </span>
        )}
      </div>

      {/* Description */}
      <p
        className={`text-[13px] tracking-wide truncate mb-2 ${
          status === "expired" ? "text-stone-300" : "text-stone-700"
        }`}
      >
        {coupon.description ?? `${formatDiscount(coupon)} off your order`}
      </p>

      {/* Meta */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[10px] text-stone-400">
          Min ৳{coupon.min_order_amount}
        </span>
        <span className="text-stone-200 text-[10px]">·</span>
        <span
          className={`text-[10px] ${
            isExpiringSoon(coupon.valid_until) && !expired
              ? "text-amber-500"
              : "text-stone-400"
          }`}
        >
          {expired ? "Expired" : "Until"} {formatDate(coupon.valid_until)}
        </span>
        {coupon.discount_type === "percent" && coupon.max_discount_amount && (
          <>
            <span className="text-stone-200 text-[10px]">·</span>
            <span className="text-[10px] text-stone-400">
              Max ৳{coupon.max_discount_amount}
            </span>
          </>
        )}
      </div>

      {/* Claimed: code row */}
      {status === "claimed" && (
        <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="w-3 h-3 text-stone-400" strokeWidth={1.5} />
            <span className="font-mono text-[12px] tracking-[0.18em] text-stone-700 select-all">
              {coupon.code}
            </span>
          </div>
          <button
            onClick={handleCopy}
            className="text-[9px] tracking-[0.16em] uppercase border-b pb-px transition-colors duration-150"
            style={{
              color: copied ? "#a8a29e" : "#1c1917",
              borderColor: copied ? "#a8a29e" : "#1c1917",
            }}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      )}

      {/* Available: claim button */}
      {status === "avail" && (
        <div className="mt-3 pt-3 border-t border-stone-100">
          <button
            onClick={handleClaim}
            disabled={claiming}
            className="text-[9px] tracking-[0.16em] uppercase text-stone-900 hover:text-stone-400 border-b border-stone-900 hover:border-stone-400 pb-px transition-colors duration-150 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {claiming ? (
              <>
                <span className="w-2.5 h-2.5 border border-stone-300 border-t-stone-700 rounded-full animate-spin" />
                Claiming
              </>
            ) : (
              "Claim to reveal code"
            )}
          </button>
          {claimError && (
            <p className="text-[10px] text-red-400 tracking-wide mt-2">
              {claimError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
