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

import { WinnerBadge } from "./Ui";

type Props = {
  label: string;
  a: React.ReactNode;
  b: React.ReactNode;
  winner?: "A" | "B" | null;
  highlight?: boolean;
};

export function CompareRow({ label, a, b, winner, highlight }: Props) {
  return (
    <div
      className={`border-b border-black/[0.06] ${highlight ? "bg-[#FAFAFA]" : "bg-white"}`}
    >
      <div className="px-2 sm:px-3 pt-1.5 sm:pt-2 pb-0.5 sm:pb-1">
        <span className="text-[9px] tracking-[0.1em] uppercase text-black/30 font-semibold">
          {label}
        </span>
      </div>
      <div className="grid grid-cols-2">
        <div
          className={`px-2 sm:px-3 pb-2 sm:pb-2.5 border-r border-black/[0.06] ${
            winner === "A" ? "bg-black/[0.02]" : ""
          }`}
        >
          <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap text-[11px] sm:text-[12px] text-black">
            {a}
            {winner === "A" && <WinnerBadge side="A" winner={winner} />}
          </div>
        </div>
        <div
          className={`px-2 sm:px-3 pb-2 sm:pb-2.5 ${
            winner === "B" ? "bg-black/[0.02]" : ""
          }`}
        >
          <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap text-[11px] sm:text-[12px] text-black">
            {b}
            {winner === "B" && <WinnerBadge side="B" winner={winner} />}
          </div>
        </div>
      </div>
    </div>
  );
}
