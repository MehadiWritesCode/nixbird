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

import { useState, useRef } from "react";
import Image from "next/image";

type Props = {
  images: string[];
  name: string;
};

export function ImageSwiper({ images, name }: Props) {
  const [idx, setIdx] = useState(0);
  const startX = useRef<number | null>(null);

  if (!images.length) {
    return <div className="aspect-[3/4] w-full bg-[#F5F5F5]" />;
  }

  const prev = () => setIdx((i) => (i - 1 + images.length) % images.length);
  const next = () => setIdx((i) => (i + 1) % images.length);

  const onTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (startX.current === null) return;
    const diff = startX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
    startX.current = null;
  };

  return (
    <div
      className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F5F5]"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <Image
        src={images[idx]}
        alt={`${name} ${idx + 1}`}
        fill
        className="object-cover transition-opacity duration-200"
        priority={idx === 0}
      />

      {images.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-0 top-0 h-full w-7 flex items-center justify-center bg-gradient-to-r from-black/10 to-transparent hover:from-black/20 transition-colors"
            aria-label="Previous image"
          >
            <span className="w-5 h-5 bg-white/90 flex items-center justify-center">
              <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
                <path
                  d="M6 1L1 6L6 11"
                  stroke="black"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>

          <button
            onClick={next}
            className="absolute right-0 top-0 h-full w-7 flex items-center justify-center bg-gradient-to-l from-black/10 to-transparent hover:from-black/20 transition-colors"
            aria-label="Next image"
          >
            <span className="w-5 h-5 bg-white/90 flex items-center justify-center">
              <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
                <path
                  d="M2 1L7 6L2 11"
                  stroke="black"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>

          <span className="absolute top-2 right-2 text-[9px] bg-black/40 text-white px-1.5 py-0.5 font-medium tracking-wide">
            {idx + 1}/{images.length}
          </span>

          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`h-1 rounded-full transition-all duration-200 ${
                  i === idx ? "bg-black w-3" : "bg-black/30 w-1"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
