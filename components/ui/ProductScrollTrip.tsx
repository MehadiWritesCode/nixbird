"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useEffect, useCallback } from "react";

export type ScrollStripItem = {
  id: string;
  name: string;
  price: number;
  discountPrice?: number | null;
  image: string;
  href: string;
};

type ProductScrollStripProps = {
  title: string;
  items: ScrollStripItem[];
};

const CARD_W = "clamp(160px, 22vw, 220px)";
const GAP = 12;

export default function ProductScrollStrip({
  title,
  items,
}: ProductScrollStripProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [totalDots, setTotalDots] = useState(0);

  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftRef = useRef(0);
  const hasDragged = useRef(false);

  const updateDots = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth =
      (el.querySelector("a") as HTMLElement)?.offsetWidth ?? 200;
    const visibleCards = Math.floor(el.clientWidth / (cardWidth + GAP));
    const total = Math.max(1, items.length - visibleCards + 1);
    setTotalDots(total);
    const current = Math.round(el.scrollLeft / (cardWidth + GAP));
    setActiveIndex(Math.min(current, total - 1));
  }, [items.length]);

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
  }, [items, updateDots]);

  if (items.length === 0) return null;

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
      (el.querySelector("a") as HTMLElement)?.offsetWidth ?? 200;
    el.scrollTo({ left: index * (cardWidth + GAP), behavior: "smooth" });
  };

  return (
    <section className="mt-10 pt-7 border-t border-stone-100 px-4 lg:px-16 xl:px-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-[12px] tracking-[0.22em] uppercase text-stone-600">
          {title}
        </p>
        {totalDots > 1 && (
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalDots }).map((_, i) => (
              <button
                key={i}
                onClick={() => scrollToIndex(i)}
                className={`transition-all duration-300 rounded-full ${
                  i === activeIndex
                    ? "w-4 h-1.5 bg-stone-700"
                    : "w-1.5 h-1.5 bg-stone-300 hover:bg-stone-400"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Scrollable track */}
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
        {items.map((item) => {
          const hasDiscount =
            item.discountPrice != null && item.discountPrice < item.price;

          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={(e) => {
                if (hasDragged.current) e.preventDefault();
              }}
              className="group flex-none flex flex-col gap-2"
              style={{ width: CARD_W }}
              draggable={false}
            >
              {/* Image */}
              <div
                className="relative bg-stone-100 overflow-hidden"
                style={{ aspectRatio: "3/4" }}
              >
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    draggable={false}
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04] select-none"
                    sizes="(max-width: 640px) 45vw, 220px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-[8px] tracking-[0.15em] uppercase text-stone-300">
                      Nixbird
                    </span>
                  </div>
                )}
                {hasDiscount && (
                  <span className="absolute top-2 left-2 bg-stone-800 text-white text-[9px] tracking-[0.06em] px-1.5 py-0.5">
                    SALE
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="flex flex-col gap-0.5 px-0.5">
                <p className="text-[12px] text-stone-600 truncate leading-snug group-hover:text-stone-400 transition-colors duration-200">
                  {item.name}
                </p>
                <div className="flex items-center gap-1.5">
                  {hasDiscount ? (
                    <>
                      <span className="text-[12px] text-stone-700">
                        ৳{item.discountPrice!.toLocaleString()}
                      </span>
                      <span className="text-[11px] text-stone-400 line-through">
                        ৳{item.price.toLocaleString()}
                      </span>
                    </>
                  ) : (
                    <span className="text-[12px] text-stone-400">
                      ৳{item.price.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
