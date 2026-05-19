// app/admin/categories/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminCategories, getAdminDepartments } from "@/lib/queries/admin";
import AdminCategoriesClient from "@/components/admin/categories/AdminCategoriesClient";
import { requireAdmin } from "@/lib/utils/auth-validation/adminAuth";

export const metadata: Metadata = {
  title: "Categories — Admin",
  robots: { index: false },
};

export default async function AdminCategoriesPage() {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const [categories, departments] = await Promise.all([
    getAdminCategories(),
    getAdminDepartments(),
  ]);

  return (
    <AdminCategoriesClient categories={categories} departments={departments} />
  );
}
