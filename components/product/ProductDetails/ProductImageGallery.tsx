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

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import ImageZoomModal from "../ui/ImageZoomModal";

type Props = {
  images: string[];
  productName: string;
};

type ThumbnailRowProps = {
  images: string[];
  current: number;
  vertical?: boolean;
  goTo: (i: number, dir: 1 | -1) => void;
};

function ThumbnailRow({
  images,
  current,
  vertical = false,
  goTo,
}: ThumbnailRowProps) {
  return (
    <>
      {images.map((src, i) => (
        <button
          key={i}
          data-idx={i}
          onClick={() => goTo(i, i > current ? 1 : -1)}
          aria-label={`Image ${i + 1}`}
          className="relative flex-shrink-0 overflow-hidden focus:outline-none"
          style={{
            width: vertical ? 68 : 56,
            height: vertical ? 86 : 72,
            opacity: i === current ? 1 : 0.4,
            transition: "opacity 0.25s",
            borderBottom:
              !vertical && i === current
                ? "2px solid #111"
                : !vertical
                  ? "2px solid transparent"
                  : undefined,
            borderLeft:
              vertical && i === current
                ? "2px solid #111"
                : vertical
                  ? "2px solid transparent"
                  : undefined,
          }}
        >
          <Image
            src={src}
            alt={`Thumb ${i + 1}`}
            fill
            className="object-cover object-top"
            sizes={vertical ? "68px" : "56px"}
          />
        </button>
      ))}
    </>
  );
}

export default function ProductImageGallery({ images, productName }: Props) {
  const [current, setCurrent] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);
  const touchStartX = useRef(0);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const n = images.length;

  const goTo = useCallback(
    (next: number, _dir?: 1 | -1) => {
      const idx = ((next % n) + n) % n;
      if (idx === current) return;
      setCurrent(idx);
    },
    [current, n],
  );

  const prev = useCallback(() => goTo(current - 1, -1), [current, goTo]);
  const next = useCallback(() => goTo(current + 1, 1), [current, goTo]);

  // Modal navigation
  const openZoom = useCallback((index: number) => {
    setZoomIndex(index);
    setIsZoomOpen(true);
  }, []);

  const zoomNext = useCallback(() => {
    setZoomIndex((i) => (i + 1) % n);
  }, [n]);

  const zoomPrev = useCallback(() => {
    setZoomIndex((i) => (i - 1 + n) % n);
  }, [n]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (isZoomOpen) return; // modal handles its own keys
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [prev, next, isZoomOpen]);

  useEffect(() => {
    const container = thumbsRef.current;
    const el = container?.querySelector<HTMLElement>(`[data-idx="${current}"]`);
    if (!container || !el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < container.scrollTop)
      container.scrollTo({ top, behavior: "smooth" });
    else if (bottom > container.scrollTop + container.clientHeight)
      container.scrollTo({
        top: bottom - container.clientHeight,
        behavior: "smooth",
      });
  }, [current]);

  if (n === 0) {
    return (
      <div className="w-full aspect-3/4 bg-neutral-50 flex items-center justify-center">
        <span className="text-[11px] tracking-[0.5em] uppercase text-neutral-300">
          No Image
        </span>
      </div>
    );
  }

  const slides = (sizes: string, clickable?: boolean) => (
    <div
      className="absolute inset-0 flex"
      style={{
        width: `${n * 100}%`,
        transform: `translateX(-${(current / n) * 100}%)`,
        transition: "transform 0.28s cubic-bezier(0.32, 0.72, 0, 1)",
        willChange: "transform",
      }}
    >
      {images.map((src, i) => (
        <div
          key={i}
          className={`relative flex-shrink-0 ${clickable ? "cursor-zoom-in" : ""}`}
          style={{ width: `${100 / n}%`, height: "100%" }}
          onClick={clickable ? () => openZoom(i) : undefined}
        >
          <Image
            src={src}
            alt={`${productName} — ${i + 1}`}
            fill
            className="object-cover object-top"
            priority={i === 0}
            sizes={sizes}
            draggable={false}
          />
        </div>
      ))}
    </div>
  );

  return (
    <>
      <div className="relative w-full">
        {/* ── MOBILE ─────────────────────────────────────────── */}
        <div className="lg:hidden">
          <div
            className="relative w-full aspect-3/4 overflow-hidden bg-neutral-50 select-none"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              const diff = touchStartX.current - e.changedTouches[0].clientX;
              if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
            }}
          >
            {/* clickable=true → mobile image click করলে zoom খুলবে */}
            {slides("100vw", true)}

            {n > 1 && (
              <span
                className="absolute top-3 left-3 z-10 text-[11px] tracking-[0.18em] text-white tabular-nums pointer-events-none"
                style={{ textShadow: "0 1px 4px rgba(0,0,0,0.4)" }}
              >
                {current + 1}
                <span className="mx-1 opacity-60">/</span>
                {n}
              </span>
            )}

            {n > 1 && (
              <div className="absolute bottom-0 inset-x-0 h-px bg-black/20 z-10 pointer-events-none">
                <span
                  className="absolute left-0 top-0 h-full bg-black transition-all duration-500"
                  style={{ width: `${((current + 1) / n) * 100}%` }}
                />
              </div>
            )}
          </div>

          {n > 1 && (
            <div
              className="flex gap-1.5 mt-2 overflow-x-auto px-1"
              style={{ scrollbarWidth: "none" }}
            >
              <ThumbnailRow images={images} current={current} goTo={goTo} />
            </div>
          )}
        </div>

        {/* ── DESKTOP ────────────────────────────────────────── */}
        <div
          className="hidden lg:grid gap-2.5"
          style={{ gridTemplateColumns: n > 1 ? "68px 1fr" : "1fr" }}
        >
          {n > 1 && (
            <div
              ref={thumbsRef}
              className="flex flex-col gap-1.5 overflow-y-auto"
              style={{ maxHeight: 640, scrollbarWidth: "none" }}
            >
              <ThumbnailRow
                images={images}
                current={current}
                vertical
                goTo={goTo}
              />
            </div>
          )}

          <div className="relative flex flex-col gap-2">
            <div
              className="relative overflow-hidden bg-neutral-50 group"
              style={{ height: 640 }}
            >
              {/* clickable=true → desktop image click করলে zoom খুলবে */}
              {slides("(max-width: 1400px) 55vw, 700px", true)}

              <span className="absolute top-3 left-3 z-10 text-[11px] tracking-[0.22em] text-neutral-400 tabular-nums pointer-events-none">
                {String(current + 1).padStart(2, "0")}
                <span className="mx-1 text-neutral-300">/</span>
                {String(n).padStart(2, "0")}
              </span>

              {n > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      prev();
                    }}
                    aria-label="Previous"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 text-black bg-white border border-neutral-200 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:border-neutral-500 transition-all duration-200 focus:outline-none"
                  >
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      next();
                    }}
                    aria-label="Next"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 text-black bg-white border border-neutral-200 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:border-neutral-500 transition-all duration-200 focus:outline-none"
                  >
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </>
              )}
            </div>

            {n > 1 && (
              <div className="h-px w-full bg-neutral-200 relative overflow-hidden">
                <span
                  className="absolute left-0 top-0 h-full bg-neutral-900 transition-all duration-500"
                  style={{ width: `${((current + 1) / n) * 100}%` }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── ZOOM MODAL ─────────────────────────────────────── */}
      {isZoomOpen && (
        <ImageZoomModal
          images={images}
          currentIndex={zoomIndex}
          productName={productName}
          onClose={() => setIsZoomOpen(false)}
          onNext={zoomNext}
          onPrev={zoomPrev}
          onThumbClick={(i) => setZoomIndex(i)}
        />
      )}
    </>
  );
}
