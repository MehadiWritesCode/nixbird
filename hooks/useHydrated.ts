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

// @/hooks/useHydrated.tsx
import { useState, useEffect } from "react";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (
      useCartStore.persist.hasHydrated() &&
      useWishlistStore.persist.hasHydrated()
    ) {
      setHydrated(true);
      return;
    }

    const unsub1 = useCartStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    const unsub2 = useWishlistStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );

    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  return hydrated;
}
