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
import { ROUTES } from "@/constants";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      {/* Large 404 */}
      <p
        className="text-[120px] md:text-[180px] font-normal text-black/[0.04] leading-none select-none"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
      >
        404
      </p>

      {/* Content */}
      <div className="flex flex-col items-center -mt-6 md:-mt-10">
        <div className="w-8 h-px bg-black mb-6" />

        <p className="text-[10px] tracking-[0.25em] uppercase text-black/40 mb-3 font-medium">
          Page Not Found
        </p>

        <h1
          className="text-[28px] md:text-[36px] font-normal text-black leading-tight text-center mb-3"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          Lost in the collection?
        </h1>

        <p className="text-[12px] tracking-wide text-black/50 text-center max-w-[260px] leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        {/* Back home */}
        <Link
          href={ROUTES.home}
          className="mt-10 inline-flex items-center gap-2 bg-black text-white text-[10.5px] tracking-[0.18em] uppercase px-8 py-3.5 hover:bg-black/80 transition-all duration-200 font-semibold"
        >
          Back to Home
        </Link>

        {/* ✅ ROUTES.men সরানো হয়েছে — ROUTES.home দিয়ে replace */}
        <Link
          href={ROUTES.home}
          className="mt-4 text-[11px] tracking-[0.14em] uppercase text-black/40 hover:text-black transition-colors duration-200 group relative"
        >
          <span className="relative">
            Browse Collection
            <span className="absolute -bottom-px left-0 w-0 h-px bg-black group-hover:w-full transition-all duration-300" />
          </span>
        </Link>
      </div>
    </main>
  );
}
