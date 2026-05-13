"use client";

import { ChevronDown } from "lucide-react";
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

export function OrderStatusSelect({
  order,
  updatingId,
  onStatusChange,
}: Props) {
  const current = order.status ?? "pending";
  const isUpdating = updatingId === order.id;

  return (
    <div className="relative inline-flex items-center">
      <StatusBadge status={current} />
      <div className="relative ml-1">
        <select
          value={current}
          onChange={(e) => onStatusChange(order, e.target.value)}
          disabled={isUpdating}
          className="absolute inset-0 w-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        <ChevronDown
          className={`w-3 h-3 text-stone-400 transition-opacity ${
            isUpdating ? "opacity-30" : "opacity-70"
          }`}
          strokeWidth={1.5}
        />
      </div>
    </div>
  );
}
