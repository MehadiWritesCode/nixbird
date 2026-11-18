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

import { useRef, useState, useEffect, useCallback } from "react";
import ProductCard from "@/components/ui/shared/ProductCard";
import { Product } from "@/types/product";

const CARD_W = "clamp(180px, 24vw, 260px)";
const GAP = 12;

type ProductScrollStripProps = {
  title: string;
  items?: Product[];
};

export default function ProductScrollStrip({
  title,
  items = [],
}: ProductScrollStripProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [totalDots, setTotalDots] = useState(0);

  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftRef = useRef(0);
  const hasDragged = useRef(false);

  const itemCount = items?.length ?? 0;

  const updateDots = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth =
      el.querySelector<HTMLElement>("[data-card]")?.offsetWidth ?? 200;
    const visibleCards = Math.floor(el.clientWidth / (cardWidth + GAP));
    const total = Math.max(1, itemCount - visibleCards + 1);
    setTotalDots(total);
    const maxScroll = el.scrollWidth - el.clientWidth;
    const isAtEnd = el.scrollLeft >= maxScroll - 4;
    const current = isAtEnd
      ? total - 1
      : Math.round(el.scrollLeft / (cardWidth + GAP));
    setActiveIndex(Math.min(current, total - 1));
  }, [itemCount]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateDots();
    el.addEventListener("scroll", updateDots, { passive: true });
    const ro = new ResizeObserver(updateDots);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateDots);
      ro.disconnect();
    };
  }, [itemCount, updateDots]);

  if (itemCount === 0) return null;

  const onMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    hasDragged.current = false;
    startX.current = e.pageX - (trackRef.current?.offsetLeft ?? 0);
    scrollLeftRef.current = trackRef.current?.scrollLeft ?? 0;
    if (trackRef.current) trackRef.current.style.cursor = "grabbing";
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !trackRef.current) return;
    const x = e.pageX - trackRef.current.offsetLeft;
    const delta = x - startX.current;
    if (Math.abs(delta) > 4) hasDragged.current = true;
    trackRef.current.scrollLeft = scrollLeftRef.current - delta;
  };

  const onMouseUp = () => {
    isDragging.current = false;
    if (trackRef.current) trackRef.current.style.cursor = "grab";
  };

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth =
      el.querySelector<HTMLElement>("[data-card]")?.offsetWidth ?? 200;
    el.scrollTo({ left: index * (cardWidth + GAP), behavior: "smooth" });
  };

  return (
    <section className="mt-12 pt-8 border-t border-stone-100 px-4 lg:px-16 xl:px-24">
      <div className="flex items-center justify-between mb-5">
        <p className="text-[11px] tracking-[0.25em] uppercase text-stone-400">
          {title}
        </p>
        {totalDots > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              className="text-stone-900 disabled:opacity-20 hover:opacity-60 active:opacity-30 transition-opacity duration-150"
              aria-label="Previous"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              >
                <path d="M10 3L5 8l5 5" />
              </svg>
            </button>
            <button
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex === totalDots - 1}
              className="text-stone-900 disabled:opacity-20 hover:opacity-60 active:opacity-30 transition-opacity duration-150"
              aria-label="Next"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              >
                <path d="M6 3l5 5-5 5" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div
        ref={trackRef}
        className="flex overflow-x-auto scroll-smooth"
        style={{
          gap: `${GAP}px`,
          cursor: "grab",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch",
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        {items.map((product) => (
          <div
            key={product.id}
            data-card
            className="flex-none"
            style={{ width: CARD_W }}
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
