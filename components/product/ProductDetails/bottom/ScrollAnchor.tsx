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

import { useEffect } from "react";

export default function ScrollAnchor() {
  useEffect(() => {
    const y = sessionStorage.getItem("product_scroll_y");
    sessionStorage.removeItem("product_scroll_y");
    if (y) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: parseInt(y), behavior: "instant" });
      });
    }
  }, []);

  return null;
}
