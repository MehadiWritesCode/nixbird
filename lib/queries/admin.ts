"use server";
import { createClient } from "@/lib/supabase/server";
import { Tables } from "@/types/database.types";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/utils/adminAuth";

export type RecentOrder = {
  id: string;
  status: string | null;
  total_price: number;
  created_at: string | null;
  profiles: {
    full_name: string | null;
  } | null;
};

export type DashboardStats = {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  revenue: number;
  recentOrders: RecentOrder[];
  statusCounts: { status: string; count: number }[];
};

// lib/queries/admin.ts — replace getDashboardStats with this version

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

// Returns zeroed stats instead of leaking data to non-admins
export type AdminProduct = Tables<"products"> & {
  categories: Pick<Tables<"categories">, "id" | "name" | "slug"> | null;
  product_variants?: {
    id: string;
    size: string;
    color: string;
    stock: number;
    image_url: string | null;
  }[];
};

export async function getAdminProducts(): Promise<AdminProduct[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `*, categories(id, name, slug), product_variants(id, size, color, stock, image_url)`,
    )
    .order("created_at", { ascending: false });
  if (error) return [];
  return data as AdminProduct[];
}

export async function deleteProduct(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

export async function toggleProductActive(id: string, is_active: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ is_active })
    .eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

export async function updateVariantStock(variantId: string, stock: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("product_variants")
    .update({ stock })
    .eq("id", variantId);
  if (!error) revalidateShop();
  return { error };
}

export async function deleteVariant(variantId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("product_variants")
    .delete()
    .eq("id", variantId);
  if (!error) revalidateShop();
  return { error };
}

export async function getProductById(id: string): Promise<AdminProduct | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `*, categories(id, name, slug), product_variants(id, size, color, stock, image_url)`,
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
    gender?: string;
    images?: string[];
    is_active?: boolean;
    is_featured?: boolean;
  },
) {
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
  user_id: string | null; // auth থেকে email আনতে লাগবে
  status: string | null;
  total_price: number;
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;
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

// lib/queries/admin.ts — replace getAdminOrders with this version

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
      profiles ( full_name, phone ),
      addresses ( full_name, phone, address_line, upazila, district, division )
      `,
    )
    .order("created_at", { ascending: false });

  if (error) return [];
  return data as AdminOrder[];
}

export async function updateOrderStatus(id: string, status: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  return { error };
}

// Also add getOrderById with admin guard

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
export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  gender: string;
  is_active: boolean | null;
  sort_order: number | null;
  created_at: string | null;
};

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("gender")
    .order("sort_order");
  if (error) return [];
  return data as AdminCategory[];
}

export async function createCategory(data: {
  name: string;
  slug: string;
  gender: string;
  sort_order: number;
}) {
  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert(data);
  if (!error) revalidateShop();
  return { error };
}

export async function updateCategory(id: string, data: Partial<AdminCategory>) {
  const supabase = await createClient();
  const { error } = await supabase.from("categories").update(data).eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

export async function deleteCategory(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (!error) revalidateShop();
  return { error };
}

function revalidateShop() {
  revalidatePath("/");
  revalidatePath("/[gender]", "page");
  revalidatePath("/[gender]/[category]", "page");
  revalidatePath("/[gender]/[category]/[slug]", "page");
}
