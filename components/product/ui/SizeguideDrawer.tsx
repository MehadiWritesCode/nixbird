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

import { X } from "lucide-react";
import {
  SIZE_GUIDES,
  getSizeGuideKey,
  SizeRow,
  KidsSizeRow,
} from "@/constants/sizeguide";
import DrawerTransition from "@/components/ui/shared/DrawerTransition";

type Props = {
  open: boolean;
  onClose: () => void;
  categorySlug: string;
  categoryName: string;
};

function isKids(sizes: SizeRow[] | KidsSizeRow[]): sizes is KidsSizeRow[] {
  return sizes.length > 0 && "age" in sizes[0];
}

function splitTip(tip: string): { label: string; desc: string } {
  const separator = tip.indexOf(" — ");
  if (separator === -1) return { label: tip, desc: "" };
  return {
    label: tip.slice(0, separator),
    desc: tip.slice(separator + 3),
  };
}

export default function SizeGuideDrawer({
  open,
  onClose,
  categorySlug,
  categoryName,
}: Props) {
  const key = getSizeGuideKey(categorySlug);
  const guide = SIZE_GUIDES[key];

  if (!guide) return null;

  const kids = isKids(guide.sizes);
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
    <DrawerTransition
      open={open}
      onClose={onClose}
      side="right"
      width="min(420px, 100vw)"
      zIndex={100}
      backdropColor="rgba(0,0,0,0.25)"
      animationDuration={300}
      enableSwipeToClose
    >
      {({ handleClose }) => (
        <>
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
              onClick={handleClose}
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
                  const { label, desc } = splitTip(tip);
                  return (
                    <div key={i} className="flex gap-4">
                      <div className="w-px bg-stone-200 shrink-0 ml-1.5 mt-1.5" />
                      <div>
                        <p className="text-[12px] font-medium text-stone-800 mb-0.5">
                          {label}
                        </p>
                        {desc && (
                          <p className="text-[12px] text-stone-400 leading-relaxed">
                            {desc}
                          </p>
                        )}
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
        </>
      )}
    </DrawerTransition>
  );
}
