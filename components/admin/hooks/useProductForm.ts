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

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { uploadToCloudinary } from "@/lib/utils/image/uploadImage";
import { ROUTES } from "@/constants/routes";
import {
  createProduct,
  updateProductWithVariants,
} from "@/lib/actions/adminActions/productActions";
import type {
  VariantInput,
  ProductPayload,
} from "@/lib/actions/adminActions/productActions";
import { validateProductForm } from "@/lib/validator/product/productValidation";
import { Tables } from "@/types/database.types";

type Product = Tables<"products">;

export type Variant = {
  size: string;
  color: string;
  color_hex: string | null;
  stock: number;
  image_url: string | null;
};

export type ProductFormData = {
  name: string;
  slug: string;
  description: string;
  price: string;
  discount_price: string;
  gender: "men" | "women";
  department_id: string;
  category_id: string;
  is_active: boolean;
  is_featured: boolean;
  images: string[];
  variants: Variant[];
};

export const SIZES = ["S", "M", "L", "XL", "XXL"];

export function useProductForm(product?: Product) {
  const isEdit = !!product;
  const router = useRouter();
  const supabase = useRef(createClient()).current;

  const [form, setForm] = useState<ProductFormData>({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    price: product?.price?.toString() ?? "",
    discount_price: product?.discount_price?.toString() ?? "",
    gender: "men",
    department_id: "",
    category_id: product?.category_id ?? "",
    is_active: product?.is_active ?? true,
    is_featured: product?.is_featured ?? false,
    images: product?.images ?? [],
    variants: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  // ── Edit mode: resolve gender + department_id from category ──
  useEffect(() => {
    if (!isEdit || !product?.category_id) return;

    supabase
      .from("categories")
      .select("gender, department_id")
      .eq("id", product.category_id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) return;
        setForm((prev) => ({
          ...prev,
          gender: (data.gender as "men" | "women") ?? "men",
          department_id: data.department_id ?? "",
        }));
      });
  }, [isEdit, product?.category_id]);

  // ── Edit mode: fetch variants (color_hex সহ) ──
  useEffect(() => {
    if (!isEdit || !product?.id) return;

    supabase
      .from("product_variants")
      .select("size, color, color_hex, stock, image_url")
      .eq("product_id", product.id)
      .then(({ data, error }) => {
        if (error || !data) return;
        setForm((prev) => ({
          ...prev,
          variants: data.map((v) => ({
            size: v.size,
            color: v.color,
            color_hex: v.color_hex ?? "",
            stock: v.stock,
            image_url: v.image_url ?? "",
          })),
        }));
      });
  }, [isEdit, product?.id]);

  // ── Slug availability check ──
  useEffect(() => {
    const timer = setTimeout(async () => {
      const slug = form.slug;
      if (!slug || slug.length < 3) {
        setSlugAvailable(null);
        return;
      }
      setSlugChecking(true);
      setSlugAvailable(null);
      try {
        let query = supabase.from("products").select("id").eq("slug", slug);
        if (isEdit && product?.id) query = query.neq("id", product.id);
        const { data } = await query.maybeSingle();
        setSlugAvailable(data === null);
      } finally {
        setSlugChecking(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [form.slug]);

  // ── Form field helpers ──
  const generateSlug = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();

  const handleNameChange = (name: string) => {
    setForm((prev) => ({
      ...prev,
      name,
      slug: isEdit ? prev.slug : generateSlug(name),
    }));
  };

  const setField = <K extends keyof ProductFormData>(
    key: K,
    value: ProductFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  // ── Variant helpers ──
  const addVariant = (size: string) =>
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { size, color: "", color_hex: "", stock: 0, image_url: "" },
      ],
    }));

  const removeVariant = (index: number) =>
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));

  const updateVariant = (index: number, fields: Partial<Variant>) =>
    setForm((prev) => {
      const updated = [...prev.variants];
      updated[index] = { ...updated[index], ...fields };
      return { ...prev, variants: updated };
    });

  const toggleSize = (size: string) => {
    const hasSize = form.variants.some((v) => v.size === size);
    if (hasSize) {
      setForm((prev) => ({
        ...prev,
        variants: prev.variants.filter((v) => v.size !== size),
      }));
    } else {
      addVariant(size);
    }
  };

  const handleVariantImageUpload = async (index: number, file: File) => {
    setUploadingIndex(index);
    try {
      const url = await uploadToCloudinary(file);
      updateVariant(index, { image_url: url });
    } catch {
      setError("Image upload failed. Please try again.");
    } finally {
      setUploadingIndex(null);
    }
  };

  // ── Submit ──
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const validationError = validateProductForm(form, slugAvailable);
    if (validationError) {
      setError(validationError);
      setLoading(false);
      return;
    }

    const payload: ProductPayload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      discount_price: form.discount_price ? Number(form.discount_price) : null,
      category_id: form.category_id,
      is_active: form.is_active,
      is_featured: form.is_featured,
      images: form.images,
    };

    const variants: VariantInput[] = form.variants.map((v) => ({
      size: v.size,
      color: v.color.trim(),
      color_hex: v.color_hex || null, // ✅ DB-তে পাঠাচ্ছি
      stock: v.stock,
      image_url: v.image_url || null,
    }));

    const { error: actionError } = isEdit
      ? await updateProductWithVariants(product.id, payload, variants)
      : await createProduct(payload, variants);

    if (actionError) {
      setError(actionError);
      setLoading(false);
      return;
    }

    router.push(ROUTES.adminProducts);
    router.refresh();
  };

  const totalStock = form.variants.reduce((a, b) => a + b.stock, 0);

  return {
    form,
    setField,
    loading,
    error,
    slugChecking,
    slugAvailable,
    uploadingIndex,
    totalStock,
    isEdit,
    handleNameChange,
    handleSubmit,
    addVariant,
    removeVariant,
    updateVariant,
    toggleSize,
    handleVariantImageUpload,
  };
}
