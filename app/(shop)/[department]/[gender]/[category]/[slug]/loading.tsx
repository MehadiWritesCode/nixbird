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

const KEYFRAMES = `
@keyframes pd-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`;

const SHIMMER: React.CSSProperties = {
  display: "block",
  background: "linear-gradient(90deg, #f5f5f4 25%, #ebe8e4 50%, #f5f5f4 75%)",
  backgroundSize: "200% 100%",
  animation: "pd-shimmer 1.5s ease-in-out infinite",
  borderRadius: "2px",
};

function Bone({
  w = "100%",
  h = "12px",
  style,
}: {
  w?: string | number;
  h?: string | number;
  style?: React.CSSProperties;
}) {
  return <span style={{ ...SHIMMER, width: w, height: h, ...style }} />;
}

function useBreakpoint() {
  const get = () => {
    if (typeof window === "undefined") return "lg";
    return window.innerWidth < 1024 ? "sm" : "lg";
  };
  const [bp, setBp] = useState<"sm" | "lg">(get);
  useEffect(() => {
    const fn = () => setBp(get());
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return bp;
}

function SizeGrid() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
      {[48, 48, 48, 56, 64].map((w, i) => (
        <Bone key={i} w={`${w}px`} h="48px" style={{ flexShrink: 0 }} />
      ))}
    </div>
  );
}

function AccordionRows() {
  return (
    <div style={{ marginBottom: "24px" }}>
      {[100, 130, 150].map((w, i) => (
        <div
          key={i}
          style={{ borderBottom: "1px solid #e7e5e4", padding: "16px 0" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Bone w={`${w}px`} h="11px" />
            <Bone w="14px" h="14px" style={{ flexShrink: 0 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function DeliveryBox() {
  return (
    <div
      style={{
        background: "#fafaf9",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      {["55%", "68%", "42%"].map((w, i) => (
        <div
          key={i}
          style={{ display: "flex", alignItems: "center", gap: "12px" }}
        >
          <Bone w="16px" h="16px" style={{ flexShrink: 0 }} />
          <Bone w={w} h="12px" />
        </div>
      ))}
    </div>
  );
}

export default function ProductDetailLoading() {
  const bp = useBreakpoint();
  const isLg = bp === "lg";
  const hPad = isLg ? "32px 96px" : "32px 16px";

  return (
    <>
      <style>{KEYFRAMES}</style>

      <div style={{ background: "#ffffff", padding: hPad }}>
        {/* Breadcrumb */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            marginBottom: "32px",
          }}
        >
          {["28px", "6px", "32px", "6px", "52px", "6px", "110px"].map(
            (w, i) => (
              <Bone
                key={i}
                w={w}
                h="11px"
                style={{ borderRadius: i % 2 === 1 ? "1px" : "2px" }}
              />
            ),
          )}
        </div>

        {/* Main grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isLg ? "480px 1fr" : "1fr",
            gap: isLg ? "64px" : "32px",
            alignItems: "flex-start",
          }}
        >
          {/* LEFT: Images */}
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <Bone
              style={{ width: "100%", height: "580px", borderRadius: "2px" }}
            />
          </div>

          {/* RIGHT: Info */}
          <div
            style={{
              paddingTop: isLg ? "8px" : "0",
              display: "flex",
              flexDirection: "column",
              gap: 0,
            }}
          >
            <Bone w="72px" h="10px" style={{ marginBottom: "8px" }} />
            <Bone w="90%" h="36px" style={{ marginBottom: "6px" }} />
            <Bone w="58%" h="36px" style={{ marginBottom: "16px" }} />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                paddingBottom: "20px",
                borderBottom: "1px solid #e7e5e4",
                marginBottom: "20px",
              }}
            >
              <Bone w="110px" h="22px" />
              <Bone w="80px" h="16px" style={{ opacity: 0.5 }} />
              <Bone w="46px" h="22px" style={{ borderRadius: "1px" }} />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                }}
              >
                <Bone w="130px" h="10px" />
                <Bone w="60px" h="10px" />
              </div>
              <SizeGrid />
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "20px",
              }}
            >
              <Bone
                w="6px"
                h="6px"
                style={{ borderRadius: "50%", flexShrink: 0 }}
              />
              <Bone w="120px" h="12px" />
            </div>

            <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
              <Bone style={{ flex: 1, height: "56px", borderRadius: "1px" }} />
              <Bone style={{ flex: 1, height: "56px", borderRadius: "1px" }} />
              <Bone
                w="56px"
                h="56px"
                style={{ flexShrink: 0, borderRadius: "1px" }}
              />
            </div>

            <AccordionRows />
            <DeliveryBox />
          </div>
        </div>
      </div>
    </>
  );
}
