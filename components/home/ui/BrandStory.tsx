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
import { useEffect, useState, useRef } from "react";

const slides = [
  { src: "/brand-story1.jpg", caption: "Atelier — Dhaka" },
  { src: "/brand-story2.jpg", caption: "Materials" },
  { src: "/brand-story3.jpg", caption: "Construction" },
  { src: "/brand-story4.jpg", caption: "Lookbook 2024" },
];

export default function BrandStory() {
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = (index: number) => {
    if (transitioning || index === current) return;
    setPrev(current);
    setTransitioning(true);
    setCurrent(index);
    setTimeout(() => {
      setPrev(null);
      setTransitioning(false);
    }, 1200);
  };

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCurrent((c) => {
        const next = (c + 1) % slides.length;
        setPrev(c);
        setTransitioning(true);
        setTimeout(() => {
          setPrev(null);
          setTransitioning(false);
        }, 1200);
        return next;
      });
    }, 4500);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <section className="bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:min-h-[640px]">
        {/* ── Left: Image Carousel ── */}
        <div className="relative overflow-hidden bg-stone-200 w-full min-h-[92vw] sm:min-h-[520px] lg:min-h-[640px]">
          {/* Slides */}
          {slides.map((slide, i) => (
            <div
              key={slide.src}
              style={{ transition: "opacity 1.2s cubic-bezier(0.4,0,0.2,1)" }}
              className={`absolute inset-0 ${current === i ? "opacity-100" : "opacity-0"}`}
            >
              <Image
                src={slide.src}
                alt={`Nixbird ${slide.caption}`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority={i === 0}
                className="object-cover w-full h-full"
                style={{
                  filter: "grayscale(15%) contrast(1.04) brightness(0.97)",
                  animation:
                    current === i ? "kenburns 5s ease-out forwards" : "none",
                }}
              />
            </div>
          ))}

          {/* Ken Burns keyframe */}
          <style>{`
            @keyframes kenburns {
              0%   { transform: scale(1.06) translate(0%,0%); }
              100% { transform: scale(1.0)  translate(-1%,-0.5%); }
            }
          `}</style>

          {/* Vignette */}
          <div
            className="absolute inset-0 pointer-events-none z-[2]"
            style={{
              background:
                "linear-gradient(to top, rgba(20,17,14,0.55) 0%, transparent 45%), linear-gradient(to right, rgba(20,17,14,0.15) 0%, transparent 30%)",
            }}
          />

          {/* Counter */}
          <div className="absolute bottom-5 left-5 sm:bottom-7 sm:left-7 lg:bottom-9 lg:left-10 z-[3] flex items-center gap-3">
            <span className="text-[10px] font-light tracking-[0.2em] text-white/90">
              {String(current + 1).padStart(2, "0")} /{" "}
              {String(slides.length).padStart(2, "0")}
            </span>
            <div className="relative h-px w-10 sm:w-14 lg:w-16 bg-white/25 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-white/85 transition-[width] duration-700"
                style={{ width: `${((current + 1) / slides.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Caption — sm+ */}
          <span className="hidden sm:block absolute bottom-5 right-5 sm:bottom-7 sm:right-7 lg:bottom-9 lg:right-9 z-[3] text-[7px] tracking-[0.28em] uppercase text-white/50 font-light">
            {slides[current].caption}
          </span>

          {/* Vertical nav */}
          <div className="absolute top-1/2 right-0 -translate-y-1/2 z-[3] flex flex-col gap-2.5 pr-3 lg:pr-4">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className="flex items-center justify-center w-6 h-6 bg-transparent border-0 cursor-pointer p-0 group"
              >
                <span
                  className={[
                    "block h-px transition-all duration-400",
                    current === i
                      ? "w-[18px] lg:w-[22px] bg-white/90"
                      : "w-[10px] lg:w-[14px] bg-white/35 group-hover:w-[18px] group-hover:bg-white/90",
                  ].join(" ")}
                />
              </button>
            ))}
          </div>
        </div>

        {/* ── Right: Story ── */}
        <div className="relative bg-white flex flex-col justify-center px-6 py-11 sm:px-12 sm:py-14 lg:px-[72px] lg:py-20">
          {/* Roman numeral — desktop only */}
          <span className="hidden lg:block absolute top-9 right-10 text-[10px] tracking-[0.2em] text-stone-300 font-light">
            I — Origin
          </span>

          {/* Eyebrow */}
          <p className="flex items-center gap-3 text-[7.5px] tracking-[0.32em] uppercase text-stone-400 font-normal mb-6">
            Est. 2024 — Dhaka, Bangladesh
            <span className="block w-5 h-px bg-stone-300" />
          </p>

          {/* Headline */}
          <h2 className="text-[clamp(32px,8.5vw,52px)] font-light leading-[1.12] tracking-[-0.01em] text-stone-900 mb-7">
            Where every detail
            <br />
            <em className="not-italic italic text-stone-600">takes flight.</em>
          </h2>

          {/* Rule */}
          <div
            className="w-full h-px mb-7"
            style={{
              background: "linear-gradient(to right, #d1d5db, transparent)",
            }}
          />

          {/* Body */}
          <p className="text-[12px] font-light leading-[1.95] tracking-[0.02em] text-stone-500 mb-3">
            Nixbird was born from a simple conviction — that the things we
            choose to surround ourselves with should be deliberately made,
            quietly purposeful, and worth keeping forever.
          </p>
          <p className="text-[12px] font-light leading-[1.95] tracking-[0.02em] text-stone-500">
            No trends. No noise. Only what belongs — honest materials, fair
            construction, and a commitment to lasting quality over fleeting
            fashion.
          </p>

          {/* CTA */}
          <Link
            href="/about"
            className="group relative inline-flex items-center gap-2.5 mt-7 pb-1 text-[8px] tracking-[0.3em] uppercase text-stone-900 font-normal no-underline w-fit"
          >
            Read our story
            <span className="transition-transform duration-300 group-hover:translate-x-1 text-[10px]">
              →
            </span>
            <span className="absolute bottom-0 left-0 h-px bg-stone-900 w-full origin-left transition-transform duration-500 scale-x-[0.35] group-hover:scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
}
