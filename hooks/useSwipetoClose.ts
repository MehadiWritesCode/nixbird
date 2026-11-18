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

// @/hooks/useSwipetoClose.ts
import { useRef, useCallback } from "react";

type Options = {
  onClose: () => void;
  direction?: "left" | "right";
  threshold?: number;
  velocityThreshold?: number;
  drawerRef?: React.RefObject<HTMLElement | HTMLDivElement | null>;
  overlayRef?: React.RefObject<HTMLDivElement | null>;
};

export function useSwipeToClose({
  onClose,
  direction = "right",
  threshold = 80,
  velocityThreshold = 0.4,
  drawerRef,
  overlayRef,
}: Options) {
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchStartTime = useRef<number | null>(null);
  const isDragging = useRef(false);

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
      touchStartTime.current = Date.now();
      isDragging.current = false;
      if (drawerRef?.current) drawerRef.current.style.transition = "none";
      if (overlayRef?.current) overlayRef.current.style.transition = "none";
    },
    [drawerRef, overlayRef],
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartX.current === null || touchStartY.current === null) return;

      const dx = e.touches[0].clientX - touchStartX.current;
      const dy = e.touches[0].clientY - touchStartY.current;

      // Vertical scroll → ignore
      if (!isDragging.current && Math.abs(dy) > Math.abs(dx)) return;

      // Only track the correct swipe direction
      if (direction === "right" && dx < 0) return;
      if (direction === "left" && dx > 0) return;

      isDragging.current = true;

      if (drawerRef?.current) {
        const delta = Math.abs(dx) * 0.4;
        const translateX = direction === "right" ? delta : -delta;
        drawerRef.current.style.transform = `translateX(${translateX}px)`;
      }

      if (overlayRef?.current) {
        const opacity = Math.max(0, 1 - Math.abs(dx) / 300);
        overlayRef.current.style.opacity = String(opacity);
      }
    },
    [direction, drawerRef, overlayRef],
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const easing = `transform 380ms cubic-bezier(0.22,1,0.36,1)`;

      if (
        !isDragging.current ||
        touchStartX.current === null ||
        touchStartTime.current === null
      ) {
        if (drawerRef?.current) {
          drawerRef.current.style.transition = easing;
          drawerRef.current.style.transform = "";
        }
        if (overlayRef?.current) {
          overlayRef.current.style.transition = `opacity 380ms ease`;
          overlayRef.current.style.opacity = "";
        }
        touchStartX.current = null;
        touchStartY.current = null;
        touchStartTime.current = null;
        return;
      }

      const dx = e.changedTouches[0].clientX - touchStartX.current;
      const dt = Date.now() - touchStartTime.current;
      const velocity = Math.abs(dx) / dt;
      const shouldClose =
        Math.abs(dx) > threshold || velocity > velocityThreshold;

      if (drawerRef?.current) drawerRef.current.style.transition = easing;
      if (overlayRef?.current)
        overlayRef.current.style.transition = `opacity 380ms ease`;

      if (shouldClose) {
        onClose();
      } else {
        if (drawerRef?.current) drawerRef.current.style.transform = "";
        if (overlayRef?.current) overlayRef.current.style.opacity = "";
      }

      touchStartX.current = null;
      touchStartY.current = null;
      touchStartTime.current = null;
      isDragging.current = false;
    },
    [onClose, threshold, velocityThreshold, drawerRef, overlayRef],
  );

  return { onTouchStart, onTouchMove, onTouchEnd };
}
