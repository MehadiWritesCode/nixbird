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

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { AdminOrder } from "@/lib/queries/admin";
import { STATUS_OPTIONS, STATUS_STYLES } from "@/lib/utils/order";

// ── Status Badge ──────────────────────────────────────────────────────────────

export function StatusBadge({ status }: { status: string | null }) {
  return (
    <span
      className={`inline-block text-[9px] tracking-[0.14em] uppercase px-2.5 py-1 font-medium ${
        STATUS_STYLES[status ?? "pending"]
      }`}
    >
      {status ?? "pending"}
    </span>
  );
}

// ── Status Select ─────────────────────────────────────────────────────────────

type Props = {
  order: AdminOrder;
  updatingId: string | null;
  onStatusChange: (order: AdminOrder, status: string) => void;
};

export function OrderStatusUpdate({
  order,
  updatingId,
  onStatusChange,
}: Props) {
  const current = order.status ?? "pending";
  const isUpdating = updatingId === order.id;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // outside click এ বন্ধ
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (status: string) => {
    setOpen(false);
    if (status !== current) onStatusChange(order, status);
  };

  return (
    <div ref={ref} className="relative inline-block">
      {/* Trigger */}
      <button
        onClick={() => !isUpdating && setOpen((v) => !v)}
        disabled={isUpdating}
        className="flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <StatusBadge status={current} />
        <ChevronDown
          className={`w-3.5 h-3.5 text-stone-500 shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.5}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-stone-200 shadow-md min-w-[130px]">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => handleSelect(s)}
              className={`w-full flex items-center justify-between px-3 py-2 text-[11px] tracking-[0.08em] uppercase text-left hover:bg-stone-50 transition-colors ${
                s === current
                  ? "text-stone-900 font-semibold"
                  : "text-stone-600"
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
              {s === current && (
                <Check className="w-3 h-3 text-stone-800" strokeWidth={2} />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
