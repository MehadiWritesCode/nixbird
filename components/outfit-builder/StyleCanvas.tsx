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

import { useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import type { OutfitProduct, CanvasItem } from "./types";

type Props = {
  items: CanvasItem[];
  selectedId: string | null;
  onSelect: (uid: string | null) => void;
  onMove: (uid: string, x: number, y: number) => void;
  onResize: (uid: string, w: number, h: number) => void;
  onRemove: (uid: string) => void;
  onDrop: (product: OutfitProduct, x: number, y: number) => void;
  dragProductRef: React.MutableRefObject<OutfitProduct | null>;
};

export function StyleCanvas({
  items,
  selectedId,
  onSelect,
  onMove,
  onResize,
  onRemove,
  onDrop,
  dragProductRef,
}: Props) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<{
    uid: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  // ── Mouse drag (move) ───────────────────────────────────────────────────────

  const handleItemMouseDown = useCallback(
    (e: React.MouseEvent, uid: string) => {
      e.preventDefault();
      onSelect(uid);
      const el = (e.currentTarget as HTMLElement).getBoundingClientRect();
      draggingRef.current = {
        uid,
        offsetX: e.clientX - el.left,
        offsetY: e.clientY - el.top,
      };

      const onMove_ = (ev: MouseEvent) => {
        if (!draggingRef.current || !canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const x = Math.max(
          0,
          Math.min(
            ev.clientX - rect.left - draggingRef.current.offsetX,
            rect.width - 80,
          ),
        );
        const y = Math.max(
          0,
          Math.min(
            ev.clientY - rect.top - draggingRef.current.offsetY,
            rect.height - 80,
          ),
        );
        onMove(draggingRef.current.uid, x, y);
      };

      const onUp = () => {
        draggingRef.current = null;
        window.removeEventListener("mousemove", onMove_);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove_);
      window.addEventListener("mouseup", onUp);
    },
    [onSelect, onMove],
  );

  // ── Touch drag (move) ───────────────────────────────────────────────────────

  const handleItemTouchStart = useCallback(
    (e: React.TouchEvent, uid: string) => {
      if (e.touches.length >= 2) return;
      onSelect(uid);
      const el = (e.currentTarget as HTMLElement).getBoundingClientRect();
      draggingRef.current = {
        uid,
        offsetX: e.touches[0].clientX - el.left,
        offsetY: e.touches[0].clientY - el.top,
      };

      const onMove_ = (ev: TouchEvent) => {
        if (
          !draggingRef.current ||
          !canvasRef.current ||
          ev.touches.length >= 2
        )
          return;
        const rect = canvasRef.current.getBoundingClientRect();
        const x = Math.max(
          0,
          Math.min(
            ev.touches[0].clientX - rect.left - draggingRef.current.offsetX,
            rect.width - 80,
          ),
        );
        const y = Math.max(
          0,
          Math.min(
            ev.touches[0].clientY - rect.top - draggingRef.current.offsetY,
            rect.height - 80,
          ),
        );
        onMove(draggingRef.current.uid, x, y);
      };

      const onEnd = () => {
        draggingRef.current = null;
        window.removeEventListener("touchmove", onMove_);
        window.removeEventListener("touchend", onEnd);
      };

      window.addEventListener("touchmove", onMove_, { passive: true });
      window.addEventListener("touchend", onEnd);
    },
    [onSelect, onMove],
  );

  // ── Drop from sidebar ───────────────────────────────────────────────────────

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const isCanvasItem = e.dataTransfer.getData("canvas-item");
    const isSidebarProduct = e.dataTransfer.getData("sidebar-product");
    if (
      isCanvasItem ||
      !isSidebarProduct ||
      !dragProductRef.current ||
      !canvasRef.current
    )
      return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(e.clientX - rect.left - 60, rect.width - 120),
    );
    const y = Math.max(
      0,
      Math.min(e.clientY - rect.top - 75, rect.height - 150),
    );
    onDrop(dragProductRef.current, x, y);
    dragProductRef.current = null;
  };

  return (
    <div
      ref={canvasRef}
      className="relative flex-1 overflow-hidden bg-[#FAFAFA]"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={(e) => {
        if (e.target === canvasRef.current) onSelect(null);
      }}
    >
      {/* Grid pattern */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.04]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="black"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Empty state */}
      {items.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            className="text-black/15"
          >
            <rect
              x="3"
              y="3"
              width="8"
              height="8"
              rx="1"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <rect
              x="13"
              y="3"
              width="8"
              height="8"
              rx="1"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <rect
              x="3"
              y="13"
              width="8"
              height="8"
              rx="1"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <rect
              x="13"
              y="13"
              width="8"
              height="8"
              rx="1"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
          <p className="text-[10px] tracking-[0.12em] uppercase text-black/20">
            Drag products to build your outfit
          </p>
        </div>
      )}

      {/* Canvas items */}
      {items.map((item) => (
        <CanvasCard
          key={item.uid}
          item={item}
          selected={selectedId === item.uid}
          onMouseDown={(e) => handleItemMouseDown(e, item.uid)}
          onTouchStart={(e) => handleItemTouchStart(e, item.uid)}
          onRemove={() => onRemove(item.uid)}
          onResize={(w, h) => onResize(item.uid, w, h)}
          onSelect={() => onSelect(item.uid)}
        />
      ))}
    </div>
  );
}

// ── Canvas Card ───────────────────────────────────────────────────────────────

const MIN_SIZE = 60;
const MAX_SIZE = 400;

function CanvasCard({
  item,
  selected,
  onMouseDown,
  onTouchStart,
  onRemove,
  onResize,
  onSelect,
}: {
  item: CanvasItem;
  selected: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onTouchStart: (e: React.TouchEvent) => void;
  onRemove: () => void;
  onResize: (w: number, h: number) => void;
  onSelect: () => void;
}) {
  const w = item.w ?? 120;
  const h = item.h ?? 150;

  // ── Corner resize (mouse) ─────────────────────────────────────────────────

  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const startX = e.clientX;
      const startY = e.clientY;
      const startW = w;
      const startH = h;

      const onMove = (ev: MouseEvent) => {
        const newW = Math.max(
          MIN_SIZE,
          Math.min(MAX_SIZE, startW + (ev.clientX - startX)),
        );
        const newH = Math.max(
          MIN_SIZE,
          Math.min(MAX_SIZE, startH + (ev.clientY - startY)),
        );
        onResize(newW, newH);
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [w, h, onResize],
  );

  // ── Corner resize (touch) ─────────────────────────────────────────────────

  const handleResizeTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.stopPropagation();
      const startX = e.touches[0].clientX;
      const startY = e.touches[0].clientY;
      const startW = w;
      const startH = h;

      const onMove = (ev: TouchEvent) => {
        const newW = Math.max(
          MIN_SIZE,
          Math.min(MAX_SIZE, startW + (ev.touches[0].clientX - startX)),
        );
        const newH = Math.max(
          MIN_SIZE,
          Math.min(MAX_SIZE, startH + (ev.touches[0].clientY - startY)),
        );
        onResize(newW, newH);
      };

      const onEnd = () => {
        window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onEnd);
      };

      window.addEventListener("touchmove", onMove, { passive: true });
      window.addEventListener("touchend", onEnd);
    },
    [w, h, onResize],
  );

  // ── Pinch-to-zoom (mobile) ────────────────────────────────────────────────

  const pinchRef = useRef<{ dist: number; w: number; h: number } | null>(null);

  const handlePinchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length < 2) return;
      e.stopPropagation();
      onSelect();
      const dx = e.touches[1].clientX - e.touches[0].clientX;
      const dy = e.touches[1].clientY - e.touches[0].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), w, h };

      const onMove = (ev: TouchEvent) => {
        if (ev.touches.length < 2 || !pinchRef.current) return;
        const dx2 = ev.touches[1].clientX - ev.touches[0].clientX;
        const dy2 = ev.touches[1].clientY - ev.touches[0].clientY;
        const newDist = Math.hypot(dx2, dy2);
        const scale = newDist / pinchRef.current.dist;
        const newW = Math.max(
          MIN_SIZE,
          Math.min(MAX_SIZE, pinchRef.current.w * scale),
        );
        const newH = Math.max(
          MIN_SIZE,
          Math.min(MAX_SIZE, pinchRef.current.h * scale),
        );
        onResize(newW, newH);
      };

      const onEnd = () => {
        pinchRef.current = null;
        window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onEnd);
      };

      window.addEventListener("touchmove", onMove, { passive: true });
      window.addEventListener("touchend", onEnd);
    },
    [w, h, onResize, onSelect],
  );

  return (
    <div
      className="absolute select-none touch-none"
      style={{
        left: item.x,
        top: item.y,
        width: w,
        height: h,
        zIndex: item.zIndex,
      }}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("canvas-item", item.uid);
        e.stopPropagation();
      }}
      onMouseDown={onMouseDown}
      onTouchStart={(e) => {
        if (e.touches.length >= 2) handlePinchStart(e);
        else onTouchStart(e);
      }}
    >
      {/* Image fills entire card */}
      <div
        className={`w-full h-full overflow-hidden cursor-grab active:cursor-grabbing ${
          selected
            ? "ring-2 ring-black ring-offset-0"
            : "ring-1 ring-black/10 hover:ring-black/25"
        }`}
      >
        {item.product.images?.[0] ? (
          <Image
            src={item.product.images[0]}
            alt={item.product.name}
            fill
            className="object-cover"
            draggable={false}
            sizes="(max-width: 768px) 40vw, 200px"
          />
        ) : (
          <div className="w-full h-full bg-black/[0.06]" />
        )}
      </div>

      {/* Remove button — top right */}
      <button
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="absolute -top-2.5 -right-2.5 w-5 h-5 bg-white border border-black/20 flex items-center justify-center hover:bg-black hover:text-white transition-all duration-100 z-10 shadow-sm"
        style={{ opacity: selected ? 1 : undefined }}
      >
        <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
          <path
            d="M1 1L5 5M5 1L1 5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* View link — bottom left, only when selected */}
      {selected && (
        <Link
          href={`/products/${item.product.slug}`}
          onClick={(e) => e.stopPropagation()}
          className="absolute -bottom-5 left-0 text-[8px] tracking-[0.08em] uppercase text-black/40 hover:text-black border-b border-black/15 hover:border-black transition-colors leading-none whitespace-nowrap"
        >
          View
        </Link>
      )}

      {/* Resize handle — bottom right corner */}
      {selected && (
        <div
          className="absolute -bottom-1 -right-1 w-4 h-4 bg-black cursor-se-resize z-10 flex items-center justify-center"
          onMouseDown={handleResizeMouseDown}
          onTouchStart={handleResizeTouchStart}
        >
          <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
            <path
              d="M1 5L5 1M3 5L5 3M5 5L5 5"
              stroke="white"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
