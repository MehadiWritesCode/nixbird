"use client";

import { X } from "lucide-react";
import { Category } from "@/lib/queries/categories";
import { Filters, buildActiveTags } from "@/lib/utils/filter-utils";

type Props = {
  filters: Filters;
  categories: Category[];
  updateFilter: (patch: Partial<Filters>) => void;
  clearFilters: () => void;
};

function ActiveTag({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-1 text-[11px] text-black bg-black/8 px-2.5 py-1 rounded-sm">
      <span>{label}</span>
      <button
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="
          w-4 h-4 flex items-center justify-center rounded-full ml-0.5
          text-black
          hover:bg-black hover:text-white
          active:bg-black/70 active:text-white active:scale-90
          transition-all duration-100
        "
      >
        <X className="w-2.5 h-2.5" strokeWidth={2.5} />
      </button>
    </div>
  );
}

export function ActiveFilters({
  filters,
  categories,
  updateFilter,
  clearFilters,
}: Props) {
  const activeTags = buildActiveTags(filters, categories, updateFilter);

  return (
    <div className="px-4 lg:px-12 xl:px-16 py-3 border-b border-black/10 flex items-center gap-2 flex-wrap">
      <span className="text-[11px] text-black tracking-wide font-medium">
        Filters:
      </span>
      {activeTags.map((tag) => (
        <ActiveTag key={tag.key} label={tag.label} onRemove={tag.onRemove} />
      ))}
      <button
        onClick={clearFilters}
        className="
          text-[11px] text-black
          border-b border-black pb-px
          hover:border-transparent hover:text-black/50
          active:text-black/30 active:scale-95
          transition-all duration-100
        "
      >
        Clear all
      </button>
    </div>
  );
}
