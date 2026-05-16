// app/api/invoice/[orderId]/route.tsx
import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import InvoicePDF from "@/components/account/InvoicePDF";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: order, error } = await supabase
    .from("orders")
    .select(
      `
      id, status, total_price, created_at, notes, payment_method, bkash_trx_id,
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
        order_items: order.order_items,
      },
      customerName: profile?.full_name ?? addr?.full_name ?? "Customer",
      customerEmail: user.email ?? "",
      customerPhone: profile?.phone ?? addr?.phone ?? undefined,
      shippingAddress,
    });

    // @ts-expect-error — react-pdf type mismatch known issue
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
      { error: "PDF generation failed", detail: String(err) },
      { status: 500 },
    );
  }
}
