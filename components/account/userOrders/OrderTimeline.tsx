// components/account/orders/OrderTimeline.tsx
"use client";

import { Check, Clock, X } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Status =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface Step {
  key: Status;
  label: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STEPS: Step[] = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

const STATUS_ORDER: Status[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

// ─── Component ────────────────────────────────────────────────────────────────

interface OrderTimelineProps {
  status: string | null;
  createdAt: string | null;
}

export function OrderTimeline({ status, createdAt }: OrderTimelineProps) {
  const currentStatus = (status ?? "pending") as Status;
  const isCancelled = currentStatus === "cancelled";

  const currentIndex = isCancelled ? -1 : STATUS_ORDER.indexOf(currentStatus);

  return (
    <div className="px-6 lg:px-10 pb-6 pt-1">
      {isCancelled ? (
        // ── Cancelled state ──────────────────────────────────────────────────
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
        // ── Normal timeline ──────────────────────────────────────────────────
        <div className="flex items-center gap-0">
          {STEPS.map((step, i) => {
            const isCompleted = i < currentIndex;
            const isActive = i === currentIndex;
            const isUpcoming = i > currentIndex;

            return (
              <div
                key={step.key}
                className="flex items-center flex-1 last:flex-none"
              >
                {/* Step node */}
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
                      <Check className="w-3 h-3 text-white" strokeWidth={2.5} />
                    ) : isActive ? (
                      <div className="w-2 h-2 rounded-full bg-stone-900" />
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full bg-stone-200" />
                    )}
                  </div>

                  {/* Label */}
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

                {/* Connector line */}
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
      )}

      {/* Mobile labels row */}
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
