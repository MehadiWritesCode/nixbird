"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

const images = [
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
  "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800",
  "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800",
];

export default function BrandStory() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <section className="bg-white border-t border-stone-200">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[580px]">
          {/* Left — Rotating Image */}
          <div className="relative overflow-hidden bg-stone-100 aspect-[4/5] lg:aspect-auto">
            {images.map((src, i) => (
              <Image
                key={src}
                src={src}
                alt={`Nixbird ${i + 1}`}
                fill
                className={`object-cover grayscale transition-opacity duration-1000 ${
                  current === i ? "opacity-100" : "opacity-0"
                }`}
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority={i === 0}
              />
            ))}

            {/* Dots */}
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-1 h-1 rounded-full transition-all duration-300 ${
                    current === i ? "bg-white w-4" : "bg-white/40"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right — Story */}
          <div className="flex flex-col justify-center px-8 lg:px-16 xl:px-20 py-16 lg:py-0">
            <p className="text-[9px] tracking-[0.3em] uppercase text-stone-400 mb-8">
              Est. 2024 — Dhaka, Bangladesh
            </p>

            <h2 className="text-[36px] lg:text-[44px] font-light text-stone-900 leading-[1.15] mb-8">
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

            <p className="text-[13px] font-light leading-[1.9] text-stone-500 mb-10">
              No trends. No noise. Only what belongs — honest materials, fair
              construction, and a commitment to lasting quality over fleeting
              fashion.
            </p>

            <Link
              href="/about"
              className="flex items-center gap-2 text-[10px] tracking-[0.18em] uppercase text-stone-800 border-b border-stone-300 pb-0.5 hover:border-stone-800 transition-colors w-fit group"
            >
              Read our story
              <span className="group-hover:translate-x-1 transition-transform duration-200">
                →
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
