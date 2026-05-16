// app/admin/categories/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminCategories } from "@/lib/queries/admin";
import AdminCategoriesClient from "@/components/admin/AdminCategoriesClient";
import { requireAdmin } from "@/lib/utils/adminAuth";

export const metadata: Metadata = {
  title: "Categories — Admin",
  robots: { index: false },
};

export default async function AdminCategoriesPage() {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const categories = await getAdminCategories();
  return <AdminCategoriesClient categories={categories} />;
}
