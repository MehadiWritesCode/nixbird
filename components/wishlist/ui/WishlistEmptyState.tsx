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

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { ROUTES } from "@/constants/routes";

export function WishlistEmptyState() {
  return (
    <div className="py-24 flex flex-col items-center gap-5 text-center">
      <ShoppingBag className="w-10 h-10 text-stone-200" strokeWidth={1} />
      <p
        className="text-[28px] font-light text-stone-300"
        style={{ fontFamily: "var(--font-cormorant)" }}
      >
        No saved items yet
      </p>
      <Link
        href={ROUTES.home}
        className="flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-stone-800 border-b border-stone-300 pb-0.5 hover:border-stone-800 transition-colors group mt-2"
      >
        Browse Collection
        <span className="group-hover:translate-x-1 transition-transform">
          →
        </span>
      </Link>
    </div>
  );
}
