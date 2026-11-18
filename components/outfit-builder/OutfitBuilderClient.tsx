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

import { useState, useRef, useCallback, useEffect } from "react";
import { loadOutfits, saveOutfit, deleteOutfit } from "./storage";
import { searchOutfitProducts } from "./queries";
import { StyleCanvas } from "./StyleCanvas";
import { ProductSidebar } from "./ProductSidebar";
import type { OutfitProduct, CanvasItem, SavedOutfit } from "./types";
import { BackLink } from "../ui/shared/BackLink";

function uid() {
  return crypto.randomUUID();
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function OutfitBuilderClient() {
  const [items, setItems] = useState<CanvasItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zCounter, setZCounter] = useState(1);
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [outfitName, setOutfitName] = useState("");
  const [saveError, setSaveError] = useState("");
  const [searchResults, setSearchResults] = useState<OutfitProduct[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const dragProductRef = useRef<OutfitProduct | null>(null);

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    const results = await searchOutfitProducts(query);
    setSearchResults(results);
    setIsSearching(false);
  }, []);

  const addItem = useCallback(
    (product: OutfitProduct, x: number, y: number) => {
      setZCounter((z) => {
        const nextZ = z + 1;
        setItems((prev) => [
          ...prev,
          { uid: uid(), product, x, y, zIndex: nextZ, w: 120, h: 150 },
        ]);
        return nextZ;
      });
    },
    [],
  );

  useEffect(() => {
    setSavedOutfits(loadOutfits());
    const pending = localStorage.getItem("outfit_builder_pending");
    if (pending) {
      try {
        const product = JSON.parse(pending) as OutfitProduct;
        const x = 40 + Math.random() * 120;
        const y = 40 + Math.random() * 100;
        addItem(product, x, y);
      } catch {}
      localStorage.removeItem("outfit_builder_pending");
    }
  }, [addItem]);

  const handleDrop = useCallback(
    (product: OutfitProduct, x: number, y: number) => addItem(product, x, y),
    [addItem],
  );

  const handleTapAdd = useCallback(
    (product: OutfitProduct) => {
      const x = 40 + Math.random() * 120;
      const y = 40 + Math.random() * 100;
      addItem(product, x, y);
    },
    [addItem],
  );

  const handleMove = useCallback((uid: string, x: number, y: number) => {
    setItems((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, x, y } : item)),
    );
  }, []);

  const handleResize = useCallback((uid: string, w: number, h: number) => {
    setItems((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, w, h } : item)),
    );
  }, []);

  const handleRemove = useCallback((uid: string) => {
    setItems((prev) => prev.filter((item) => item.uid !== uid));
    setSelectedId((s) => (s === uid ? null : s));
  }, []);

  const handleSelect = useCallback((uid: string | null) => {
    setSelectedId(uid);
    if (uid) {
      setZCounter((z) => {
        const nextZ = z + 1;
        setItems((prev) =>
          prev.map((item) =>
            item.uid === uid ? { ...item, zIndex: nextZ } : item,
          ),
        );
        return nextZ;
      });
    }
  }, []);

  const handleClear = () => {
    setItems([]);
    setSelectedId(null);
  };

  const openSaveModal = () => {
    if (items.length === 0) return;
    setOutfitName(`Outfit ${savedOutfits.length + 1}`);
    setSaveError("");
    setSaveModalOpen(true);
    setTimeout(() => nameInputRef.current?.select(), 60);
  };

  const handleSaveConfirm = () => {
    const trimmed = outfitName.trim();
    if (!trimmed) {
      setSaveError("Please enter a name.");
      return;
    }
    const outfit = saveOutfit(trimmed, items);
    setSavedOutfits((prev) => [outfit, ...prev].slice(0, 20));
    setSaveModalOpen(false);
    setOutfitName("");
  };

  const handleLoadOutfit = (outfit: SavedOutfit) => {
    setItems(outfit.items);
    setSelectedId(null);
    setDrawerOpen(false);
  };

  const handleDeleteOutfit = (id: string) => {
    deleteOutfit(id);
    setSavedOutfits((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-white overflow-hidden">
      {/* ── Top Bar ── */}
      <header className="flex items-center justify-between px-3 sm:px-4 h-11 border-b border-black/[0.08] shrink-0 bg-white z-10">
        <div className="flex items-center gap-3">
          <BackLink fallbackHref="/" label="back" />
          {items.length > 0 && (
            <span className="text-[9px] text-black/40">
              {items.length} item{items.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setDrawerOpen((o) => !o)}
            className="relative flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 border border-black/15 text-[9px] tracking-[0.1em] uppercase text-black/55 hover:text-black hover:border-black/40 transition-colors"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <rect
                x="1"
                y="1"
                width="3.5"
                height="3.5"
                stroke="currentColor"
                strokeWidth="1"
              />
              <rect
                x="5.5"
                y="1"
                width="3.5"
                height="3.5"
                stroke="currentColor"
                strokeWidth="1"
              />
              <rect
                x="1"
                y="5.5"
                width="3.5"
                height="3.5"
                stroke="currentColor"
                strokeWidth="1"
              />
              <rect
                x="5.5"
                y="5.5"
                width="3.5"
                height="3.5"
                stroke="currentColor"
                strokeWidth="1"
              />
            </svg>
            <span className="hidden sm:inline">Saved</span>
            {savedOutfits.length > 0 && (
              <span className="bg-black text-white text-[8px] w-3.5 h-3.5 flex items-center justify-center rounded-full">
                {savedOutfits.length}
              </span>
            )}
          </button>

          {items.length > 0 && (
            <button
              onClick={handleClear}
              className="px-2 sm:px-2.5 py-1.5 border border-black/15 text-[9px] tracking-[0.1em] uppercase text-black/50 hover:text-black hover:border-black/40 transition-colors"
            >
              Clear
            </button>
          )}

          <button
            onClick={openSaveModal}
            disabled={items.length === 0}
            className="px-2.5 sm:px-3 py-1.5 bg-black text-white text-[9px] tracking-[0.1em] uppercase disabled:opacity-25 disabled:cursor-not-allowed hover:bg-black/80 transition-colors"
          >
            Save
          </button>
        </div>
      </header>

      {/* ── Main ── */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <div className="hidden md:block w-[320px] shrink-0">
          <ProductSidebar
            products={searchResults}
            isSearching={isSearching}
            onSearch={handleSearch}
            onDragStart={(p) => {
              dragProductRef.current = p;
            }}
            onDragEnd={() => {
              dragProductRef.current = null;
            }}
            onTapAdd={handleTapAdd}
          />
        </div>

        <StyleCanvas
          items={items}
          selectedId={selectedId}
          onSelect={handleSelect}
          onMove={handleMove}
          onResize={handleResize}
          onRemove={handleRemove}
          onDrop={handleDrop}
          dragProductRef={dragProductRef}
        />

        {/* Saved Outfits Drawer */}
        {drawerOpen && (
          <>
            <div
              className="absolute inset-0 z-20"
              onClick={() => setDrawerOpen(false)}
            />
            <aside className="absolute right-0 top-0 bottom-0 w-64 bg-white border-l border-black/[0.08] z-30 flex flex-col shadow-xl">
              <div className="flex items-center justify-between px-4 py-3 border-b border-black/[0.06]">
                <span className="text-[9px] tracking-[0.16em] uppercase font-semibold text-black/60">
                  Saved Outfits
                </span>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="text-black/40 hover:text-black transition-colors"
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path
                      d="M1 1L9 9M9 1L1 9"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {savedOutfits.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-2 text-black/35">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"
                        stroke="currentColor"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M17 21v-8H7v8M7 3v5h8"
                        stroke="currentColor"
                        strokeWidth="1.2"
                      />
                    </svg>
                    <p className="text-[10px] tracking-wide">
                      No saved outfits yet
                    </p>
                  </div>
                ) : (
                  savedOutfits.map((outfit) => (
                    <SavedOutfitRow
                      key={outfit.id}
                      outfit={outfit}
                      onLoad={handleLoadOutfit}
                      onDelete={handleDeleteOutfit}
                    />
                  ))
                )}
              </div>
            </aside>
          </>
        )}
      </div>

      {/* ── Mobile bottom bar ── */}
      <div className="md:hidden flex items-center justify-center px-3 py-2 border-t border-black/[0.08] bg-white shrink-0">
        <MobileProductPicker
          products={searchResults}
          isSearching={isSearching}
          onSearch={handleSearch}
          onTapAdd={handleTapAdd}
        />
      </div>

      {/* ── Save Modal ── */}
      {saveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 backdrop-blur-[2px]">
          <div
            className="bg-white w-full sm:w-80 p-6 shadow-2xl sm:rounded-none rounded-t-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[11px] tracking-[0.18em] uppercase font-semibold text-black">
                Save Outfit
              </h2>
              <button
                onClick={() => setSaveModalOpen(false)}
                className="text-black/40 hover:text-black transition-colors"
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path
                    d="M1 1L9 9M9 1L1 9"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="flex gap-1 mb-5 flex-wrap">
              {items.slice(0, 5).map((item) => (
                <div
                  key={item.uid}
                  className="w-10 h-12 bg-[#F5F5F5] overflow-hidden shrink-0"
                >
                  {item.product.images?.[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              ))}
              {items.length > 5 && (
                <div className="w-10 h-12 bg-black/[0.04] flex items-center justify-center text-[9px] text-black/50">
                  +{items.length - 5}
                </div>
              )}
            </div>

            <div className="mb-1">
              <label className="block text-[9px] tracking-[0.12em] uppercase text-black/50 mb-1.5">
                Outfit Name
              </label>
              <input
                ref={nameInputRef}
                value={outfitName}
                onChange={(e) => {
                  setOutfitName(e.target.value);
                  setSaveError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveConfirm();
                  if (e.key === "Escape") setSaveModalOpen(false);
                }}
                placeholder="e.g. Summer Casual"
                maxLength={48}
                className="w-full border border-black/15 focus:border-black/50 px-3 py-2.5 text-[13px] text-black placeholder:text-black/35 outline-none transition-colors"
              />
              {saveError && (
                <p className="mt-1 text-[9px] text-red-500">{saveError}</p>
              )}
            </div>

            <p className="text-[9px] text-black/40 mb-5">
              {items.length} item{items.length !== 1 ? "s" : ""} will be saved
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setSaveModalOpen(false)}
                className="flex-1 py-2.5 border border-black/15 text-[10px] tracking-[0.08em] uppercase text-black/50 hover:text-black hover:border-black/40 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveConfirm}
                className="flex-1 py-2.5 bg-black text-white text-[10px] tracking-[0.08em] uppercase hover:bg-black/80 transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Mobile Product Picker ─────────────────────────────────────────────────────

function MobileProductPicker({
  products,
  isSearching,
  onSearch,
  onTapAdd,
}: {
  products: OutfitProduct[];
  isSearching: boolean;
  onSearch: (q: string) => void;
  onTapAdd: (p: OutfitProduct) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-black text-white text-[10px] tracking-[0.12em] uppercase w-full justify-center"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path
            d="M5 1v8M1 5h8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        Add Products
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white">
          <div className="flex items-center justify-between px-4 py-3 border-b border-black/[0.08]">
            <span className="text-[10px] tracking-[0.16em] uppercase font-semibold text-black">
              Products
            </span>
            <button
              onClick={() => setOpen(false)}
              className="text-black/50 hover:text-black transition-colors p-1"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path
                  d="M1 1L11 11M11 1L1 11"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <div className="px-3 py-2 border-b border-black/[0.06]">
            <div className="flex items-center border border-black/15 focus-within:border-black/40 transition-colors bg-white">
              <svg
                className="w-3.5 h-3.5 ml-3 text-black/35 shrink-0"
                viewBox="0 0 16 16"
                fill="none"
              >
                <circle
                  cx="6.5"
                  cy="6.5"
                  r="5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <path
                  d="M10.5 10.5L14 14"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  onSearch(e.target.value);
                }}
                placeholder="Search products…"
                className="flex-1 px-2 py-2.5 text-[13px] text-black placeholder:text-black/35 bg-transparent outline-none"
              />
              {query && (
                <button
                  onClick={() => {
                    setQuery("");
                    onSearch("");
                  }}
                  className="mr-2 text-black/35 hover:text-black"
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path
                      d="M1 1L9 9M9 1L1 9"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 grid grid-cols-3 gap-2 content-start">
            {isSearching && (
              <p className="col-span-3 text-center text-[11px] text-black/40 py-8">
                Searching…
              </p>
            )}
            {!isSearching && !query.trim() && (
              <p className="col-span-3 text-center text-[11px] text-black/40 py-8">
                Search to find products
              </p>
            )}
            {!isSearching && query.trim() && products.length === 0 && (
              <p className="col-span-3 text-center text-[11px] text-black/40 py-8">
                No products found
              </p>
            )}
            {!isSearching &&
              products.map((p) => {
                const price = p.discount_price ?? p.price;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      onTapAdd(p);
                      setOpen(false);
                    }}
                    className="flex flex-col items-center gap-1 p-1.5 border border-black/[0.08] active:bg-black/[0.03] transition-colors text-left"
                  >
                    <div className="w-full aspect-[3/4] bg-[#F5F5F5] overflow-hidden">
                      {p.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-black/[0.04]" />
                      )}
                    </div>
                    <p className="text-[9px] text-black/60 leading-tight line-clamp-1 w-full text-center">
                      {p.name}
                    </p>
                    <p className="text-[9px] font-semibold text-black">
                      ৳{price.toLocaleString("en-BD")}
                    </p>
                  </button>
                );
              })}
          </div>
        </div>
      )}
    </>
  );
}

// ── Saved Outfit Row ──────────────────────────────────────────────────────────

function SavedOutfitRow({
  outfit,
  onLoad,
  onDelete,
}: {
  outfit: SavedOutfit;
  onLoad: (o: SavedOutfit) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="group flex items-center gap-3 px-4 py-3 border-b border-black/[0.04] hover:bg-black/[0.015] transition-colors">
      <div className="relative w-10 h-12 shrink-0">
        {outfit.items.slice(0, 3).map((item, i) => (
          <div
            key={item.uid}
            className="absolute w-8 h-10 bg-[#F0F0F0] overflow-hidden border border-white"
            style={{ left: i * 4, top: i * 4, zIndex: i }}
          >
            {item.product.images?.[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.product.images[0]}
                alt=""
                className="w-full h-full object-cover"
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-medium text-black leading-tight truncate">
          {outfit.name}
        </p>
        <p className="text-[9px] text-black/45 mt-0.5">
          {outfit.items.length} item{outfit.items.length !== 1 ? "s" : ""} ·{" "}
          {formatDate(outfit.createdAt)}
        </p>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onLoad(outfit)}
          className="w-7 h-7 flex items-center justify-center border border-black/15 text-black/50 hover:border-black/40 hover:text-black transition-colors"
        >
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
            <path
              d="M1 4.5h7M5 1.5l3 3-3 3"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          onClick={() => onDelete(outfit.id)}
          className="w-7 h-7 flex items-center justify-center border border-black/15 text-black/50 hover:border-red-400 hover:text-red-400 transition-colors"
        >
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
            <path
              d="M1 1L7 7M7 1L1 7"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
