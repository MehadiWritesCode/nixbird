import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/utils/adminAuth";
import { getAdminCategories } from "@/lib/queries/admin";
import ProductForm from "@/components/admin/ProductForm";

export const metadata: Metadata = {
  title: "Add Product — Admin",
  robots: { index: false },
};

export default async function NewProductPage() {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const categories = await getAdminCategories();
  return <ProductForm categories={categories} />;
}
