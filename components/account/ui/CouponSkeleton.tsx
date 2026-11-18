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

export function CouponSkeleton() {
  return (
    <div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="border-b border-stone-100 px-6 lg:px-10 py-5 animate-pulse"
          style={{ animationDelay: `${i * 100}ms` }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="space-y-2">
              <div className="h-7 w-10 bg-stone-100 rounded-sm" />
              <div className="h-2 w-6 bg-stone-100 rounded-sm" />
            </div>
            <div className="h-2 w-12 bg-stone-100 rounded-sm mt-1" />
          </div>
          <div className="h-3 w-2/5 bg-stone-100 rounded-sm mb-2" />
          <div className="h-2 w-1/3 bg-stone-100 rounded-sm" />
        </div>
      ))}
    </div>
  );
}
