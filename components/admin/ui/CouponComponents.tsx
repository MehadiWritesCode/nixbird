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

import type { Coupon } from "@/types/couponTypes";
import { fmtDate } from "@/lib/utils/Coupon";

// ── Toggle ──────────────────────────────────────────────────────────────────
export function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center transition-colors duration-200 ${on ? "bg-stone-800" : "bg-stone-200"}`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 bg-white shadow-sm transition-transform duration-200 ${on ? "translate-x-[18px]" : "translate-x-[3px]"}`}
      />
    </button>
  );
}

// ── StatusBadge ─────────────────────────────────────────────────────────────
export function StatusBadge({ c, expired }: { c: Coupon; expired: boolean }) {
  if (expired)
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.06em] uppercase font-medium text-red-500">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
        Expired
      </span>
    );
  if (c.is_active)
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.06em] uppercase font-medium text-emerald-600">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        Active
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.06em] uppercase font-medium text-stone-400">
      <span className="w-1.5 h-1.5 rounded-full bg-stone-300" />
      Inactive
    </span>
  );
}

// ── Field ───────────────────────────────────────────────────────────────────
export function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] tracking-[0.08em] uppercase text-stone-500 font-medium">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-[11px] text-stone-400">{hint}</p>}
    </div>
  );
}

// ── CouponRow (table row) ────────────────────────────────────────────────────
export function CouponTableRow({
  c,
  deleteConfirm,
  onDelete,
  onCancelDelete,
  onToggleActive,
  onEdit,
  onRequestDelete,
  isExpired,
}: {
  c: Coupon;
  deleteConfirm: string | null;
  onDelete: (id: string) => void;
  onCancelDelete: () => void;
  onToggleActive: (id: string, current: boolean) => void;
  onEdit: (c: Coupon) => void;
  onRequestDelete: (id: string) => void;
  isExpired: (c: Coupon) => boolean;
}) {
  if (deleteConfirm === c.id) {
    return (
      <div className="flex items-center justify-between px-5 py-4 bg-red-50 gap-3 flex-wrap">
        <p className="text-[12px] text-red-600 tracking-wide flex items-center gap-2">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          Delete{" "}
          <strong className="mx-1 font-mono tracking-widest">{c.code}</strong>{" "}
          permanently?
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onDelete(c.id)}
            className="px-3 py-1.5 bg-red-600 text-white text-[11px] tracking-[0.08em] uppercase hover:bg-red-700 transition-colors"
          >
            Delete
          </button>
          <button
            onClick={onCancelDelete}
            className="px-3 py-1.5 border border-stone-300 text-[11px] tracking-[0.08em] uppercase text-stone-500 hover:border-stone-500 bg-white transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  const exp = isExpired(c);
  const discountStr =
    c.discount_type === "fixed"
      ? `৳${c.discount_value} off`
      : `${c.discount_value}% off`;
  const pct = c.max_uses_total
    ? Math.min(100, Math.round(((c.usage_count ?? 0) / c.max_uses_total) * 100))
    : 0;

  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr_1fr_120px_96px] px-5 py-4 items-center gap-3 sm:gap-0 hover:bg-stone-50 transition-colors ${!c.is_active && !exp ? "opacity-40" : ""}`}
    >
      {/* Code + meta */}
      <div className="flex flex-col gap-1">
        <span className="inline-flex items-center gap-1.5 self-start border border-stone-200 px-2 py-1 font-mono text-[12px] tracking-widest text-stone-700 font-medium bg-stone-50">
          <svg
            width="9"
            height="9"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#a8a29e"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
          {c.code}
        </span>
        {c.description && (
          <p className="text-[12px] text-stone-400 tracking-wide">
            {c.description}
          </p>
        )}
        {c.coupon_type === "first_login" && (
          <span className="self-start text-[10px] tracking-[0.08em] uppercase font-medium text-blue-500 bg-blue-50 px-1.5 py-0.5">
            Welcome gift
          </span>
        )}
        {c.max_uses_total != null && (
          <div className="mt-0.5">
            <p className="text-[11px] text-stone-400 mb-1">
              {c.usage_count ?? 0} / {c.max_uses_total} used
            </p>
            <div className="h-px w-24 bg-stone-200">
              <div
                className="h-full bg-stone-600 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Discount */}
      <div className="flex flex-col gap-1">
        <span className="self-start text-[11px] tracking-[0.04em] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1">
          {discountStr}
        </span>
        {c.discount_type === "percent" && c.max_discount_amount && (
          <p className="text-[11px] text-stone-400">
            Max ৳{c.max_discount_amount}
          </p>
        )}
      </div>

      {/* Min order */}
      <p className="text-[13px] text-stone-600 tracking-wide">
        ৳{c.min_order_amount}
      </p>

      {/* Expires */}
      <p
        className={`text-[13px] tracking-wide ${exp ? "text-red-500" : !c.valid_until ? "text-stone-400 italic" : "text-stone-600"}`}
      >
        {fmtDate(c.valid_until)}
      </p>

      {/* Status */}
      <div>
        <StatusBadge c={c} expired={exp} />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 sm:justify-end">
        <Toggle
          on={c.is_active}
          onClick={() => onToggleActive(c.id, c.is_active)}
        />
        <button
          onClick={() => onEdit(c)}
          title="Edit"
          className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
        <button
          onClick={() => onRequestDelete(c.id)}
          title="Delete"
          className="p-1.5 text-stone-400 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
