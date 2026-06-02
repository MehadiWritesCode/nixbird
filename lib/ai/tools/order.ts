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
