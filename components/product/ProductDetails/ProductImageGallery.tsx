"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Props = {
  images: string[];
  productName: string;
  selectedImage: number;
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
  const prevIndexRef = useRef(selectedImage);
  const [direction, setDirection] = useState(0); // 1 = next, -1 = prev

  // direction track
  useEffect(() => {
    const prev = prevIndexRef.current;
    const curr = selectedImage;
    const n = images.length;
    if (prev === curr) return;

    // circular direction detection
    if (curr === 0 && prev === n - 1) setDirection(1);
    else if (curr === n - 1 && prev === 0) setDirection(-1);
    else setDirection(curr > prev ? 1 : -1);

    prevIndexRef.current = curr;
  }, [selectedImage, images.length]);

  useEffect(() => {
    const container = thumbsRef.current;
    const el = container?.querySelector<HTMLButtonElement>(
      `[data-index="${selectedImage}"]`,
    );
    if (!container || !el) return;

    const containerTop = container.scrollTop;
    const containerBottom = containerTop + container.clientHeight;
    const elTop = el.offsetTop;
    const elBottom = elTop + el.offsetHeight;

    if (elTop < containerTop) {
      container.scrollTo({ top: elTop, behavior: "smooth" });
    } else if (elBottom > containerBottom) {
      container.scrollTo({
        top: elBottom - container.clientHeight,
        behavior: "smooth",
      });
    }
  }, [selectedImage]);

  const go = useCallback(
    (i: number) => {
      onDotClick(i);
      pauseAutoPlay();
      setTimeout(resumeAutoPlay, 8000);
    },
    [onDotClick, pauseAutoPlay, resumeAutoPlay],
  );

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? "-100%" : "100%",
      opacity: 0,
    }),
  };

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
  const Mobile = (
    <div className="lg:hidden relative w-full">
      <div
        ref={sliderRef}
        className="relative w-full aspect-[3/4] overflow-hidden bg-neutral-50 select-none cursor-pointer"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onClick={onZoomOpen}
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={selectedImage}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.15 },
            }}
            className="absolute inset-0"
          >
            <Image
              src={images[selectedImage]}
              alt={`${productName} — view ${selectedImage + 1}`}
              fill
              className="object-cover object-top"
              priority={selectedImage === 0}
              sizes="100vw"
              draggable={false}
            />
          </motion.div>
        </AnimatePresence>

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

      <div className="relative flex flex-col gap-2">
        <div
          className="relative overflow-hidden cursor-crosshair bg-neutral-50"
          style={{ height: 640 }}
          onClick={onZoomOpen}
        >
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={selectedImage}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.15 },
              }}
              className="absolute inset-0"
            >
              <Image
                src={images[selectedImage]}
                alt={`${productName} — ${selectedImage + 1}`}
                fill
                className="object-cover object-top"
                priority={selectedImage === 0}
                sizes="(max-width: 1400px) 55vw, 700px"
                draggable={false}
              />
            </motion.div>
          </AnimatePresence>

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
