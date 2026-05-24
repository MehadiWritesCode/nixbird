// app/admin/products/[id]/edit/page.tsx
import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/validator/auth/adminAuth";
import {
  getProductById,
  getAdminCategories,
  getAdminDepartments,
} from "@/lib/queries/admin";
import ProductForm from "@/components/admin/products/adminProductForm/ProductForm";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({ params }: Props) {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const { id } = await params;
  const [product, categories, departments] = await Promise.all([
    getProductById(id),
    getAdminCategories(),
    getAdminDepartments(),
  ]);

  if (!product) notFound();

  return (
    <ProductForm
      product={product}
      categories={categories}
      departments={departments}
    />
  );
}
