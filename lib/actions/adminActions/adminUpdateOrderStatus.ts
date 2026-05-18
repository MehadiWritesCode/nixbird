"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/utils/auth-validation/adminAuth";

const VALID_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export type UpdateOrderStatusResult =
  | { success: true }
  | { success: false; error: string };

export async function adminUpdateOrderStatus(
  orderId: string,
  status: string,
): Promise<UpdateOrderStatusResult> {
  const auth = await requireAdmin();
  if (!auth.authorized) return { success: false, error: "Forbidden." };

  if (!VALID_STATUSES.includes(status)) {
    return { success: false, error: "Invalid status." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", orderId);

  if (error) return { success: false, error: "Failed to update order status." };

  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");

  return { success: true };
}
