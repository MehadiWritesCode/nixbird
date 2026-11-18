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

import { usePathname } from "next/navigation";
import type { RouteMood, PageContext, ProductContext } from "./types";

// ─── Route Mood ───────────────────────────────────────────────────────────────

export function getRouteMood(pathname: string): RouteMood {
  if (pathname === "/") return "wave";
  if (pathname.includes("/checkout")) return "excited";
  if (pathname.includes("/cart")) return "happy";
  if (pathname.includes("/wishlist")) return "love";
  if (pathname.match(/\/[^/]+\/[^/]+\/[^/]+\/[^/]+/)) return "cool";
  return "idle";
}

// ─── Page Context Hook ────────────────────────────────────────────────────────

export function usePageContext(productData?: ProductContext): PageContext {
  const pathname = usePathname();

  if (pathname === "/") return { type: "home" };
  if (pathname.includes("/checkout")) return { type: "checkout" };
  if (pathname.includes("/cart")) return { type: "cart" };
  if (pathname.includes("/wishlist")) return { type: "wishlist" };
  if (productData) return { type: "product", product: productData };

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length >= 4) return { type: "hidden" };

  return { type: "default" };
}
