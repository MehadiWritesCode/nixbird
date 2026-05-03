
export const ROUTES = {
  home: '/',
  men: '/men',
  women: '/women',
  category: (gender: string, category: string) => `/${gender}/${category}`,
  product: (gender: string, category: string, slug: string) =>
    `/${gender}/${category}/${slug}`,
  search: '/search',
  cart: '/cart',
  login: '/login',
  signup: '/signup',
  forgotPassword: '/forgot-password',
  profile: '/account/profile',
  orders: '/account/orders',
  wishlist: '/wishlist',
  dashboard: '/admin/dashboard',
  adminProducts: '/admin/products',
  adminNewProduct: '/admin/products/new',
  adminOrders: '/admin/orders',
  adminCategories: '/admin/categories',
  adminUsers: '/admin/users',
  checkout:'/checkout'
} as const
