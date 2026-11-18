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
import { ShoppingBag, ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { BackLink } from "@/components/ui/shared/BackLink";

export function CartEmptyState() {
  return (
    <div className="min-h-screen bg-white">
      <div className="px-4 sm:px-6 pt-5">
        <BackLink />
      </div>
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-8 px-4">
        <div className="relative">
          <div className="w-24 h-24 border border-stone-200 rounded-full flex items-center justify-center bg-stone-50">
            <ShoppingBag className="w-9 h-9 text-stone-400" strokeWidth={1} />
          </div>
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-stone-900 rounded-full flex items-center justify-center">
            <span className="text-white text-[10px] font-medium">0</span>
          </div>
        </div>
        <div className="text-center space-y-2">
          <p
            className="text-[38px] font-light text-stone-800 tracking-wide leading-tight"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Your bag is empty
          </p>
          <p className="text-[11px] uppercase tracking-[0.18em] text-stone-500">
            Looks like you haven&apos;t added anything yet
          </p>
        </div>
        <Link
          href={ROUTES.home}
          className="group inline-flex items-center gap-2.5 text-[11px] tracking-[0.16em] uppercase text-white bg-stone-800 hover:bg-black px-8 py-3.5 transition-all duration-200"
        >
          Shop Collection
          <ArrowRight
            className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200"
            strokeWidth={1.5}
          />
        </Link>
      </div>
    </div>
  );
}
