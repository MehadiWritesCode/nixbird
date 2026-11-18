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

// app/about/page.tsx
"use client";

import Image from "next/image";
import Link from "next/link";

const VALUES = [
  {
    label: "Honest Materials",
    desc: "We source fabrics that feel good and last — no fast fashion shortcuts.",
  },
  {
    label: "Fair Construction",
    desc: "Every piece is made with care by skilled hands in Dhaka.",
  },
  {
    label: "Quiet Purpose",
    desc: "Design that serves the wearer, not the trend cycle.",
  },
  {
    label: "Built to Last",
    desc: "We make clothes you keep for years, not seasons.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <div className="border-b border-stone-100 px-5 lg:px-16 py-14">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[#c4a882] mb-3">
          Est. 2024 — Dhaka, Bangladesh
        </p>
        <h1
          className="text-5xl font-light text-stone-900 tracking-wide"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          About Nixbird
        </h1>
      </div>

      {/* Story Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[520px]">
        <div className="relative bg-stone-100 aspect-[4/3] lg:aspect-auto overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800"
            alt="Nixbird"
            fill
            className="object-cover grayscale"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        <div className="flex flex-col justify-center px-8 lg:px-16 xl:px-20 py-16">
          <p className="text-[10px] tracking-[0.22em] uppercase text-[#c4a882] mb-6">
            Our Story
          </p>
          <h2
            className="text-[36px] font-light text-stone-900 leading-[1.2] mb-8"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Where every detail
            <br />
            <em>takes flight.</em>
          </h2>
          <div className="w-8 h-px bg-stone-300 mb-8" />
          <p className="text-[13px] font-light leading-[1.9] text-stone-500 mb-5">
            Nixbird was born from a simple conviction — that the things we
            choose to surround ourselves with should be deliberately made,
            quietly purposeful, and worth keeping forever.
          </p>
          <p className="text-[13px] font-light leading-[1.9] text-stone-500">
            No trends. No noise. Only what belongs — honest materials, fair
            construction, and a commitment to lasting quality over fleeting
            fashion.
          </p>
        </div>
      </div>

      {/* Values */}
      <div className="px-5 lg:px-16 py-16 border-t border-stone-100">
        <p className="text-[10px] tracking-[0.22em] uppercase text-stone-400 mb-10">
          What we stand for
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {VALUES.map((v) => (
            <div key={v.label} className="flex gap-4">
              <div className="w-px bg-stone-200 shrink-0 mt-1" />
              <div>
                <p className="text-[11px] tracking-[0.14em] uppercase text-stone-800 font-medium mb-2">
                  {v.label}
                </p>
                <p className="text-[13px] font-light leading-[1.8] text-stone-500">
                  {v.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="border-t border-stone-100 px-5 lg:px-16 py-14 bg-stone-50">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: "2024", label: "Founded" },
            { value: "100+", label: "Products" },
            { value: "Dhaka", label: "Made in" },
            { value: "7-day", label: "Easy Returns" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p
                className="text-4xl font-light text-stone-800 mb-1"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                {stat.value}
              </p>
              <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="px-5 lg:px-16 py-16 border-t border-stone-100 text-center">
        <p
          className="text-3xl font-light text-stone-800 mb-4"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Ready to find your fit?
        </p>
        <Link
          href="/men"
          className="inline-flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-stone-800 border-b border-stone-300 hover:border-stone-800 transition-colors pb-0.5 group"
        >
          Shop the collection
          <span className="group-hover:translate-x-1 transition-transform duration-200">
            →
          </span>
        </Link>
      </div>
    </main>
  );
}
