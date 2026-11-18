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

export default function IconToast({
  show,
  message,
  description,
}: {
  show: boolean;
  message: string;
  description: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`absolute top-full right-0 mt-3 z-50 transition-all duration-200 ease-out ${
        show
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 -translate-y-1.5 pointer-events-none"
      }`}
    >
      {/* Arrow */}
      <div className="absolute -top-[5px] right-[18px] w-[9px] h-[9px] bg-black rotate-45 border-l border-t border-black/10" />

      {/* Toast body */}
      <div className="bg-black border border-black/10 px-4 py-3 min-w-[160px] shadow-[0_8px_24px_rgba(0,0,0,0.15)]">
        {/* Message */}
        <p className="text-[9.5px] font-semibold text-white uppercase tracking-[0.18em] leading-none">
          {message}
        </p>

        {/* Divider */}
        <div className="w-full h-px bg-white/10 my-2" />

        {/* Description */}
        <p className="text-[10px] text-white/60 leading-none tracking-[0.04em]">
          {description}
        </p>
      </div>
    </div>
  );
}
