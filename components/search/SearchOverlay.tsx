"use client";

import {
  useRef,
  useEffect,
  useCallback,
  startTransition,
  useState,
  useMemo,
  useId,
} from "react";

import { useInstantSearch } from "@/hooks/useInstantSearch";
import { sortProducts } from "@/lib/search/sortProducts";
import { SearchBar } from "./SearchBar";
import { SortToolbar } from "./SortToolbar";
import { ResultsBody } from "./ResultsBody";

import {
  MAX_QUERY_LEN,
  INSTANT_LIMIT,
  type SortKey,
  type SearchOverlayProps,
  type SearchBarProps,
  type SortToolbarProps,
  type ResultsBodyProps,
} from "@/types/searchTypes";

export default function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("relevance");
  const [sortOpen, setSortOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  // Stable IDs for aria wiring — never change between renders
  const dialogId = useId();
  const inputId = useId();
  const statusId = useId();

  const safeQuery = query.trim().slice(0, MAX_QUERY_LEN);
  const isSearching = safeQuery.length >= 2;

  const { results: instantResults, loading } = useInstantSearch(
    safeQuery,
    isSearching,
    INSTANT_LIMIT,
  );

  const sortedResults = useMemo(
    () => sortProducts(instantResults, sortKey),
    [instantResults, sortKey],
  );

  // ── Mount tracking + focus ────────────────────────────────────────────────
  useEffect(() => {
    if (open) {
      startTransition(() => setEverOpened(true));
      const t = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => {
        startTransition(() => {
          setQuery("");
          setSortKey("relevance");
          setSortOpen(false);
        });
      }, 320);
      return () => clearTimeout(t);
    }
  }, [open]);

  // ── Body scroll lock ──────────────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // ── Escape key ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleQueryChange = useCallback((val: string) => {
    setQuery(val.slice(0, MAX_QUERY_LEN));
  }, []);

  const handleActionClick = useCallback(() => {
    if (query) {
      setQuery("");
      inputRef.current?.focus();
    } else {
      onClose();
    }
  }, [query, onClose]);

  const handleSubmit = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
  }, []);

  // Don't render anything until first open (avoids layout cost at boot)
  if (!everOpened) return null;

  // ── Prop bundles ──────────────────────────────────────────────────────────
  const searchBarProps: SearchBarProps = {
    inputRef,
    inputId,
    query,
    onQueryChange: handleQueryChange,
    onActionClick: handleActionClick,
    onSubmit: handleSubmit,
    actionLabel: query ? "Clear search" : "Close search",
  };

  const sortToolbarProps: SortToolbarProps = {
    isSearching,
    loading,
    resultCount: instantResults.length,
    sortKey,
    sortOpen,
    statusId,
    onSortToggle: () => setSortOpen((p) => !p),
    onSortSelect: (key) => {
      setSortKey(key);
      setSortOpen(false);
    },
    onSortClose: () => setSortOpen(false),
  };

  const resultsBodyBase: Omit<ResultsBodyProps, "bottomPad"> = {
    isSearching,
    loading,
    sortedResults,
    safeQuery,
    onClose,
  };

  const dialogLabel = "Search products";

  return (
    <>
      {/* ── Backdrop ─────────────────────────────────────────────────────── */}
      <div
        className="fixed inset-0 z-[60] bg-black"
        style={{
          opacity: open ? 0.45 : 0,
          transition: "opacity 0.3s ease",
          pointerEvents: open ? "auto" : "none",
        }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ══════════════════════════════════════════════════════════════════
          MOBILE  (< md)
          aria-hidden when closed so only one dialog is in the AT at a time
      ══════════════════════════════════════════════════════════════════ */}
      <div
        id={`${dialogId}-mobile`}
        role="dialog"
        aria-modal="true"
        aria-label={dialogLabel}
        aria-describedby={statusId}
        aria-hidden={!open || undefined}
        className="md:hidden fixed top-0 right-0 bottom-0 left-0 z-[61] bg-white flex flex-col"
        style={{
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.32s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <SearchBar {...searchBarProps} />
        <SortToolbar {...sortToolbarProps} />
        <ResultsBody {...resultsBodyBase} bottomPad="pb-10" />
        <div className="px-5 py-3 border-t border-stone-100 shrink-0">
          <span className="text-[10px] tracking-[0.1em] uppercase text-stone-400">
            Nixbird
          </span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          DESKTOP  (≥ md)
      ══════════════════════════════════════════════════════════════════ */}
      <div
        id={`${dialogId}-desktop`}
        role="dialog"
        aria-modal="true"
        aria-label={dialogLabel}
        aria-describedby={statusId}
        aria-hidden={!open || undefined}
        className="hidden md:flex fixed top-0 right-0 bottom-0 z-[61] bg-white flex-col w-[70%]"
        style={{
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.32s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <SearchBar {...searchBarProps} />
        <SortToolbar {...sortToolbarProps} />
        <ResultsBody {...resultsBodyBase} />
        <div className="px-8 py-3 border-t border-stone-100 shrink-0">
          <span className="text-[10px] tracking-[0.1em] uppercase text-black">
            Nixbird
          </span>
        </div>
      </div>
    </>
  );
}
