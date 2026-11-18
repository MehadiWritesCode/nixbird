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

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { claimWelcomeCoupon } from "@/lib/actions/userActions/firstCoupon";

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
  const [open, setOpen] = useState(true);
  const router = useRouter();

  const handleDismiss = () => {
    setOpen(false);
    setTimeout(() => onDismiss(), 400);
  };

  const handleCopy = async () => {
    if (!isLoggedIn) {
      onBeforeLoginRedirect?.();
      handleDismiss();
      router.push("/login?redirect=/");
      return;
    }

    await claimWelcomeCoupon();

    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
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
      : `${coupon.discount_value}%`;

  const validUntilLabel = coupon.valid_until
    ? new Date(coupon.valid_until).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          role="dialog"
          aria-modal="true"
          aria-label="Welcome coupon"
          onClick={(e) => e.target === e.currentTarget && handleDismiss()}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/30"
        >
          <motion.div
            key="card"
            initial={{ opacity: 0, y: -48, scale: 0.97, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -24, scale: 0.97, filter: "blur(4px)" }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 26,
              mass: 0.8,
            }}
            className="relative w-full max-w-[380px] bg-white border border-black/10"
          >
            {/* Close */}
            <button
              onClick={handleDismiss}
              aria-label="Close"
              className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center
                border border-black/10 text-[#9a9a9a] text-[11px]
                hover:text-[#0a0a0a] hover:border-black/20 transition-colors duration-150"
            >
              ✕
            </button>

            {/* Header */}
            <div className="border-b border-black/10 px-7 pt-7 pb-6">
              <div className="flex items-center gap-1.5 mb-5">
                <motion.span
                  animate={{ opacity: [1, 0.2, 1] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="inline-block w-1.5 h-1.5 bg-[#0a0a0a]"
                />
                <span className="text-[10px] font-light tracking-[0.2em] uppercase text-[#9a9a9a]">
                  Welcome Gift
                </span>
              </div>

              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-[52px] font-extralight leading-none tracking-[-2px] text-[#0a0a0a]">
                  {discountLabel}
                </span>
                <span className="text-xl font-light tracking-tight pb-1.5 text-[#0a0a0a]">
                  OFF
                </span>
              </div>
              <p className="text-[13px] font-light text-[#6b6b6b]">
                On your first order
              </p>
            </div>

            {/* Body */}
            <div className="px-7 pt-5 pb-7 flex flex-col gap-4">
              {/* Code row */}
              <div>
                <p className="text-[10px] font-light tracking-[0.2em] uppercase text-[#9a9a9a] mb-2">
                  Coupon Code
                </p>
                <div className="flex items-center border border-dashed border-black/15 bg-neutral-50 pl-4 pr-2 py-3 gap-2">
                  <span className="flex-1 font-mono text-[16px] font-normal tracking-[0.14em] text-[#0a0a0a]">
                    {coupon.code}
                  </span>
                  <button
                    onClick={handleCopy}
                    aria-label={
                      isLoggedIn ? "Copy coupon code" : "Login to copy"
                    }
                    className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5
                      text-[10px] font-light tracking-[0.14em] uppercase border
                      transition-colors duration-150
                      ${
                        copied
                          ? "bg-transparent border-black/20 text-[#0a0a0a]"
                          : "bg-[#0a0a0a] border-[#0a0a0a] text-white hover:bg-black"
                      }`}
                  >
                    {copied ? (
                      <>✓ Copied</>
                    ) : isLoggedIn ? (
                      <>
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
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
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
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
                  <p className="mt-1.5 text-[11px] font-light text-[#9a9a9a]">
                    Login to copy and use this coupon
                  </p>
                )}
              </div>

              <div className="h-px bg-black/6" />

              {/* Min order */}
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-light text-[#6b6b6b]">
                  Minimum order
                </span>
                <span className="text-[13px] font-normal text-[#0a0a0a]">
                  ৳{coupon.min_order_amount}
                </span>
              </div>

              <div className="h-px bg-black/6" />

              {/* CTA */}
              <div>
                <button
                  onClick={handleDismiss}
                  className="w-full flex items-center justify-center gap-2 py-[11px]
                    bg-[#0a0a0a] text-white text-[10px] font-light tracking-[0.18em] uppercase
                    hover:bg-black active:scale-[0.97] transition-all duration-150"
                >
                  Start Shopping
                  <span className="text-sm">→</span>
                </button>

                {validUntilLabel && (
                  <p className="mt-3 text-center text-[10px] font-light tracking-[0.14em] uppercase text-[#9a9a9a]">
                    Valid until {validUntilLabel}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
