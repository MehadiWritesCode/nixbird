// lib/utils/adminAuth.ts

import { createClient } from "@/lib/supabase/server";
import { ROLES } from "@/constants/roles";

export async function requireAdmin(): Promise<
  { authorized: true; userId: string } | { authorized: false }
> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return { authorized: false };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== ROLES.ADMIN) return { authorized: false };

  return { authorized: true, userId: user.id };
}
