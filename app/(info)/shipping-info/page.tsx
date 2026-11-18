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

// app/shipping-info/page.tsx

import Link from "next/link";

export default function ShippingInfoPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <div className="border-b border-stone-100 px-5 lg:px-16 py-14">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[#c4a882] mb-3">
          Fast & reliable
        </p>
        <h1
          className="text-5xl font-light text-stone-900 tracking-wide"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Shipping Info
        </h1>
      </div>

      <div className="px-5 lg:px-16 py-14 max-w-4xl">
        {/* Intro */}
        <p className="text-[13px] font-light leading-[1.9] text-stone-500 mb-14">
          We process and ship all orders from Dhaka, Bangladesh. Once your order
          is confirmed, you will receive an email with your tracking details.
        </p>

        {/* Delivery Options */}
        <section className="mb-14">
          <h2
            className="text-2xl font-light text-stone-800 mb-6 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Delivery Options
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] text-stone-600">
              <thead>
                <tr className="border-b border-stone-200">
                  <th className="text-left py-3 pr-8 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Zone
                  </th>
                  <th className="text-left py-3 pr-8 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Delivery Time
                  </th>
                  <th className="text-left py-3 pr-8 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Charge
                  </th>
                  <th className="text-left py-3 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Free Above
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    zone: "Dhaka City",
                    time: "1–2 business days",
                    charge: "৳60",
                    free: "৳2,000",
                  },
                  {
                    zone: "Outside Dhaka",
                    time: "3–5 business days",
                    charge: "৳120",
                    free: "৳2,000",
                  },
                  {
                    zone: "Remote Areas",
                    time: "5–7 business days",
                    charge: "৳150",
                    free: "৳3,000",
                  },
                ].map((row) => (
                  <tr
                    key={row.zone}
                    className="border-b border-stone-100 hover:bg-stone-50 transition-colors"
                  >
                    <td className="py-3.5 pr-8 font-medium text-stone-800">
                      {row.zone}
                    </td>
                    <td className="py-3.5 pr-8">{row.time}</td>
                    <td className="py-3.5 pr-8">{row.charge}</td>
                    <td className="py-3.5">{row.free}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* How it works */}
        <section className="mb-14">
          <h2
            className="text-2xl font-light text-stone-800 mb-8 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            How It Works
          </h2>
          <div className="flex flex-col gap-0">
            {[
              {
                step: "01",
                title: "Place Your Order",
                desc: "Add items to your cart and complete checkout. You'll receive an order confirmation immediately.",
              },
              {
                step: "02",
                title: "Order Processing",
                desc: "We verify and pack your order within 24 hours on business days (Saturday–Thursday).",
              },
              {
                step: "03",
                title: "Dispatched",
                desc: "Your package is handed to our courier partner. A tracking number is sent to your email.",
              },
              {
                step: "04",
                title: "Delivered",
                desc: "Your order arrives at your doorstep within the estimated delivery window.",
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

        {/* Payment Methods */}
        <section className="mb-14">
          <h2
            className="text-2xl font-light text-stone-800 mb-6 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Payment Methods
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                label: "Cash on Delivery",
                desc: "Pay when your order arrives at your door. Available nationwide.",
              },
              {
                label: "bKash / Nagad",
                desc: "Mobile banking payment accepted at checkout.",
              },
              {
                label: "Card Payment",
                desc: "Visa, Mastercard and other major cards accepted securely.",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="border border-stone-100 p-5 bg-stone-50"
              >
                <p className="text-[11px] tracking-[0.14em] uppercase text-stone-800 font-medium mb-2">
                  {item.label}
                </p>
                <p className="text-[12px] font-light leading-[1.8] text-stone-500">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Important Notes */}
        <section className="mb-14">
          <h2
            className="text-2xl font-light text-stone-800 mb-6 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Important Notes
          </h2>
          <div className="flex flex-col gap-4">
            {[
              "Orders placed after 5:00 PM will be processed the next business day.",
              "Business days are Saturday to Thursday. Friday and public holidays are excluded.",
              "Delivery times are estimates and may vary during peak seasons or extreme weather.",
              "Please ensure your delivery address and phone number are correct at checkout.",
              "If no one is available to receive the package, the courier will attempt redelivery once.",
            ].map((note, i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className="w-1 h-1 rounded-full bg-stone-300 mt-2 shrink-0" />
                <p className="text-[13px] font-light leading-[1.8] text-stone-500">
                  {note}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Help */}
        <div className="border border-stone-100 p-6 bg-stone-50">
          <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 mb-2">
            Need help?
          </p>
          <p className="text-[13px] font-light leading-[1.8] text-stone-500">
            For any shipping related queries, reach us at{" "}
            <Link
              href="mailto:nixbird.fashion@gmail.com"
              className="text-stone-800 border-b border-stone-300 hover:border-stone-800 transition-colors"
            >
              nixbird.fashion@gmail.com
            </Link>{" "}
            or WhatsApp us at{" "}
            <Link
              href="https://wa.me/8801724953889"
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-800 border-b border-stone-300 hover:border-stone-800 transition-colors"
            >
              +880 1724-953889
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
