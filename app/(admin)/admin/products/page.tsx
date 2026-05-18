import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/utils/auth-validation/adminAuth";
import { getAdminProducts } from "@/lib/queries/admin";
import AdminProductsClient from "@/components/admin/AdminProductClients/AdminProductsClient";

export const metadata: Metadata = {
  title: "Products — Admin",
  robots: { index: false },
};

export default async function AdminProductsPage() {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const products = await getAdminProducts();
  return <AdminProductsClient products={products} />;
}
