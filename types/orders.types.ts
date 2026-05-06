import { Database } from './database.types'

type OrderRow = Database['public']['Tables']['orders']['Row']
type OrderItemRow = Database['public']['Tables']['order_items']['Row']
type AddressRow = Database['public']['Tables']['addresses']['Row']
type ProfileRow = Database['public']['Tables']['profiles']['Row']

type OrderItemJoin = Pick<
  OrderItemRow,
  'id' | 'product_name' | 'product_image' | 'price' | 'quantity' | 'size'
>

type AddressJoin = Pick<
  AddressRow,
  'full_name' | 'phone' | 'address_line' | 'area' | 'city' | 'district'
> | null

type ProfileJoin = Pick<ProfileRow, 'full_name' | 'phone'> | null

export type OrderDetail = Omit<OrderRow, 'address_id' | 'user_id'> & {
  order_items: OrderItemJoin[]
  addresses: AddressJoin
  profiles: ProfileJoin
}
