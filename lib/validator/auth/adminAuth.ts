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
import { ROLES } from "@/constants/roles";
import { SupabaseClient } from "@supabase/supabase-js";

// ─── Shared role checker ─────

export async function checkAdminRole(
  supabase: SupabaseClient,
  userId: string,
): Promise<boolean> {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  if (error) {
    console.error("[checkAdminRole] Profile fetch failed:", error.message);
    return false;
  }

  return profile?.role === ROLES.ADMIN;
}

// ─── Server Component / Server Action guard ───────────────────────────────────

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

  const isAdmin = await checkAdminRole(supabase, user.id);

  if (!isAdmin) return { authorized: false, redirectTo: "/" };

  return { authorized: true, userId: user.id };
}
