import { createClient } from "@/lib/supabase/server";
import { ROLES } from "@/constants/roles";

export async function requireAdmin(): Promise<
  | { authorized: true; userId: string }
  | { authorized: false; redirectTo: string }
> {
  if (typeof ROLES.ADMIN === "undefined") {
    console.error("[requireAdmin] ROLES.ADMIN is not defined!");
    return { authorized: false, redirectTo: "/" };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return { authorized: false, redirectTo: "/login" };

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError) {
    console.error("[requireAdmin] Profile fetch failed:", profileError.message);
    return { authorized: false, redirectTo: "/" };
  }

  if (!profile || profile.role !== ROLES.ADMIN) {
    return { authorized: false, redirectTo: "/" };
  }

  return { authorized: true, userId: user.id };
}
