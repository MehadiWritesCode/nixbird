export const ROUTES = {
  home: "/",
  // Static gender shortcuts removed — URLs now require department
  department: (department: string, gender: string) =>
    `/${department}/${gender}`,
  category: (department: string, gender: string, category: string) =>
    `/${department}/${gender}/${category}`,
  product: (
    department: string,
    gender: string,
    category: string,
    slug: string,
  ) => `/${department}/${gender}/${category}/${slug}`,
  cart: "/cart",
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  profile: "/account/profile",
  orders: "/account/orders",
  wishlist: "/wishlist",
  dashboard: "/admin/dashboard",
  adminProducts: "/admin/products",
  adminNewProduct: "/admin/products/new",
  adminOrders: "/admin/orders",
  adminCategories: "/admin/categories",
  adminCoupons: "/admin/cupons",
  adminUsers: "/admin/users",
  checkout: "/checkout",
  adminReviews: "/admin/reviews",
} as const;
