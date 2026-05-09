"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useEffect, useCallback } from "react";
import { ROUTES } from "@/constants/routes";
import { RecentProduct } from "@/hooks/useRecentlyViewed";

type RecentlyViewedProps = {
  items: RecentProduct[];
};

export default function RecentlyViewed({ items }: RecentlyViewedProps) {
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
    const cardWidth = (el.querySelector("a") as HTMLElement)?.offsetWidth ?? 140;
    const gap = 12;
    const visibleCards = Math.floor(el.clientWidth / (cardWidth + gap));
    const total = Math.max(1, items.length - visibleCards + 1);
    setTotalDots(total);
    const current = Math.round(el.scrollLeft / (cardWidth + gap));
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

  const onLinkClick = (e: React.MouseEvent) => {
    if (hasDragged.current) e.preventDefault();
  };

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = (el.querySelector("a") as HTMLElement)?.offsetWidth ?? 140;
    el.scrollTo({ left: index * (cardWidth + 12), behavior: "smooth" });
  };

  return (
    <section className="mt-8 pt-7 border-t border-stone-100">
      <div className="flex items-center justify-between mb-5">
        <p className="text-[10px] tracking-[0.22em] uppercase text-stone-400">
          Recently Viewed
        </p>
        {/* Dot indicators */}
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

      <div
        ref={trackRef}
        className="flex gap-3 overflow-x-auto scroll-smooth"
        style={{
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
        {items.map((product) => {
          const href = ROUTES.product(product.gender, product.category, product.slug);
          return (
            <Link
              key={product.id}
              href={href}
              onClick={onLinkClick}
              className="group flex-none flex flex-col gap-2"
              style={{ width: "clamp(120px, 15vw, 160px)" }}
              draggable={false}
            >
              <div
                className="relative bg-stone-100 overflow-hidden"
                style={{ aspectRatio: "3/4" }}
              >
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    draggable={false}
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04] select-none"
                    sizes="(max-width: 640px) 35vw, 160px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-[8px] tracking-[0.15em] uppercase text-stone-300">
                      Nixbird
                    </span>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-[11px] text-stone-600 truncate leading-snug group-hover:text-stone-400 transition-colors duration-200">
                  {product.name}
                </p>
                <p className="text-[11px] text-stone-400">
                  ৳{product.price.toLocaleString()}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
