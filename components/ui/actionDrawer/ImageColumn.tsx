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

import { useRef } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DesktopImage } from "./DesktopImage";

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: direction > 0 ? "-100%" : "100%",
    opacity: 0,
  }),
};

export function ImageColumn({
  images,
  productName,
  activeImageIndex,
  slideDirection,
  isWishlisted,
  onWishlistToggle,
  onGoToImage,
  onNextImage,
  onPrevImage,
}: {
  images: string[];
  productName: string;
  activeImageIndex: number;
  slideDirection: 1 | -1;
  isWishlisted: boolean;
  onWishlistToggle: () => void;
  onGoToImage: (idx: number) => void;
  onNextImage: () => void;
  onPrevImage: () => void;
}) {
  const imageColRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number>(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.changedTouches[0].screenX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) onNextImage();
      else onPrevImage();
    }
  };

  return (
    <div className="relative shrink-0 w-full md:flex-1 md:h-full overflow-hidden">
      {/* Scrollable image area */}
      <div
        ref={imageColRef}
        className="w-full h-full md:overflow-y-auto md:overscroll-contain [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {images.length > 0 ? (
          <>
            {/* Desktop */}
            <div className="hidden md:block">
              {images.map((src, idx) => (
                <DesktopImage
                  key={idx}
                  src={src}
                  alt={`${productName} ${idx + 1}`}
                  priority={idx === 0}
                  scrollRef={imageColRef}
                />
              ))}
            </div>

            {/* Mobile */}
            <div
              className="relative w-full md:hidden overflow-hidden bg-white aspect-[3/4]"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <AnimatePresence
                initial={false}
                custom={slideDirection}
                mode="popLayout"
              >
                <motion.div
                  key={activeImageIndex}
                  className="absolute inset-0"
                  custom={slideDirection}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    type: "spring",
                    stiffness: 320,
                    damping: 32,
                    mass: 0.8,
                  }}
                >
                  <Image
                    src={images[activeImageIndex]}
                    alt={productName}
                    fill
                    className="object-cover select-none"
                    sizes="(max-width: 768px) 100vw, 390px"
                    priority
                    draggable={false}
                  />
                </motion.div>
              </AnimatePresence>

              {images.length > 1 && (
                <span className="absolute bottom-3 left-3 bg-black/50 text-white text-[11px] px-2 py-1 tracking-wide z-10">
                  {activeImageIndex + 1} / {images.length}
                </span>
              )}

              {images.length > 1 && (
                <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => onGoToImage(idx)}
                      aria-label={`Image ${idx + 1}`}
                      className={[
                        "w-1.5 h-1.5 rounded-full transition-all duration-200",
                        idx === activeImageIndex
                          ? "bg-white scale-125"
                          : "bg-white/50",
                      ].join(" ")}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="w-full bg-white aspect-[3/4] flex items-center justify-center md:hidden">
            <span className="text-[11px] tracking-[0.2em] uppercase text-stone-300">
              No Image
            </span>
          </div>
        )}
      </div>

      {/* Wishlist button */}
      <button
        onClick={onWishlistToggle}
        aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-white border border-black/12 transition-all duration-150 active:scale-90 z-10"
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
