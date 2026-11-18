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

import { Loader2 } from "lucide-react";
import type { Tables } from "@/types/database.types";
import { ProductFormData } from "../../hooks/useProductForm";

type Category = Pick<
  Tables<"categories">,
  "id" | "name" | "slug" | "gender" | "department_id"
>;
type Department = Pick<Tables<"departments">, "id" | "name" | "slug">;

interface SidebarProps {
  form: Pick<
    ProductFormData,
    | "price"
    | "discount_price"
    | "gender"
    | "department_id"
    | "category_id"
    | "is_active"
    | "is_featured"
  >;
  setField: <K extends keyof ProductFormData>(
    key: K,
    value: ProductFormData[K],
  ) => void;
  departments: Department[];
  filteredCategories: Category[];
  loading: boolean;
  uploadingIndex: number | null;
  slugAvailable: boolean | null;
  slugChecking: boolean;
  error: string | null;
  isEdit: boolean;
}

const TOGGLES = [
  { key: "is_active", label: "Active", sub: "Visible on store" },
  { key: "is_featured", label: "Featured", sub: "Show in homepage" },
] as const;

export default function ProductFormSidebar({
  form,
  setField,
  departments,
  filteredCategories,
  loading,
  uploadingIndex,
  slugAvailable,
  slugChecking,
  error,
  isEdit,
}: SidebarProps) {
  const inputCls =
    "w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white";
  const sectionTitle =
    "text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-5";
  const labelCls =
    "text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5";

  return (
    <div className="flex flex-col gap-5">
      {/* Pricing */}
      <div className="bg-white border border-stone-200 p-6">
        <h2 className={sectionTitle}>Pricing</h2>
        <div className="flex flex-col gap-4">
          <div>
            <label className={labelCls}>Price (৳) *</label>
            <input
              type="number"
              value={form.price}
              onChange={(e) => setField("price", e.target.value)}
              placeholder="850"
              min="1"
              required
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Discount Price (৳)</label>
            <input
              type="number"
              value={form.discount_price}
              onChange={(e) => setField("discount_price", e.target.value)}
              placeholder="Optional"
              min="1"
              className={inputCls}
            />
            {form.discount_price &&
              form.price &&
              Number(form.discount_price) >= Number(form.price) && (
                <p className="text-[11px] text-red-400 mt-1">
                  Must be less than regular price (৳{form.price})
                </p>
              )}
          </div>
        </div>
      </div>

      {/* Organization */}
      <div className="bg-white border border-stone-200 p-6">
        <h2 className={sectionTitle}>Organization</h2>
        <div className="flex flex-col gap-4">
          {/* Gender */}
          <div>
            <label className={labelCls}>Gender *</label>
            <select
              value={form.gender}
              onChange={(e) => {
                setField("gender", e.target.value as "men" | "women");
                // Reset category when gender changes — old category may not match
                setField("category_id", "");
              }}
              className={inputCls}
            >
              <option value="men">Men</option>
              <option value="women">Women</option>
            </select>
          </div>

          {/* Department */}
          <div>
            <label className={labelCls}>Department *</label>
            <select
              value={form.department_id}
              onChange={(e) => {
                setField("department_id", e.target.value);
                // Reset category when department changes
                setField("category_id", "");
              }}
              required
              className={inputCls}
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category — only shown after department is selected */}
          <div>
            <label className={labelCls}>Category *</label>
            <select
              value={form.category_id}
              onChange={(e) => setField("category_id", e.target.value)}
              required
              disabled={!form.department_id}
              className={`${inputCls} disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              <option value="">
                {form.department_id
                  ? "Select category"
                  : "Select department first"}
              </option>
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {form.department_id && filteredCategories.length === 0 && (
              <p className="text-[11px] text-amber-500 mt-1">
                No active categories for this department & gender.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="bg-white border border-stone-200 p-6">
        <h2 className={sectionTitle}>Settings</h2>
        <div className="flex flex-col gap-4">
          {TOGGLES.map(({ key, label, sub }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="text-[13px] text-stone-600 tracking-wide">
                  {label}
                </p>
                <p className="text-[11px] text-stone-400">{sub}</p>
              </div>
              <div
                onClick={() => setField(key, !form[key])}
                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                  form[key] ? "bg-stone-800" : "bg-stone-200"
                }`}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    form[key] ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 px-4 py-3">
          <p className="text-[12px] text-red-600 tracking-wide">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={
          loading ||
          uploadingIndex !== null ||
          slugAvailable === false ||
          slugChecking
        }
        className="w-full bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.16em] uppercase py-4 transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
        ) : isEdit ? (
          "Save Changes"
        ) : (
          "Add Product"
        )}
      </button>

      {uploadingIndex !== null && (
        <p className="text-[11px] text-stone-400 text-center tracking-wide -mt-3">
          Uploading image...
        </p>
      )}
    </div>
  );
}
