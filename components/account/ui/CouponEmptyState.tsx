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

import { Tag } from "lucide-react";

export function CouponEmptyState() {
  return (
    <div className="py-20 flex flex-col items-center gap-4">
      <Tag className="w-5 h-5 text-stone-300" strokeWidth={1} />
      <div className="text-center space-y-1.5">
        <p className="text-[13px] text-stone-500 tracking-wide">
          No offers yet
        </p>
        <p className="text-[9px] tracking-[0.2em] uppercase text-stone-300">
          Exclusive discounts will appear here
        </p>
      </div>
    </div>
  );
}
