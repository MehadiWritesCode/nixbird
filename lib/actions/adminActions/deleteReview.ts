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
