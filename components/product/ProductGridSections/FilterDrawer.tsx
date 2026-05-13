"use client";

import { X } from "lucide-react";
import { FilterPanel } from "./FilterPanel";
import { FilterPanelProps } from "@/lib/utils/filter-utils";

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
  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/25 z-40 lg:hidden"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed top-0 right-0 bottom-0 w-[300px] bg-white z-50 lg:hidden flex flex-col border-l border-stone-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 flex-shrink-0">
          <span className="text-[11px] tracking-[0.16em] uppercase font-medium text-stone-700">
            Filters
          </span>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 transition-colors p-1"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <FilterPanel {...filterProps} />
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 px-5 py-4 border-t border-stone-100 flex flex-col gap-2">
          <button
            onClick={onClose}
            className="w-full bg-stone-800 text-white text-[12px] tracking-[0.12em] uppercase py-3 hover:bg-black transition-colors"
          >
            Show {filteredCount} products
          </button>
          {filterProps.hasActiveFilters && (
            <button
              onClick={() => {
                filterProps.clearFilters();
                onClose();
              }}
              className="w-full text-[11px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-700 transition-colors py-1"
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>
    </>
  );
}
