import { createClient } from "@/lib/supabase/server";
import { Tables } from "@/types/database.types";

export type UserProfile = Tables<"profiles">;
export type UserOrder = {
  id: string;
  status: string | null;
  total_price: number;
  created_at: string | null;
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
export type UserAddress = Tables<"addresses">;

export async function getUserProfile(
  userId: string,
): Promise<UserProfile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  return data;
}

export async function getUserOrders(userId: string): Promise<UserOrder[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      id, status, total_price, created_at,
      order_items ( id, product_name, product_image, size, color, quantity, price )
    `,
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return data as UserOrder[];
}

export async function getUserAddresses(userId: string): Promise<UserAddress[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false });

  if (error) return [];
  return data;
}

export async function updateUserProfile(
  userId: string,
  data: { full_name?: string; phone?: string },
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq("id", userId);
  return { error };
}

// ── Invoice ───────────────────────────────────────────────────────────────────

export async function getUserOrderById(
  orderId: string,
  userId: string,
): Promise<UserOrder | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      id, status, total_price, created_at,
      order_items ( id, product_name, product_image, size, color, quantity, price )
    `,
    )
    .eq("id", orderId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  return data as UserOrder;
}
