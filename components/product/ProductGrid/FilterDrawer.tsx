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

import { useEffect, useState } from "react";
import { FilterPanel } from "./FilterPanel";
import { FilterPanelProps } from "@/lib/utils/filter";
import DrawerTransition from "@/components/ui/shared/DrawerTransition";

type Props = FilterPanelProps & {
  open: boolean;
  onClose: () => void;
  filteredCount: number;
  topOffset?: number;
};

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 768px)").matches
      : false,
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isDesktop;
}

export function FilterDrawer({
  open,
  onClose,
  filteredCount,
  topOffset,
  ...filterProps
}: Props) {
  const isDesktop = useIsDesktop();

  const [resolvedOffset, setResolvedOffset] = useState(() => {
    if (topOffset !== undefined) return topOffset;
    if (typeof window === "undefined") return 92;
    const val = getComputedStyle(document.documentElement)
      .getPropertyValue("--navbar-bottom")
      .trim();
    return val ? parseFloat(val) : 92;
  });

  useEffect(() => {
    if (topOffset !== undefined) {
      setResolvedOffset(topOffset);
      return;
    }
    const read = () => {
      const val = getComputedStyle(document.documentElement)
        .getPropertyValue("--navbar-bottom")
        .trim();
      if (val) setResolvedOffset(parseFloat(val));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [topOffset]);

  return (
    <DrawerTransition
      open={open}
      onClose={onClose}
      side="right"
      width={isDesktop ? 360 : "92%"}
      zIndex={50}
      animationDuration={400}
      enableSwipeToClose
      drawerStyle={{
        top: resolvedOffset,
        height: `calc(100% - ${resolvedOffset}px)`,
      }}
    >
      {({ handleClose }) => (
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between pl-5 pr-3 h-14 border-b border-black/[0.07] shrink-0">
            <span className="text-[14px] text-black font-normal tracking-wide">
              Filter & Sort
            </span>
            <button
              onClick={handleClose}
              aria-label="Close filters"
              className="
                w-8 h-8 flex items-center justify-center
                bg-transparent border-none cursor-pointer
                text-black rounded
                hover:bg-black/5 active:bg-black/10
                transition-colors duration-150
              "
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden
              >
                <path
                  d="M2 2L16 16M16 2L2 16"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto px-5 py-2 [scrollbar-width:none]">
            <FilterPanel {...filterProps} />
          </div>

          {/* Footer */}
          <div className="shrink-0 px-5 py-4 border-t border-black/[0.07] flex gap-3">
            <button
              onClick={() => filterProps.clearFilters()}
              className="
                flex-1 bg-transparent text-black
                text-[12px] tracking-[0.08em] uppercase font-normal
                py-[14px] border border-black/20
                hover:bg-black/5
                active:scale-[0.985]
                transition-all duration-150
              "
            >
              Clear All
            </button>
            <button
              onClick={handleClose}
              className="
                flex-[2] bg-[#1A1A18] text-white
                text-[12px] tracking-[0.08em] uppercase font-medium
                py-[14px]
                hover:bg-[#1A1A18]/85
                active:scale-[0.985]
                transition-all duration-150
              "
            >
              View {filteredCount} Items
            </button>
          </div>
        </div>
      )}
    </DrawerTransition>
  );
}
