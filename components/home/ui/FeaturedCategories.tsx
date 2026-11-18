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
import Image from "next/image";
import { useState } from "react";
import { DepartmentWithCategories } from "@/app/(shop)/layout";

// ✅ Default fallback images per department slug
// Add/change these as you add real images
const DEPT_IMAGES: Record<string, string> = {
  clothing: "/categories/clothing.jpg",
  shoes: "/categories/shoes.jpg",
  watches: "/categories/watches.jpg",
  perfume: "/categories/perfume.jpg",
};

const DEPT_SUBTITLES: Record<string, string> = {
  clothing: "Refined essentials",
  shoes: "Step with intention",
  watches: "Measured precision",
  perfume: "Leave a trace",
};

// Roman numerals for up to 10 departments
const ROMANS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

type Props = {
  departments: DepartmentWithCategories[];
};

export default function FeaturedCategories({ departments }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);

  if (!departments.length) return null;

  return (
    <>
      <style>{`
        @keyframes revealUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .gender-reveal { animation: revealUp 0.32s cubic-bezier(0.4,0,0.2,1) forwards; }
      `}</style>

      {/* ── Section Header ── */}
      <div className="bg-white px-5 pt-10 pb-10 lg:px-12 lg:pt-14 lg:pb-10 flex items-center gap-5">
        <p className="text-[9px] tracking-[0.38em] uppercase text-stone-900 font-normal shrink-0">
          The Collection
        </p>
        <div className="flex-1 h-px bg-stone-100" />
      </div>

      {/* ══════════════════════════════════════
          MOBILE — stacked full width
      ══════════════════════════════════════ */}
      <section className="lg:hidden flex flex-col gap-[2px] pb-5 bg-stone-200">
        {departments.map((dept, i) => {
          const isOpen = hovered === dept.slug;
          const image = DEPT_IMAGES[dept.slug] ?? "/categories/default.jpg";
          const sub = DEPT_SUBTITLES[dept.slug] ?? dept.name;
          const roman = ROMANS[i] ?? String(i + 1);

          return (
            <div
              key={dept.slug}
              className="relative overflow-hidden bg-stone-900 w-full"
              style={{ aspectRatio: "4/5" }}
              onClick={() => setHovered(isOpen ? null : dept.slug)}
            >
              <Image
                src={image}
                alt={dept.name}
                fill
                sizes="100vw"
                className="object-cover w-full h-full"
                style={{
                  transform: isOpen ? "scale(1.06)" : "scale(1.0)",
                  transition: "transform 0.6s cubic-bezier(0.4,0,0.2,1)",
                  filter: "grayscale(12%) brightness(0.92)",
                }}
              />

              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(6,5,4,0.88) 0%, rgba(6,5,4,0.22) 45%, transparent 100%)",
                }}
              />

              <span className="absolute top-4 left-4 text-[7px] tracking-[0.3em] text-white/20 font-light">
                {roman}
              </span>

              {/* Default state */}
              <div
                className="absolute bottom-0 left-0 right-0 px-5 pb-6"
                style={{
                  opacity: isOpen ? 0 : 1,
                  transform: isOpen ? "translateY(8px)" : "translateY(0)",
                  transition: "opacity 0.25s ease, transform 0.25s ease",
                  pointerEvents: isOpen ? "none" : "auto",
                }}
              >
                <p className="text-[7px] tracking-[0.3em] uppercase text-white/35 font-light mb-2">
                  {sub}
                </p>
                <h3 className="text-[26px] font-light tracking-[0.01em] text-white leading-none">
                  {dept.name}
                </h3>
                <div className="mt-3 h-px w-6 bg-white/25" />
                <p className="text-[6px] tracking-[0.22em] uppercase text-white/15 font-light mt-3">
                  Tap to explore
                </p>
              </div>

              {/* Tapped — Men/Women */}
              {isOpen && (
                <div className="gender-reveal absolute inset-0 flex flex-col justify-end px-5 pb-6">
                  <p className="text-[7px] tracking-[0.3em] uppercase text-white/35 font-light mb-5">
                    {dept.name}
                  </p>
                  <div className="flex flex-col gap-2">
                    {(["men", "women"] as const).map((gender) => (
                      <Link
                        key={gender}
                        href={`/${dept.slug}/${gender}`}
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center justify-between border border-white/15 px-4 py-3.5 active:bg-white/8 transition-colors duration-200"
                      >
                        <span className="text-[9px] tracking-[0.22em] uppercase text-white font-light">
                          {gender === "men" ? "Men's" : "Women's"}
                        </span>
                        <span className="text-white/30 text-[11px]">→</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* ══════════════════════════════════════
          DESKTOP — full-bleed equal columns
      ══════════════════════════════════════ */}
      <section
        className="hidden lg:grid w-full bg-white pb-7"
        style={{
          // ✅ Columns adjust automatically to however many departments exist
          gridTemplateColumns: `repeat(${departments.length}, 1fr)`,
          height: "75vh",
          minHeight: "520px",
          maxHeight: "780px",
        }}
      >
        {departments.map((dept, i) => {
          const isHovered = hovered === dept.slug;
          const image = DEPT_IMAGES[dept.slug] ?? "/categories/default.jpg";
          const sub = DEPT_SUBTITLES[dept.slug] ?? dept.name;
          const roman = ROMANS[i] ?? String(i + 1);

          return (
            <div
              key={dept.slug}
              className="relative overflow-hidden cursor-pointer group"
              onMouseEnter={() => setHovered(dept.slug)}
              onMouseLeave={() => setHovered(null)}
            >
              <Image
                src={image}
                alt={dept.name}
                fill
                sizes="25vw"
                className="object-cover w-full h-full"
                style={{
                  transform: isHovered ? "scale(1.07)" : "scale(1.0)",
                  filter: isHovered
                    ? "grayscale(0%) brightness(0.88)"
                    : "grayscale(18%) brightness(0.85)",
                  transition:
                    "transform 0.8s cubic-bezier(0.4,0,0.2,1), filter 0.6s ease",
                }}
              />

              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(6,5,4,0.82) 0%, rgba(6,5,4,0.1) 50%, transparent 100%)",
                  opacity: isHovered ? 1 : 0.9,
                  transition: "opacity 0.5s ease",
                }}
              />

              <div
                className="absolute inset-x-0 top-0 h-20 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to bottom, rgba(6,5,4,0.35) 0%, transparent 100%)",
                }}
              />

              <span className="absolute top-6 left-6 text-[7px] tracking-[0.32em] text-white/25 font-light">
                {roman}
              </span>

              {/* Vertical label */}
              <div
                className="absolute right-5 top-1/2 -translate-y-1/2"
                style={{
                  opacity: isHovered ? 0 : 0.18,
                  transition: "opacity 0.3s ease",
                  writingMode: "vertical-rl",
                  textOrientation: "mixed",
                }}
              >
                <span className="text-[7px] tracking-[0.35em] uppercase text-white font-light">
                  {dept.name}
                </span>
              </div>

              {/* Default label */}
              <div
                className="absolute bottom-0 left-0 right-0 p-8"
                style={{
                  opacity: isHovered ? 0 : 1,
                  transform: isHovered ? "translateY(6px)" : "translateY(0)",
                  transition: "opacity 0.3s ease, transform 0.3s ease",
                  pointerEvents: isHovered ? "none" : "auto",
                }}
              >
                <p className="text-[7px] tracking-[0.32em] uppercase text-white/38 font-light mb-2.5">
                  {sub}
                </p>
                <h3 className="text-[24px] font-light tracking-[0.02em] text-white leading-none">
                  {dept.name}
                </h3>
                <div className="mt-4 h-px w-7 bg-white/25" />
              </div>

              {/* Hover — Men/Women */}
              {isHovered && (
                <div className="gender-reveal absolute bottom-0 left-0 right-0 p-8">
                  <p className="text-[7px] tracking-[0.32em] uppercase text-white/38 font-light mb-5">
                    {dept.name}
                  </p>
                  <div className="flex flex-col gap-2">
                    {(["men", "women"] as const).map((gender) => (
                      <Link
                        key={gender}
                        href={`/${dept.slug}/${gender}`}
                        className="group/g flex items-center justify-between border border-white/12 px-4 py-3.5 hover:bg-white/8 hover:border-white/25 transition-all duration-300"
                      >
                        <span className="text-[9px] tracking-[0.24em] uppercase text-white font-light">
                          {gender === "men" ? "Men's" : "Women's"}
                        </span>
                        <span className="text-white/35 text-[11px] transition-transform duration-300 group-hover/g:translate-x-1">
                          →
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </>
  );
}
