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

import FloatingContact from "@/components/ui/shared/FloatingContact";
import type { ProductContext } from "@/components/ui/shared/FloatingContact";

export default function ProductFloatingContact(props: ProductContext) {
  return <FloatingContact product={props} />;
}
