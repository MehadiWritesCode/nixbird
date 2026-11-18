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

export function SkeletonCard() {
  return (
    <div className="flex flex-col gap-1.5" aria-hidden="true">
      <div className="w-full aspect-[3/4] bg-stone-100 animate-pulse rounded-sm" />
      <div className="h-1.5 w-8 bg-stone-100 animate-pulse rounded" />
      <div className="h-2.5 w-full bg-stone-100 animate-pulse rounded" />
      <div className="h-2.5 w-10 bg-stone-100 animate-pulse rounded" />
    </div>
  );
}
