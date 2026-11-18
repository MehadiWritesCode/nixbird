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
import {
  sendCAPIEvent,
  CAPIEventPayload,
  CAPIEventName,
} from "@/lib/tracking/meta-capi";

// Use anon key — service role is not needed for inserting capi_events
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

// Whitelist of valid Meta CAPI event names
const ALLOWED_EVENTS = new Set<CAPIEventName>([
  "PageView",
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
  "Purchase",
  "Search",
  "AddToWishlist",
]);

const MAX_STRING_LENGTH = 256;

// Sanitize and truncate string inputs to prevent oversized payloads
function sanitizeString(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, MAX_STRING_LENGTH);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      eventName,
      eventId,
      eventSourceUrl,
      userData = {},
      customData,
    } = body;

    // Sanitize required fields
    const cleanEventName = sanitizeString(eventName);
    const cleanEventId = sanitizeString(eventId);

    // Reject if required fields are missing
    if (!cleanEventName || !cleanEventId) {
      return NextResponse.json(
        { error: "eventName and eventId are required" },
        { status: 400 },
      );
    }

    // Reject event names not in the whitelist
    if (!ALLOWED_EVENTS.has(cleanEventName as CAPIEventName)) {
      return NextResponse.json(
        { error: "Invalid event name" },
        { status: 400 },
      );
    }

    // Extract IP and user agent from request headers
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = req.headers.get("user-agent") || "";

    // Build the CAPI payload
    const payload: CAPIEventPayload = {
      eventName: cleanEventName as CAPIEventName,
      eventId: cleanEventId,
      eventSourceUrl: sanitizeString(eventSourceUrl),
      userData: {
        ...userData,
        clientIpAddress: ip,
        clientUserAgent: userAgent,
      },
      customData,
    };

    // Send event to Meta Conversions API
    const result = await sendCAPIEvent(payload);

    // Log event to DB — raw_payload excluded to avoid storing sensitive user data
    await supabase.from("capi_events").insert({
      event_name: cleanEventName,
      event_id: cleanEventId,
      event_source_url: sanitizeString(eventSourceUrl),
      user_ip: ip,
      success: result.success,
      error: result.error ?? null,
      created_at: new Date().toISOString(),
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[/api/track]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
