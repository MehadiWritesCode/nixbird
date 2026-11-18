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

import { FieldInput } from "../ui/FieldInput";

type PaymentMethod = "cod" | "bkash";

type Props = {
  paymentMethod: PaymentMethod;
  setPaymentMethod: (m: PaymentMethod) => void;
  bkashTrxId: string;
  setBkashTrxId: (v: string) => void;
};

const COD_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    className="w-5 h-5 shrink-0"
    aria-hidden="true"
  >
    <rect
      x="2"
      y="5"
      width="16"
      height="11"
      rx="1.5"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <path d="M2 8.5h16" stroke="currentColor" strokeWidth="1.4" />
    <rect
      x="4.5"
      y="11"
      width="4"
      height="2"
      rx="0.5"
      fill="currentColor"
      opacity=".5"
    />
  </svg>
);

const BKASH_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    className="w-5 h-5 shrink-0"
    aria-hidden="true"
  >
    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.4" />
    <path
      d="M7 10.5l2 2 4-4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function PaymentSection({
  paymentMethod,
  setPaymentMethod,
  bkashTrxId,
  setBkashTrxId,
}: Props) {
  const options: {
    value: PaymentMethod;
    name: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      value: "cod",
      name: "Cash on Delivery",
      description: "Pay when you receive your order",
      icon: COD_ICON,
    },
    {
      value: "bkash",
      name: "bKash",
      description: `Send payment to: ${process.env.NEXT_PUBLIC_BKASH_NUMBER ?? "—"}`,
      icon: BKASH_ICON,
    },
  ];

  return (
    <section className="px-2 sm:px-0 py-7 sm:py-8 lg:py-0">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-zinc-900 text-white text-[9px] font-bold shrink-0 tracking-wide">
          2
        </div>
        <h2 className="text-[10px] tracking-[0.22em] uppercase text-zinc-900 font-bold">
          Payment Method
        </h2>
      </div>

      {/* Payment options — full width cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt) => {
          const selected = paymentMethod === opt.value;
          return (
            <label
              key={opt.value}
              className={`
                relative flex items-start gap-4 p-5 cursor-pointer border transition-all duration-200 select-none
                ${
                  selected
                    ? "bg-zinc-900 border-zinc-900 text-white"
                    : "bg-white border-zinc-200 text-zinc-900 hover:border-zinc-400"
                }
              `}
            >
              <input
                type="radio"
                name="payment"
                value={opt.value}
                checked={selected}
                onChange={() => setPaymentMethod(opt.value)}
                className="sr-only"
              />

              {/* Icon */}
              <span
                className={`mt-0.5 transition-colors duration-200 ${
                  selected ? "text-white" : "text-zinc-400"
                }`}
              >
                {opt.icon}
              </span>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p
                  className={`text-[12px] font-semibold tracking-wide leading-tight ${
                    selected ? "text-white" : "text-zinc-900"
                  }`}
                >
                  {opt.name}
                </p>
                <p
                  className={`text-[11px] mt-1 leading-relaxed tracking-wide ${
                    selected ? "text-zinc-300" : "text-zinc-400"
                  }`}
                >
                  {opt.description}
                </p>
              </div>

              {/* Check indicator */}
              <div
                className={`
                  mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200
                  ${selected ? "border-white bg-white" : "border-zinc-300 bg-transparent"}
                `}
              >
                {selected && (
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-900" />
                )}
              </div>
            </label>
          );
        })}
      </div>

      {/* bKash TRX ID — shown below when bkash selected */}
      {paymentMethod === "bkash" && (
        <div className="mt-4 p-5 border border-zinc-200 bg-zinc-50">
          <p className="text-[9px] tracking-[0.2em] uppercase text-zinc-500 font-semibold mb-3">
            Transaction Details
          </p>
          <FieldInput
            label="bKash Transaction ID (TRX) *"
            placeholder="e.g. 8N6XXXXXXX"
            value={bkashTrxId}
            onChange={setBkashTrxId}
          />
          <p className="text-[10px] text-zinc-400 tracking-wide mt-1 leading-relaxed">
            Send the exact order amount to the bKash number above, then enter
            your TRX ID here.
          </p>
        </div>
      )}
    </section>
  );
}
