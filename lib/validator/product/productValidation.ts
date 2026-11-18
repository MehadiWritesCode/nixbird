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

import { ProductFormData } from "@/components/admin/hooks/useProductForm";

const SLUG_REGEX = /^[a-z0-9-]+$/;

export function validateProductForm(
  form: ProductFormData,
  slugAvailable: boolean | null,
): string | null {
  if (!form.name.trim()) return "Name is required";

  const price = Number(form.price);
  if (!form.price || isNaN(price) || price <= 0)
    return "Price must be a positive number";

  if (form.discount_price) {
    const discountPrice = Number(form.discount_price);
    if (isNaN(discountPrice) || discountPrice <= 0)
      return "Discount price must be a positive number";
    if (discountPrice >= price)
      return "Discount price must be less than the regular price";
  }

  const slug = form.slug.trim();
  if (!slug || slug.length < 3) return "Slug must be at least 3 characters";
  if (!SLUG_REGEX.test(slug))
    return "Slug may only contain lowercase letters, numbers, and hyphens";
  if (slugAvailable === false)
    return "This slug is already taken. Please change it.";

  if (!form.category_id) return "Category is required";
  if (!["men", "women"].includes(form.gender)) return "Invalid gender value";
  if (form.images.length === 0) return "At least one image is required";
  if (form.variants.length === 0)
    return "At least one size/color variant is required";
  if (form.variants.some((v) => !v.color.trim()))
    return "All variants must have a color";
  if (form.variants.some((v) => !Number.isInteger(v.stock) || v.stock < 0))
    return "All variant stock values must be non-negative whole numbers";

  return null;
}
