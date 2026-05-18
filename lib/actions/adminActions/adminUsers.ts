"use server";

import { requireAdmin } from "@/lib/utils/auth-validation/adminAuth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { ROLES } from "@/constants/roles";

export async function toggleUserRole(
  userId: string,
  currentRole: number | null,
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  if (userId === auth.userId)
    return { error: new Error("Cannot change your own role") };

  const newRole = currentRole === ROLES.ADMIN ? ROLES.USER : ROLES.ADMIN;

  const { error } = await supabaseAdmin
    .from("profiles")
    .update({ role: newRole })
    .eq("id", userId);

  if (!error) revalidatePath("/admin/users");
  return { error };
}
