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

// @/conmponents/ui/shared/BackLink.tsx
"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

interface BackLinkProps {
  fallbackHref?: string;
  label?: string;
  className?: string;
}

export function BackLink({
  fallbackHref = "/",
  label = "back",
  className = "",
}: BackLinkProps) {
  const router = useRouter();

  const handleBack = useCallback(() => {
    // SSR safe
    const canGoBack =
      typeof window !== "undefined" && window.history.length > 1;

    if (canGoBack) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }, [router, fallbackHref]);

  return (
    <button
      onClick={handleBack}
      aria-label={`Go back to ${label}`}
      className={`group inline-flex items-center gap-1.5 text-[10px]
        tracking-[0.22em] uppercase font-semibold text-stone-600 border-b
        border-stone-300 pb-px transition-all duration-150
        hover:text-stone-900 hover:border-stone-900 active:text-stone-900
        active:scale-95 focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-stone-900 focus-visible:ring-offset-2
        rounded-sm ${className}`}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden="true"
        className="flex-shrink-0 transition-transform duration-200
          group-hover:-translate-x-0.5"
      >
        <path
          d="M8 2L4 6L8 10"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </button>
  );
}
