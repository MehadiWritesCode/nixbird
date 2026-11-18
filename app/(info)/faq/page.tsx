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

// app/faq/page.tsx
"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";

const FAQS = [
  {
    category: "Orders",
    items: [
      {
        q: "How do I place an order?",
        a: "Browse our collection, select your size, and add to cart. Proceed to checkout and complete your payment via bKash, Nagad, card, or cash on delivery.",
      },
      {
        q: "Can I modify or cancel my order after placing it?",
        a: "You can cancel or modify your order within 2 hours of placing it. After that, the order goes into processing and cannot be changed. Contact us immediately on WhatsApp.",
      },
      {
        q: "How will I know my order is confirmed?",
        a: "You'll receive a confirmation message on your phone number and email (if provided) once your order is successfully placed.",
      },
    ],
  },
  {
    category: "Shipping",
    items: [
      {
        q: "How long does delivery take?",
        a: "Dhaka city orders arrive in 1–2 business days. Outside Dhaka takes 3–5 business days. Remote areas may take up to 7 business days.",
      },
      {
        q: "Is there free delivery?",
        a: "Yes! Orders above ৳2,000 get free delivery within Dhaka and most areas outside Dhaka. Remote area threshold is ৳3,000.",
      },
      {
        q: "Can I track my order?",
        a: "Yes. Once dispatched, you'll receive a tracking number. You can also use our Track Order page with your order ID and phone number.",
      },
    ],
  },
  {
    category: "Returns & Exchanges",
    items: [
      {
        q: "What is your return policy?",
        a: "We accept returns within 7 days of delivery for unworn, unwashed items with original tags attached. Final sale items cannot be returned.",
      },
      {
        q: "Do you offer exchanges?",
        a: "Yes, we offer size and colour exchanges within 7 days. Contact us on WhatsApp or email to initiate an exchange.",
      },
      {
        q: "Do you offer cash refunds?",
        a: "We currently offer store credit or exchanges instead of cash refunds. Store credit can be used on any future purchase.",
      },
    ],
  },
  {
    category: "Sizing",
    items: [
      {
        q: "How do I find my size?",
        a: "Check our Size Guide page for detailed measurements. If you're between sizes, we recommend sizing up for a more comfortable fit.",
      },
      {
        q: "Do your clothes run true to size?",
        a: "Our garments are sized to standard Bangladeshi measurements. We recommend checking the size chart before ordering as different styles may fit differently.",
      },
    ],
  },
  {
    category: "Payments",
    items: [
      {
        q: "What payment methods do you accept?",
        a: "We accept Cash on Delivery (COD), bKash, Nagad, and major debit/credit cards.",
      },
      {
        q: "Is online payment secure?",
        a: "Yes. All card transactions are processed through a secure payment gateway with SSL encryption.",
      },
      {
        q: "Can I pay on delivery?",
        a: "Yes, Cash on Delivery is available nationwide. Please have the exact amount ready when your order arrives.",
      },
    ],
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-stone-100">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between py-4 text-left gap-4 group"
      >
        <span className="text-[13px] font-light text-stone-700 group-hover:text-stone-900 transition-colors leading-[1.6]">
          {q}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-stone-300 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          strokeWidth={1.5}
        />
      </button>
      {open && (
        <p className="text-[13px] font-light leading-[1.9] text-stone-500 pb-5 pr-8">
          {a}
        </p>
      )}
    </div>
  );
}

export default function FAQPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <div className="border-b border-stone-100 px-5 lg:px-16 py-14">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[#c4a882] mb-3">
          Got questions?
        </p>
        <h1
          className="text-5xl font-light text-stone-900 tracking-wide"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Frequently Asked Questions
        </h1>
      </div>

      <div className="px-5 lg:px-16 py-14 max-w-3xl">
        <div className="flex flex-col gap-12">
          {FAQS.map((section) => (
            <section key={section.category}>
              <h2
                className="text-2xl font-light text-stone-800 mb-4 tracking-wide"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                {section.category}
              </h2>
              <div>
                {section.items.map((item) => (
                  <FAQItem key={item.q} q={item.q} a={item.a} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="border border-stone-100 p-6 bg-stone-50 mt-14">
          <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 mb-2">
            Still have questions?
          </p>
          <p className="text-[13px] font-light leading-[1.8] text-stone-500">
            Reach us on{" "}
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
            . We typically respond within a few hours.
          </p>
        </div>
      </div>
    </main>
  );
}
