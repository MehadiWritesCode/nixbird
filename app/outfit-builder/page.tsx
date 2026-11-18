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

// app/outfit-builder/page.tsx  ← Server Component (no "use client")

import { OutfitBuilderClient } from "@/components/outfit-builder/OutfitBuilderClient";

export default async function OutfitBuilderPage() {
  return <OutfitBuilderClient />;
}
