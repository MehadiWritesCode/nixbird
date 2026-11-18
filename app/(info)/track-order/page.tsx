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

// app/track-order/page.tsx
"use client";

import Link from "next/link";
import { useState } from "react";

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit() {
    if (!orderId.trim() || !phone.trim()) return;
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <div className="border-b border-stone-100 px-5 lg:px-16 py-14">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[#c4a882] mb-3">
          Stay updated
        </p>
        <h1
          className="text-5xl font-light text-stone-900 tracking-wide"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Track Your Order
        </h1>
      </div>

      <div className="px-5 lg:px-16 py-14 max-w-2xl">
        <p className="text-[13px] font-light leading-[1.9] text-stone-500 mb-12">
          Enter your order ID and the phone number used at checkout to see your
          current delivery status.
        </p>

        {!submitted ? (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] tracking-[0.18em] uppercase text-stone-400">
                Order ID
              </label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="e.g. NB-00123"
                className="border border-stone-200 px-4 py-3 text-[13px] text-stone-800 placeholder:text-stone-300 outline-none focus:border-stone-500 transition-colors bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] tracking-[0.18em] uppercase text-stone-400">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 01XXXXXXXXX"
                className="border border-stone-200 px-4 py-3 text-[13px] text-stone-800 placeholder:text-stone-300 outline-none focus:border-stone-500 transition-colors bg-white"
              />
            </div>

            <button
              onClick={handleSubmit}
              className="w-full bg-stone-900 text-white text-[11px] tracking-[0.14em] uppercase py-3.5 hover:bg-black transition-colors mt-2"
            >
              Track Order
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Status Timeline */}
            <div className="border border-stone-100 p-6 bg-stone-50 mb-4">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400">
                  Order
                </p>
                <p className="text-[12px] font-medium text-stone-800">
                  {orderId}
                </p>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400">
                  Status
                </p>
                <p className="text-[12px] font-medium text-[#c4a882] uppercase tracking-wider">
                  Processing
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-0">
              {[
                {
                  step: "01",
                  title: "Order Placed",
                  desc: "Your order has been received.",
                  done: true,
                },
                {
                  step: "02",
                  title: "Processing",
                  desc: "We are preparing your items.",
                  done: true,
                },
                {
                  step: "03",
                  title: "Dispatched",
                  desc: "Handed to courier partner.",
                  done: false,
                },
                {
                  step: "04",
                  title: "Out for Delivery",
                  desc: "On the way to your address.",
                  done: false,
                },
                {
                  step: "05",
                  title: "Delivered",
                  desc: "Package delivered.",
                  done: false,
                },
              ].map((item, i, arr) => (
                <div key={item.step} className="flex gap-6">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 border flex items-center justify-center shrink-0 transition-colors ${
                        item.done
                          ? "border-stone-800 bg-stone-800"
                          : "border-stone-200"
                      }`}
                    >
                      {item.done ? (
                        <svg
                          className="w-3 h-3"
                          viewBox="0 0 12 12"
                          fill="none"
                        >
                          <path
                            d="M2 6l3 3 5-5"
                            stroke="white"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : (
                        <span className="text-[10px] tracking-[0.1em] text-stone-300">
                          {item.step}
                        </span>
                      )}
                    </div>
                    {i < arr.length - 1 && (
                      <div
                        className={`w-px flex-1 my-1 ${item.done ? "bg-stone-300" : "bg-stone-100"}`}
                      />
                    )}
                  </div>
                  <div className="pb-6">
                    <p
                      className={`text-[13px] font-medium mb-0.5 ${item.done ? "text-stone-800" : "text-stone-300"}`}
                    >
                      {item.title}
                    </p>
                    <p
                      className={`text-[12px] font-light leading-[1.7] ${item.done ? "text-stone-500" : "text-stone-300"}`}
                    >
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setSubmitted(false);
                setOrderId("");
                setPhone("");
              }}
              className="text-[11px] tracking-[0.12em] uppercase text-stone-400 hover:text-stone-700 transition-colors border-b border-stone-200 pb-0.5 w-fit"
            >
              Track another order
            </button>
          </div>
        )}

        <div className="border border-stone-100 p-6 bg-stone-50 mt-12">
          <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 mb-2">
            Need help?
          </p>
          <p className="text-[13px] font-light leading-[1.8] text-stone-500">
            Can`t find your order? Contact us on{" "}
            <Link
              href="https://wa.me/8801724953889"
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-800 border-b border-stone-300 hover:border-stone-800 transition-colors"
            >
              WhatsApp
            </Link>{" "}
            or email{" "}
            <Link
              href="mailto:nixbird.fashion@gmail.com"
              className="text-stone-800 border-b border-stone-300 hover:border-stone-800 transition-colors"
            >
              nixbird.fashion@gmail.com
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
