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

import { useState, useEffect, useRef, startTransition } from "react";
import type { Product } from "@/lib/queries/products";
import {
  MAX_QUERY_LEN,
  MIN_QUERY_LEN,
  DEBOUNCE_MS,
  INSTANT_LIMIT,
} from "@/types/searchTypes";

// ─── Security fix: strong runtime type guard ──────────────────────────────────

function isProduct(item: unknown): item is Product {
  if (!item || typeof item !== "object") return false;
  const p = item as Record<string, unknown>;
  return (
    typeof p.id === "string" &&
    typeof p.name === "string" &&
    typeof p.slug === "string" &&
    typeof p.price === "number" &&
    (p.discount_price === null || typeof p.discount_price === "number")
  );
}

function isProductArray(data: unknown): data is Product[] {
  return Array.isArray(data) && data.every(isProduct);
}

// ─── Security fix: clamp limit to a safe server-side max ─────────────────────

const MAX_LIMIT = INSTANT_LIMIT; // 48 — mirrors server-side cap

function safeLimit(n: number): number {
  return Math.min(Math.max(1, Math.floor(n)), MAX_LIMIT);
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useInstantSearch(query: string, enabled: boolean, limit = 20) {
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Clamp limit once so it's stable across renders
  const clampedLimit = safeLimit(limit);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (abortRef.current) abortRef.current.abort();

    // Security fix: trim + slice query BEFORE using it
    const safeQuery = query.trim().slice(0, MAX_QUERY_LEN);

    if (!enabled || safeQuery.length < MIN_QUERY_LEN) {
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
        const url = `/api/products?q=${encodeURIComponent(safeQuery)}&limit=${clampedLimit}`;

        const res = await fetch(url, { signal: controller.signal });

        // Only accept 200 — don't silently swallow 4xx/5xx bodies
        if (!res.ok) {
          startTransition(() => {
            setResults([]);
            setLoading(false);
          });
          return;
        }

        const data: unknown = await res.json();

        // Security fix: strong validation — reject malformed payloads entirely
        if (!isProductArray(data)) {
          console.warn(
            "[useInstantSearch] Unexpected API response shape",
            data,
          );
          startTransition(() => {
            setResults([]);
            setLoading(false);
          });
          return;
        }

        startTransition(() => {
          // Slice again client-side as a defence-in-depth measure
          setResults(data.slice(0, clampedLimit));
          setLoading(false);
        });
      } catch (err) {
        // Ignore intentional aborts; log everything else
        if (err instanceof Error && err.name !== "AbortError") {
          console.error("[useInstantSearch] Fetch error", err);
        }
        startTransition(() => setLoading(false));
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [query, enabled, clampedLimit]);

  return { results, loading };
}
