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

import { Check, AlertCircle } from "lucide-react";
import type { ToastType } from "../types/types";

interface ToastProps {
  message: string;
  type: ToastType;
}

export function Toast({ message, type }: ToastProps) {
  return (
    <div
      className={`
      fixed bottom-6 left-1/2 -translate-x-1/2 z-50
      flex items-center gap-2.5 px-5 py-3
      text-[11px] tracking-[0.08em] shadow-lg
      ${type === "success" ? "bg-stone-900 text-white" : "bg-red-600 text-white"}
    `}
    >
      {type === "success" ? (
        <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
      ) : (
        <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
      )}
      {message}
    </div>
  );
}
