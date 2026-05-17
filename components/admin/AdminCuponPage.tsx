"use client";

import { useEffect, useState } from "react";
import {
  fetchCoupons,
  createCoupon,
  updateCoupon,
  toggleCouponActive,
  deleteCoupon,
} from "@/lib/actions/adminCupon";

interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: "fixed" | "percent";
  discount_value: number;
  max_discount_amount: number | null;
  min_order_amount: number;
  valid_from: string;
  valid_until: string | null;
  max_uses_total: number | null;
  max_uses_per_user: number;
  coupon_type: "manual" | "first_login";
  is_active: boolean;
  created_at: string;
  usage_count?: number;
}

interface CouponRow extends Omit<Coupon, "usage_count"> {
  usage_count: { count: number }[] | null;
}

type DiscountType = "fixed" | "percent";
type CouponType = "manual" | "first_login";
type FilterType = "all" | "active" | "inactive";

interface FormState {
  code: string;
  description: string;
  discount_type: DiscountType;
  discount_value: number;
  max_discount_amount: string;
  min_order_amount: number;
  valid_from: string;
  valid_until: string;
  max_uses_total: string;
  max_uses_per_user: number;
  coupon_type: CouponType;
  is_active: boolean;
}

const EMPTY_FORM: FormState = {
  code: "",
  description: "",
  discount_type: "fixed",
  discount_value: 50,
  max_discount_amount: "",
  min_order_amount: 399,
  valid_from: new Date().toISOString().slice(0, 16),
  valid_until: "",
  max_uses_total: "",
  max_uses_per_user: 1,
  coupon_type: "manual",
  is_active: true,
};

function randomCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function fmtDate(d: string | null) {
  if (!d) return "Never";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normaliseRows(rows: CouponRow[]): Coupon[] {
  return rows.map((c) => ({
    ...c,
    usage_count: c.usage_count?.[0]?.count ?? 0,
  }));
}

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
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

function StatusBadge({ c, expired }: { c: Coupon; expired: boolean }) {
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

function Field({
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

const inputCls =
  "h-9 w-full bg-white border border-stone-200 px-3 text-[13px] text-stone-700 outline-none transition-colors focus:border-stone-400 placeholder:text-stone-300 font-[inherit]";
const selectCls =
  "h-9 w-full bg-white border border-stone-200 px-3 text-[13px] text-stone-700 outline-none appearance-none cursor-pointer focus:border-stone-400 font-[inherit]";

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

  const loadCoupons = async () => {
    const result = await fetchCoupons();
    if (result.success) setCoupons(normaliseRows(result.data as CouponRow[]));
    setLoading(false);
  };

  useEffect(() => {
    loadCoupons();
  }, []);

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
      setShowForm(false);
      setEditId(null);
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

  const isExpired = (c: Coupon) =>
    c.valid_until ? new Date(c.valid_until) < new Date() : false;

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

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-stone-50 min-h-screen">
      {/* ── Header ── */}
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

      {/* ── Success toast ── */}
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

      {/* ── Metric cards ── */}
      {!showForm && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {[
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
          ].map(({ label, value, sub, top }) => (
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

      {/* ── Form panel ── */}
      {showForm && (
        <div className="bg-white border border-stone-200 mb-6">
          <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-stone-50">
            <p className="text-[11px] tracking-[0.12em] uppercase text-stone-500 font-medium">
              {editId ? "Edit Coupon" : "New Coupon"}
            </p>
            <button
              onClick={() => {
                setShowForm(false);
                setEditId(null);
                setError(null);
              }}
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

            {/* Basic info */}
            <div>
              <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 font-medium mb-4 pb-2 border-b border-stone-100">
                Basic Info
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Coupon Code" required>
                  <div className="flex items-center gap-2">
                    <input
                      className={
                        inputCls + " font-mono tracking-widest uppercase"
                      }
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
                      onClick={() =>
                        setForm((f) => ({ ...f, code: randomCode() }))
                      }
                      className="shrink-0 px-3 h-9 border border-stone-200 text-[11px] tracking-[0.06em] uppercase text-stone-500 hover:border-stone-400 hover:text-stone-700 transition-colors bg-white"
                    >
                      Generate
                    </button>
                  </div>
                </Field>
                <Field
                  label="Description"
                  hint="Shown to customers at checkout"
                >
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
            </div>

            {/* Discount */}
            <div>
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
            </div>

            {/* Rules */}
            <div>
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
            </div>

            {/* Validity */}
            <div>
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
                    <option value="first_login">
                      First Login (auto-assign)
                    </option>
                  </select>
                </Field>
              </div>
            </div>

            {/* Status + actions */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-stone-100">
              <button
                onClick={() =>
                  setForm((f) => ({ ...f, is_active: !f.is_active }))
                }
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
                  onClick={() => {
                    setShowForm(false);
                    setEditId(null);
                    setError(null);
                  }}
                  className="px-4 py-2.5 border border-stone-200 text-[11px] tracking-[0.08em] uppercase text-stone-500 hover:border-stone-400 hover:text-stone-700 transition-colors bg-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-5 py-2.5 bg-stone-800 text-white text-[11px] tracking-[0.1em] uppercase font-medium hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all"
                >
                  {saving ? "Saving…" : editId ? "Update" : "Create"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Table card ── */}
      <div className="bg-white border border-stone-200">
        {/* toolbar */}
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

        {/* table head — hidden on mobile */}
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

        {/* rows */}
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
            {filtered.map((c) => {
              if (deleteConfirm === c.id) {
                return (
                  <div
                    key={c.id}
                    className="flex items-center justify-between px-5 py-4 bg-red-50 gap-3 flex-wrap"
                  >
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
                      <strong className="mx-1 font-mono tracking-widest">
                        {c.code}
                      </strong>{" "}
                      permanently?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="px-3 py-1.5 bg-red-600 text-white text-[11px] tracking-[0.08em] uppercase hover:bg-red-700 transition-colors"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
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
                ? Math.min(
                    100,
                    Math.round(((c.usage_count ?? 0) / c.max_uses_total) * 100),
                  )
                : 0;

              return (
                <div
                  key={c.id}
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
                      onClick={() => handleToggleActive(c.id, c.is_active)}
                    />
                    <button
                      onClick={() => handleEdit(c)}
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
                      onClick={() => setDeleteConfirm(c.id)}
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
            })}
          </div>
        )}
      </div>

      {/* footer count */}
      {!loading && filtered.length > 0 && (
        <p className="text-[11px] text-stone-400 mt-3 text-right tracking-wide">
          Showing {filtered.length} of {coupons.length} coupons
        </p>
      )}
    </div>
  );
}
