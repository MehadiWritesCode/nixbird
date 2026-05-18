"use client";

import { useEffect, useState, useRef } from "react";
import { Tag } from "lucide-react";
import {
  getUserCoupons,
  claimCouponAction,
} from "@/lib/actions/userActions/userCouponActions";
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

// ── CouponCard ────────────────────────────────────────────────────────────────

function CouponCard({
  coupon,
  onClaimed,
}: {
  coupon: UserCoupon;
  onClaimed: (id: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const animatingRef = useRef(false);
  const expired = isCouponExpired(coupon);
  const status = expired ? "expired" : coupon.is_claimed ? "claimed" : "avail";

  const handleClaim = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setClaimError(null);
    setClaiming(true);
    const res = await claimCouponAction(coupon.id);
    setClaiming(false);
    if (res.success) {
      onClaimed(coupon.id);
    } else {
      setClaimError(res.error ?? "Failed to claim. Please try again.");
    }
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const toggleOpen = () => {
    if (animatingRef.current) return;
    setOpen((v) => !v);
  };

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    animatingRef.current = true;
    if (open) {
      el.style.height = "0px";
      el.style.overflow = "hidden";
      requestAnimationFrame(() => {
        el.style.height = el.scrollHeight + "px";
        const done = () => {
          el.style.height = "auto";
          el.style.overflow = "";
          animatingRef.current = false;
          el.removeEventListener("transitionend", done);
        };
        el.addEventListener("transitionend", done);
      });
    } else {
      el.style.height = el.scrollHeight + "px";
      el.style.overflow = "hidden";
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.height = "0px";
          const done = () => {
            animatingRef.current = false;
            el.removeEventListener("transitionend", done);
          };
          el.addEventListener("transitionend", done);
        });
      });
    }
  }, [open]);

  return (
    <div
      className={`bg-white border border-black/[0.08] rounded-lg overflow-hidden transition-opacity duration-300 ${
        expired ? "opacity-40" : ""
      }`}
    >
      {/* ── Primary row ── */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={toggleOpen}
        onKeyDown={(e) => e.key === "Enter" && toggleOpen()}
        className="flex items-stretch cursor-pointer group hover:bg-black/[0.01] transition-colors duration-150"
      >
        {/* Discount block */}
        <div className="flex flex-col items-center justify-center w-[64px] flex-shrink-0 border-r border-black/[0.08] py-4 bg-black/[0.02]">
          <span
            className={`font-light leading-none tabular-nums ${
              expired ? "text-black/20" : "text-black"
            }`}
            style={{
              fontSize: "clamp(15px, 3.5vw, 22px)",
              letterSpacing: "-0.02em",
            }}
          >
            {formatDiscount(coupon)}
          </span>
          <span className="text-[7px] tracking-[0.12em] uppercase text-black/25 mt-1 font-medium">
            {coupon.discount_type === "fixed" ? "off" : "disc."}
          </span>
        </div>

        {/* Description + meta */}
        <div className="flex-1 min-w-0 py-3 px-3">
          <p
            className={`text-[12px] font-medium leading-snug truncate ${
              expired ? "text-black/20" : "text-black/80"
            }`}
          >
            {coupon.description ?? `${formatDiscount(coupon)} off`}
          </p>

          <div className="flex items-center gap-2 mt-1.5">
            {status === "avail" && (
              <span className="inline-flex items-center gap-1 text-[9px] tracking-[0.1em] uppercase font-semibold text-amber-600 flex-shrink-0">
                <span className="w-[4px] h-[4px] bg-amber-500 rounded-full animate-pulse" />
                Available
              </span>
            )}
            {status === "claimed" && (
              <span className="inline-flex items-center gap-1 text-[9px] tracking-[0.1em] uppercase font-semibold text-sky-600 flex-shrink-0">
                <span className="w-[4px] h-[4px] bg-sky-500 rounded-full" />
                Claimed
              </span>
            )}
            {status === "expired" && (
              <span className="inline-flex items-center gap-1 text-[9px] tracking-[0.1em] uppercase font-semibold text-black/25 flex-shrink-0">
                <span className="w-[4px] h-[4px] bg-black/20 rounded-full" />
                Expired
              </span>
            )}
            {coupon.coupon_type === "first_login" && (
              <span className="text-[8px] tracking-[0.08em] uppercase text-black/35 font-medium px-1.5 py-0.5 bg-black/[0.05] rounded flex-shrink-0">
                Welcome
              </span>
            )}
          </div>
        </div>

        {/* Toggle */}
        <div className="flex items-center px-3 border-l border-black/[0.08] flex-shrink-0">
          <svg
            width="11"
            height="11"
            viewBox="0 0 12 12"
            fill="none"
            className={`text-black/30 group-hover:text-black/60 transition-all duration-200 flex-shrink-0 ${
              open ? "rotate-180" : ""
            }`}
          >
            <path
              d="M2 4L6 8L10 4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* ── Action bar ── */}
      {status !== "expired" && (
        <div
          className="border-t border-black/[0.08]"
          onClick={(e) => e.stopPropagation()}
        >
          {status === "claimed" && (
            /* Two-row layout on mobile: code on top, copy below */
            <div className="flex flex-col">
              {/* Code row */}
              <div className="flex items-center gap-2 px-3 py-2 bg-black/[0.015] min-w-0">
                <span className="text-[8px] tracking-[0.16em] uppercase text-violet-500/60 font-semibold flex-shrink-0">
                  Code
                </span>
                <span className="font-mono text-[11px] tracking-[0.16em] text-emerald-600 font-medium min-w-0 truncate select-all">
                  {coupon.code}
                </span>
              </div>
              {/* Copy button — full width, below code */}
              <button
                onClick={handleCopy}
                className={`
                  w-full py-2 text-[9px] tracking-[0.16em] uppercase font-semibold
                  border-t border-black/[0.06] transition-all duration-150
                  ${
                    copied
                      ? "bg-emerald-500 text-white"
                      : "text-black/40 hover:text-black hover:bg-black/[0.03]"
                  }
                `}
              >
                {copied ? "✓ Copied" : "Copy code"}
              </button>
            </div>
          )}

          {status === "avail" && (
            <button
              onClick={handleClaim}
              disabled={claiming}
              className="
                w-full py-2.5 text-[9px] tracking-[0.18em] uppercase font-semibold
                text-amber-600/70 hover:text-amber-700 hover:bg-amber-50
                disabled:opacity-30 disabled:cursor-not-allowed
                transition-all duration-150
              "
            >
              {claiming ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-[9px] h-[9px] border border-amber-400/40 border-t-amber-500 rounded-full animate-spin" />
                  Claiming
                </span>
              ) : (
                "Claim to reveal code"
              )}
            </button>
          )}

          {claimError && (
            <p className="px-3 py-1.5 text-[9px] tracking-[0.06em] text-red-500/80 border-t border-black/[0.05] bg-red-50/50">
              {claimError}
            </p>
          )}
        </div>
      )}

      {/* ── Expandable details ── */}
      <div
        ref={panelRef}
        className="transition-[height] duration-200 ease-in-out"
        style={{ height: 0, overflow: "hidden" }}
      >
        <div className="border-t border-black/[0.08] px-3 py-4 grid grid-cols-2 gap-x-4 gap-y-4 bg-black/[0.015]">
          <div>
            <p className="text-[8px] tracking-[0.18em] uppercase text-black/30 mb-1.5 font-medium">
              Min order
            </p>
            <p className="text-[12px] text-black/75 font-medium">
              ৳{coupon.min_order_amount}
            </p>
          </div>

          <div>
            <p className="text-[8px] tracking-[0.18em] uppercase text-black/30 mb-1.5 font-medium">
              {expired ? "Expired" : "Valid until"}
            </p>
            <p
              className={`text-[12px] font-medium ${expired ? "text-black/25" : "text-black/75"}`}
            >
              {formatDate(coupon.valid_until)}
            </p>
          </div>

          {coupon.discount_type === "percent" && coupon.max_discount_amount && (
            <div>
              <p className="text-[8px] tracking-[0.18em] uppercase text-black/30 mb-1.5 font-medium">
                Max discount
              </p>
              <p className="text-[12px] text-black/75 font-medium">
                ৳{coupon.max_discount_amount}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function CouponSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="bg-white border border-black/[0.08] rounded-lg overflow-hidden animate-pulse"
        >
          <div className="flex items-stretch">
            <div className="flex flex-col items-center justify-center w-[64px] border-r border-black/[0.08] py-4 bg-black/[0.02] gap-1.5">
              <div className="h-5 w-8 bg-black/5 rounded" />
              <div className="h-1.5 w-4 bg-black/5 rounded" />
            </div>
            <div className="flex-1 py-3 px-3 space-y-2">
              <div className="h-3 w-3/4 bg-black/5 rounded" />
              <div className="h-2 w-1/4 bg-black/5 rounded" />
            </div>
            <div className="flex items-center px-3 border-l border-black/[0.08]">
              <div className="w-3 h-3 bg-black/5 rounded" />
            </div>
          </div>
          <div className="border-t border-black/[0.08] px-3 py-2 bg-black/[0.015]">
            <div className="h-2 w-20 bg-black/5 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Empty ─────────────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="bg-white border border-black/[0.08] rounded-lg px-6 py-14 flex flex-col items-center gap-4">
      <Tag className="w-[16px] h-[16px] text-black/15" strokeWidth={1} />
      <div className="text-center space-y-1">
        <p className="text-[18px] font-light text-black/25">
          No offers available
        </p>
        <p className="text-[9px] text-black/20 tracking-[0.14em] uppercase">
          Exclusive discounts will appear here
        </p>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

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

  const claimedCount = coupons.filter((c) => c.is_claimed).length;
  const availableCount = coupons.filter(
    (c) => !c.is_claimed && !isCouponExpired(c),
  ).length;

  return (
    <section>
      {/* ── Header ── */}
      <div className="flex items-end justify-between mb-4 px-3">
        <div>
          <p className="text-[9px] tracking-[0.22em] uppercase text-black/30 mb-1 font-medium">
            Promotions
          </p>
          <h2
            className="text-[24px] font-light text-black leading-none"
            style={{ letterSpacing: "-0.01em" }}
          >
            My Offers
          </h2>
        </div>

        {!loading && coupons.length > 0 && (
          <div className="flex items-end gap-4">
            {availableCount > 0 && (
              <div className="text-right">
                <p className="text-[18px] font-light text-black leading-none">
                  {availableCount}
                </p>
                <p className="text-[8px] tracking-[0.12em] uppercase text-black/30 mt-1 font-medium">
                  Available
                </p>
              </div>
            )}
            {claimedCount > 0 && (
              <div className="text-right">
                <p className="text-[18px] font-light text-black/30 leading-none">
                  {claimedCount}
                </p>
                <p className="text-[8px] tracking-[0.12em] uppercase text-black/30 mt-1 font-medium">
                  Claimed
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Content ── */}
      <div>
        {loading ? (
          <CouponSkeleton />
        ) : error ? (
          <p className="py-3 text-[11px] text-red-500 tracking-wide">{error}</p>
        ) : coupons.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="flex flex-col gap-3">
            {coupons.map((c) => (
              <CouponCard key={c.id} coupon={c} onClaimed={handleClaimed} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
