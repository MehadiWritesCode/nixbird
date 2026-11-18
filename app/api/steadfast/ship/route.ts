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
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { createSteadfastOrder } from "@/lib/utils/steadfast";
import { requireAdmin } from "@/lib/validator/auth/adminAuth";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const getServiceClient = () =>
  createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );

export async function POST(req: NextRequest) {
  try {
    // ── Admin check (existing validator reuse) ────────────────────────────
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // ── Admin check  ──
    if (process.env.STEADFAST_ENABLED !== "true") {
      return NextResponse.json(
        { error: "Shipping is not enabled yet." },
        { status: 503 },
      );
    }

    // ── ২. orderId validate ──────────────────────────────────────────────────
    const { orderId } = await req.json();

    if (!orderId || typeof orderId !== "string" || !UUID_RE.test(orderId)) {
      return NextResponse.json({ error: "Invalid orderId" }, { status: 400 });
    }

    // ── ৩. Order fetch ───────────────────────────────────────────────────────
    const admin = getServiceClient();
    const { data: order, error } = await admin
      .from("orders")
      .select(`*, addresses(*), order_items(product_name, quantity, price)`)
      .eq("id", orderId)
      .single();

    if (error || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.steadfast_consignment_id) {
      return NextResponse.json({ error: "Already shipped" }, { status: 400 });
    }

    // ── ৪. Steadfast order create ────────────────────────────────────────────
    const addr = order.addresses;
    const itemNames = order.order_items
      .map(
        (i: { product_name: string; quantity: number }) =>
          `${i.product_name} x${i.quantity}`,
      )
      .join(", ");

    const consignment = await createSteadfastOrder({
      invoice: order.id,
      recipient_name: addr.full_name,
      recipient_phone: addr.phone,
      recipient_address: `${addr.address_line}, ${addr.upazila}, ${addr.district}, ${addr.division}`,
      cod_amount: order.payment_method === "cod" ? order.total_price : 0,
      note: order.notes ?? undefined,
      item_description: itemNames,
    });

    // ── ৫. Supabase update ───────────────────────────────────────────────────
    await admin
      .from("orders")
      .update({
        status: "shipped",
        steadfast_consignment_id: consignment.consignment_id,
        steadfast_tracking_code: consignment.tracking_code,
        delivery_status: "in_review",
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId);

    await admin.from("order_tracking_events").insert({
      order_id: orderId,
      status: "shipped",
      note: `Tracking: ${consignment.tracking_code}`,
    });

    return NextResponse.json({
      success: true,
      tracking_code: consignment.tracking_code,
      consignment_id: consignment.consignment_id,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
