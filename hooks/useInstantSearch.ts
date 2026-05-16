import { useState, useEffect, useRef, startTransition } from "react";
import { Product } from "@/lib/queries/products";

const MAX_QUERY_LEN = 100; // mirrors SearchPanel.tsx and SearchResults.tsx

// ─── Type guard ───────────────────────────────────────────────────────────────

function isProductArray(data: unknown): data is Product[] {
  return Array.isArray(data);
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useInstantSearch(query: string, enabled: boolean) {
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (abortRef.current) abortRef.current.abort();

    // Cap query length before any processing
    const safeQuery = query.trim().slice(0, MAX_QUERY_LEN);

    if (!enabled || safeQuery.length < 2) {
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
          `/api/products?q=${encodeURIComponent(safeQuery)}&limit=4`,
          { signal: controller.signal },
        );

        if (!res.ok) {
          startTransition(() => {
            setResults([]);
            setLoading(false);
          });
          return;
        }

        const data: unknown = await res.json();

        startTransition(() => {
          setResults(isProductArray(data) ? data.slice(0, 4) : []);
          setLoading(false);
        });
      } catch {
        // AbortError from cleanup or network failure — safe to ignore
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
