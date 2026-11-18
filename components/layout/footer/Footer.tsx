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

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const cols = [
  {
    heading: "Shop",
    links: [
      { label: "Clothing", href: "/clothing" },
      { label: "Shoes", href: "/shoes" },
      { label: "Watches", href: "/watches" },
      { label: "Perfume", href: "/perfume" },
      { label: "New Arrivals", href: "/new-arrivals" },
    ],
  },
  {
    heading: "Explore",
    links: [
      { label: "Outfit Builder", href: "/outfit-builder" },
      { label: "Compare", href: "/compare" },
      { label: "Shop All", href: "/shop" },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "Shipping", href: "/shipping" },
      { label: "Returns", href: "/returns" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    heading: "Follow",
    links: [
      {
        label: "Instagram",
        href: "https://instagram.com/nixbird",
        external: true,
      },
      {
        label: "Facebook",
        href: "https://facebook.com/nixbird",
        external: true,
      },
      { label: "TikTok", href: "https://tiktok.com/@nixbird", external: true },
    ],
  },
];

type ColType = (typeof cols)[number];

function AccordionCol({ col }: { col: ColType }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between py-5 text-left group"
        aria-expanded={open}
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <span className="text-[9px] tracking-[0.34em] uppercase text-white font-sans transition-colors duration-200">
          {col.heading}
        </span>
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="text-white/60 group-hover:text-white font-sans text-[18px] leading-none inline-block"
        >
          +
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.25, ease: "easeOut" },
            }}
            className="overflow-hidden"
          >
            <ul className="pb-6">
              {col.links.map((l, i) => (
                <motion.li
                  key={l.label}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: i * 0.05,
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  className="border-b border-white/[0.08]"
                >
                  <Link
                    href={l.href}
                    {...("external" in l && l.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    style={{ WebkitTapHighlightColor: "transparent" }}
                    className="flex items-center justify-between py-[10px] text-[12px] tracking-[0.06em] text-white/80 font-sans transition-all duration-150 active:text-white active:scale-[0.98] group/link"
                  >
                    <span>{l.label}</span>
                    <span className="text-white/80 group-hover/link:text-white text-[11px] transition-colors duration-200">
                      →
                    </span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <footer className="bg-[#0f0f0f]">
      {/* ── Newsletter strip ── */}
      <div>
        <div className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-20 py-7">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="space-y-2">
              <p className="text-[10px] tracking-[0.32em] uppercase text-white/35">
                Private Newsletter
              </p>
              <p
                className="font-light text-white/90 leading-snug"
                style={{ fontSize: "clamp(22px, 2.4vw, 30px)" }}
              >
                New arrivals & exclusive drops.
              </p>
            </div>

            <div className="lg:w-[440px] flex-shrink-0">
              {submitted ? (
                <div className="newsletter-confirmed py-1">
                  <p className="text-[10px] tracking-[0.30em] uppercase text-white/30 font-sans mb-2">
                    Not yet available
                  </p>
                  <p
                    className="font-light leading-snug text-white/60"
                    style={{ fontSize: "clamp(17px, 1.6vw, 22px)" }}
                  >
                    We&rsquo;ll open the list when the time is right.
                    <br />
                    <span className="text-white/35">
                      Until then — keep watching.
                    </span>
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col sm:flex-row items-stretch sm:items-end gap-0"
                >
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    required
                    className="flex-1 bg-transparent border-b border-white/20 pb-3 pt-1 text-[12px] tracking-wide text-white placeholder-white/55 focus:outline-none focus:border-white/50 transition-colors duration-300 font-sans"
                  />
                  <button
                    type="submit"
                    className="sm:ml-8 mt-4 sm:mt-0 text-[10px] tracking-[0.28em] uppercase text-white hover:text-white pb-3 transition-colors duration-300 font-sans whitespace-nowrap"
                  >
                    Subscribe →
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Link columns ── */}
      <div className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-20 lg:py-16">
        {/* Mobile accordion */}
        <div className="lg:hidden divide-y divide-white/[0.07] pb-8">
          {cols.map((col) => (
            <AccordionCol key={col.heading} col={col} />
          ))}
        </div>

        {/* Desktop grid */}
        <div className="hidden lg:grid grid-cols-4 gap-x-8 gap-y-14">
          {cols.map((col) => (
            <div key={col.heading}>
              <p className="text-[9px] tracking-[0.34em] uppercase text-white/25 mb-7 font-sans">
                {col.heading}
              </p>
              <ul className="space-y-[13px]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      {...("external" in l && l.external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="text-[12px] tracking-[0.06em] text-white/80 font-sans relative group/link inline-block"
                    >
                      <span className="transition-transform duration-200 group-hover/link:-translate-y-[2px] inline-block">
                        {l.label}
                      </span>
                      <span className="absolute left-0 -bottom-px h-px w-0 bg-white/60 group-hover/link:w-full transition-all duration-300 ease-out" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* ── Giant wordmark ── */}
      <div className="w-full overflow-hidden pb-2">
        <Link
          href="/"
          className="block font-[family-name:var(--font-cormorant)] font-normal text-white select-none whitespace-nowrap leading-[0.82] text-center lg:text-left"
          style={{
            fontSize: "clamp(72px, 17.5vw, 260px)",
            paddingLeft: "clamp(0px, 0.025em, 0.025em)",
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
          }}
        >
          Nixbird
        </Link>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-white/10">
        <div className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-20 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-[10px] tracking-[0.2em] uppercase text-white/70 font-sans">
            © {new Date().getFullYear()} Nixbird — Dhaka, Bangladesh
          </p>
          <div className="flex gap-7">
            {["Privacy", "Terms"].map((item) => (
              <Link
                key={item}
                href={`/${item.toLowerCase()}`}
                className="text-[10px] tracking-[0.2em] uppercase text-white/70 hover:text-white/60 transition-colors duration-200 font-sans"
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .newsletter-confirmed {
          animation: fadeSlideIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes fadeSlideIn {
          from {
            opacity: 0;
            transform: translateY(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </footer>
  );
}
