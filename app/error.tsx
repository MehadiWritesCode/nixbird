'use client'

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

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function Error({
  reset,
}: {
  error: Error
  reset: () => void
}) {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <p
          className="text-[64px] font-light text-stone-100 leading-none mb-6"
          style={{ fontFamily: 'var(--font-cormorant)' }}
        >
          Oops
        </p>
        <p className="text-[11px] tracking-[0.2em] uppercase text-stone-400 mb-2">
          Something went wrong
        </p>
        <p className="text-[13px] text-stone-400 font-light mb-8">
          We couldn&apos;t load this page. Please try again.
        </p>
        <div className="flex items-center justify-center gap-6">
          <button
            onClick={reset}
            className="text-[11px] tracking-[0.12em] uppercase text-white bg-stone-800 hover:bg-black px-6 py-3 transition-colors"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-[11px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
          >
            <ArrowLeft className="w-3 h-3" strokeWidth={1.5} />
            Home
          </Link>
        </div>
      </div>
    </div>
  )
}
