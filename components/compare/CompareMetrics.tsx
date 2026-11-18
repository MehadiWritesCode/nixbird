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

import type { FullProduct } from "./types";
import { useState, useEffect, useCallback } from "react";
import {
  formatPrice,
  effectivePrice,
  getAvailableSizes,
  getTotalStock,
  priceWinner,
  stockWinner,
  sizeWinner,
  colorWinner,
  soldWinner,
} from "./helpers";
import { SizeChips, ColorDots } from "./Ui";
import { CompareRow } from "./CompareRow";

type Props = {
  a: FullProduct;
  b: FullProduct;
};

type AIAttribute = {
  metric: string;
  a: string;
  b: string;
  winner: "A" | "B" | null;
};

type AISuggestion = {
  winner: "A" | "B";
  verdict: string;
  budget_pick: "A" | "B";
  premium_pick: "A" | "B";
  overall_score_a: number;
  overall_score_b: number;
  attributes: AIAttribute[];
};

/* ─── Thin rule ─── */
function Rule() {
  return (
    <div className="w-full h-px bg-black/[0.06] my-0" aria-hidden="true" />
  );
}

/* ─── Stock cell ─── */
function StockCell({ product }: { product: FullProduct }) {
  const stock = getTotalStock(product);
  return (
    <div className="flex items-center gap-2">
      <span
        className={`w-1 h-1 rounded-full shrink-0 ${
          stock > 0 ? "bg-black" : "bg-black/20"
        }`}
      />
      <span
        className={`text-[11px] tracking-wider ${
          stock === 0 ? "text-black/40" : "text-black/70"
        }`}
      >
        {stock > 0 ? `${stock} UNITS` : "OUT OF STOCK"}
      </span>
    </div>
  );
}

/* ─── Sold cell ─── */
function SoldCell({ product }: { product: FullProduct }) {
  return (
    <span
      className={`text-[11px] tracking-wider ${
        product.sold_count === 0 ? "text-black/40" : "text-black/70"
      }`}
    >
      {product.sold_count > 0 ? `${product.sold_count} SOLD` : "—"}
    </span>
  );
}

/* ─── Score bar ─── */
function ScoreBar({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-2 mt-1.5">
      <div className="flex-1 h-[1.5px] bg-black/[0.08] rounded-full overflow-hidden">
        <div
          className="h-full bg-black/40 rounded-full transition-all duration-700"
          style={{ width: `${(score / 10) * 100}%` }}
        />
      </div>
    </div>
  );
}

/* ─── Skeleton loader ─── */
function AISkeleton() {
  return (
    <div className="px-6 py-8 space-y-5">
      {[40, 60, 50, 70, 45, 55].map((w, i) => (
        <div key={i} className="flex gap-4 items-center">
          <div
            className="h-[1px] bg-black/[0.06] animate-pulse rounded"
            style={{ width: `${w}%` }}
          />
          <div className="w-8 h-[1px] bg-black/[0.04]" />
          <div
            className="h-[1px] bg-black/[0.06] animate-pulse rounded"
            style={{ width: `${100 - w}%` }}
          />
        </div>
      ))}
      <div className="h-3 w-1/3 mx-auto bg-black/[0.04] animate-pulse rounded mt-4" />
    </div>
  );
}

export function CompareMetrics({ a, b }: Props) {
  const [aiSuggestion, setAiSuggestion] = useState<AISuggestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAIRecommendation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const priceA = effectivePrice(a);
      const priceB = effectivePrice(b);
      const payload = {
        productA: {
          name: a.name || "Product A",
          price: formatPrice(priceA),
          category: a.categories?.name || "Unknown",
        },
        productB: {
          name: b.name || "Product B",
          price: formatPrice(priceB),
          category: b.categories?.name || "Unknown",
        },
      };
      const response = await fetch("/api/compare/recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `API error: ${response.status}`);
      }
      setAiSuggestion(await response.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }, [a.id, b.id]);

  useEffect(() => {
    fetchAIRecommendation();
  }, [fetchAIRecommendation]);

  const priceA = effectivePrice(a);
  const priceB = effectivePrice(b);
  const difference = Math.abs(priceA - priceB);
  const isACheaper = priceA < priceB;

  const nameA = a.name?.slice(0, 22) || "Product A";
  const nameB = b.name?.slice(0, 22) || "Product B";

  return (
    <div className="space-y-0">
      {/* ── Standard metric rows ── */}
      <CompareRow
        label="Price"
        highlight
        winner={priceWinner(a, b)}
        a={
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[13px] font-medium tracking-wide">
              {formatPrice(priceA)}
            </span>
            {a.discount_price && (
              <span className="text-[10px] text-black/25 line-through tracking-wide">
                {formatPrice(a.price)}
              </span>
            )}
          </div>
        }
        b={
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[13px] font-medium tracking-wide">
              {formatPrice(priceB)}
            </span>
            {b.discount_price && (
              <span className="text-[10px] text-black/25 line-through tracking-wide">
                {formatPrice(b.price)}
              </span>
            )}
          </div>
        }
      />

      <CompareRow
        label="Category"
        highlight
        a={
          <span className="text-[11px] tracking-[0.08em] text-black/55 uppercase">
            {a.categories?.name ?? "—"}
          </span>
        }
        b={
          <span className="text-[11px] tracking-[0.08em] text-black/55 uppercase">
            {b.categories?.name ?? "—"}
          </span>
        }
      />

      <CompareRow
        label="Available Sizes"
        winner={sizeWinner(a, b)}
        a={<SizeChips sizes={getAvailableSizes(a)} />}
        b={<SizeChips sizes={getAvailableSizes(b)} />}
      />

      <CompareRow
        label="Color Options"
        highlight
        winner={colorWinner(a, b)}
        a={<ColorDots product={a} />}
        b={<ColorDots product={b} />}
      />

      <CompareRow
        label="Stock"
        winner={stockWinner(a, b)}
        a={<StockCell product={a} />}
        b={<StockCell product={b} />}
      />

      <CompareRow
        label="Total Sold"
        highlight
        winner={soldWinner(a, b)}
        a={<SoldCell product={a} />}
        b={<SoldCell product={b} />}
      />

      {/* ══════════════════════════════════════════
          AI ANALYSIS — Luxury editorial section
      ══════════════════════════════════════════ */}
      <div className="mt-8 sm:mt-10">
        {/* Section header */}
        <div className="flex items-center gap-4 mb-6 sm:mb-8">
          <div className="flex-1 h-px bg-black/[0.08]" />
          <span className="text-[9px] tracking-[0.25em] text-black/40 uppercase font-medium">
            AI Analysis
          </span>
          <div className="flex-1 h-px bg-black/[0.08]" />
        </div>

        {loading ? (
          <AISkeleton />
        ) : error ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-[11px] tracking-[0.12em] text-black/40 uppercase">
              Analysis unavailable
            </p>
            <button
              onClick={fetchAIRecommendation}
              className="text-[10px] tracking-[0.15em] uppercase text-black/50 border border-black/20 px-4 py-2 hover:border-black/40 hover:text-black/70 transition-all duration-200"
            >
              Retry
            </button>
          </div>
        ) : aiSuggestion ? (
          <div className="space-y-0">
            {/* ── Score cards ── */}
            <div className="grid grid-cols-2 gap-px bg-black/[0.06] border border-black/[0.06] mb-px">
              {/* Product A */}
              <div
                className={`px-4 sm:px-6 py-5 sm:py-6 ${
                  aiSuggestion.winner === "A"
                    ? "bg-black text-white"
                    : "bg-white text-black"
                }`}
              >
                <p
                  className={`text-[9px] tracking-[0.2em] uppercase mb-3 truncate ${
                    aiSuggestion.winner === "A"
                      ? "text-white/40"
                      : "text-black/45"
                  }`}
                >
                  {nameA}
                </p>
                <div className="flex items-baseline gap-1">
                  <span
                    className={`text-4xl sm:text-5xl font-extralight tabular-nums leading-none ${
                      aiSuggestion.winner === "A"
                        ? "text-white"
                        : "text-black/35"
                    }`}
                  >
                    {aiSuggestion.overall_score_a}
                  </span>
                  <span
                    className={`text-xs ${
                      aiSuggestion.winner === "A"
                        ? "text-white/30"
                        : "text-black/25"
                    }`}
                  >
                    /10
                  </span>
                </div>
                <ScoreBar score={aiSuggestion.overall_score_a} />
                {aiSuggestion.winner === "A" && (
                  <p className="text-[9px] tracking-[0.25em] uppercase text-white/50 mt-3">
                    Recommended
                  </p>
                )}
              </div>

              {/* Product B */}
              <div
                className={`px-4 sm:px-6 py-5 sm:py-6 ${
                  aiSuggestion.winner === "B"
                    ? "bg-black text-white"
                    : "bg-white text-black"
                }`}
              >
                <p
                  className={`text-[9px] tracking-[0.2em] uppercase mb-3 truncate ${
                    aiSuggestion.winner === "B"
                      ? "text-white/40"
                      : "text-black/45"
                  }`}
                >
                  {nameB}
                </p>
                <div className="flex items-baseline gap-1">
                  <span
                    className={`text-4xl sm:text-5xl font-extralight tabular-nums leading-none ${
                      aiSuggestion.winner === "B"
                        ? "text-white"
                        : "text-black/35"
                    }`}
                  >
                    {aiSuggestion.overall_score_b}
                  </span>
                  <span
                    className={`text-xs ${
                      aiSuggestion.winner === "B"
                        ? "text-white/30"
                        : "text-black/25"
                    }`}
                  >
                    /10
                  </span>
                </div>
                <ScoreBar score={aiSuggestion.overall_score_b} />
                {aiSuggestion.winner === "B" && (
                  <p className="text-[9px] tracking-[0.25em] uppercase text-white/50 mt-3">
                    Recommended
                  </p>
                )}
              </div>
            </div>

            {/* ── Attribute rows ── */}
            <div className="border border-black/[0.06] border-t-0 divide-y divide-black/[0.05]">
              {aiSuggestion.attributes.map((attr, i) => (
                <div
                  key={attr.metric}
                  className={i % 2 === 1 ? "bg-black/[0.012]" : "bg-white"}
                >
                  {/* Attribute label — full-width header */}
                  <div className="px-4 sm:px-5 pt-3 pb-0">
                    <span className="text-[8.5px] tracking-[0.22em] uppercase text-black/50 font-medium">
                      {attr.metric}
                    </span>
                  </div>

                  {/* Two column content */}
                  <div className="grid grid-cols-2 gap-px">
                    {/* A */}
                    <div className="px-4 sm:px-5 py-2.5 pb-3">
                      <p
                        className={`text-[11px] sm:text-xs leading-relaxed ${
                          attr.winner === "A"
                            ? "text-black font-medium"
                            : "text-black/60"
                        }`}
                      >
                        {attr.a}
                      </p>
                      {attr.winner === "A" && (
                        <span className="inline-block mt-1.5 text-[8px] tracking-[0.18em] uppercase text-black/65 border-b border-black/40 pb-px">
                          Better
                        </span>
                      )}
                    </div>

                    {/* B */}
                    <div className="px-4 sm:px-5 py-2.5 pb-3 border-l border-black/[0.05]">
                      <p
                        className={`text-[11px] sm:text-xs leading-relaxed ${
                          attr.winner === "B"
                            ? "text-black font-medium"
                            : "text-black/60"
                        }`}
                      >
                        {attr.b}
                      </p>
                      {attr.winner === "B" && (
                        <span className="inline-block mt-1.5 text-[8px] tracking-[0.18em] uppercase text-black/65 border-b border-black/40 pb-px">
                          Better
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Price comparison row */}
              {difference > 0 && (
                <div className="bg-white">
                  <div className="px-4 sm:px-5 pt-3 pb-0">
                    <span className="text-[8.5px] tracking-[0.22em] uppercase text-black/50 font-medium">
                      Price Difference
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-px">
                    <div className="px-4 sm:px-5 py-2.5 pb-3">
                      <p
                        className={`text-[11px] sm:text-xs tracking-wide ${
                          isACheaper
                            ? "text-black font-medium"
                            : "text-black/55"
                        }`}
                      >
                        {isACheaper
                          ? `${formatPrice(difference)} less`
                          : `${formatPrice(difference)} more`}
                      </p>
                      {isACheaper && (
                        <span className="inline-block mt-1.5 text-[8px] tracking-[0.18em] uppercase text-black/65 border-b border-black/40 pb-px">
                          Better value
                        </span>
                      )}
                    </div>
                    <div className="px-4 sm:px-5 py-2.5 pb-3 border-l border-black/[0.05]">
                      <p
                        className={`text-[11px] sm:text-xs tracking-wide ${
                          !isACheaper
                            ? "text-black font-medium"
                            : "text-black/55"
                        }`}
                      >
                        {!isACheaper
                          ? `${formatPrice(difference)} less`
                          : `${formatPrice(difference)} more`}
                      </p>
                      {!isACheaper && (
                        <span className="inline-block mt-1.5 text-[8px] tracking-[0.18em] uppercase text-black/65 border-b border-black/40 pb-px">
                          Better value
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── Verdict ── */}
            <div className="border border-black/[0.06] border-t-0 px-5 sm:px-6 py-5 sm:py-6">
              <div className="flex items-start gap-4 sm:gap-6">
                <div className="shrink-0 mt-0.5">
                  <span className="text-[8.5px] tracking-[0.22em] uppercase text-black/50 font-medium">
                    Verdict
                  </span>
                </div>
                <p className="text-[12px] sm:text-[13px] text-black/70 leading-relaxed flex-1">
                  {aiSuggestion.verdict}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
