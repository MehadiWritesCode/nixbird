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

import { useEffect, useState } from "react";
import {
  fetchCoupons,
  createCoupon,
  updateCoupon,
  toggleCouponActive,
  deleteCoupon,
} from "@/lib/actions/adminActions/adminCupon";

import type {
  Coupon,
  CouponRow,
  FilterType,
  FormState,
} from "@/types/couponTypes";
import { EMPTY_FORM, normaliseRows, isExpired } from "@/lib/utils/Coupon";
import { CouponTableRow } from "../ui/CouponComponents";
import { CouponForm } from "./CouponForm";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");

  // ── Data ────────────────────────────────────────────────────────────────
  const loadCoupons = async () => {
    const result = await fetchCoupons();
    if (result.success) setCoupons(normaliseRows(result.data as CouponRow[]));
    setLoading(false);
  };

  useEffect(() => {
    async function init() {
      await loadCoupons();
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Helpers ──────────────────────────────────────────────────────────────
  const buildPayload = () => ({
    code: form.code.trim().toUpperCase(),
    description: form.description || null,
    discount_type: form.discount_type,
    discount_value: Number(form.discount_value),
    max_discount_amount: form.max_discount_amount
      ? Number(form.max_discount_amount)
      : null,
    min_order_amount: Number(form.min_order_amount),
    valid_from: form.valid_from
      ? new Date(form.valid_from).toISOString()
      : new Date().toISOString(),
    valid_until: form.valid_until
      ? new Date(form.valid_until).toISOString()
      : null,
    max_uses_total: form.max_uses_total ? Number(form.max_uses_total) : null,
    max_uses_per_user: Number(form.max_uses_per_user),
    coupon_type: form.coupon_type,
    is_active: form.is_active,
  });

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setError(null);
  };

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleSave = async () => {
    setError(null);
    if (!form.code.trim()) {
      setError("Coupon code is required.");
      return;
    }
    if (!form.discount_value || form.discount_value <= 0) {
      setError("Discount value must be greater than 0.");
      return;
    }
    setSaving(true);
    const result = editId
      ? await updateCoupon(editId, buildPayload())
      : await createCoupon(buildPayload());
    setSaving(false);
    if (!result.success) {
      setError(result.error);
    } else {
      setSuccess(editId ? "Coupon updated." : "Coupon created.");
      closeForm();
      setForm(EMPTY_FORM);
      await loadCoupons();
      setTimeout(() => setSuccess(null), 4000);
    }
  };

  const handleEdit = (c: Coupon) => {
    setEditId(c.id);
    setForm({
      code: c.code,
      description: c.description ?? "",
      discount_type: c.discount_type,
      discount_value: c.discount_value,
      max_discount_amount: c.max_discount_amount?.toString() ?? "",
      min_order_amount: c.min_order_amount,
      valid_from: c.valid_from
        ? new Date(c.valid_from).toISOString().slice(0, 16)
        : "",
      valid_until: c.valid_until
        ? new Date(c.valid_until).toISOString().slice(0, 16)
        : "",
      max_uses_total: c.max_uses_total?.toString() ?? "",
      max_uses_per_user: c.max_uses_per_user,
      coupon_type: c.coupon_type,
      is_active: c.is_active,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    await toggleCouponActive(id, !current);
    await loadCoupons();
  };

  const handleDelete = async (id: string) => {
    const result = await deleteCoupon(id);
    if (!result.success) setError(result.error);
    setDeleteConfirm(null);
    await loadCoupons();
  };

  // ── Derived ──────────────────────────────────────────────────────────────
  const filtered = coupons.filter((c) => {
    if (filter === "active" && !c.is_active) return false;
    if (filter === "inactive" && c.is_active) return false;
    if (
      search &&
      !c.code.includes(search.toUpperCase()) &&
      !(c.description || "").toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const activeCount = coupons.filter(
    (c) => c.is_active && !isExpired(c),
  ).length;
  const expiredCount = coupons.filter((c) => isExpired(c)).length;
  const totalRedemptions = coupons.reduce(
    (s, c) => s + (c.usage_count ?? 0),
    0,
  );

  const metrics = [
    {
      label: "Total Coupons",
      value: coupons.length,
      sub: "All time",
      top: "border-t-stone-300",
    },
    {
      label: "Active",
      value: activeCount,
      sub: "Currently live",
      top: "border-t-emerald-400",
    },
    {
      label: "Redemptions",
      value: totalRedemptions,
      sub: "Total uses",
      top: "border-t-blue-400",
    },
    {
      label: "Expired",
      value: expiredCount,
      sub: "Past end date",
      top: "border-t-red-400",
    },
  ];

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-stone-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-6 sm:mb-8">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-0.5">
            Promotions
          </p>
          <h1 className="text-[22px] sm:text-[28px] font-light text-stone-800 tracking-wide">
            Coupons
          </h1>
          <p className="text-[12px] text-stone-400 mt-1 tracking-wide">
            Manage discount codes and promotional offers
          </p>
        </div>
        <button
          onClick={() => {
            if (showForm && !editId) {
              setShowForm(false);
            } else {
              setShowForm(true);
              setEditId(null);
              setForm(EMPTY_FORM);
              setError(null);
            }
          }}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 bg-stone-800 text-white text-[11px] tracking-[0.1em] uppercase font-medium hover:bg-stone-700 active:scale-95 transition-all shrink-0"
        >
          {showForm && !editId ? (
            <>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              Close
            </>
          ) : (
            <>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              New Coupon
            </>
          )}
        </button>
      </div>

      {/* Success toast */}
      {success && (
        <div className="mb-5 px-4 py-3 bg-stone-800 text-white text-[12px] tracking-wide flex items-center gap-2">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#4ade80"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          {success}
        </div>
      )}

      {/* Metric cards */}
      {!showForm && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {metrics.map(({ label, value, sub, top }) => (
            <div
              key={label}
              className={`bg-white border border-stone-200 border-t-2 ${top} p-4 sm:p-5`}
            >
              <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400 font-medium mb-2">
                {label}
              </p>
              <p className="text-[28px] font-light text-stone-800 leading-none">
                {value}
              </p>
              <p className="text-[11px] text-stone-400 mt-1.5">{sub}</p>
            </div>
          ))}
        </div>
      )}

      {/* Form */}
      {showForm && (
        <CouponForm
          form={form}
          setForm={setForm}
          editId={editId}
          saving={saving}
          error={error}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}

      {/* Table card */}
      <div className="bg-white border border-stone-200">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-stone-100 gap-3 flex-wrap">
          <div className="flex items-center gap-0.5">
            {(["all", "active", "inactive"] as const).map((f) => {
              const count =
                f === "all"
                  ? coupons.length
                  : coupons.filter((c) =>
                      f === "active" ? c.is_active : !c.is_active,
                    ).length;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] tracking-[0.06em] uppercase font-medium transition-colors ${filter === f ? "bg-stone-100 text-stone-800" : "text-stone-400 hover:text-stone-600"}`}
                >
                  {f === "all" ? "All" : f === "active" ? "Active" : "Inactive"}
                  <span
                    className={`text-[10px] px-1.5 py-0.5 ${filter === f ? "bg-stone-200 text-stone-600" : "bg-stone-100 text-stone-400"}`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 border border-stone-200 px-3 py-1.5 bg-stone-50">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#a8a29e"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              className="bg-transparent outline-none text-[12px] text-stone-600 placeholder:text-stone-300 w-32 sm:w-44 font-[inherit]"
              placeholder="Search codes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Table head */}
        <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_1fr_120px_96px] px-5 py-2.5 border-b border-stone-100 bg-stone-50">
          {[
            "Coupon",
            "Discount",
            "Min Order",
            "Expires",
            "Status",
            "Actions",
          ].map((h, i) => (
            <p
              key={h}
              className={`text-[10px] tracking-[0.12em] uppercase text-stone-400 font-medium ${i === 5 ? "text-right" : ""}`}
            >
              {h}
            </p>
          ))}
        </div>

        {/* Rows */}
        {loading ? (
          <div className="px-5 py-16 text-center text-[13px] text-stone-400 tracking-wide">
            Loading…
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-20 text-center">
            <p className="text-[13px] text-stone-400 tracking-wide">
              No coupons found.
            </p>
            {search && (
              <p className="text-[12px] text-stone-300 mt-1">
                Try a different search term.
              </p>
            )}
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filtered.map((c) => (
              <CouponTableRow
                key={c.id}
                c={c}
                deleteConfirm={deleteConfirm}
                onDelete={handleDelete}
                onCancelDelete={() => setDeleteConfirm(null)}
                onToggleActive={handleToggleActive}
                onEdit={handleEdit}
                onRequestDelete={(id) => setDeleteConfirm(id)}
                isExpired={isExpired}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer count */}
      {!loading && filtered.length > 0 && (
        <p className="text-[11px] text-stone-400 mt-3 text-right tracking-wide">
          Showing {filtered.length} of {coupons.length} coupons
        </p>
      )}
    </div>
  );
}
