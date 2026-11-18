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

import type { Tables } from "@/types/database.types";

export type OutfitProduct = Pick<
  Tables<"products">,
  "id" | "name" | "slug" | "price" | "discount_price" | "images"
> & {
  categories: Pick<Tables<"categories">, "id" | "name" | "slug"> | null;
};

export type CanvasItem = {
  uid: string;
  product: OutfitProduct;
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
};

export type SavedOutfit = {
  id: string;
  name: string;
  items: CanvasItem[];
  createdAt: string;
};
