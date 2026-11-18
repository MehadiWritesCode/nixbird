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

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-white px-4">
      <p
        className="text-5xl font-light text-stone-300 tracking-[0.2em] uppercase"
        style={{ fontFamily: "var(--font-cormorant)" }}
      >
        Nixbird
      </p>
      <div className="text-center">
        <p className="text-[14px] text-stone-500 tracking-wide mb-2">
          You&apos;re offline
        </p>
        <p className="text-[12px] text-stone-400 tracking-wide">
          Check your connection and try again
        </p>
      </div>
      <button
        onClick={() => window.location.reload()}
        className="text-[11px] tracking-[0.14em] uppercase text-stone-800 border-b border-stone-300 pb-0.5 hover:border-stone-800 transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}
