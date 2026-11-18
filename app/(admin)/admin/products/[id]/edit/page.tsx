/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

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
