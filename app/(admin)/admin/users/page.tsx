import { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminUsersClient from "@/components/admin/adminClients/AdminUsersClient";
import { requireAdmin } from "@/lib/utils/auth-validation/adminAuth";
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
