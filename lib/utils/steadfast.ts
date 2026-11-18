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

const BASE_URL = process.env.STEADFAST_BASE_URL!;
const API_KEY = process.env.STEADFAST_API_KEY!;
const SECRET_KEY = process.env.STEADFAST_SECRET_KEY!;

const headers = {
  "Api-Key": API_KEY,
  "Secret-Key": SECRET_KEY,
  "Content-Type": "application/json",
};

export interface SteadfastOrderPayload {
  invoice: string;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  cod_amount: number;
  note?: string;
  item_description?: string;
}

export interface SteadfastConsignment {
  consignment_id: number;
  invoice: string;
  tracking_code: string;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  cod_amount: number;
  status: string;
  created_at: string;
}

// ── Order Create ──────────────────────────────────────────────────────────────
export async function createSteadfastOrder(payload: SteadfastOrderPayload) {
  const res = await fetch(`${BASE_URL}/create_order`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || data.status !== 200) {
    throw new Error(data.message ?? "Steadfast order creation failed");
  }
  return data.consignment as SteadfastConsignment;
}

// ── Delivery Status ───────────────────────────────────────────────────────────
export async function getSteadfastStatus(consignmentId: number) {
  const res = await fetch(`${BASE_URL}/status_by_cid/${consignmentId}`, {
    headers,
  });
  const data = await res.json();
  return data.delivery_status as string;
}

// ── Balance ───────────────────────────────────────────────────────────────────
export async function getSteadfastBalance() {
  const res = await fetch(`${BASE_URL}/get_balance`, { headers });
  const data = await res.json();
  return data.current_balance as number;
}
