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

import { Toggle, Field } from "../ui/CouponComponents";
import { inputCls, selectCls, randomCode } from "@/lib/utils/Coupon";
import type { FormState, DiscountType, CouponType } from "@/types/couponTypes";

interface CouponFormProps {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  editId: string | null;
  saving: boolean;
  error: string | null;
  onSave: () => void;
  onCancel: () => void;
}

export function CouponForm({
  form,
  setForm,
  editId,
  saving,
  error,
  onSave,
  onCancel,
}: CouponFormProps) {
  return (
    <div className="bg-white border border-stone-200 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-stone-50">
        <p className="text-[11px] tracking-[0.12em] uppercase text-stone-500 font-medium">
          {editId ? "Edit Coupon" : "New Coupon"}
        </p>
        <button
          onClick={onCancel}
          className="text-[11px] text-stone-400 hover:text-stone-700 tracking-wide transition-colors"
        >
          Cancel
        </button>
      </div>

      <div className="p-5 sm:p-6 flex flex-col gap-6">
        {error && (
          <div className="px-4 py-3 bg-red-50 border border-red-200 text-[12px] text-red-600 tracking-wide">
            {error}
          </div>
        )}

        {/* ── Basic Info ── */}
        <section>
          <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 font-medium mb-4 pb-2 border-b border-stone-100">
            Basic Info
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Coupon Code" required>
              <div className="flex items-center gap-2">
                <input
                  className={inputCls + " font-mono tracking-widest uppercase"}
                  placeholder="SAVE50"
                  value={form.code}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      code: e.target.value.toUpperCase(),
                    }))
                  }
                />
                <button
                  onClick={() => setForm((f) => ({ ...f, code: randomCode() }))}
                  className="shrink-0 px-3 h-9 border border-stone-200 text-[11px] tracking-[0.06em] uppercase text-stone-500 hover:border-stone-400 hover:text-stone-700 transition-colors bg-white"
                >
                  Generate
                </button>
              </div>
            </Field>
            <Field label="Description" hint="Shown to customers at checkout">
              <input
                className={inputCls}
                placeholder="e.g. Summer sale discount"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </Field>
          </div>
        </section>

        {/* ── Discount ── */}
        <section>
          <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 font-medium mb-4 pb-2 border-b border-stone-100">
            Discount
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Type" required>
              <select
                className={selectCls}
                value={form.discount_type}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    discount_type: e.target.value as DiscountType,
                  }))
                }
              >
                <option value="fixed">Fixed Amount (৳)</option>
                <option value="percent">Percentage (%)</option>
              </select>
            </Field>
            <Field
              label={`Value ${form.discount_type === "percent" ? "(%)" : "(৳)"}`}
              required
            >
              <input
                className={inputCls}
                type="number"
                min="1"
                placeholder={form.discount_type === "fixed" ? "50" : "10"}
                value={form.discount_value}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    discount_value: Number(e.target.value),
                  }))
                }
              />
            </Field>
            {form.discount_type === "percent" && (
              <Field label="Max Cap (৳)" hint="Blank = no cap">
                <input
                  className={inputCls}
                  type="number"
                  placeholder="e.g. 150"
                  value={form.max_discount_amount}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      max_discount_amount: e.target.value,
                    }))
                  }
                />
              </Field>
            )}
          </div>
        </section>

        {/* ── Rules & Limits ── */}
        <section>
          <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 font-medium mb-4 pb-2 border-b border-stone-100">
            Rules & Limits
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Min Order (৳)" required>
              <input
                className={inputCls}
                type="number"
                min="0"
                placeholder="399"
                value={form.min_order_amount}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    min_order_amount: Number(e.target.value),
                  }))
                }
              />
            </Field>
            <Field label="Total Max Uses" hint="Blank = unlimited">
              <input
                className={inputCls}
                type="number"
                min="1"
                placeholder="e.g. 1000"
                value={form.max_uses_total}
                onChange={(e) =>
                  setForm((f) => ({ ...f, max_uses_total: e.target.value }))
                }
              />
            </Field>
            <Field label="Uses Per User">
              <input
                className={inputCls}
                type="number"
                min="1"
                placeholder="1"
                value={form.max_uses_per_user}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    max_uses_per_user: Number(e.target.value),
                  }))
                }
              />
            </Field>
          </div>
        </section>

        {/* ── Validity & Type ── */}
        <section>
          <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 font-medium mb-4 pb-2 border-b border-stone-100">
            Validity & Type
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Valid From" required>
              <input
                className={inputCls}
                type="datetime-local"
                value={form.valid_from}
                onChange={(e) =>
                  setForm((f) => ({ ...f, valid_from: e.target.value }))
                }
              />
            </Field>
            <Field label="Valid Until" hint="Blank = no expiry">
              <input
                className={inputCls}
                type="datetime-local"
                value={form.valid_until}
                onChange={(e) =>
                  setForm((f) => ({ ...f, valid_until: e.target.value }))
                }
              />
            </Field>
            <Field label="Coupon Type">
              <select
                className={selectCls}
                value={form.coupon_type}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    coupon_type: e.target.value as CouponType,
                  }))
                }
              >
                <option value="manual">Manual</option>
                <option value="first_login">First Login (auto-assign)</option>
              </select>
            </Field>
          </div>
        </section>

        {/* ── Status + Actions ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-stone-100">
          <button
            onClick={() => setForm((f) => ({ ...f, is_active: !f.is_active }))}
            className="flex items-center gap-3"
          >
            <Toggle on={form.is_active} onClick={() => {}} />
            <span className="text-[12px] text-stone-600 tracking-wide">
              {form.is_active
                ? "Active — coupon is live"
                : "Inactive — coupon is hidden"}
            </span>
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2.5 border border-stone-200 text-[11px] tracking-[0.08em] uppercase text-stone-500 hover:border-stone-400 hover:text-stone-700 transition-colors bg-white"
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              disabled={saving}
              className="px-5 py-2.5 bg-stone-800 text-white text-[11px] tracking-[0.1em] uppercase font-medium hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all"
            >
              {saving ? "Saving…" : editId ? "Update" : "Create"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
