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
