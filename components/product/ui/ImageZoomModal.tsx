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

import { useEffect } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

type ImageZoomModalProps = {
  images: string[];
  currentIndex: number;
  productName: string;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onThumbClick: (index: number) => void;
};

export default function ImageZoomModal({
  images,
  currentIndex,
  productName,
  onClose,
  onNext,
  onPrev,
  onThumbClick,
}: ImageZoomModalProps) {
  // Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "ArrowLeft") onPrev();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose, onNext, onPrev]);

  // Lock scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Close */}
      <button
        className="absolute top-5 right-5 text-white/60 hover:text-white transition-colors p-2 z-10"
        onClick={onClose}
        aria-label="Close"
      >
        <X className="w-5 h-5" strokeWidth={1.5} />
      </button>

      {/* Counter */}
      <div className="absolute top-5 left-1/2 -translate-x-1/2 text-white/40 text-[11px] tracking-[0.16em] uppercase">
        {currentIndex + 1} / {images.length}
      </div>

      {/* Prev */}
      {images.length > 1 && (
        <button
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors p-3 z-10"
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          aria-label="Previous image"
        >
          <ChevronLeft className="w-6 h-6" strokeWidth={1.5} />
        </button>
      )}

      {/* Image */}

<div
  className="relative mx-16"
  style={{ width: '380px', height: '520px' }}
  onClick={(e) => e.stopPropagation()}
>
  <Image
    src={images[currentIndex]}
    alt={`${productName} ${currentIndex + 1}`}
    fill
    className="object-contain"
    sizes="380px"
    priority
  />
</div>

      {/* Next */}
      {images.length > 1 && (
        <button
          className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors p-3 z-10"
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          aria-label="Next image"
        >
          <ChevronRight className="w-6 h-6" strokeWidth={1.5} />
        </button>
      )}

      {/* Thumbnail strip */}
      {/* Thumbnail strip */}
{images.length > 1 && (
  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
    {images.map((img, i) => (
      <button
        key={i}
        onClick={(e) => { e.stopPropagation(); onThumbClick(i) }}
        className={`relative w-10 h-12 overflow-hidden transition-opacity ${
          i === currentIndex ? "opacity-100 ring-1 ring-white" : "opacity-40 hover:opacity-70"
        }`}
      >
        <Image src={img} alt={`${productName} ${i + 1}`} fill className="object-cover" sizes="40px" />
      </button>
    ))}
  </div>
)}
    </div>
  );
}
