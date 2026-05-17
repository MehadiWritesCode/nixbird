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
import { useSwipeToClose } from "@/hooks/useSwipetoClose";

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
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);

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

  // ── Premium mount/unmount animation ──────────────────────────────────────
  useEffect(() => {
    if (open) {
      setMounted(true);
      startTransition(() => setEverOpened(true));
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      const t = setTimeout(() => inputRef.current?.focus(), 120);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t);
      };
    } else {
      setVisible(false);
      const t = setTimeout(() => {
        setMounted(false);
        startTransition(() => {
          setQuery("");
          setSortKey("relevance");
          setSortOpen(false);
        });
      }, 400);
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

  // ── Swipe to close — mobile (swipe right) ────────────────────────────────
  const mobileSwipe = useSwipeToClose({
    onClose,
    direction: "right",
    drawerRef: mobileRef,
  });

  // ── Swipe to close — desktop (swipe right) ───────────────────────────────
  const desktopSwipe = useSwipeToClose({
    onClose,
    direction: "right",
    drawerRef: desktopRef,
  });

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

  if (!everOpened || !mounted) return null;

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

  const backdropStyle: React.CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: 60,
    backgroundColor: "rgba(0,0,0,0.4)",
    opacity: visible ? 1 : 0,
    transition: "opacity 350ms cubic-bezier(0.4, 0, 0.2, 1)",
    pointerEvents: visible ? "auto" : "none",
  };

  const panelStyle = (extraClass?: string): React.CSSProperties => ({
    transform: visible ? "translateX(0)" : "translateX(100%)",
    transition: "transform 400ms cubic-bezier(0.4, 0, 0.2, 1)",
    willChange: "transform",
  });

  return (
    <>
      {/* Backdrop */}
      <div style={backdropStyle} onClick={onClose} aria-hidden="true" />

      {/* ── Mobile (< md) ── */}
      <div
        ref={mobileRef}
        id={`${dialogId}-mobile`}
        role="dialog"
        aria-modal="true"
        aria-label={dialogLabel}
        aria-describedby={statusId}
        aria-hidden={!visible || undefined}
        onTouchStart={mobileSwipe.onTouchStart}
        onTouchMove={mobileSwipe.onTouchMove}
        onTouchEnd={mobileSwipe.onTouchEnd}
        className="md:hidden flex flex-col"
        style={{
          ...panelStyle(),
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          zIndex: 61,
          backgroundColor: "#fff",
        }}
      >
        <SearchBar {...searchBarProps} />
        <SortToolbar {...sortToolbarProps} />
        <ResultsBody {...resultsBodyBase} bottomPad="pb-10" />
        <div
          style={{
            padding: "12px 20px",
            borderTop: "1px solid rgba(0,0,0,0.07)",
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontSize: 10,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "rgba(0,0,0,0.3)",
            }}
          >
            Nixbird
          </span>
        </div>
      </div>

      {/* ── Desktop (≥ md) ── */}
      <div
        ref={desktopRef}
        id={`${dialogId}-desktop`}
        role="dialog"
        aria-modal="true"
        aria-label={dialogLabel}
        aria-describedby={statusId}
        aria-hidden={!visible || undefined}
        onTouchStart={desktopSwipe.onTouchStart}
        onTouchMove={desktopSwipe.onTouchMove}
        onTouchEnd={desktopSwipe.onTouchEnd}
        className="hidden md:flex flex-col"
        style={{
          ...panelStyle(),
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "70%",
          zIndex: 61,
          backgroundColor: "#fff",
          borderLeft: "1px solid rgba(0,0,0,0.07)",
        }}
      >
        <SearchBar {...searchBarProps} />
        <SortToolbar {...sortToolbarProps} />
        <ResultsBody {...resultsBodyBase} />
        <div
          style={{
            padding: "12px 32px",
            borderTop: "1px solid rgba(0,0,0,0.07)",
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontSize: 10,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#1A1A18",
            }}
          >
            Nixbird
          </span>
        </div>
      </div>
    </>
  );
}
