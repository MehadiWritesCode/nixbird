"use client";

import { useEffect, useState } from "react";
import { FilterPanel } from "./FilterPanel";
import { FilterPanelProps, SortOption, SORT_OPTIONS } from "@/lib/utils/filter";
import DrawerTransition from "@/components/ui/shared/DrawerTransition";

type Props = FilterPanelProps & {
  open: boolean;
  onClose: () => void;
  filteredCount: number;
  topOffset?: number;
  sort: SortOption;
  onSortChange: (s: SortOption) => void;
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

function SortDropdown({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (s: SortOption) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = SORT_OPTIONS.find((o) => o.value === value);

  return (
    <div className="relative flex items-center">
      <button
        onClick={() => setOpen((p) => !p)}
        className="
          flex items-center gap-1.5
          text-[14px] text-black font-normal
          bg-transparent border-none cursor-pointer outline-none
          whitespace-nowrap select-none
          transition-all duration-150
          hover:text-black/60
          active:scale-[0.97]
        "
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        {current?.label ?? value}
        <svg
          width="9"
          height="6"
          viewBox="0 0 9 6"
          fill="none"
          aria-hidden
          style={{
            flexShrink: 0,
            transition: "transform 0.2s cubic-bezier(0.34,1.2,0.64,1)",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
          }}
        >
          <path
            d="M1 1L4.5 5L8 1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} className="fixed inset-0 z-40" />
          <div
            className="
              absolute top-[calc(100%+8px)] left-0
              bg-white border border-[#E5E5E5] rounded-lg
              z-50 shadow-[0_4px_20px_rgba(0,0,0,0.10)]
              min-w-[160px] p-1
              animate-in fade-in slide-in-from-top-1 duration-150
            "
          >
            {SORT_OPTIONS.map((o) => (
              <button
                key={o.value}
                onClick={() => {
                  onChange(o.value as SortOption);
                  setOpen(false);
                }}
                className={`
                  relative block w-full px-3 py-2 text-left text-[14px]
                  rounded-md border-none cursor-pointer outline-none
                  whitespace-nowrap select-none
                  transition-all duration-150
                  ${
                    o.value === value
                      ? "text-black font-medium bg-[#F5F5F5]"
                      : "text-black/60 font-normal bg-transparent hover:bg-[#F5F5F5] hover:text-black active:bg-[#EBEBEB] active:scale-[0.98]"
                  }
                `}
                style={{ WebkitTapHighlightColor: "transparent" }}
              >
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function FilterDrawer({
  open,
  onClose,
  filteredCount,
  topOffset = 0,
  sort,
  onSortChange,
  ...filterProps
}: Props) {
  const isDesktop = useIsDesktop();

  return (
    <DrawerTransition
      open={open}
      onClose={onClose}
      side={isDesktop ? "right" : "left"}
      width={isDesktop ? 360 : "100%"}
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
          <div className="flex items-center justify-between pl-5 pr-3 h-14 border-b border-black/[0.07] shrink-0">
            <SortDropdown value={sort} onChange={onSortChange} />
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
