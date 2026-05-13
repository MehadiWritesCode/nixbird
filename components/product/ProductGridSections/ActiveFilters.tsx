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
    <div className="flex items-center gap-1.5 text-[11px] text-stone-700 bg-stone-100 px-2.5 py-1 rounded-sm">
      {label}
      <button
        onClick={onRemove}
        className="text-stone-400 hover:text-stone-700 transition-colors"
      >
        <X className="w-3 h-3" strokeWidth={2} />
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
    <div className="px-4 lg:px-12 xl:px-16 py-3 border-b border-stone-100 flex items-center gap-2 flex-wrap">
      <span className="text-[11px] text-stone-400 tracking-wide">Filters:</span>
      {activeTags.map((tag) => (
        <ActiveTag key={tag.key} label={tag.label} onRemove={tag.onRemove} />
      ))}
      <button
        onClick={clearFilters}
        className="text-[11px] text-stone-400 hover:text-stone-700 transition-colors underline underline-offset-2"
      >
        Clear all
      </button>
    </div>
  );
}
