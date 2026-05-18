import { createClient } from "@/lib/supabase/server";
import { User } from "@supabase/supabase-js";

type UserAuthResult =
  | { authorized: true; user: User }
  | { authorized: false; redirectTo: string };

export async function requireUser(): Promise<UserAuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return { authorized: false, redirectTo: "/login" };

  return { authorized: true, user };
}
