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

const features = [
  {
    label: "Complimentary Delivery",
    sub: "On orders over ৳2,000",
    roman: "I",
  },
  {
    label: "Effortless Returns",
    sub: "Within 7 days of receipt",
    roman: "II",
  },
  {
    label: "Secured Checkout",
    sub: "bKash, Cards & COD",
    roman: "III",
  },
  {
    label: "Considered Quality",
    sub: "Premium materials only",
    roman: "IV",
  },
];

export default function TrustBar() {
  return (
    <section className="bg-white border-t border-b border-stone-200">
      <div className="grid grid-cols-2 lg:grid-cols-4 lg:max-w-screen-xl lg:mx-auto">
        {features.map(({ label, sub, roman }, i) => (
          <div
            key={label}
            className={[
              "relative flex flex-col gap-1.5 px-7 py-9 sm:px-9 sm:py-10 lg:px-12 lg:py-11",
              // mobile: right border on odd (left column)
              i % 2 === 0 ? "border-r border-stone-200" : "",
              // mobile: bottom border on first row
              i < 2 ? "border-b border-stone-200 lg:border-b-0" : "",
              // desktop: right border on all except last
              i < 3 ? "lg:border-r lg:border-stone-200" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {/* Roman numeral */}
            <span className="text-[7px] tracking-[0.25em] uppercase text-stone-300 font-normal mb-2">
              {roman}
            </span>

            {/* Label */}
            <p className="text-[9px] tracking-[0.22em] uppercase text-stone-800 font-normal leading-snug">
              {label}
            </p>

            {/* Sub */}
            <p className="text-[11px] font-light text-stone-400 tracking-wide leading-relaxed">
              {sub}
            </p>

            {/* Decorative hairline — desktop only */}
            <span className="hidden lg:block absolute bottom-0 left-12 w-5 h-px bg-stone-300" />
          </div>
        ))}
      </div>
    </section>
  );
}
