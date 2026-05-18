// app/admin/dashboard/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDashboardStats } from "@/lib/queries/admin";
import DashboardClient from "@/components/admin/DashboardClient";
import { requireAdmin } from "@/lib/utils/auth-validation/adminAuth";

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
