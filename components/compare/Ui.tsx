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

import { useState } from "react";
import type { SearchProduct } from "./types";
import { getUniqueColors, resolveColor } from "./helpers";

// ── SizeChips ─────────────────────────────────────────────────────────────────

export function SizeChips({ sizes }: { sizes: string[] }) {
  if (!sizes.length)
    return <span className="text-black/25 text-[11px]">—</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {sizes.map((s) => (
        <span
          key={s}
          className="border border-black/15 text-[10px] px-1.5 py-0.5 font-medium text-black"
        >
          {s}
        </span>
      ))}
    </div>
  );
}

// ── ColorDots ─────────────────────────────────────────────────────────────────

export function ColorDots({ product }: { product: SearchProduct }) {
  const colors = getUniqueColors(product);
  if (!colors.length)
    return <span className="text-black/25 text-[11px]">—</span>;
  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      {colors.map((v) => (
        <span
          key={v.color}
          title={v.color}
          className="w-4 h-4 rounded-full border border-black/15 shrink-0 inline-block"
          style={{ backgroundColor: resolveColor(v.color, v.color_hex) }}
        />
      ))}
      <span className="text-[10px] text-black/40">
        {colors.length} color{colors.length !== 1 ? "s" : ""}
      </span>
    </div>
  );
}

// ── WinnerBadge ───────────────────────────────────────────────────────────────

export function WinnerBadge({
  side,
  winner,
}: {
  side: "A" | "B";
  winner: "A" | "B" | null;
}) {
  if (!winner || winner !== side) return null;
  return (
    <span className="inline-flex items-center gap-0.5 text-[8px] tracking-[0.08em] uppercase bg-black text-white px-1.5 py-0.5 font-bold shrink-0">
      ✓ Better
    </span>
  );
}

// ── DescriptionCell ───────────────────────────────────────────────────────────

export function DescriptionCell({ text }: { text: string | null | undefined }) {
  const [expanded, setExpanded] = useState(false);

  if (!text)
    return (
      <span className="text-black/25 italic text-[11px]">No description</span>
    );

  const plain = text
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/- /g, "· ")
    .trim();

  const isLong = plain.length > 100;
  const display = !isLong || expanded ? plain : plain.slice(0, 100) + "…";

  return (
    <div>
      <p className="text-[11px] text-black/60 leading-relaxed">{display}</p>
      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-0.5 text-[10px] text-black/35 hover:text-black underline transition-colors"
        >
          {expanded ? "Less" : "More"}
        </button>
      )}
    </div>
  );
}
