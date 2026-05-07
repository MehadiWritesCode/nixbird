import { createClient } from '@/lib/supabase/server'
import { Tables } from '@/types/database.types'
import { createStaticClient } from '../supabase/static'

export type Product = Tables<'products'> & {
  categories: Pick<Tables<'categories'>, 'name' | 'slug'> | null
}

// Homepage — New Arrivals
export async function getNewArrivals(limit: number = 8): Promise<Product[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`*, categories ( name, slug )`)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) return []
  return data as Product[]
}

// /men — Gender  products
export async function getProductsByGender(gender: string): Promise<Product[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`*, categories ( name, slug )`)
    .eq('gender', gender)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) return []
  return data as Product[]
}

// /men/t-shirt — Category products
export async function getProductsByCategory(
  gender: string,
  categorySlug: string
): Promise<Product[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`*, categories ( name, slug )`)
    .eq('gender', gender)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) return []

  // Client side filter by category slug
  return (data as Product[]).filter(
    (p) => p.categories?.slug === categorySlug
  )
}

// /men/t-shirt/[slug] — Single product
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`*, categories ( name, slug )`)
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  if (error) return null
  return data as Product
}


export async function searchProducts(query: string): Promise<Product[]> {
  const supabase = await createClient()

  // Short query — ilike fallback
  if (query.trim().length < 3) {
    const { data } = await supabase
      .from('products')
      .select(`*, categories(name, slug)`)
      .eq('is_active', true)
      .ilike('name', `%${query}%`)
      .order('created_at', { ascending: false })
      .limit(20)
    return (data as Product[]) ?? []
  }

  // Full Text Search
  const { data, error } = await supabase
    .from('products')
    .select(`*, categories(name, slug)`)
    .eq('is_active', true)
    .textSearch('search_vector', query, {
      type: 'websearch',
      config: 'english',
    })
    .order('created_at', { ascending: false })
    .limit(20)

  if (error) return []
  return (data as Product[]) ?? []
}

//Featured Prodcuts
export async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .select(`*, categories(name, slug)`)
    .eq('is_active', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(8)

  if (error) return []
  return data as Product[]
}


// generateStaticParams
type StaticProduct = {
  slug: string
  gender: string
  categories: { name: string; slug: string } | null
}

export async function getAllProducts(): Promise<StaticProduct[]> {
  const supabase = createStaticClient()
  const { data, error } = await supabase
    .from('products')
    .select(`slug, gender, categories ( name, slug )`)
    .eq('is_active', true)

  if (error) return []
  return data as unknown as StaticProduct[]
}



