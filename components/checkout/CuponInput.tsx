"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Props {
  userId: string;
  orderTotal: number;
  onCouponApplied: (couponId: string, discountAmount: number) => void;
  onCouponRemoved: () => void;
}

// Shape returned by the validate_coupon Supabase RPC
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
      setError("কুপন কোড লিখুন");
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
      setError("কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      return;
    }

    // Cast from Supabase Json type to our known RPC response shape
    const result = data as unknown as ValidateCouponResult;

    if (!result.valid) {
      setError(result.error ?? "অবৈধ কুপন");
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

  // ── If coupon already applied ──────────────────────────────
  if (applied) {
    return (
      <div style={styles.appliedBox}>
        <style>{couponCss}</style>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 4,
              }}
            >
              <span style={styles.checkIcon}>✓</span>
              <span style={styles.appliedCode}>{applied.code}</span>
              <span style={styles.successChip}>প্রয়োগ হয়েছে</span>
            </div>
            {applied.description && (
              <p style={styles.appliedDesc}>{applied.description}</p>
            )}
            <p style={styles.savings}>
              আপনি সাশ্রয় করছেন{" "}
              <strong style={{ color: "#4ade80" }}>
                ৳{applied.discount_amount}
              </strong>
            </p>
          </div>
          <button style={styles.removeBtn} onClick={handleRemove}>
            ✕ সরান
          </button>
        </div>
      </div>
    );
  }

  // ── Input state ────────────────────────────────────────────
  return (
    <div style={styles.wrapper}>
      <style>{couponCss}</style>

      <label style={styles.label}>কুপন কোড</label>

      <div style={styles.inputRow}>
        <div style={styles.inputWrap}>
          {/* Ticket icon */}
          <svg
            style={styles.ticketIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 000 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 000-4V7a2 2 0 00-2-2H5z" />
          </svg>
          <input
            className="coupon-text-input"
            style={styles.textInput}
            placeholder="কুপন কোড লিখুন"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && handleApply()}
          />
        </div>
        <button
          style={{
            ...styles.applyBtn,
            ...(loading ? styles.applyBtnDisabled : {}),
          }}
          onClick={handleApply}
          disabled={loading}
        >
          {loading ? <span style={styles.spinner}>⟳</span> : "প্রয়োগ করুন"}
        </button>
      </div>

      {error && (
        <div style={styles.errorBox}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{ flexShrink: 0 }}
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}

      <p style={styles.hint}>
        প্রথমবার লগইনের কুপন পেয়ে থাকলে সেটি এখানে ব্যবহার করুন
      </p>
    </div>
  );
}

// ── Styles ─────────────────────────────────────────────────
const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    marginBottom: 20,
  },
  label: {
    display: "block",
    fontSize: 13,
    fontWeight: 600,
    color: "rgba(0,0,0,0.6)",
    marginBottom: 8,
  },
  inputRow: {
    display: "flex",
    gap: 8,
  },
  inputWrap: {
    flex: 1,
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  ticketIcon: {
    position: "absolute",
    left: 12,
    width: 18,
    height: 18,
    color: "rgba(0,0,0,0.3)",
    pointerEvents: "none",
  },
  textInput: {
    width: "100%",
    height: 44,
    border: "1.5px solid #e5e7eb",
    borderRadius: 10,
    paddingLeft: 38,
    paddingRight: 12,
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: 2,
    fontFamily: "'Courier New', monospace",
    outline: "none",
    background: "#fafafa",
    color: "#111",
    transition: "border-color 0.2s",
  },
  applyBtn: {
    height: 44,
    padding: "0 20px",
    background: "linear-gradient(135deg, #111827, #374151)",
    border: "none",
    borderRadius: 10,
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
    fontFamily: "'Hind Siliguri', sans-serif",
    transition: "opacity 0.2s",
  },
  applyBtnDisabled: {
    opacity: 0.6,
    cursor: "not-allowed",
  },
  spinner: {
    display: "inline-block",
    animation: "spin 1s linear infinite",
    fontSize: 16,
  },
  errorBox: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    padding: "8px 12px",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: 8,
    fontSize: 13,
    color: "#dc2626",
    fontFamily: "'Hind Siliguri', sans-serif",
  },
  hint: {
    marginTop: 8,
    fontSize: 11,
    color: "rgba(0,0,0,0.35)",
    fontFamily: "'Hind Siliguri', sans-serif",
  },
  // Applied state
  appliedBox: {
    border: "1.5px solid #bbf7d0",
    background: "#f0fdf4",
    borderRadius: 12,
    padding: "14px 16px",
    marginBottom: 20,
  },
  checkIcon: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 20,
    height: 20,
    background: "#22c55e",
    borderRadius: "50%",
    color: "#fff",
    fontSize: 11,
    fontWeight: 700,
    flexShrink: 0,
  },
  appliedCode: {
    fontFamily: "'Courier New', monospace",
    fontWeight: 700,
    fontSize: 15,
    letterSpacing: 2,
    color: "#15803d",
  },
  successChip: {
    background: "#dcfce7",
    color: "#15803d",
    fontSize: 11,
    fontWeight: 600,
    padding: "2px 8px",
    borderRadius: 6,
  },
  appliedDesc: {
    fontSize: 12,
    color: "#4b7c5b",
    margin: "0 0 4px",
    fontFamily: "'Hind Siliguri', sans-serif",
  },
  savings: {
    fontSize: 13,
    color: "#166534",
    margin: 0,
    fontFamily: "'Hind Siliguri', sans-serif",
  },
  removeBtn: {
    background: "transparent",
    border: "1px solid #bbf7d0",
    borderRadius: 8,
    padding: "5px 10px",
    fontSize: 12,
    color: "#dc2626",
    cursor: "pointer",
    fontFamily: "'Hind Siliguri', sans-serif",
    whiteSpace: "nowrap" as const,
  },
};

const couponCss = `
  @import url('https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap');
  .coupon-text-input:focus { border-color: #f5c842 !important; box-shadow: 0 0 0 3px rgba(245,200,66,0.15); }
  @keyframes spin { to { transform: rotate(360deg); } }
`;
