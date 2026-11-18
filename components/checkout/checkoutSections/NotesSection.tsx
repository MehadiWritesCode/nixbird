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

type Props = {
  notes: string;
  setNotes: (v: string) => void;
};

export function NotesSection({ notes, setNotes }: Props) {
  return (
    <section className="px-2 sm:px-0 py-5 sm:py-6 lg:py-0">
      <div className="flex items-center gap-3 mb-3">
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-zinc-900 text-white text-[9px] font-semibold shrink-0">
          3
        </span>
        <span className="text-[10px] tracking-[0.22em] uppercase text-zinc-500 font-semibold">
          Order Notes
        </span>
        <span className="text-[10px] text-zinc-600 uppercase tracking-wide">
          — Optional
        </span>
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Any special instructions..."
        rows={2}
        className="w-full bg-transparent border-b px-2 border-zinc-200 py-2 text-[13px] outline-none resize-none transition-colors tracking-wide leading-relaxed text-zinc-900 placeholder:text-zinc-400"
        style={{ fontFamily: "inherit" }}
        onFocus={(e) => (e.currentTarget.style.borderBottomColor = "#18181b")}
        onBlur={(e) => (e.currentTarget.style.borderBottomColor = "#e4e4e7")}
      />
    </section>
  );
}
