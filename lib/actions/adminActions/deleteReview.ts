"use server";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/validator/auth/adminAuth";
import { redirect } from "next/navigation";

export async function deleteReview(id: string) {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const supabase = await createClient();
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  return { error: error?.message ?? null };
}
