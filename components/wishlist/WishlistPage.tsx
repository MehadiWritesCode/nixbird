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

import { useWishlistStore } from "@/store/wishlistStore";
import { BackLink } from "@/components/ui/shared/BackLink";
import { WishlistEmptyState } from "./ui/WishlistEmptyState";
import { WishlistItem } from "./ui/WishlistItem";

export default function WishlistPage() {
  const { items, removeItem } = useWishlistStore();

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8">
        <div className="mb-6">
          <BackLink />
        </div>

        <div className="pb-6 border-b border-stone-200 mb-8">
          <p className="text-[10px] tracking-[0.22em] uppercase text-stone-400 mb-2">
            Saved Items
          </p>
          <h1
            className="text-[32px] font-light text-stone-900"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            My Wishlist
          </h1>
        </div>

        {items.length === 0 ? (
          <WishlistEmptyState />
        ) : (
          <>
            <p className="text-[12px] text-stone-400 tracking-wide mb-6">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
            <div className="divide-y divide-stone-100">
              {items.map((item) => (
                <WishlistItem key={item.id} item={item} onRemove={removeItem} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
