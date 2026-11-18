"use client";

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

import { useEffect, useState, startTransition } from "react";
import { Product } from "@/types/product";
import { parseRecentlyViewed } from "../../../../lib/validator/product/recentlyViewed";
import ProductScrollStrip from "./ProductScrollTrip";

const LS_KEY = "nixbird_recently_viewed";

export default function RecentlyViewed({
  currentProductId,
}: {
  currentProductId: string;
}) {
  const [items, setItems] = useState<Product[] | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);

    const products = parseRecentlyViewed(raw).filter(
      (p) => p.id !== currentProductId,
    );

    const mapped: Product[] = products.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      discount_price: p.discountPrice ?? null,
      images: [p.image],
      slug: p.slug,
      description: null,
      is_active: true,
      is_featured: null,
      category_id: null,
      created_at: null,
      updated_at: null,
      search_vector: null,
      categories: {
        name: "",
        slug: p.category,
        gender: p.gender,
        departments: {
          slug: p.department,
        },
      },
      product_variants: [
        {
          id: "",
          product_id: p.id,
          color: "",
          color_hex: null,
          size: "",
          stock: 1,
          image_url: null,
          created_at: null,
        },
      ],
    }));

    startTransition(() => {
      setItems(mapped);
    });
  }, [currentProductId]);

  if (items === null) return null;
  if (items.length === 0) return null;

  return <ProductScrollStrip title="Recently Viewed" items={items} />;
}
