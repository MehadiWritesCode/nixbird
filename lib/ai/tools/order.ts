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

import { createClient } from "@/lib/supabase/server";

export async function getLatestOrder(userId: string) {
  const supabase = await createClient();

  return supabase
    .from("orders")
    .select(
      `
      *,
      order_items(*),
      order_tracking_events(*)
    `,
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();
}

export async function getOrderById(orderId: string) {
  const supabase = await createClient();

  return supabase
    .from("orders")
    .select(
      `
      *,
      order_items(*),
      order_tracking_events(*)
    `,
    )
    .eq("id", orderId)
    .single();
}
