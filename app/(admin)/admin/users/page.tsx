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

import { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminUsersClient from "@/components/admin/users/UserManager";
import { requireAdmin } from "@/lib/validator/auth/adminAuth";
import { getAdminUsers } from "@/lib/queries/admin";

export { type AdminUser } from "@/lib/queries/admin";

export const metadata: Metadata = {
  title: "Users — Admin",
  robots: { index: false },
};

export default async function AdminUsersPage() {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const users = await getAdminUsers();
  return <AdminUsersClient users={users} />;
}
