// types/newArrival.ts

import { Database } from './database.types'

type ProductRow = Database['public']['Tables']['products']['Row']
type CategoryRow = Database['public']['Tables']['categories']['Row']

type CategoryJoin = Pick<CategoryRow, 'name' | 'slug'> | null

export type Product = Omit<ProductRow, 'categories'> & {
  categories: CategoryJoin
}
