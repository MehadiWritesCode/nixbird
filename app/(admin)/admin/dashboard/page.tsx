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

// app/admin/dashboard/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDashboardStats } from "@/lib/queries/admin";
import DashboardClient from "@/components/admin/DashboardAdmin";
import { requireAdmin } from "@/lib/validator/auth/adminAuth";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

export default async function DashboardPage() {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const stats = await getDashboardStats();
  return <DashboardClient stats={stats} />;
}
