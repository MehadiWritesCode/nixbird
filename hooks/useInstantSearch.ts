import { useState, useEffect, useRef, startTransition } from "react";
import { Product } from "@/lib/queries/products";

export function useInstantSearch(query: string, enabled: boolean) {
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (abortRef.current) abortRef.current.abort();

    if (!enabled || !query.trim() || query.trim().length < 2) {
      startTransition(() => {
        setResults([]);
        setLoading(false);
      });
      return;
    }

    startTransition(() => setLoading(true));

    timerRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(query.trim())}&limit=4`,
          { signal: controller.signal }
        );
        const data: Product[] = await res.json();
        startTransition(() => {
          setResults(data.slice(0, 4));
          setLoading(false);
        });
      } catch {
        startTransition(() => setLoading(false));
      }
    }, 280);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [query, enabled]);

  return { results, loading };
}
