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
