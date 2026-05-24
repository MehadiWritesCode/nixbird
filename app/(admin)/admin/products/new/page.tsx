import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/validator/auth/adminAuth";
import { getAdminCategories, getAdminDepartments } from "@/lib/queries/admin";
import ProductForm from "@/components/admin/products/adminProductForm/ProductForm";

export const metadata: Metadata = {
  title: "Add Product — Admin",
  robots: { index: false },
};

export default async function NewProductPage() {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const [categories, departments] = await Promise.all([
    getAdminCategories(),
    getAdminDepartments(),
  ]);

  return <ProductForm categories={categories} departments={departments} />;
}
