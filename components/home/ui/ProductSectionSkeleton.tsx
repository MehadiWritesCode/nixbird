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

export default function ProductSectionSkeleton() {
  return (
    <section className="py-12 px-4 md:px-8">
      {/* Eyebrow + Title skeleton */}
      <div className="mb-8 flex items-end justify-between">
        <div className="space-y-2">
          <div className="h-3 w-20 rounded bg-gray-200 animate-pulse" />
          <div className="h-7 w-40 rounded bg-gray-200 animate-pulse" />
        </div>
        <div className="h-4 w-16 rounded bg-gray-200 animate-pulse" />
      </div>

      {/* Product card skeletons */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3">
            {/* Image placeholder */}
            <div className="aspect-[3/4] w-full rounded-lg bg-gray-200 animate-pulse" />
            {/* Name */}
            <div className="h-4 w-3/4 rounded bg-gray-200 animate-pulse" />
            {/* Price */}
            <div className="h-4 w-1/3 rounded bg-gray-200 animate-pulse" />
          </div>
        ))}
      </div>
    </section>
  );
}
