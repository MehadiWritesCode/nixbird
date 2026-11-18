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

// components/ui/shared/DrawerTransition.tsx
"use client";

import {
  useEffect,
  useRef,
  useCallback,
  ReactNode,
  CSSProperties,
} from "react";
import { AnimatePresence, motion, Variants } from "framer-motion";
import { useSwipeToClose } from "@/hooks/useSwipetoClose";

type DrawerSide = "left" | "right";

type DrawerTransitionProps = {
  open: boolean;
  onClose: () => void;
  side?: DrawerSide;
  width?: number | string;
  zIndex?: number;
  backdropColor?: string;
  animationDuration?: number;
  labelledById?: string;
  children: (args: { handleClose: () => void }) => ReactNode;
  drawerStyle?: CSSProperties;
  onBeforeOpen?: () => void;
  enableSwipeToClose?: boolean;
  swipeThreshold?: number;
  swipeVelocityThreshold?: number;
};

const SIDE_POSITION: Record<DrawerSide, CSSProperties> = {
  left: {
    top: 0,
    left: 0,
    height: "100%",
    borderRight: "1px solid rgba(0,0,0,0.07)",
  },
  right: {
    top: 0,
    right: 0,
    height: "100%",
    borderLeft: "1px solid rgba(0,0,0,0.07)",
  },
};

const DRAWER_VARIANTS: Record<DrawerSide, Variants> = {
  left: { hidden: { x: "-100%" }, visible: { x: 0 } },
  right: { hidden: { x: "100%" }, visible: { x: 0 } },
};

const BACKDROP_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

function lockScroll() {
  const y = window.scrollY;
  document.body.style.cssText += `position:fixed;top:-${y}px;width:100%`;
  return y;
}

function unlockScroll(y: number) {
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.width = "";
  window.scrollTo(0, y);
}

export default function DrawerTransition({
  open,
  onClose,
  side = "left",
  width = 300,
  zIndex = 50,
  backdropColor = "rgba(0,0,0,0.3)",
  animationDuration = 400,
  labelledById,
  children,
  drawerStyle,
  onBeforeOpen,
  enableSwipeToClose = false,
  swipeThreshold = 80,
  swipeVelocityThreshold = 0.4,
}: DrawerTransitionProps) {
  const triggerRef = useRef<Element | null>(null);
  const scrollYRef = useRef(0);
  const drawerRef = useRef<HTMLDivElement>(null);

  const handleClose = useCallback(() => onClose(), [onClose]);

  const { onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose({
    onClose: handleClose,
    direction: side,
    threshold: swipeThreshold,
    velocityThreshold: swipeVelocityThreshold,
    drawerRef,
  });

  useEffect(() => {
    if (open) {
      triggerRef.current = document.activeElement;
      onBeforeOpen?.();
      scrollYRef.current = lockScroll();
    } else {
      unlockScroll(scrollYRef.current);
    }
  }, [open, onBeforeOpen]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
        return;
      }

      if (e.key !== "Tab") return;

      const drawer = document.querySelector('[role="dialog"]');
      if (!drawer) return;

      const focusable = drawer.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, handleClose]);

  const handleAnimationComplete = useCallback((definition: string) => {
    if (definition === "hidden") {
      (triggerRef.current as HTMLElement | null)?.focus();
    }
  }, []);

  const sizeStyle: CSSProperties = {
    width: typeof width === "number" ? `${width}px` : width,
  };

  const durationInSeconds = animationDuration / 1000;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="drawer-backdrop"
            variants={BACKDROP_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{
              duration: durationInSeconds * 0.875,
              ease: [0.4, 0, 0.2, 1],
            }}
            onClick={handleClose}
            aria-hidden="true"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: zIndex - 1,
              backgroundColor: backdropColor,
            }}
          />

          <motion.div
            key="drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledById}
            variants={DRAWER_VARIANTS[side]}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{
              duration: durationInSeconds,
              ease: [0.4, 0, 0.2, 1],
            }}
            onAnimationComplete={handleAnimationComplete}
            style={{
              position: "fixed",
              zIndex,
              backgroundColor: "#fff",
              display: "flex",
              flexDirection: "column",
              willChange: "transform",
              ...SIDE_POSITION[side],
              ...sizeStyle,
              ...drawerStyle,
            }}
          >
            <div
              ref={drawerRef}
              onTouchStart={enableSwipeToClose ? onTouchStart : undefined}
              onTouchMove={enableSwipeToClose ? onTouchMove : undefined}
              onTouchEnd={enableSwipeToClose ? onTouchEnd : undefined}
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                minHeight: 0,
              }}
            >
              {children({ handleClose })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
