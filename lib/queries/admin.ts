"use server";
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

import { createClient } from "@/lib/supabase/server";
import { Tables } from "@/types/database.types";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/validator/auth/adminAuth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { GENDERS, type Gender } from "@/constants/genders";
// ─── Dashboard ────────────────────────────────────────────────────────────────

export type RecentOrder = {
  id: string;
  status: string | null;
  total_price: number;
  created_at: string | null;
  profiles: { full_name: string | null } | null;
};

export type DashboardStats = {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  revenue: number;
  recentOrders: RecentOrder[];
  statusCounts: { status: string; count: number }[];
};

type CategoryUpdate = {
  name?: string;
  slug?: string;
  is_active?: boolean | null;
  sort_order?: number | null;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const auth = await requireAdmin();
  if (!auth.authorized) return emptyStats();

  const supabase = await createClient();

  const [
    { count: totalProducts },
    { count: totalOrders },
    { count: totalUsers },
    { data: recentOrders },
    { data: ordersByStatus },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select(`id, status, total_price, created_at, profiles ( full_name )`)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("orders").select("status, total_price"),
  ]);

  const revenue =
    ordersByStatus
      ?.filter((o) => o.status !== "cancelled")
      .reduce((acc, o) => acc + (o.total_price ?? 0), 0) ?? 0;

  const statusCounts = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ].map((status) => ({
    status,
    count: ordersByStatus?.filter((o) => o.status === status).length ?? 0,
  }));

  return {
    totalProducts: totalProducts ?? 0,
    totalOrders: totalOrders ?? 0,
    totalUsers: totalUsers ?? 0,
    revenue,
    recentOrders: (recentOrders ?? []) as RecentOrder[],
    statusCounts,
  };
}

function emptyStats(): DashboardStats {
  return {
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    revenue: 0,
    recentOrders: [],
    statusCounts: [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ].map((status) => ({ status, count: 0 })),
  };
}

// ─── AdminProduct ─────────────────────────────────────────────────────────────

export type AdminProduct = Tables<"products"> & {
  categories:
    | (Pick<Tables<"categories">, "id" | "name" | "slug" | "gender"> & {
        departments: Pick<Tables<"departments">, "slug"> | null;
      })
    | null;
  product_variants?: {
    id: string;
    size: string;
    color: string;
    stock: number;
    image_url: string | null;
  }[];
};

export async function getAdminProducts(): Promise<AdminProduct[]> {
  const auth = await requireAdmin();
  if (!auth.authorized) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `*, categories(id, name, slug, gender, departments(slug)), product_variants(id, size, color, stock, image_url)`,
    )
    .order("created_at", { ascending: false });
  if (error) return [];
  return data as AdminProduct[];
}

export async function deleteProduct(id: string) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

export async function toggleProductActive(id: string, is_active: boolean) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ is_active })
    .eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

export async function updateVariantStock(variantId: string, stock: number) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  if (!Number.isInteger(stock) || stock < 0)
    return { error: new Error("Stock must be a non-negative integer") };

  const supabase = await createClient();
  const { error } = await supabase
    .from("product_variants")
    .update({ stock })
    .eq("id", variantId);
  if (!error) revalidateShop();
  return { error };
}

export async function deleteVariant(variantId: string) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  const supabase = await createClient();
  const { error } = await supabase
    .from("product_variants")
    .delete()
    .eq("id", variantId);
  if (!error) revalidateShop();
  return { error };
}

export async function getProductById(id: string): Promise<AdminProduct | null> {
  const auth = await requireAdmin();
  if (!auth.authorized) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `*, categories(id, name, slug, gender, departments(slug)), product_variants(id, size, color, stock, image_url)`,
    )
    .eq("id", id)
    .single();
  if (error) return null;
  return data as AdminProduct;
}

export async function updateProduct(
  id: string,
  updates: {
    name?: string;
    description?: string;
    price?: number;
    discount_price?: number | null;
    category_id?: string;
    images?: string[];
    is_active?: boolean;
    is_featured?: boolean;
  },
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  if (!id) return { error: new Error("Product ID is required") };

  if (updates.price !== undefined) {
    if (typeof updates.price !== "number" || updates.price <= 0)
      return { error: new Error("Price must be a positive number") };
  }

  if (updates.discount_price != null) {
    if (
      typeof updates.discount_price !== "number" ||
      updates.discount_price <= 0
    )
      return { error: new Error("Discount price must be a positive number") };

    const checkPrice = updates.price;
    if (checkPrice !== undefined && updates.discount_price >= checkPrice)
      return {
        error: new Error("Discount price must be less than the regular price"),
      };

    if (checkPrice === undefined) {
      const supabase = await createClient();
      const { data: existing } = await supabase
        .from("products")
        .select("price")
        .eq("id", id)
        .single();
      if (existing && updates.discount_price >= existing.price)
        return {
          error: new Error(
            "Discount price must be less than the regular price",
          ),
        };
    }
  }

  if (updates.category_id !== undefined) {
    const supabase = await createClient();
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("id", updates.category_id)
      .eq("is_active", true)
      .maybeSingle();
    if (!cat) return { error: new Error("Invalid or inactive category") };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

// ─── AdminOrder ───────────────────────────────────────────────────────────────

export type AdminOrder = {
  id: string;
  user_id: string | null;
  status: string | null;
  total_price: number;
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;

  steadfast_consignment_id: number | null;
  steadfast_tracking_code: string | null;
  delivery_status: string | null;
  payment_method: string | null;
  bkash_trx_id: string | null;

  profiles: { full_name: string | null; phone: string | null } | null;
  addresses: {
    full_name: string;
    phone: string;
    address_line: string;
    upazila: string;
    district: string;
    division: string;
  } | null;
};

export async function getAdminOrders(): Promise<AdminOrder[]> {
  const auth = await requireAdmin();
  if (!auth.authorized) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
    id, user_id, status, total_price, notes, created_at, updated_at,
    payment_method, bkash_trx_id,
    steadfast_consignment_id, steadfast_tracking_code, delivery_status,
    profiles ( full_name, phone ),
    addresses ( full_name, phone, address_line, upazila, district, division )
  `,
    )
    .order("created_at", { ascending: false });

  if (error) return [];
  return data as AdminOrder[];
}

export async function updateOrderStatus(id: string, status: string) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  const supabase = await createClient();
  const { error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  return { error };
}

export async function getOrderById(id: string) {
  const auth = await requireAdmin();
  if (!auth.authorized) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
    id, status, total_price, notes, created_at, updated_at,
    payment_method, bkash_trx_id,
    steadfast_consignment_id, steadfast_tracking_code, delivery_status,
    profiles ( full_name, phone ),
    addresses ( full_name, phone, address_line, upazila, district, division ),
    order_items ( id, product_name, product_image, size, color, quantity, price )
  `,
    )
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

// ─── AdminDepartment ──────────────────────────────────────────────────────────

export type AdminDepartment = {
  id: string;
  name: string;
  slug: string;
  sort_order: number | null;
  is_active: boolean | null;
  created_at: string | null;
};

export async function getAdminDepartments(): Promise<AdminDepartment[]> {
  const auth = await requireAdmin();
  if (!auth.authorized) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("departments")
    .select("*")
    .order("sort_order");
  if (error) return [];
  return data as AdminDepartment[];
}

export async function createDepartment(data: {
  name: string;
  slug: string;
  sort_order: number;
}) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  const name = data.name.trim();
  const slug = data.slug.trim();

  if (!name || !slug) return { error: new Error("Name and slug are required") };
  if (!isValidSlug(slug))
    return {
      error: new Error(
        "Slug must be lowercase letters, numbers, and hyphens only",
      ),
    };

  const supabase = await createClient();
  const { error } = await supabase
    .from("departments")
    .insert({ ...data, name, slug });
  if (!error) revalidateShop();
  return { error };
}

export async function updateDepartment(
  id: string,
  data: Partial<AdminDepartment>,
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  if (!id) return { error: new Error("ID is required") };

  const updates: Partial<AdminDepartment> = {};
  if (data.name !== undefined) {
    const name = data.name.trim();
    if (!name) return { error: new Error("Name cannot be empty") };
    updates.name = name;
  }
  if (data.slug !== undefined) {
    const slug = data.slug.trim();
    if (!isValidSlug(slug)) return { error: new Error("Invalid slug format") };
    updates.slug = slug;
  }
  if (data.is_active !== undefined) updates.is_active = data.is_active;
  if (data.sort_order !== undefined) updates.sort_order = data.sort_order;

  const supabase = await createClient();
  const { error } = await supabase
    .from("departments")
    .update(updates)
    .eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

export async function deleteDepartment(id: string) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  if (!id) return { error: new Error("ID is required") };

  const supabase = await createClient();
  const { error } = await supabase.from("departments").delete().eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

// ─── AdminCategory ────────────────────────────────────────────────────────────

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  department_id: string | null;
  gender: string | null;
  is_active: boolean | null;
  sort_order: number | null;
  created_at: string | null;
  departments?: { id: string; name: string; slug: string } | null;
};

function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug);
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const auth = await requireAdmin();
  if (!auth.authorized) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*, departments(id, name, slug)")
    .order("department_id")
    .order("gender")
    .order("sort_order");
  if (error) return [];
  return data as AdminCategory[];
}

export async function createCategory(data: {
  name: string;
  slug: string;
  department_id: string;
  gender: Gender;
  sort_order: number;
}) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  const name = data.name.trim();
  const slug = data.slug.trim();

  if (!name || !slug) return { error: new Error("Name and slug are required") };
  if (!isValidSlug(slug))
    return {
      error: new Error(
        "Slug must be lowercase letters, numbers, and hyphens only",
      ),
    };
  if (!data.department_id)
    return { error: new Error("Department is required") };
  if (!GENDERS.includes(data.gender))
    return { error: new Error("Invalid gender value") };

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .insert({ ...data, name, slug });
  if (!error) revalidateShop();
  return { error };
}

export async function updateCategory(id: string, data: Partial<AdminCategory>) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  if (!id) return { error: new Error("ID is required") };

  const updates: CategoryUpdate = {};
  if (data.name !== undefined) {
    const name = data.name.trim();
    if (!name) return { error: new Error("Name cannot be empty") };
    updates.name = name;
  }
  if (data.slug !== undefined) {
    const slug = data.slug.trim();
    if (!isValidSlug(slug)) return { error: new Error("Invalid slug format") };
    updates.slug = slug;
  }
  if (data.is_active !== undefined) updates.is_active = data.is_active;
  if (data.sort_order !== undefined) updates.sort_order = data.sort_order;

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update(updates)
    .eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

export async function deleteCategory(id: string) {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: new Error("Unauthorized") };

  if (!id) return { error: new Error("ID is required") };

  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

// ─── AdminUser ────────────────────────────────────────────────────────────────

export type AdminUser = {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: number | null;
  created_at: string | null;
  email?: string;
};

const PER_PAGE = 1000;
const MAX_PAGES = 20;

async function getAllAuthEmails(): Promise<Record<string, string | undefined>> {
  const result: Record<string, string | undefined> = {};
  let page = 1;

  while (page <= MAX_PAGES) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({
      page,
      perPage: PER_PAGE,
    });
    if (error) {
      console.error("[getAllAuthEmails] listUsers failed:", error.message);
      break;
    }
    if (!data?.users?.length) break;
    for (const u of data.users) result[u.id] = u.email;
    if (data.users.length < PER_PAGE) break;
    page++;
  }

  return result;
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const auth = await requireAdmin();
  if (!auth.authorized) return [];

  const [profilesResult, emailMap] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select("id, full_name, phone, avatar_url, role, created_at")
      .order("created_at", { ascending: false }),
    getAllAuthEmails(),
  ]);

  if (profilesResult.error) {
    console.error(
      "[getAdminUsers] profiles fetch failed:",
      profilesResult.error.message,
    );
    throw new Error("Failed to load users");
  }

  return profilesResult.data.map((p) => ({ ...p, email: emailMap[p.id] }));
}

//reviews manage
export async function getAdminReviews() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, rating, comment, guest_name, is_verified_purchase, created_at, product_id, user_id, profiles(full_name), products(name, slug)",
    )
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export type AdminReview = Awaited<ReturnType<typeof getAdminReviews>>[number];

// ─── Revalidate ───────────────────────────────────────────────────────────────

function revalidateShop() {
  revalidatePath("/");
  revalidatePath("/[department]/[gender]", "page");
  revalidatePath("/[department]/[gender]/[category]", "page");
  revalidatePath("/[department]/[gender]/[category]/[slug]", "page");
}
