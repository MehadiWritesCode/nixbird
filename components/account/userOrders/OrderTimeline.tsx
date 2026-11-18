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
import { Check, X, Package, Truck, MapPin, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

// ── Types ─────────────────────────────────────────────────────────────────────
type AppStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface TrackingEvent {
  id: string;
  status: string;
  note: string | null;
  created_at: string | null;
  order_id: string;
}

interface Step {
  key: AppStatus;
  label: string;
  icon: React.ReactNode;
}

// ── Constants ─────────────────────────────────────────────────────────────────
const STEPS: Step[] = [
  {
    key: "pending",
    label: "Order Placed",
    icon: <Package className="w-3 h-3" />,
  },
  { key: "confirmed", label: "Confirmed", icon: <Check className="w-3 h-3" /> },
  {
    key: "processing",
    label: "Processing",
    icon: <Clock className="w-3 h-3" />,
  },
  { key: "shipped", label: "Shipped", icon: <Truck className="w-3 h-3" /> },
  {
    key: "delivered",
    label: "Delivered",
    icon: <MapPin className="w-3 h-3" />,
  },
];

const STATUS_ORDER: AppStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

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

// ── Component ─────────────────────────────────────────────────────────────────
interface OrderTimelineProps {
  orderId: string;
  status: string | null;
  deliveryStatus?: string | null;
  trackingCode?: string | null;
  createdAt: string | null;
}

export function OrderTimeline({
  orderId,
  status,
  deliveryStatus,
  trackingCode,
  createdAt,
}: OrderTimelineProps) {
  const [events, setEvents] = useState<TrackingEvent[]>([]);
  const supabase = createClient();

  const currentStatus = (status ?? "pending") as AppStatus;
  const isCancelled = currentStatus === "cancelled";
  const currentIndex = isCancelled ? -1 : STATUS_ORDER.indexOf(currentStatus);

  // ── Realtime tracking events ─────────────────────────────────────────────
  useEffect(() => {
    // Initial fetch
    supabase
      .from("order_tracking_events")
      .select("*")
      .eq("order_id", orderId)
      .order("created_at", { ascending: false })
      .then(({ data }) => setEvents(data ?? []));

    // Realtime subscribe
    const channel = supabase
      .channel(`tracking:${orderId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "order_tracking_events",
          filter: `order_id=eq.${orderId}`,
        },
        (payload) => {
          setEvents((prev) => [payload.new as TrackingEvent, ...prev]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orderId]);

  return (
    <div className="px-6 lg:px-10 pb-6 pt-1">
      {isCancelled ? (
        <div className="flex items-center gap-3 py-3">
          <div className="w-7 h-7 rounded-full bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
            <X className="w-3.5 h-3.5 text-red-500" strokeWidth={2} />
          </div>
          <div>
            <p className="text-[12px] font-medium text-red-500 tracking-wide">
              Order Cancelled
            </p>
            {createdAt && (
              <p className="text-[10px] text-stone-400 mt-0.5 tracking-wide">
                Placed on{" "}
                {new Date(createdAt).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* ── Step timeline ── */}
          <div className="flex items-center gap-0">
            {STEPS.map((step, i) => {
              const isCompleted = i < currentIndex;
              const isActive = i === currentIndex;

              return (
                <div
                  key={step.key}
                  className="flex items-center flex-1 last:flex-none"
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={`
                      w-6 h-6 rounded-full flex items-center justify-center shrink-0
                      transition-all duration-300
                      ${
                        isCompleted
                          ? "bg-stone-900 border border-stone-900"
                          : isActive
                            ? "bg-white border-2 border-stone-900"
                            : "bg-white border border-stone-200"
                      }
                    `}
                    >
                      {isCompleted ? (
                        <Check
                          className="w-3 h-3 text-white"
                          strokeWidth={2.5}
                        />
                      ) : isActive ? (
                        <div className="w-2 h-2 rounded-full bg-stone-900" />
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-stone-200" />
                      )}
                    </div>
                    <span
                      className={`
                      text-[9px] tracking-[0.08em] uppercase font-medium text-center
                      leading-tight max-w-[52px] hidden sm:block
                      ${isCompleted || isActive ? "text-stone-700" : "text-stone-300"}
                    `}
                    >
                      {step.label}
                    </span>
                  </div>

                  {i < STEPS.length - 1 && (
                    <div className="flex-1 mx-1 mb-5 sm:mb-[22px]">
                      <div className="relative h-px w-full bg-stone-100 overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 bg-stone-900 transition-all duration-500"
                          style={{ width: isCompleted ? "100%" : "0%" }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Steadfast delivery status badge ── */}
          {deliveryStatus && deliveryStatus !== "not_shipped" && (
            <div className="mt-3 flex items-center gap-2">
              <Truck className="w-3.5 h-3.5 text-stone-400" />
              <span className="text-[10px] tracking-wide text-stone-500">
                {DELIVERY_STATUS_LABEL[deliveryStatus] ?? deliveryStatus}
              </span>
              {trackingCode && (
                <Link
                  href={`https://steadfast.com.bd/t/${trackingCode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] font-mono text-stone-900 underline underline-offset-2"
                >
                  {trackingCode}
                </Link>
              )}
            </div>
          )}

          {/* ── Tracking events history ── */}
          {events.length > 0 && (
            <div className="mt-4 border-t border-stone-100 pt-3 space-y-2">
              <p className="text-[9px] uppercase tracking-[0.1em] text-stone-400 font-medium">
                Tracking History
              </p>
              {events.map((event) => (
                <div key={event.id} className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-stone-300 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-[11px] text-stone-600 font-medium">
                      {DELIVERY_STATUS_LABEL[event.status] ?? event.status}
                    </p>
                    {event.note && (
                      <p className="text-[10px] text-stone-400">{event.note}</p>
                    )}
                    <p className="text-[9px] text-stone-300 mt-0.5">
                      {event.created_at
                        ? new Date(event.created_at).toLocaleString("en-US", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Mobile labels */}
      <div className="flex sm:hidden mt-2 px-0">
        {STEPS.map((step, i) => {
          const isCompleted = i < currentIndex;
          const isActive = i === currentIndex;
          return (
            <div
              key={step.key}
              className="flex-1 last:flex-none flex justify-center"
            >
              <span
                className={`
                text-[8px] tracking-[0.06em] uppercase font-medium text-center
                leading-tight max-w-[44px]
                ${isCompleted || isActive ? "text-stone-700" : "text-stone-300"}
              `}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
