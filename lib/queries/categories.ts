import { createClient } from '@/lib/supabase/server'
import { Tables } from '@/types/database.types'
import { createStaticClient } from '@/lib/supabase/static'
export type Category = Pick<Tables<'categories'>, 'id' | 'name' | 'slug' | 'gender'>

export async function getCategoriesByGender(
  gender: 'men' | 'women'
): Promise<Category[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('categories')
    .select('id, name, slug, gender')
    .eq('gender', gender)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (error) return []
  return data as Category[]
}


// ─── Categories ───────────────────────────────────────────

export async function getCategoriesByGenderStatic(gender: 'men' | 'women') {
  const supabase = createStaticClient()
  const { data, error } = await supabase
    .from('categories')
    .select('slug, gender')
    .eq('gender', gender)
    .eq('is_active', true)

  if (error) return []
  return data as unknown as { slug: string; gender: string }[]
}


export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, slug, gender')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (error) return []
  return data as Category[]
}
