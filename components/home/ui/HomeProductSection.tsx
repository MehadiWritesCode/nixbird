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
import { ROUTES } from "@/constants/routes";
import { Product } from "@/types/product";
import ProductCard from "@/components/ui/shared/ProductCard";

type Props = {
  products: Product[];
  eyebrow: string;
  title: string;
  viewAllHref?: string;
};

export default function HomeProductSection({
  products,
  eyebrow,
  title,
  viewAllHref = ROUTES.department("clothing", "men"),
}: Props) {
  return (
    <section className="bg-white pt-2 pb-10 md:pb-10">
      {/* ── Header ── */}
      <div className="px-5 md:px-8 lg:px-12 py-6 md:py-8">
        <div className="flex items-baseline gap-5">
          <p className="text-[9px] tracking-[0.38em] uppercase text-stone-900 font-normal shrink-0">
            {eyebrow}
          </p>
          <div className="flex-1 h-px bg-stone-200" />
          <Link
            href={viewAllHref}
            className="group hidden sm:flex items-center gap-1.5 text-[9px] tracking-[0.28em] uppercase text-stone-400 hover:text-stone-900 transition-colors duration-300 shrink-0"
          >
            <span>View All</span>
            <span className="transition-transform duration-300 group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
      </div>

      {/* ── Grid ── */}
      {products.length === 0 ? (
        <div className="px-5 md:px-8 lg:px-12">
          <EmptyState />
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-[2px] gap-y-10 md:gap-y-14">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* ── View All — mobile ── */}
      <div className="sm:hidden mt-4 px-5">
        <Link
          href={viewAllHref}
          className="group inline-flex items-baseline gap-1.5 text-[9px] tracking-[0.28em] uppercase text-stone-400 hover:text-stone-900 transition-colors duration-300"
        >
          <span>View All</span>
          <span className="transition-transform duration-300 group-hover:translate-x-0.5">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}

function EmptyState() {
  return (
    <div className="py-28 text-center">
      <p
        className="text-[clamp(28px,5vw,42px)] font-light text-stone-200 mb-4 tracking-wide"
        style={{ fontFamily: "var(--font-cormorant)" }}
      >
        Coming Soon
      </p>
      <span className="inline-block w-8 h-px bg-stone-300 mb-4" />
      <p className="text-[9px] tracking-[0.3em] uppercase text-stone-300">
        New arrivals on the way
      </p>
    </div>
  );
}
