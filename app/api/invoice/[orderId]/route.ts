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
import { renderToBuffer, DocumentProps } from "@react-pdf/renderer";
import React from "react";
import InvoicePDF from "@/components/account/userOrders/InvoicePDF";
import { createClient } from "@/lib/supabase/server";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await params;

  if (!UUID_RE.test(orderId)) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ── steadfast_tracking_code, delivery_status নতুন add ──
  const { data: order, error } = await supabase
    .from("orders")
    .select(
      `
      id, status, total_price, created_at, notes, payment_method, bkash_trx_id,
      steadfast_tracking_code, delivery_status,
      order_items ( id, product_name, product_image, size, color, quantity, price ),
      addresses!orders_address_id_fkey (
        full_name, phone, address_line, upazila, district, division
      )
      `,
    )
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single();

  if (error || !order) {
    console.error("Order fetch error:", error);
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const addrRaw = order.addresses;
  const addr = Array.isArray(addrRaw) ? addrRaw[0] : addrRaw;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .single();

  const shippingAddress = addr
    ? [addr.address_line, addr.upazila, addr.district, addr.division]
        .filter(Boolean)
        .join(", ")
    : undefined;

  try {
    const pdfDoc = React.createElement(InvoicePDF, {
      order: {
        id: order.id,
        status: order.status,
        total_price: order.total_price,
        created_at: order.created_at,
        notes: order.notes,
        payment_method: order.payment_method,
        bkash_trx_id: order.bkash_trx_id,
        steadfast_tracking_code: order.steadfast_tracking_code ?? null,
        delivery_status: order.delivery_status ?? null,
        order_items: order.order_items,
      },
      customerName: profile?.full_name ?? addr?.full_name ?? "Customer",
      customerEmail: user.email ?? "",
      customerPhone: profile?.phone ?? addr?.phone ?? undefined,
      shippingAddress,
    }) as unknown as React.ReactElement<DocumentProps>;

    const buffer = await renderToBuffer(pdfDoc);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="nixbird-invoice-${orderId.slice(0, 8)}.pdf"`,
        "Cache-Control": "private, no-cache",
      },
    });
  } catch (err) {
    console.error("PDF generation failed:", err);
    return NextResponse.json(
      { error: "PDF generation failed" },
      { status: 500 },
    );
  }
}
