// app/admin/products/[id]/edit/page.tsx
import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/utils/adminAuth";
import { getProductById, getAdminCategories } from "@/lib/queries/admin";
import ProductForm from "@/components/admin/ProductForm";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({ params }: Props) {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const { id } = await params;
  const [product, categories] = await Promise.all([
    getProductById(id),
    getAdminCategories(),
  ]);

  if (!product) notFound();

  return <ProductForm product={product} categories={categories} />;
}
