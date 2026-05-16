"use client";

import { useEffect, useRef, useCallback } from "react";
import { X } from "lucide-react";
import {
  SIZE_GUIDES,
  getSizeGuideKey,
  SizeRow,
  KidsSizeRow,
} from "@/constants/sizeguide";
import { useSwipeToClose } from "@/hooks/useSwipetoClose";

type Props = {
  open: boolean;
  onClose: () => void;
  categorySlug: string;
  categoryName: string;
};

function isKids(sizes: SizeRow[] | KidsSizeRow[]): sizes is KidsSizeRow[] {
  return "age" in sizes[0];
}

export default function SizeGuideDrawer({
  open,
  onClose,
  categorySlug,
  categoryName,
}: Props) {
  const key = getSizeGuideKey(categorySlug);
  const guide = SIZE_GUIDES[key];
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const { onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose({
    onClose,
    direction: "right",
    drawerRef,
  });

  // Focus trap
  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleTab);
    return () => document.removeEventListener("keydown", handleTab);
  }, [open]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (open) document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, handleKeyDown]);

  // Scroll lock (iOS safe)
  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY;
    document.body.style.cssText = `overflow:hidden;position:fixed;top:-${scrollY}px;width:100%`;
    return () => {
      document.body.style.cssText = "";
      window.scrollTo(0, scrollY);
    };
  }, [open]);

  const kids = guide.sizes.length > 0 && isKids(guide.sizes);
  const sizeRows = guide.sizes as SizeRow[];
  const hasHip = !kids && !!sizeRows[0]?.hip;
  const hasLength = !kids && !!sizeRows[0]?.length;

  const headers = kids
    ? ["Size", "Age", "Height", "Chest"]
    : [
        "Size",
        "Chest",
        "Waist",
        ...(hasHip ? ["Hip"] : []),
        ...(hasLength ? ["Length"] : []),
      ];

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[90] bg-black/25 transition-opacity duration-300 ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Size Guide"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className={`fixed top-0 right-0 z-[100] h-full w-full sm:max-w-[420px] bg-white flex flex-col transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100 shrink-0">
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-0.5">
              {categoryName}
            </p>
            <p className="text-[13px] tracking-wide text-stone-800 font-medium">
              Size Guide
            </p>
          </div>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center bg-black text-white hover:text-stone-400 transition-colors"
            aria-label="Close size guide"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Size Table */}
          <div className="px-6 py-6 border-b border-stone-100">
            <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 mb-4">
              Measurements in {guide.unit}
            </p>
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full min-w-[280px]">
                <thead>
                  <tr>
                    {headers.map((h, i) => (
                      <th
                        key={h}
                        className={`py-2.5 text-[10px] tracking-[0.12em] uppercase font-medium text-stone-400 border-b border-stone-200 ${
                          i === 0 ? "text-left pr-6" : "text-center px-3"
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guide.sizes.map((row, i) => {
                    const isLast = i === guide.sizes.length - 1;
                    return (
                      <tr
                        key={row.size}
                        className={`${!isLast ? "border-b border-stone-100" : ""} hover:bg-stone-50 transition-colors`}
                      >
                        <td className="py-3.5 pr-6 text-left">
                          <span className="inline-flex items-center justify-center w-9 h-7 border border-stone-800 text-[11px] font-medium text-stone-800 tracking-wide">
                            {row.size}
                          </span>
                        </td>

                        {kids ? (
                          <>
                            <td className="py-3.5 px-3 text-center text-[12px] text-stone-500 whitespace-nowrap">
                              {(row as KidsSizeRow).age}
                            </td>
                            <td className="py-3.5 px-3 text-center text-[12px] text-stone-500">
                              {(row as KidsSizeRow).height}
                            </td>
                            <td className="py-3.5 px-3 text-center text-[12px] text-stone-500">
                              {row.chest}
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="py-3.5 px-3 text-center text-[12px] text-stone-500">
                              {row.chest}
                            </td>
                            <td className="py-3.5 px-3 text-center text-[12px] text-stone-500">
                              {(row as SizeRow).waist}
                            </td>
                            {hasHip && (
                              <td className="py-3.5 px-3 text-center text-[12px] text-stone-500">
                                {(row as SizeRow).hip}
                              </td>
                            )}
                            {hasLength && (
                              <td className="py-3.5 px-3 text-center text-[12px] text-stone-500">
                                {(row as SizeRow).length}
                              </td>
                            )}
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* How to Measure */}
          <div className="px-6 py-6">
            <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 mb-5">
              How to measure
            </p>
            <div className="flex flex-col gap-5">
              {guide.howToMeasure.map((tip, i) => {
                const [label, desc] = tip.split(" — ");
                return (
                  <div key={i} className="flex gap-4">
                    <div className="w-px bg-stone-200 shrink-0 ml-1.5 mt-1.5" />
                    <div>
                      <p className="text-[12px] font-medium text-stone-800 mb-0.5">
                        {label}
                      </p>
                      <p className="text-[12px] text-stone-400 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-stone-100 shrink-0">
          <p className="text-[11px] text-stone-400 leading-relaxed">
            Between sizes? Size up for a comfortable fit.
          </p>
        </div>
      </div>
    </>
  );
}
