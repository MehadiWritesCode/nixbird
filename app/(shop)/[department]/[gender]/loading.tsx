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

import { useState, useEffect } from "react";

// ─── Shimmer primitives ───────────────────────────────────────────────────────

const SHIMMER: React.CSSProperties = {
  display: "block",
  background: "linear-gradient(90deg, #f5f5f4 25%, #ebe8e4 50%, #f5f5f4 75%)",
  backgroundSize: "200% 100%",
  animation: "loading-shimmer 1.5s ease-in-out infinite",
  borderRadius: "2px",
};

const KEYFRAMES = `
@keyframes loading-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`;

/** A single shimmer bar */
function Bone({
  width = "100%",
  height = "12px",
  style,
}: {
  width?: string | number;
  height?: string | number;
  style?: React.CSSProperties;
}) {
  return <span style={{ ...SHIMMER, width, height, ...style }} />;
}

// ─── Breakpoint hook ──────────────────────────────────────────────────────────

function useBreakpoint() {
  const get = () => {
    if (typeof window === "undefined") return "lg";
    const w = window.innerWidth;
    if (w < 768) return "sm";
    if (w < 1024) return "md";
    return "lg";
  };
  const [bp, setBp] = useState<"sm" | "md" | "lg">(get);
  useEffect(() => {
    const fn = () => setBp(get());
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return bp;
}

// ─── ProductCard skeleton ─────────────────────────────────────────────────────

function ProductCardSkeleton({ bp }: { bp: "sm" | "md" | "lg" }) {
  const pad = bp === "lg" ? "14px 16px" : "10px 12px";
  const isLg = bp === "lg";

  return (
    <div style={{ overflow: "hidden" }}>
      {/* Image area */}
      <div
        style={{
          position: "relative",
          aspectRatio: "3 / 4",
          background: "#f0eeec",
          overflow: "hidden",
        }}
      >
        <Bone
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            borderRadius: 0,
          }}
        />
      </div>

      {/* Info area */}
      <div
        style={{
          padding: pad,
          display: "flex",
          flexDirection: "column",
          gap: "6px",
        }}
      >
        {/* Category label */}
        <Bone width="38%" height="9px" />

        {/* Name + price */}
        <div
          style={{
            display: "flex",
            flexDirection: isLg ? "row" : "column",
            alignItems: isLg ? "center" : "flex-start",
            justifyContent: isLg ? "space-between" : undefined,
            gap: isLg ? "8px" : "5px",
            paddingTop: "2px",
          }}
        >
          <Bone width="62%" height="13px" />
          <Bone width="26%" height="13px" />
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar skeleton ─────────────────────────────────────────────────────────

function FilterSectionSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        borderBottom: "1px solid #f0eeec",
        paddingBottom: "20px",
        marginBottom: "20px",
      }}
    >
      {/* Section header: label + chevron */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
        }}
      >
        <Bone width="52%" height="9px" />
        <Bone width="10px" height="10px" />
      </div>
      {children}
    </div>
  );
}

function CheckboxRow({ width }: { width: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "7px 0",
      }}
    >
      <Bone width="15px" height="15px" style={{ flexShrink: 0 }} />
      <Bone width={width} height="12px" />
    </div>
  );
}

function SidebarSkeleton() {
  return (
    <aside style={{ width: "100%" }}>
      {/* Category */}
      <FilterSectionSkeleton>
        <CheckboxRow width="55%" />
        <CheckboxRow width="42%" />
        <CheckboxRow width="60%" />
      </FilterSectionSkeleton>

      {/* Size — square chip grid */}
      <FilterSectionSkeleton>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Bone
              key={i}
              width="36px"
              height="36px"
              style={{ flexShrink: 0 }}
            />
          ))}
        </div>
      </FilterSectionSkeleton>

      {/* Price */}
      <FilterSectionSkeleton>
        <CheckboxRow width="48%" />
        <CheckboxRow width="62%" />
        <CheckboxRow width="68%" />
        <CheckboxRow width="44%" />
      </FilterSectionSkeleton>

      {/* Availability */}
      <FilterSectionSkeleton>
        <CheckboxRow width="36%" />
        <CheckboxRow width="30%" />
      </FilterSectionSkeleton>
    </aside>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function CategoryLoading() {
  const bp = useBreakpoint();

  const isLg = bp === "lg";
  const isMd = bp === "md";
  const isSm = bp === "sm";

  // Mirror: px-4 lg:px-12 xl:px-16
  const hPad = isLg ? "16px 48px" : isMd ? "16px 24px" : "16px 16px";

  // Mirror: grid-cols-2 md:grid-cols-3 lg:grid-cols-4
  const cols = isLg ? 4 : isMd ? 3 : 2;

  // Mirror: px-3 md:px-0
  const gridPad = isSm ? "0 12px" : "0";

  return (
    <>
      <style>{KEYFRAMES}</style>

      <div style={{ background: "#ffffff", minHeight: "100vh" }}>
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div
          style={{
            padding: hPad,
            borderBottom: "1px solid #e7e5e4",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {isSm ? (
            // Mobile: filter left, sort right — matches actual UI
            <>
              <Bone
                width="76px"
                height="34px"
                style={{ borderRadius: "2px" }}
              />
              <Bone
                width="140px"
                height="34px"
                style={{ borderRadius: "2px" }}
              />
            </>
          ) : (
            // Desktop/Tablet: title + count left, sort right
            <>
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <Bone width="130px" height="18px" />
                <Bone width="72px" height="10px" />
              </div>

              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                {/* Tablet: show filter button */}
                {isMd && (
                  <Bone
                    width="76px"
                    height="34px"
                    style={{ borderRadius: "2px" }}
                  />
                )}
                {/* Sort select */}
                <Bone
                  width="140px"
                  height="34px"
                  style={{ borderRadius: "2px" }}
                />
              </div>
            </>
          )}
        </div>

        {/* ── Body ───────────────────────────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "flex-start" }}>
          {/* Sidebar — desktop only */}
          {isLg && (
            <div
              style={{
                width: "256px",
                flexShrink: 0,
                borderRight: "1px solid #f0eeec",
                padding: "32px 24px",
                background: "#ffffff",
                position: "sticky",
                top: 0,
                height: "100vh",
                overflowY: "auto",
              }}
            >
              <SidebarSkeleton />
            </div>
          )}

          {/* Product grid */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${cols}, 1fr)`,
                gap: "2px",
                padding: gridPad,
              }}
            >
              {Array.from({ length: cols * 3 }).map((_, i) => (
                <ProductCardSkeleton key={i} bp={bp} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
