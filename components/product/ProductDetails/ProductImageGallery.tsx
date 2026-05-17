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

  // Keep active thumbnail scrolled into view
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
      <div
        className="w-full bg-neutral-50 flex items-center justify-center"
        style={{ height: "clamp(320px, 52vw, 640px)" }}
      >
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
  const Mobile = (
    <div
      className="lg:hidden relative"
      style={{ height: "100svh", maxHeight: 560 }}
    >
      {/* Full-bleed swipe slider */}
      <div
        ref={sliderRef}
        className="relative w-full h-full overflow-hidden select-none bg-neutral-50"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onClick={onZoomOpen}
      >
        <div
          className="flex h-full will-change-transform"
          style={{
            transform: sliderWidth
              ? `translateX(${selectedImage * -sliderWidth}px)`
              : "translateX(0)",
            transition: "transform 0.46s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {images.map((img, i) => (
            <div
              key={i}
              className="relative h-full flex-shrink-0"
              style={{ width: sliderWidth ? `${sliderWidth}px` : "100%" }}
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

        {/* Counter badge — top right */}
        <div
          className="absolute top-3 right-3 z-20 bg-white/70 backdrop-blur-sm px-2.5 py-1"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          <span className="text-[11px] tracking-widest text-neutral-700 tabular-nums">
            {String(selectedImage + 1).padStart(2, "0")}
            <span className="mx-1 text-neutral-300">/</span>
            {String(images.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Pill dots — bottom center */}
      {images.length > 1 && (
        <div className="absolute bottom-0 inset-x-0 z-20 pb-5 flex justify-center items-center gap-[5px]">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={(e) => {
                e.stopPropagation();
                go(i);
              }}
              aria-label={`Image ${i + 1}`}
              style={{ padding: "6px 4px" }}
            >
              <span
                className="block rounded-full transition-all duration-500"
                style={{
                  width: i === selectedImage ? 20 : 5,
                  height: 5,
                  background: i === selectedImage ? "#111" : "rgba(0,0,0,0.22)",
                }}
              />
            </button>
          ))}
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
      {/* Thumbnail strip */}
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
                  style={{
                    transition: "transform 0.5s ease",
                  }}
                  sizes="68px"
                />
                {/* Active indicator: left 2px line */}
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

          {/* Prev / Next arrows */}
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
