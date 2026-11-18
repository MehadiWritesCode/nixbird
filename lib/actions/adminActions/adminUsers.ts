"use server";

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

import { requireAdmin } from "@/lib/validator/auth/adminAuth";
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
