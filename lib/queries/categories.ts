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

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { Tables } from "@/types/database.types";
import { createStaticClient } from "@/lib/supabase/static";

export type Gender = "men" | "women";

export type Department = Tables<"departments">;

export type Category = Tables<"categories"> & {
  departments: Pick<Tables<"departments">, "name" | "slug"> | null;
};

// ─── Departments ──────────────────────────────────────────────────────────────

// Static version — safe for generateStaticParams (no cookies)
export async function getDepartments(): Promise<Department[]> {
  const supabase = createStaticClient();
  const { data, error } = await supabase
    .from("departments")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) return [];
  return data as Department[];
}

// Dynamic version — for server components/actions that run per-request
export const getDepartmentsDynamic = cache(async (): Promise<Department[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("departments")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) return [];
  return data as Department[];
});

// ─── Categories ───────────────────────────────────────────────────────────────

export const getCategoriesByDepartmentAndGender = cache(
  async (departmentSlug: string, gender: Gender): Promise<Category[]> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*, departments!inner(name, slug)")
      .eq("departments.slug", departmentSlug)
      .eq("gender", gender)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) return [];
    return data as Category[];
  },
);

export const getCategories = cache(async (): Promise<Category[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*, departments(name, slug)")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) return [];
  return data as Category[];
});

// ─── Static — build time only ─────────────────────────────────────────────────

export async function getCategoriesStatic(
  departmentSlug: string,
  gender: Gender,
) {
  const supabase = createStaticClient();
  const { data, error } = await supabase
    .from("categories")
    .select("slug, gender, departments!inner(slug)")
    .eq("departments.slug", departmentSlug)
    .eq("gender", gender)
    .eq("is_active", true);

  if (error) return [];
  return data as { slug: string; gender: string }[];
}
