"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

type Props = {
  images: string[];
  productName: string;
  isWishlisted?: boolean;
  onWishlistToggle?: () => void;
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

const variants = {
  enter: (d: number) => ({ x: d === 1 ? "100%" : "-100%" }),
  center: { x: 0 },
  exit: (d: number) => ({ x: d === 1 ? "-28%" : "28%" }),
};

export default function ProductImageGallery({
  images,
  productName,
  isWishlisted = false,
  onWishlistToggle = () => {},
}: Props) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const touchStartX = useRef(0);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const n = images.length;

  const goTo = useCallback(
    (next: number, dir?: 1 | -1) => {
      const idx = ((next % n) + n) % n;
      if (idx === current) return;
      setDirection(dir ?? (idx > current ? 1 : -1));
      setCurrent(idx);
    },
    [current, n],
  );

  const prev = useCallback(() => goTo(current - 1, -1), [current, goTo]);
  const next = useCallback(() => goTo(current + 1, 1), [current, goTo]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [prev, next]);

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
          Nixbird
        </span>
      </div>
    );
  }

  const slides = (sizes: string) => (
    <AnimatePresence initial={false} custom={direction} mode="sync">
      <motion.div
        key={current}
        custom={direction}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{
          x: { type: "tween", ease: [0.32, 0.72, 0, 1], duration: 0.35 },
        }}
        className="absolute inset-0"
        style={{ zIndex: 1 }}
      >
        <Image
          src={images[current]}
          alt={`${productName} — ${current + 1}`}
          fill
          className="object-cover object-top"
          priority
          sizes={sizes}
          draggable={false}
        />
      </motion.div>
    </AnimatePresence>
  );

  return (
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
          {slides("100vw")}

          {n > 1 && (
            <span
              className="absolute top-3 right-3 z-10 text-[11px] tracking-[0.18em] text-white tabular-nums"
              style={{ textShadow: "0 1px 4px rgba(0,0,0,0.4)" }}
            >
              {current + 1}
              <span className="mx-1 opacity-60">/</span>
              {n}
            </span>
          )}

          {n > 1 && (
            <div className="absolute bottom-0 inset-x-0 h-px bg-black/20 z-10">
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
            {slides("(max-width: 1400px) 55vw, 700px")}

            <span className="absolute top-3 left-3 z-10 text-[11px] tracking-[0.22em] text-neutral-400 tabular-nums">
              {String(current + 1).padStart(2, "0")}
              <span className="mx-1 text-neutral-300">/</span>
              {String(n).padStart(2, "0")}
            </span>

            {n > 1 && (
              <>
                <button
                  onClick={prev}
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
                  onClick={next}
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

      {/* Wishlist */}
      <button
        onClick={onWishlistToggle}
        aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-white border border-black/10 transition-all duration-150 active:scale-90 z-20"
      >
        <Heart
          size={15}
          strokeWidth={1.5}
          className="text-black"
          fill={isWishlisted ? "currentColor" : "none"}
        />
      </button>
    </div>
  );
}
