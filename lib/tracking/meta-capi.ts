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

import crypto from "crypto";

const PIXEL_ID = process.env.NEXT_PUBLIC_FB_PIXEL_ID!;
const ACCESS_TOKEN = process.env.FB_CAPI_ACCESS_TOKEN!;
const API_VERSION = "v19.0";
const CAPI_URL = `https://graph.facebook.com/${API_VERSION}/${PIXEL_ID}/events`;

export type CAPIEventName =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase"
  | "Lead"
  | "CompleteRegistration"
  | "Search"
  | "AddToWishlist";

export interface CAPIUserData {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  country?: string;
  zip?: string;
  clientIpAddress?: string;
  clientUserAgent?: string;
  fbc?: string;
  fbp?: string;
  externalId?: string;
}

export interface CAPICustomData {
  value?: number;
  currency?: string;
  contentIds?: string[];
  contentName?: string;
  contentType?: string;
  contents?: { id: string; quantity: number; itemPrice?: number }[];
  numItems?: number;
  orderId?: string;
  searchString?: string;
}

export interface CAPIEventPayload {
  eventName: CAPIEventName;
  eventId: string;
  eventSourceUrl: string;
  userData: CAPIUserData;
  customData?: CAPICustomData;
  testEventCode?: string;
}

function hash(value: string): string {
  return crypto
    .createHash("sha256")
    .update(value.trim().toLowerCase())
    .digest("hex");
}

function buildUserData(u: CAPIUserData) {
  const out: Record<string, string> = {};
  if (u.email) out.em = hash(u.email);
  if (u.phone) out.ph = hash(u.phone.replace(/\D/g, ""));
  if (u.firstName) out.fn = hash(u.firstName);
  if (u.lastName) out.ln = hash(u.lastName);
  if (u.city) out.ct = hash(u.city);
  if (u.country) out.country = hash(u.country);
  if (u.zip) out.zp = hash(u.zip);
  if (u.clientIpAddress) out.client_ip_address = u.clientIpAddress;
  if (u.clientUserAgent) out.client_user_agent = u.clientUserAgent;
  if (u.fbc) out.fbc = u.fbc;
  if (u.fbp) out.fbp = u.fbp;
  if (u.externalId) out.external_id = hash(u.externalId);
  return out;
}

function buildCustomData(c?: CAPICustomData) {
  if (!c) return undefined;
  const out: Record<string, unknown> = {};
  if (c.value !== undefined) out.value = c.value;
  if (c.currency) out.currency = c.currency;
  if (c.contentIds) out.content_ids = c.contentIds;
  if (c.contentName) out.content_name = c.contentName;
  if (c.contentType) out.content_type = c.contentType;
  if (c.contents)
    out.contents = c.contents.map((i) => ({
      id: i.id,
      quantity: i.quantity,
      item_price: i.itemPrice,
    }));
  if (c.numItems) out.num_items = c.numItems;
  if (c.orderId) out.order_id = c.orderId;
  if (c.searchString) out.search_string = c.searchString;
  return out;
}

export async function sendCAPIEvent(
  payload: CAPIEventPayload,
): Promise<{ success: boolean; error?: string }> {
  try {
    const body: Record<string, unknown> = {
      data: [
        {
          event_name: payload.eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: payload.eventId,
          event_source_url: payload.eventSourceUrl,
          action_source: "website",
          user_data: buildUserData(payload.userData),
          ...(payload.customData && {
            custom_data: buildCustomData(payload.customData),
          }),
        },
      ],
    };

    if (payload.testEventCode) {
      body.test_event_code = payload.testEventCode;
    }

    const res = await fetch(`${CAPI_URL}?access_token=${ACCESS_TOKEN}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const json = await res.json();

    if (!res.ok) {
      console.error("[CAPI] Error:", json);
      return { success: false, error: JSON.stringify(json) };
    }

    return { success: true };
  } catch (err) {
    console.error("[CAPI] Exception:", err);
    return { success: false, error: String(err) };
  }
}
