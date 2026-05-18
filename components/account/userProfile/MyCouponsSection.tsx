"use client";

import { useEffect, useState } from "react";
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

// ── CouponCard ────────────────────────────────────────────────────

function CouponCard({
  coupon,
  onClaimed,
  index,
}: {
  coupon: UserCoupon;
  onClaimed: (id: string) => void;
  index: number;
}) {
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
      style={{
        opacity: mounted ? (expired ? 0.38 : 1) : 0,
        transform: mounted ? "translateY(0)" : "translateY(10px)",
        transition: "opacity 0.35s ease, transform 0.35s ease",
      }}
      className="relative"
    >
      <div className="bg-stone-900 transition-colors duration-200">
        {/* ── Main content ── */}
        <div className="flex items-stretch">
          {/* Discount column */}
          <div className="flex flex-col items-center justify-center w-[88px] flex-shrink-0 border-r border-white/10 py-6 gap-1">
            <span
              className="font-extralight  leading-none tabular-nums tracking-tight"
              style={{
                fontSize: "clamp(17px, 4vw, 22px)",
                color:
                  status === "expired"
                    ? "#57534e"
                    : status === "avail"
                      ? "#d6d3d1"
                      : "#a8a29e",
              }}
            >
              {formatDiscount(coupon)}
            </span>
            <span className="text-[7px] tracking-[0.22em] uppercase text-stone-500 font-medium">
              {coupon.discount_type === "fixed" ? "off" : "disc."}
            </span>
          </div>

          {/* Info column */}
          <div className="flex-1 min-w-0 py-5 px-5">
            {/* Label + status row */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] tracking-[0.14em] uppercase px-2.5 py-1 font-medium bg-white/10 text-white/70">
                {coupon.coupon_type === "first_login" ? "Welcome" : "Offer"}
              </span>

              {status === "avail" && (
                <span className="flex items-center gap-1.5 text-[8.5px] tracking-[0.14em] uppercase text-emerald-400 font-medium">
                  <span className="w-[3px] h-[3px] bg-emerald-400 rounded-full animate-pulse" />
                  Available
                </span>
              )}
              {status === "claimed" && (
                <span className="flex items-center gap-1.5 text-[8.5px] tracking-[0.14em] uppercase text-white/40 font-medium">
                  <span className="w-[3px] h-[3px] bg-white/30 rounded-full" />
                  Claimed
                </span>
              )}
              {status === "expired" && (
                <span className="flex items-center gap-1.5 text-[8.5px] tracking-[0.14em] uppercase text-white/20 font-medium">
                  <span className="w-[3px] h-[3px] bg-white/20 rounded-full" />
                  Expired
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-[13px] font-medium text-white mb-0.5 truncate">
              {coupon.description ?? `${formatDiscount(coupon)} off your order`}
            </p>

            {/* Meta details */}
            <div className="flex items-center mt-4 pt-3.5 border-t border-white/10">
              <div className="pr-4">
                <p className="text-[7.5px] tracking-[0.18em] uppercase text-white/40 mb-1">
                  Min order
                </p>
                <p className="text-[11px] text-white/60 font-light tabular-nums">
                  ৳{coupon.min_order_amount}
                </p>
              </div>

              <div className="w-px h-7 bg-white/10" />

              <div className="px-4">
                <p className="text-[7.5px] tracking-[0.18em] uppercase text-white/40 mb-1">
                  {expired ? "Expired on" : "Valid until"}
                </p>
                <p className="text-[11px] text-white/50 font-light">
                  {formatDate(coupon.valid_until)}
                </p>
              </div>

              {coupon.discount_type === "percent" &&
                coupon.max_discount_amount && (
                  <>
                    <div className="w-px h-7 bg-white/10" />
                    <div className="px-4">
                      <p className="text-[7.5px] tracking-[0.18em] uppercase text-white/40 mb-1">
                        Max discount
                      </p>
                      <p className="text-[11px] text-white/60 font-light tabular-nums">
                        ৳{coupon.max_discount_amount}
                      </p>
                    </div>
                  </>
                )}
            </div>
          </div>
        </div>

        {/* ── Action bar ── */}
        {status !== "expired" && (
          <div className="border-t border-white/10">
            {status === "claimed" && (
              <div className="flex items-stretch">
                <div className="flex items-center gap-3 flex-1 min-w-0 px-5 py-3">
                  <span className="text-[7.5px] tracking-[0.2em] uppercase text-white/70 flex-shrink-0 font-medium">
                    Code
                    <span className="text-[9px]"> &gt;</span>
                  </span>
                  <span className="font-mono text-[12px] tracking-[0.22em] text-purple-600 truncate select-all">
                    {coupon.code}
                  </span>
                </div>
                <button
                  onClick={handleCopy}
                  style={{
                    WebkitTapHighlightColor: "transparent",
                    touchAction: "manipulation",
                  }}
                  className={`
                    px-6 flex-shrink-0
                    text-[8px] tracking-[0.2em] uppercase font-medium
                    border-l border-white/10
                    transition-all duration-200
                    active:scale-[0.97] select-none
                    ${
                      copied
                        ? "text-white/60"
                        : "text-white/80 hover:text-white transition-colors"
                    }
                  `}
                >
                  {copied ? "✓ Copied" : "Copy"}
                </button>
              </div>
            )}

            {status === "avail" && (
              <>
                <button
                  onClick={handleClaim}
                  disabled={claiming}
                  style={{
                    WebkitTapHighlightColor: "transparent",
                    touchAction: "manipulation",
                  }}
                  className="
                    w-full py-3.5
                    text-[8.5px] tracking-[0.22em] uppercase font-medium
                    text-white/40 hover:text-white
                    hover:bg-white/5
                    active:scale-[0.995]
                    disabled:opacity-25 disabled:cursor-not-allowed
                    transition-all duration-150 select-none
                    flex items-center justify-center gap-2
                  "
                >
                  {claiming ? (
                    <>
                      <span className="w-[7px] h-[7px] border border-white/20 border-t-white/60 rounded-full animate-spin" />
                      Claiming
                    </>
                  ) : (
                    "Claim to reveal code"
                  )}
                </button>
                {claimError && (
                  <p className="px-5 pb-3 text-[9px] tracking-wide text-red-400/70">
                    {claimError}
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────

function CouponSkeleton() {
  return (
    <div className="flex flex-col gap-px">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="bg-stone-900 animate-pulse"
          style={{ animationDelay: `${i * 120}ms` }}
        >
          <div className="flex items-stretch">
            <div className="flex flex-col items-center justify-center w-[88px] border-r border-white/10 py-6 gap-2">
              <div className="h-5 w-10 bg-white/10 rounded-sm" />
              <div className="h-1.5 w-5 bg-white/[0.07] rounded-sm" />
            </div>
            <div className="flex-1 py-5 px-5 space-y-3">
              <div className="h-2 w-1/4 bg-white/10 rounded-sm" />
              <div className="h-3 w-3/5 bg-white/[0.07] rounded-sm" />
              <div className="flex gap-5 mt-4 pt-3.5 border-t border-white/10">
                <div className="h-2 w-14 bg-white/[0.07] rounded-sm" />
                <div className="h-2 w-20 bg-white/[0.07] rounded-sm" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Empty ─────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="bg-stone-900 px-6 py-20 flex flex-col items-center gap-5">
      <div className="w-10 h-10 border border-white/10 flex items-center justify-center">
        <Tag className="w-4 h-4 text-white/30" strokeWidth={1} />
      </div>
      <div className="text-center space-y-2">
        <p className="text-[13px] font-medium text-white tracking-wide">
          No offers yet
        </p>
        <p className="text-[8.5px] text-white/30 tracking-[0.2em] uppercase">
          Exclusive discounts will appear here
        </p>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────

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

  const availableCount = coupons.filter(
    (c) => !c.is_claimed && !isCouponExpired(c),
  ).length;
  const claimedCount = coupons.filter((c) => c.is_claimed).length;

  return (
    <section className="min-h-[40vh]  mx-3 md:mx-8.5">
      {/* ── Header ── */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2 ml-1">
            <div className="w-3 h-px bg-stone-600" />
            <p className="text-[8.5px] tracking-[0.28em] uppercase text-stone-500 font-medium">
              Promotions
            </p>
          </div>
          <h2
            className="text-[20px]  text-black leading-none ml-1"
            style={{ letterSpacing: "-0.03em" }}
          >
            My Offers
          </h2>
        </div>

        {!loading && coupons.length > 0 && (
          <div className="flex items-end gap-6">
            {availableCount > 0 && (
              <div className="text-right">
                <p
                  className="font-extralight text-white leading-none tabular-nums"
                  style={{
                    fontSize: "clamp(20px, 4vw, 28px)",
                    letterSpacing: "-0.03em",
                  }}
                >
                  {availableCount}
                </p>
                <p className="text-[7.5px] tracking-[0.18em] uppercase text-stone-500 mt-1.5">
                  Available
                </p>
              </div>
            )}
            {claimedCount > 0 && (
              <div className="text-right mr-1">
                <p
                  className="font-extralight text-white/40 leading-none tabular-nums"
                  style={{
                    fontSize: "clamp(20px, 4vw, 28px)",
                    letterSpacing: "-0.03em",
                  }}
                >
                  {claimedCount}
                </p>
                <p className="text-[10px] tracking-[0.18em] uppercase text-stone-600 mt-1.5">
                  Claimed
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Content ── */}
      {loading ? (
        <CouponSkeleton />
      ) : error ? (
        <p className="py-4 text-[11px] text-red-400/70 tracking-wide">
          {error}
        </p>
      ) : coupons.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="flex flex-col gap-px">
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
