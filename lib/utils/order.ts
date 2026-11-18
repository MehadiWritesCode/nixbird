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

import { AdminOrder } from "@/lib/queries/admin";

// ── Constants ─────────────────────────────────────────────────────────────────

export const STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof STATUS_OPTIONS)[number];

export const EMAIL_TRIGGER_STATUSES = new Set<string>([
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
]);

export const STATUS_STYLES: Record<string, string> = {
  pending: "border border-stone-300 text-stone-600 bg-stone-50",
  confirmed: "border border-stone-800 text-stone-800 bg-white",
  processing: "border border-stone-700 text-stone-700 bg-stone-100",
  shipped: "border border-stone-600 text-stone-600 bg-stone-50",
  delivered: "border border-stone-900 text-stone-900 bg-white",
  cancelled: "border border-stone-300 text-stone-400 bg-white",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

export function formatAddress(order: AdminOrder): string {
  if (!order.addresses) return "—";
  return [
    order.addresses.upazila,
    order.addresses.district,
    order.addresses.division,
  ]
    .filter(Boolean)
    .join(", ");
}

export async function sendStatusEmail(
  order: AdminOrder,
  status: string,
): Promise<void> {
  console.log("[sendStatusEmail]", {
    status,
    userId: order.user_id,
    triggerMatch: EMAIL_TRIGGER_STATUSES.has(status),
  });

  if (!EMAIL_TRIGGER_STATUSES.has(status) || !order.user_id) return;
  try {
    const res = await fetch("/api/send-order-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: order.id,
        userId: order.user_id,
        customerName: order.profiles?.full_name ?? "গ্রাহক",
        totalPrice: order.total_price,
        status,
      }),
    });
    console.log("[sendStatusEmail] api response", res.status);
  } catch (err) {
    console.error("[Email Fetch Error]", err);
  }
}
