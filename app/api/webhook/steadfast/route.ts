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

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

// Steadfast status → তোমার app status map
const STATUS_MAP: Record<string, string> = {
  in_review: "shipped",
  pending: "shipped",
  delivered_approval_pending: "shipped",
  partial_delivered_approval_pending: "shipped",
  delivered: "delivered",
  partial_delivered: "delivered",
  cancelled: "cancelled",
  cancelled_approval_pending: "cancelled",
  hold: "shipped",
  unknown: "shipped",
};

export async function POST(req: NextRequest) {
  try {
    // ── Bearer token verify ─────────────────
    const authHeader = req.headers.get("authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");

    if (token !== process.env.WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    console.log("Steadfast webhook:", JSON.stringify(body));

    const { consignment_id, status } = body;

    if (!consignment_id || !status) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { data: order } = await supabase
      .from("orders")
      .select("id, delivery_status")
      .eq("steadfast_consignment_id", consignment_id)
      .single();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.delivery_status === status) {
      return NextResponse.json({ success: true, skipped: true });
    }

    const appStatus = STATUS_MAP[status] ?? "shipped";

    // ── Orders table update ──────────────────────────────────────────────────
    await supabase
      .from("orders")
      .update({
        delivery_status: status,
        status: appStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id);

    // ── Tracking event insert ────────────────────────────────────────────────
    await supabase.from("order_tracking_events").insert({
      order_id: order.id,
      status: status,
      note: `Steadfast: ${status}`,
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
