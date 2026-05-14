import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { Tables } from "@/types/database.types";
import { createStaticClient } from "@/lib/supabase/static";

export type Category = Pick<
  Tables<"categories">,
  "id" | "name" | "slug" | "gender"
>;

export const getCategoriesByGender = cache(
  async (gender: "men" | "women"): Promise<Category[]> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, gender")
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
    .select("id, name, slug, gender")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) return [];
  return data as Category[];
});

// Static client — build time only, cache() not needed
export async function getCategoriesByGenderStatic(gender: "men" | "women") {
  const supabase = createStaticClient();
  const { data, error } = await supabase
    .from("categories")
    .select("slug, gender")
    .eq("gender", gender)
    .eq("is_active", true);

  if (error) return [];
  return data as unknown as { slug: string; gender: string }[];
}
