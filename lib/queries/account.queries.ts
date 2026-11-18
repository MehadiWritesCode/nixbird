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

// Query keys — single source of truth for cache invalidation
export const accountKeys = {
  profile: (userId: string) => ["account", "profile", userId] as const,
  orders: (userId: string) => ["account", "orders", userId] as const,
  addresses: (userId: string) => ["account", "addresses", userId] as const,
};
