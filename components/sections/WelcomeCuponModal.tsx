"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { claimWelcomeCoupon } from "@/lib/actions/firstCoupon";

interface CouponData {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  valid_until: string | null;
}

interface Props {
  coupon: CouponData;
  isLoggedIn: boolean;
  // ✅ userId prop সরানো হয়েছে — server action নিজেই auth.uid() নেয়
  onDismiss: () => void;
  onBeforeLoginRedirect?: () => void;
}

export default function WelcomeCouponModal({
  coupon,
  isLoggedIn,
  onDismiss,
  onBeforeLoginRedirect,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [visible, setVisible] = useState(false);
  const [show, setShow] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    onDismiss();
    setTimeout(() => setShow(false), 300);
  };

  const handleCopy = async () => {
    // Guest → login এ পাঠাও
    if (!isLoggedIn) {
      onBeforeLoginRedirect?.();
      handleDismiss();
      router.push("/login?redirect=/");
      return;
    }

    // ✅ Server action call — userId client থেকে pass হচ্ছে না
    // Server নিজেই auth.uid() দিয়ে verify করছে
    await claimWelcomeCoupon();

    // Clipboard copy
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for older browsers
      const el = document.createElement("textarea");
      el.value = coupon.code;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const discountLabel =
    coupon.discount_type === "fixed"
      ? `৳${coupon.discount_value}`
      : `${coupon.discount_value}`;

  const validUntilLabel = coupon.valid_until
    ? new Date(coupon.valid_until).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  if (!show) return null;

  return (
    <>
      <style>{`
        @keyframes wcm-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        .wcm-pulse { animation: wcm-pulse 2s ease-in-out infinite; }
        .wcm-enter {
          transition: transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 280ms ease;
        }
      `}</style>

      {/* Backdrop */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Welcome coupon"
        onClick={(e) => e.target === e.currentTarget && handleDismiss()}
        className={`fixed inset-0 z-[9999] flex items-center justify-center p-4
          bg-black/40 backdrop-blur-sm transition-opacity duration-300
          ${visible ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      >
        {/* Card */}
        <div
          className={`wcm-enter relative w-full max-w-[400px] bg-white border border-neutral-200
            overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.12)]
            ${
              visible
                ? "translate-y-0 scale-100 opacity-100"
                : "translate-y-4 scale-[0.97] opacity-0"
            }`}
        >
          {/* Header */}
          <div className="relative border-b border-neutral-200 px-7 pt-7 pb-6">
            <button
              onClick={handleDismiss}
              aria-label="Close"
              className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center
                border border-neutral-200 bg-neutral-50 text-neutral-400 text-xs
                hover:bg-neutral-100 hover:text-neutral-700 transition-colors"
            >
              ✕
            </button>

            <div
              className="inline-flex items-center gap-1.5 border border-neutral-200
              bg-neutral-50 px-3 py-1 mb-4 text-[10px] font-semibold
              tracking-[0.08em] uppercase text-neutral-500"
            >
              <span className="wcm-pulse w-1.5 h-1.5 bg-neutral-800" />
              Welcome Gift
            </div>

            <div className="flex items-baseline gap-0.5 mb-1">
              <span className="text-[52px] font-extrabold leading-none tracking-[-2px] text-neutral-900">
                {discountLabel}
              </span>
              <span className="text-[24px] font-bold tracking-tight pb-1.5 text-neutral-900">
                {coupon.discount_type === "fixed" ? " OFF" : "% OFF"}
              </span>
            </div>
            <p className="text-sm text-neutral-400">On your first order</p>
          </div>

          {/* Body */}
          <div className="px-7 pt-5 pb-7 flex flex-col gap-4">
            {/* Code row */}
            <div>
              <p className="text-[10px] font-semibold tracking-[0.1em] uppercase text-neutral-400 mb-2">
                Coupon Code
              </p>
              <div className="flex items-center border border-dashed border-neutral-300 bg-neutral-50 pl-4 pr-3 py-3 gap-2">
                <span className="flex-1 font-mono text-[17px] font-bold tracking-[0.12em] text-neutral-900">
                  {coupon.code}
                </span>
                <button
                  onClick={handleCopy}
                  aria-label={isLoggedIn ? "Copy coupon code" : "Login to copy"}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold
                    border transition-colors duration-150 shrink-0
                    ${
                      copied
                        ? "bg-green-50 border-green-200 text-green-700"
                        : "bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                    }`}
                >
                  {copied ? (
                    <>✓ Copied</>
                  ) : isLoggedIn ? (
                    <>
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="9" y="9" width="13" height="13" rx="0" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      Copy
                    </>
                  ) : (
                    <>
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="11" width="18" height="11" rx="0" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                      Login
                    </>
                  )}
                </button>
              </div>
              {!isLoggedIn && (
                <p className="mt-1.5 text-[11px] text-neutral-400">
                  Login to copy and use this coupon
                </p>
              )}
            </div>

            <div className="h-px bg-neutral-100" />

            {/* Min order */}
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-neutral-400">
                Minimum order
              </span>
              <span className="text-sm font-bold text-neutral-900">
                ৳{coupon.min_order_amount}
              </span>
            </div>

            <div className="h-px bg-neutral-100" />

            {/* CTA */}
            <div>
              <button
                onClick={handleDismiss}
                className="w-full flex items-center justify-center gap-2 py-3.5
                  bg-neutral-900 text-white text-sm font-semibold tracking-wide
                  hover:bg-neutral-700 active:scale-[0.98] transition-all duration-150"
              >
                Start Shopping
                <span className="text-base">→</span>
              </button>

              {validUntilLabel && (
                <p className="mt-2.5 text-center text-[11px] tracking-[0.06em] uppercase text-neutral-400">
                  Valid until {validUntilLabel}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
