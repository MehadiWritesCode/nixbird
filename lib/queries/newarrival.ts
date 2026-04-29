import { createClient } from '@/lib/supabase/server'
import { Product } from '@/types/newArrival'

const NEW_ARRIVALS_QUERY = `id,name,slug,price,discount_price,images,gender,categories(name,slug)` as const

export async function getNewArrivals(limit: number = 8): Promise<Product[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
  .from('products')
  .select(NEW_ARRIVALS_QUERY)
  .limit(limit)

console.log('data:', data)
console.log('error:', error)

if (error) {
  console.error('[getNewArrivals] Supabase error:', error.message)
  return []
}

return (data ?? []) as unknown as Product[]
}
