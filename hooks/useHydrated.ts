// hooks/useHydrated.ts
import { useState, useEffect } from "react";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const unsub1 = useCartStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    const unsub2 = useWishlistStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );

    if (
      useCartStore.persist.hasHydrated() &&
      useWishlistStore.persist.hasHydrated()
    ) {
      setHydrated(true);
    }

    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  return hydrated;
}
