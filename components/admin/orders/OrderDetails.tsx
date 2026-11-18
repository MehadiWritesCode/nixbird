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

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { getOrderById } from "@/lib/queries/admin";
import { adminUpdateOrderStatus } from "@/lib/actions/adminActions/adminUpdateOrderStatus";
import { ShipOrderButton } from "@/components/admin/orders/ShippedOrderButton";

const STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];
type OrderDetail = NonNullable<Awaited<ReturnType<typeof getOrderById>>>;

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-50   text-amber-600",
  confirmed: "bg-blue-50    text-blue-600",
  processing: "bg-purple-50  text-purple-600",
  shipped: "bg-cyan-50    text-cyan-600",
  delivered: "bg-emerald-50 text-emerald-600",
  cancelled: "bg-red-50     text-red-500",
};

const PAYMENT_CONFIG: Record<string, { label: string; classes: string }> = {
  cod: {
    label: "Cash on Delivery",
    classes: "text-stone-500 bg-stone-100 border border-stone-200",
  },
  bkash: {
    label: "bKash",
    classes: "text-pink-600  bg-pink-50   border border-pink-200",
  },
};

const DELIVERY_STATUS_LABEL: Record<string, string> = {
  not_shipped: "Not shipped yet",
  in_review: "Parcel in review",
  pending: "Out for delivery",
  delivered_approval_pending: "Delivered (pending approval)",
  delivered: "Delivered",
  partial_delivered: "Partially delivered",
  cancelled: "Cancelled",
  cancelled_approval_pending: "Cancellation pending",
  hold: "On hold",
  unknown: "Status unknown",
};

export default function AdminOrderDetail({ order }: { order: OrderDetail }) {
  const [status, setStatus] = useState(order.status ?? "pending");
  const [isPending, startTransition] = useTransition();
  const [updateError, setUpdateError] = useState("");

  const handleStatusUpdate = (newStatus: string) => {
    if (isPending) return;
    const previous = status;
    setStatus(newStatus);
    setUpdateError("");

    startTransition(async () => {
      const result = await adminUpdateOrderStatus(order.id, newStatus);
      if (!result.success) {
        setStatus(previous);
        setUpdateError(result.error);
      }
    });
  };

  const paymentCfg = order.payment_method
    ? (PAYMENT_CONFIG[order.payment_method] ?? {
        label: order.payment_method,
        classes: "text-stone-500 bg-stone-100 border border-stone-200",
      })
    : null;

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-stone-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 mb-6 sm:mb-8">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          </Link>
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-0.5">
              Order
            </p>
            <h1
              className="text-[22px] sm:text-[28px] font-light text-stone-800 tracking-wide"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              #{order.id.slice(0, 8).toUpperCase()}
            </h1>
          </div>
        </div>

        {/* Status selector */}
        <div className="relative sm:ml-auto">
          <select
            value={status}
            onChange={(e) => handleStatusUpdate(e.target.value)}
            disabled={isPending}
            className={`text-[11px] tracking-[0.08em] uppercase px-3 py-2 rounded-sm border-none outline-none cursor-pointer appearance-none pr-8 font-medium transition-opacity ${STATUS_COLORS[status]} ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            {STATUS_OPTIONS.map((s) => (
              <option
                key={s}
                value={s}
                className="text-stone-700 bg-white normal-case text-[12px]"
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none opacity-60"
            strokeWidth={1.5}
          />
        </div>
      </div>

      {/* Update error */}
      {updateError && (
        <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 text-[12px] text-red-600 tracking-wide">
          {updateError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
        {/* ── Left: Order Items + Notes ── */}
        <div className="flex flex-col gap-4">
          <div className="bg-white border border-stone-200 p-4 sm:p-6">
            <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-4 sm:mb-5">
              Order Items
            </h2>
            <div className="divide-y divide-stone-100">
              {order.order_items?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 sm:gap-4 py-3 sm:py-4"
                >
                  <div className="relative w-12 h-14 sm:w-14 sm:h-16 bg-stone-100 shrink-0 overflow-hidden">
                    {item.product_image ? (
                      <Image
                        src={item.product_image}
                        alt={item.product_name}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-[8px] text-stone-300">IMG</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] sm:text-[13px] text-stone-700 font-medium tracking-wide line-clamp-2">
                      {item.product_name}
                    </p>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      Size: {item.size} · Color: {item.color} · Qty:{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="text-[12px] sm:text-[13px] font-medium text-stone-700 shrink-0">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="flex justify-between pt-4 mt-2 border-t border-stone-200">
              <span className="text-[11px] tracking-[0.12em] uppercase text-stone-500 font-medium">
                Total
              </span>
              <span
                className="text-[16px] sm:text-[18px] font-light text-stone-800"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                ৳{order.total_price.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="bg-white border border-stone-200 p-4 sm:p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-3">
                Notes
              </h2>
              <p className="text-[13px] text-stone-600 tracking-wide leading-relaxed">
                {order.notes}
              </p>
            </div>
          )}
        </div>

        {/* ── Right: Sidebar ── */}
        <div className="flex flex-col gap-4">
          {/* Customer */}
          <div className="bg-white border border-stone-200 p-4 sm:p-6">
            <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-3 sm:mb-4">
              Customer
            </h2>
            <div className="flex flex-col gap-1.5">
              <p className="text-[14px] text-stone-700 font-medium">
                {order.profiles?.full_name ?? "Guest"}
              </p>
              {order.profiles?.phone && (
                <p className="text-[13px] text-stone-500">
                  {order.profiles.phone}
                </p>
              )}
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white border border-stone-200 p-4 sm:p-6">
            <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-3 sm:mb-4">
              Payment
            </h2>
            {paymentCfg ? (
              <div className="flex flex-col gap-2">
                <span
                  className={`self-start text-[9px] tracking-[0.14em] uppercase font-semibold px-2 py-1 ${paymentCfg.classes}`}
                >
                  {paymentCfg.label}
                </span>
                {order.bkash_trx_id && (
                  <p className="text-[12px] text-stone-500 tracking-wide font-mono">
                    TRX: {order.bkash_trx_id}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-[13px] text-stone-400">—</p>
            )}
          </div>

          {/* Delivery Address */}
          <div className="bg-white border border-stone-200 p-4 sm:p-6">
            <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-3 sm:mb-4">
              Delivery Address
            </h2>
            {order.addresses ? (
              <div className="flex flex-col gap-1.5 text-[13px] text-stone-600">
                <p className="font-medium text-stone-700">
                  {order.addresses.full_name}
                </p>
                <p>{order.addresses.phone}</p>
                <p>{order.addresses.address_line}</p>
                <p>
                  {[
                    order.addresses.upazila,
                    order.addresses.district,
                    order.addresses.division,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            ) : (
              <p className="text-[13px] text-stone-400">No address</p>
            )}
          </div>

          {/* ── Steadfast Shipping (নতুন) ── */}
          <div className="bg-white border border-stone-200 p-4 sm:p-6">
            <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-3 sm:mb-4">
              Shipping
            </h2>
            <ShipOrderButton
              orderId={order.id}
              alreadyShipped={!!order.steadfast_consignment_id}
              trackingCode={order.steadfast_tracking_code}
            />
            {order.steadfast_consignment_id && (
              <div className="mt-3 flex flex-col gap-1.5">
                <div className="flex justify-between text-[12px]">
                  <span className="text-stone-400">Consignment ID</span>
                  <span className="font-mono text-stone-600">
                    {order.steadfast_consignment_id}
                  </span>
                </div>
                <div className="flex justify-between text-[12px]">
                  <span className="text-stone-400">Delivery Status</span>
                  <span className="text-stone-600 capitalize">
                    {DELIVERY_STATUS_LABEL[order.delivery_status ?? ""] ??
                      order.delivery_status ??
                      "—"}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="bg-white border border-stone-200 p-4 sm:p-6">
            <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-3 sm:mb-4">
              Timeline
            </h2>
            <div className="flex flex-col gap-2 text-[12px] text-stone-500">
              <div className="flex justify-between">
                <span>Created</span>
                <span>
                  {order.created_at
                    ? new Date(order.created_at).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Updated</span>
                <span>
                  {order.updated_at
                    ? new Date(order.updated_at).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
