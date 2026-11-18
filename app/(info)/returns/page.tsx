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

// app/returns/page.tsx

import Link from "next/link";

export default function ReturnsPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <div className="border-b border-stone-100 px-5 lg:px-16 py-14">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[#c4a882] mb-3">
          Hassle-free
        </p>
        <h1
          className="text-5xl font-light text-stone-900 tracking-wide"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Returns & Exchanges
        </h1>
      </div>

      <div className="px-5 lg:px-16 py-14 max-w-4xl">
        <p className="text-[13px] font-light leading-[1.9] text-stone-500 mb-14">
          We want you to love what you ordered. If something isn`t right, we`ll
          make it right — no questions asked within 7 days of delivery.
        </p>

        {/* Policy Cards */}
        <section className="mb-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
            {[
              {
                label: "Return Window",
                value: "7 Days",
                desc: "From the date of delivery",
              },
              {
                label: "Exchange Window",
                value: "7 Days",
                desc: "Size or colour exchanges",
              },
              {
                label: "Refund Method",
                value: "Store Credit",
                desc: "Or exchange — no cash refunds",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="border border-stone-100 p-6 bg-stone-50"
              >
                <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 mb-3">
                  {item.label}
                </p>
                <p
                  className="text-3xl font-light text-stone-800 mb-1"
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  {item.value}
                </p>
                <p className="text-[12px] font-light text-stone-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Eligible Items */}
        <section className="mb-14">
          <h2
            className="text-2xl font-light text-stone-800 mb-6 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Eligible for Return
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-4 mb-8">
            {[
              "Unworn and unwashed items",
              "Original tags still attached",
              "Original packaging intact",
              "Item received within 7 days of delivery",
            ].map((item) => (
              <div key={item} className="flex gap-3 items-start">
                <svg
                  className="w-4 h-4 text-stone-400 mt-0.5 shrink-0"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <path
                    d="M3 8l3 3 7-7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p className="text-[13px] font-light leading-[1.8] text-stone-500">
                  {item}
                </p>
              </div>
            ))}
          </div>

          <h2
            className="text-2xl font-light text-stone-800 mb-6 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Not Eligible for Return
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-4">
            {[
              "Items marked as final sale",
              "Worn, washed or altered items",
              "Items without original tags",
              "Requests made after 7 days",
            ].map((item) => (
              <div key={item} className="flex gap-3 items-start">
                <svg
                  className="w-4 h-4 text-stone-300 mt-0.5 shrink-0"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <path
                    d="M4 4l8 8M12 4l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <p className="text-[13px] font-light leading-[1.8] text-stone-500">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How to Return */}
        <section className="mb-14">
          <h2
            className="text-2xl font-light text-stone-800 mb-8 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            How to Return
          </h2>
          <div className="flex flex-col gap-0">
            {[
              {
                step: "01",
                title: "Contact Us",
                desc: "WhatsApp or email us within 7 days of delivery with your order number and reason for return.",
              },
              {
                step: "02",
                title: "Get Approval",
                desc: "We'll review your request and send a return confirmation within 24 hours.",
              },
              {
                step: "03",
                title: "Ship It Back",
                desc: "Pack the item securely and send it to our Dhaka address. Return shipping cost is borne by the customer.",
              },
              {
                step: "04",
                title: "Exchange or Credit",
                desc: "Once received and inspected, we'll process your exchange or issue store credit within 2 business days.",
              },
            ].map((item, i, arr) => (
              <div key={item.step} className="flex gap-6">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 border border-stone-200 flex items-center justify-center shrink-0">
                    <span className="text-[10px] tracking-[0.1em] text-stone-400">
                      {item.step}
                    </span>
                  </div>
                  {i < arr.length - 1 && (
                    <div className="w-px flex-1 bg-stone-100 my-1" />
                  )}
                </div>
                <div className="pb-8">
                  <p className="text-[13px] font-medium text-stone-800 mb-1.5">
                    {item.title}
                  </p>
                  <p className="text-[13px] font-light leading-[1.8] text-stone-500">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Help */}
        <div className="border border-stone-100 p-6 bg-stone-50">
          <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 mb-2">
            Start a return
          </p>
          <p className="text-[13px] font-light leading-[1.8] text-stone-500">
            Email us at{" "}
            <Link
              href="mailto:nixbird.fashion@gmail.com"
              className="text-stone-800 border-b border-stone-300 hover:border-stone-800 transition-colors"
            >
              nixbird.fashion@gmail.com
            </Link>{" "}
            or WhatsApp{" "}
            <Link
              href="https://wa.me/8801724953889"
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-800 border-b border-stone-300 hover:border-stone-800 transition-colors"
            >
              +880 1724-953889
            </Link>{" "}
            with your order number.
          </p>
        </div>
      </div>
    </main>
  );
}
