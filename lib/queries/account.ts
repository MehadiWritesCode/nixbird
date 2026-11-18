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

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/validator/auth/userAuth";
import { Tables } from "@/types/database.types";

export type UserProfile = Tables<"profiles">;
export type UserAddress = Tables<"addresses">;

export type UserOrder = {
  id: string;
  status: string | null;
  total_price: number;
  created_at: string | null;
  notes: string | null;
  payment_method: string | null;
  bkash_trx_id: string | null;
  steadfast_tracking_code: string | null;
  delivery_status: string | null;

  order_items: {
    id: string;
    product_name: string;
    product_image: string | null;
    size: string;
    color: string;
    quantity: number;
    price: number;
  }[];
};

// ─── Queries ──────────────────────────────────────────────────────────────────

export const getUserProfile = cache(async (): Promise<UserProfile | null> => {
  const auth = await requireUser();
  if (!auth.authorized) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", auth.user.id)
    .single();

  return data;
});

export const getUserOrders = cache(async (): Promise<UserOrder[]> => {
  const auth = await requireUser();
  if (!auth.authorized) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      id, status, total_price, created_at, notes, payment_method, bkash_trx_id,
      steadfast_tracking_code, delivery_status,
      order_items ( id, product_name, product_image, size, color, quantity, price )
      `,
    )
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) return [];
  return data as UserOrder[];
});

export const getUserAddresses = cache(async (): Promise<UserAddress[]> => {
  const auth = await requireUser();
  if (!auth.authorized) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("is_default", { ascending: false });

  if (error) return [];
  return data;
});

export const getUserOrderById = cache(
  async (orderId: string): Promise<UserOrder | null> => {
    if (!orderId) return null;

    const auth = await requireUser();
    if (!auth.authorized) return null;

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        id, status, total_price, created_at, notes, payment_method, bkash_trx_id,
        steadfast_tracking_code, delivery_status,
        order_items ( id, product_name, product_image, size, color, quantity, price )
        `,
      )
      .eq("id", orderId)
      .eq("user_id", auth.user.id)
      .single();

    if (error || !data) return null;
    return data as UserOrder;
  },
);
