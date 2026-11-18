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

import dynamic from "next/dynamic";

const CartPage = dynamic(() => import("./CartPage"), {
  ssr: false,
  loading: () => (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
        <div className="h-8 w-48 bg-stone-100 rounded animate-pulse mb-8" />
        <div className="flex flex-col gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-4 py-6 border-b border-stone-100">
              <div className="w-[72px] h-[90px] bg-stone-100 animate-pulse shrink-0" />
              <div className="flex flex-col gap-2 flex-1 pt-1">
                <div className="h-4 w-40 bg-stone-100 animate-pulse rounded" />
                <div className="h-3 w-20 bg-stone-100 animate-pulse rounded" />
                <div className="h-4 w-16 bg-stone-100 animate-pulse rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  ),
});

export default function CartWrapper() {
  return <CartPage />;
}
