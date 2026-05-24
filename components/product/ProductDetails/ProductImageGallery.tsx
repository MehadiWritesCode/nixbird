"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useCallback } from "react";

type Props = {
  images: string[];
  productName: string;
  selectedImage: number;
  isAutoPlaying: boolean;
  sliderWidth: number;
  sliderRef: React.RefObject<HTMLDivElement | null>;
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
  onTouchEnd: () => void;
  onZoomOpen: () => void;
  onPrev: () => void;
  onNext: () => void;
  onDotClick: (i: number) => void;
  pauseAutoPlay: () => void;
  resumeAutoPlay: () => void;
};

export default function ProductImageGallery({
  images,
  productName,
  selectedImage,
  isAutoPlaying,
  sliderWidth,
  sliderRef,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onZoomOpen,
  onPrev,
  onNext,
  onDotClick,
  pauseAutoPlay,
  resumeAutoPlay,
}: Props) {
  const thumbsRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = thumbsRef.current?.querySelector<HTMLButtonElement>(
      `[data-index="${selectedImage}"]`,
    );
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedImage]);

  const go = useCallback(
    (i: number) => {
      onDotClick(i);
      pauseAutoPlay();
      setTimeout(resumeAutoPlay, 8000);
    },
    [onDotClick, pauseAutoPlay, resumeAutoPlay],
  );

  // ── Empty state ──────────────────────────────────────────────
  if (images.length === 0) {
    return (
      <div className="w-full aspect-[3/4] bg-neutral-50 flex items-center justify-center">
        <span
          className="text-[11px] tracking-[0.5em] uppercase text-neutral-300"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Nixbird
        </span>
      </div>
    );
  }

  // ── MOBILE ───────────────────────────────────────────────────
  // aspect-[3/4] — same as product card, feels like Zara/COS
  const Mobile = (
    <div className="lg:hidden relative w-full">
      {/* Aspect-ratio wrapper — no fixed height */}
      <div className="relative w-full aspect-[3/4] overflow-hidden bg-neutral-50 select-none">
        {/* Swipe slider */}
        <div
          ref={sliderRef}
          className="absolute inset-0"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onClick={onZoomOpen}
        >
          <div
            className="flex h-full will-change-transform"
            style={{
              width: `${images.length * 100}%`,
              transform: `translateX(${(selectedImage / images.length) * -100}%)`,
              transition: "transform 0.46s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {images.map((img, i) => (
              <div
                key={i}
                className="relative h-full"
                style={{ width: `${100 / images.length}%` }}
              >
                <Image
                  src={img}
                  alt={`${productName} — view ${i + 1}`}
                  fill
                  className="object-cover object-top"
                  priority={i === 0}
                  sizes="100vw"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Counter — top right, minimal */}
        {images.length > 1 && (
          <div className="absolute top-3 right-3 z-20 pointer-events-none">
            <span
              className="text-[11px] tracking-[0.18em] text-white tabular-nums"
              style={{
                fontFamily: "var(--font-cormorant)",
                textShadow: "0 1px 4px rgba(0,0,0,0.35)",
              }}
            >
              {selectedImage + 1}
              <span className="mx-1 opacity-60">/</span>
              {images.length}
            </span>
          </div>
        )}

        {/* Progress line */}
        {images.length > 1 && (
          <div className="absolute bottom-0 inset-x-0 z-20 h-[1px] bg-black/20 pointer-events-none">
            <span
              className="absolute left-0 top-0 h-full bg-black transition-all duration-500 ease-out"
              style={{
                width: `${((selectedImage + 1) / images.length) * 100}%`,
              }}
            />
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div
          className="flex gap-1.5 mt-1.5 overflow-x-auto px-4"
          style={{ scrollbarWidth: "none" }}
        >
          {images.map((img, i) => {
            const active = i === selectedImage;
            return (
              <button
                key={i}
                onClick={() => go(i)}
                aria-label={`View image ${i + 1}`}
                className="relative flex-shrink-0 overflow-hidden focus:outline-none transition-opacity duration-300"
                style={{
                  width: 56,
                  height: 72,
                  opacity: active ? 1 : 0.45,
                  background: "#f5f5f4",
                }}
              >
                <Image
                  src={img}
                  alt={`${productName} thumbnail ${i + 1}`}
                  fill
                  className="object-cover object-top"
                  sizes="56px"
                />
                {/* Active: bottom border line */}
                <span
                  className="absolute bottom-0 inset-x-0 h-[2px] transition-all duration-300"
                  style={{ background: active ? "#111" : "transparent" }}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  // ── DESKTOP ──────────────────────────────────────────────────
  const Desktop = (
    <div
      className="hidden lg:grid"
      style={{
        gridTemplateColumns: images.length > 1 ? "68px 1fr" : "1fr",
        gap: 10,
      }}
      onMouseEnter={() => {
        setEntered(true);
        pauseAutoPlay();
      }}
      onMouseLeave={() => {
        setEntered(false);
        resumeAutoPlay();
      }}
    >
      {/* Thumbnail strip — left */}
      {images.length > 1 && (
        <div
          ref={thumbsRef}
          className="flex flex-col gap-1.5 overflow-y-auto"
          style={{ maxHeight: 640, scrollbarWidth: "none" }}
        >
          {images.map((img, i) => {
            const active = i === selectedImage;
            return (
              <button
                key={i}
                data-index={i}
                onClick={() => go(i)}
                aria-label={`View image ${i + 1}`}
                className="relative flex-shrink-0 overflow-hidden focus:outline-none"
                style={{
                  width: 68,
                  height: 86,
                  background: "#f5f5f4",
                  opacity: active ? 1 : 0.42,
                  transition: "opacity 0.3s ease",
                }}
              >
                <Image
                  src={img}
                  alt={`${productName} thumbnail ${i + 1}`}
                  fill
                  className="object-cover object-top"
                  sizes="68px"
                />
                <span
                  className="absolute left-0 inset-y-0 w-[2px] transition-all duration-300"
                  style={{ background: active ? "#111" : "transparent" }}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Main image */}
      <div className="relative flex flex-col gap-2">
        <div
          className="relative overflow-hidden cursor-crosshair bg-neutral-50"
          style={{ height: 640 }}
          onClick={onZoomOpen}
        >
          {images.map((img, i) => (
            <div
              key={i}
              className="absolute inset-0"
              style={{
                opacity: i === selectedImage ? 1 : 0,
                zIndex: i === selectedImage ? 10 : 0,
                transition: "opacity 0.55s ease",
              }}
            >
              <Image
                src={img}
                alt={`${productName} — ${i + 1}`}
                fill
                className="object-cover object-top"
                priority={i === 0}
                sizes="(max-width: 1400px) 55vw, 700px"
                draggable={false}
              />
            </div>
          ))}

          {/* Counter — top left */}
          <div
            className="absolute top-3 left-3 z-20 select-none"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            <span className="text-[11px] tracking-[0.22em] text-neutral-400 tabular-nums">
              {String(selectedImage + 1).padStart(2, "0")}
              <span className="mx-1 text-neutral-300">/</span>
              {String(images.length).padStart(2, "0")}
            </span>
          </div>

          {/* Zoom chip — bottom right */}
          <div
            className="text-black absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-white/85 backdrop-blur-sm px-2.5 py-1.5 pointer-events-none transition-opacity duration-300"
            style={{ opacity: entered ? 1 : 0 }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="11" cy="11" r="8" />
              <line
                x1="21"
                y1="21"
                x2="16.65"
                y2="16.65"
                strokeLinecap="round"
              />
              <line x1="11" y1="8" x2="11" y2="14" strokeLinecap="round" />
              <line x1="8" y1="11" x2="14" y2="11" strokeLinecap="round" />
            </svg>
            <span className="text-[9px] tracking-[0.2em] uppercase text-black font-serif">
              Zoom
            </span>
          </div>

          {/* Prev / Next */}
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPrev();
                }}
                aria-label="Previous image"
                className="absolute text-black left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-white border border-neutral-200 flex items-center justify-center hover:border-neutral-500 transition-all duration-200 focus:outline-none"
                style={{
                  opacity: entered ? 1 : 0,
                  transition: "opacity 0.25s, border-color 0.2s",
                }}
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
                  onNext();
                }}
                aria-label="Next image"
                className="absolute text-black right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-white border border-neutral-200 flex items-center justify-center hover:border-neutral-500 transition-all duration-200 focus:outline-none"
                style={{
                  opacity: entered ? 1 : 0,
                  transition: "opacity 0.25s, border-color 0.2s",
                }}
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

        {/* Progress line */}
        {images.length > 1 && (
          <div className="h-px w-full bg-neutral-200 relative overflow-hidden">
            <span
              className="absolute left-0 top-0 h-full bg-neutral-900 transition-all duration-500 ease-out"
              style={{
                width: `${((selectedImage + 1) / images.length) * 100}%`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {Mobile}
      {Desktop}
    </>
  );
}
