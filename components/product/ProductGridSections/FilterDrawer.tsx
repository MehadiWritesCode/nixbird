"use client";

import { useRef } from "react";
import { X } from "lucide-react";
import { FilterPanel } from "./FilterPanel";
import { FilterPanelProps } from "@/lib/utils/filter-utils";
import { useSwipeToClose } from "@/hooks/useSwipetoClose";

type Props = FilterPanelProps & {
  open: boolean;
  onClose: () => void;
  filteredCount: number;
};

export function FilterDrawer({
  open,
  onClose,
  filteredCount,
  ...filterProps
}: Props) {
  const drawerRef = useRef<HTMLDivElement>(null);

  const { onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose({
    onClose,
    direction: "right",
    drawerRef,
  });

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/25 z-40 lg:hidden"
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Filters"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="fixed top-0 right-0 bottom-0 w-[300px] bg-white z-50 lg:hidden flex flex-col border-l border-black/10"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/10 flex-shrink-0">
          <span className="text-[11px] tracking-[0.16em] uppercase font-semibold text-black">
            Filters
          </span>
          <button
            onClick={onClose}
            aria-label="Close filters"
            className="
              w-8 h-8 flex items-center justify-center rounded text-black
              hover:bg-black/8
              active:bg-black/15 active:scale-90
              transition-all duration-100
            "
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/*
          Body — scrollable but scrollbar completely hidden.
          Works on Chrome, Safari, Firefox.
        */}
        <div
          className="flex-1 overflow-y-auto px-5 py-5"
          style={{
            scrollbarWidth: "none" /* Firefox */,
            msOverflowStyle: "none" /* IE/Edge */,
          }}
        >
          {/* Hide scrollbar on WebKit (Chrome, Safari) */}
          <style>{`
            .drawer-scroll::-webkit-scrollbar { display: none; }
          `}</style>
          <div className="drawer-scroll">
            <FilterPanel {...filterProps} />
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 px-5 py-4 border-t border-black/10 flex flex-col gap-2">
          {/* Primary CTA */}
          <button
            onClick={onClose}
            className="
              w-full bg-black text-white text-[12px] tracking-[0.14em] uppercase py-3.5
              hover:bg-black/80
              active:bg-black/60 active:scale-[0.98]
              transition-all duration-150
            "
          >
            Show {filteredCount} products
          </button>

          {/* Clear all — only shown when filters active */}
          {filterProps.hasActiveFilters && (
            <button
              onClick={() => {
                filterProps.clearFilters();
                onClose();
              }}
              className="
                w-full text-[11px] tracking-[0.12em] uppercase text-black py-2
                border-2 border-black
                hover:bg-black hover:text-white
                active:bg-black/80 active:text-white active:scale-[0.98]
                transition-all duration-150
              "
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>
    </>
  );
}
