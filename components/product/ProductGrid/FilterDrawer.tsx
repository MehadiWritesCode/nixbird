"use client";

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
  topOffset = 0,
  ...filterProps
}: Props) {
  const isDesktop = useIsDesktop();

  return (
    <DrawerTransition
      open={open}
      onClose={onClose}
      side={isDesktop ? "right" : "left"}
      width={isDesktop ? 360 : 300}
      zIndex={50}
      animationDuration={400}
      enableSwipeToClose
      drawerStyle={{
        top: topOffset,
        height: `calc(100% - ${topOffset}px)`,
      }}
    >
      {({ handleClose }) => (
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between  pl-5 pr-3 h-14 border-b border-black/[0.07] shrink-0">
            <span className="text-[11px] tracking-[0.14em] uppercase font-medium text-[#1A1A18]">
              Filters
            </span>
            <button
              onClick={handleClose}
              aria-label="Close filters"
              className="
                w-8 h-8 flex items-center justify-center
                bg-transparent border-none cursor-pointer
                text-[#1A1A18] rounded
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
          <div className="flex-1 overflow-y-auto px-5 py-5 [scrollbar-width:none]">
            <FilterPanel {...filterProps} />
          </div>

          {/* Footer */}
          <div className="shrink-0 px-5 py-4 border-t border-black/[0.07] flex flex-col gap-2">
            <button
              onClick={handleClose}
              className="
                w-full bg-[#1A1A18] text-white
                text-[12px] tracking-[0.1em] uppercase font-medium
                py-[14px]
                hover:bg-[#1A1A18]/85
                active:scale-[0.985]
                transition-all duration-150
              "
            >
              Show {filteredCount} products
            </button>

            {filterProps.hasActiveFilters && (
              <button
                onClick={() => {
                  filterProps.clearFilters();
                  handleClose();
                }}
                className="
                  w-full bg-transparent text-[#1A1A18]
                  text-[11px] tracking-[0.1em] uppercase font-normal
                  py-[10px] border border-black/15
                  hover:bg-[#1A1A18] hover:text-white
                  active:scale-[0.985]
                  transition-all duration-150
                "
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>
      )}
    </DrawerTransition>
  );
}
