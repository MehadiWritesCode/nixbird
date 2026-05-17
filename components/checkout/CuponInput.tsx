"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Props {
  userId: string;
  orderTotal: number;
  onCouponApplied: (couponId: string, discountAmount: number) => void;
  onCouponRemoved: () => void;
}

interface ValidateCouponResult {
  valid: boolean;
  error?: string;
  coupon_id: string;
  discount_amount: number;
  discount_type: string;
  discount_value: number;
  description?: string | null;
}

interface AppliedCoupon {
  coupon_id: string;
  code: string;
  discount_amount: number;
  discount_type: string;
  discount_value: number;
  description: string | null;
}

export default function CouponInput({
  userId,
  orderTotal,
  onCouponApplied,
  onCouponRemoved,
}: Props) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applied, setApplied] = useState<AppliedCoupon | null>(null);

  const handleApply = async () => {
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

    const result = data as unknown as ValidateCouponResult;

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

  const handleRemove = () => {
    setApplied(null);
    setCode("");
    setError(null);
    onCouponRemoved();
  };

  // ── Applied state ──────────────────────────────────────────
  if (applied) {
    return (
      <div className="mb-5 border border-green-200 bg-green-50 p-4 rounded-none mx-5 sm:mx-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center justify-center w-5 h-5 bg-green-500 text-white text-[11px] font-bold rounded-full flex-shrink-0">
                ✓
              </span>
              <span className="font-mono font-bold text-[15px] tracking-widest text-green-700 truncate">
                {applied.code}
              </span>
              <span className="bg-green-100 text-green-700 text-[11px] font-semibold px-2 py-0.5 flex-shrink-0">
                Applied
              </span>
            </div>
            {applied.description && (
              <p className="text-xs text-green-700 mb-1">
                {applied.description}
              </p>
            )}
            <p className="text-sm text-green-800">
              You save{" "}
              <strong className="text-green-500">
                ৳{applied.discount_amount}
              </strong>
            </p>
          </div>
          <button
            onClick={handleRemove}
            className="flex-shrink-0 border border-green-200 bg-transparent text-red-500 text-xs font-semibold px-2.5 py-1.5 hover:bg-green-100 transition-colors"
          >
            ✕ Remove
          </button>
        </div>
      </div>
    );
  }

  // ── Input state ────────────────────────────────────────────
  return (
    <div className="mb-5 px-5 sm:px-0">
      <label className="block text-[13px] font-semibold text-neutral-500 mb-2">
        Coupon Code
      </label>

      <div className="flex gap-2">
        {/* Input */}
        <div className="relative flex-1 min-w-0">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-300 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 000 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 000-4V7a2 2 0 00-2-2H5z" />
          </svg>
          <input
            type="text"
            placeholder="Enter coupon code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && handleApply()}
            className="w-full h-11 border border-neutral-200 bg-neutral-50 pl-9 pr-3
              text-sm font-bold tracking-widest font-mono text-neutral-900
              outline-none focus:border-neutral-400 focus:bg-white transition-colors"
          />
        </div>

        {/* Apply button */}
        <button
          onClick={handleApply}
          disabled={loading}
          className="h-11 px-4 bg-neutral-900 text-white text-sm font-semibold
            whitespace-nowrap hover:bg-neutral-700 disabled:opacity-50
            disabled:cursor-not-allowed transition-colors flex-shrink-0"
        >
          {loading ? (
            <svg
              className="animate-spin w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            </svg>
          ) : (
            "Apply"
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-1.5 mt-2 px-3 py-2 bg-red-50 border border-red-100 text-red-600 text-[13px]">
          <svg
            className="w-3.5 h-3.5 flex-shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}

      <p className="mt-2 text-[11px] text-neutral-400">
        Use your welcome coupon here if you have one
      </p>
    </div>
  );
}
