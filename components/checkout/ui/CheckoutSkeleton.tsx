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

function Shimmer({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`shimmer-bone ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

function Section({
  children,
  action = false,
}: {
  children: React.ReactNode;
  action?: boolean;
}) {
  return (
    <div className="bg-white border border-stone-200">
      {/* Section header — mirrors px-5 sm:px-6 py-4 border-b border-stone-100 */}
      <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-stone-100">
        <div className="flex items-center gap-2.5">
          {/* icon placeholder — square not circle, matches actual border box */}
          <Shimmer className="w-3.5 h-3.5" />
          <Shimmer className="w-28 h-2" />
        </div>
        {/* "Add Address" / action area */}
        {action && <Shimmer className="w-20 h-2" />}
      </div>
      <div className="px-5 sm:px-6 py-4 sm:py-5">{children}</div>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <>
      <style>{`
        @keyframes shimmer-sweep {
          0%   { background-position: -600px 0; }
          100% { background-position: 600px 0; }
        }
        .shimmer-bone {
          background-color: #f0ede9;
          background-image: linear-gradient(
            90deg,
            #f0ede9 0%,
            #e5e1db 40%,
            #f0ede9 80%
          );
          background-size: 600px 100%;
          animation: shimmer-sweep 1.6s infinite linear;
        }

      `}</style>

      <div
        className="bg-white min-h-screen"
        aria-busy="true"
        aria-label="Loading checkout"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-24">
          {/* ── Page Header ── mirrors: flex items-end gap-4 mb-8/10 pb-5 border-b */}
          <div className="flex items-end gap-4 mb-8 sm:mb-10 pb-5 border-b border-stone-100">
            {/* Back button — square border box, not circle */}
            <Shimmer className="w-[34px] h-[34px] mb-0.5 shrink-0" />
            <div className="flex flex-col gap-2">
              {/* "Nixbird — SS '26" eyebrow */}
              <Shimmer className="w-32 h-2" />
              {/* "Checkout" heading — Cormorant ~34px, taller shimmer */}
              <Shimmer className="w-36 h-8 mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 lg:gap-10 items-start">
            {/* ── Left column ── */}
            <div className="flex flex-col gap-4 sm:gap-5">
              {/* Address section */}
              <Section action>
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3 py-4 ${i > 0 ? "border-t border-stone-100" : ""}`}
                  >
                    {/* Radio circle */}
                    <Shimmer className="w-4 h-4 rounded-full mt-0.5 shrink-0" />
                    <div className="flex-1 flex flex-col gap-2">
                      {/* Name + label badge + default badge */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Shimmer className="w-24 h-2.5" />
                        <Shimmer className="w-9 h-4" />
                        {i === 0 && <Shimmer className="w-14 h-4" />}
                      </div>
                      {/* Phone */}
                      <Shimmer className="w-24 h-2" />
                      {/* Address line */}
                      <Shimmer className="w-56 h-2" />
                    </div>
                  </div>
                ))}
              </Section>

              {/* Payment section — no action button */}
              <Section>
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3 py-4 ${i > 0 ? "border-t border-stone-100" : ""}`}
                  >
                    <Shimmer className="w-4 h-4 rounded-full mt-0.5 shrink-0" />
                    <div className="flex-1 flex flex-col gap-2">
                      <Shimmer className="w-28 h-2.5" />
                      <Shimmer className="w-40 h-2" />
                    </div>
                  </div>
                ))}
              </Section>

              {/* Notes section — no divider at bottom (real UI has none) */}
              <Section>
                <Shimmer className="w-full h-2 mb-2.5" />
                <Shimmer className="w-3/4 h-2 mb-2.5" />
                <Shimmer className="w-1/2 h-2" />
              </Section>
            </div>

            {/* ── Right column — Order summary ── */}
            <div className="lg:sticky lg:top-24 space-y-3">
              <div className="border border-stone-200">
                {/* Summary header */}
                <div className="px-5 sm:px-6 py-5 border-b border-stone-100">
                  {/* "Your Selection" eyebrow */}
                  <Shimmer className="w-24 h-2 mb-3" />
                  {/* "X Items" — Cormorant 24px */}
                  <Shimmer className="w-20 h-7" />
                </div>

                {/* Item rows */}
                <div className="px-5 sm:px-6 py-4 flex flex-col divide-y divide-stone-100">
                  {[0, 1].map((i) => (
                    <div
                      key={i}
                      className="flex gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      {/* Product image — real is w-10 h-13 (portrait) */}
                      <Shimmer
                        className="w-10 shrink-0"
                        style={{ height: "52px" }}
                      />
                      <div className="flex-1 flex flex-col gap-2 pt-0.5">
                        <Shimmer className="w-28 h-2.5" />
                        {/* size · qty */}
                        <Shimmer className="w-16 h-2" />
                        {/* price */}
                        <Shimmer className="w-16 h-2.5 mt-0.5" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Subtotal + Shipping rows */}
                <div className="px-5 sm:px-6 py-4 space-y-2.5 border-t border-stone-100">
                  {[0, 1].map((i) => (
                    <div key={i} className="flex justify-between items-center">
                      <Shimmer className="w-14 h-2" />
                      <Shimmer className="w-16 h-2" />
                    </div>
                  ))}
                </div>

                {/* Grand total — Cormorant ~22px, needs h-7 */}
                <div className="flex justify-between items-center px-5 sm:px-6 py-4 border-t border-stone-200">
                  <Shimmer className="w-10 h-2.5" />
                  <Shimmer className="w-24 h-7" />
                </div>

                {/* CTA area */}
                <div className="px-5 sm:px-6 pb-5">
                  {/* "Place Order" button */}
                  <Shimmer className="w-full h-12 mb-3" />
                  {/* WhatsApp div — same height as real bg-stone-50 block */}
                  <Shimmer className="w-full h-11" />
                </div>
              </div>

              {/* Trust signals */}
              <div className="border border-stone-100 p-4 space-y-3">
                {(["w-36", "w-24", "w-40"] as const).map((w, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Shimmer className="w-3.5 h-3.5 rounded-full shrink-0" />
                    <Shimmer className={`h-2 ${w}`} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
