// app/admin/orders/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/utils/auth-validation/adminAuth";
import { getAdminOrders } from "@/lib/queries/admin";
import AdminOrdersClient from "@/components/admin/adminClients/AdminOrdersClient";

export const metadata: Metadata = {
  title: "Orders — Admin",
  robots: { index: false },
};

export default async function AdminOrdersPage() {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const orders = await getAdminOrders();
  return <AdminOrdersClient orders={orders} />;
}
