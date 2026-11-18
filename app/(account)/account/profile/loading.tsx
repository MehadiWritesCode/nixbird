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

const keyframes = `@keyframes shimmer {
  0%   { background-position: -200% 0; }
  100% { background-position:  200% 0; }
}`;

const base: React.CSSProperties = {
  background: "linear-gradient(90deg, #f5f5f4 25%, #e7e5e4 50%, #f5f5f4 75%)",
  backgroundSize: "200% 100%",
  animation: "shimmer 1.6s infinite linear",
  borderRadius: "2px",
  display: "block",
};

function S({ w, h, style }: { w?: string; h?: string; style?: React.CSSProperties }) {
  return <span style={{ ...base, width: w ?? "100%", height: h ?? "12px", ...style }} />;
}

// border-b input skeleton — matches the underline input style
function InputSkeleton({ label = true }: { label?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {label && <S w="45%" h="10px" />}
      {/* the actual input is border-b only, py-3 */}
      <div style={{ paddingBottom: "12px", borderBottom: "1px solid #e7e5e4" }}>
        <S w="70%" h="13px" style={{ opacity: 0.5 }} />
      </div>
    </div>
  );
}

// একটা address card — p-5 bg-stone-50
function AddressCardSkeleton() {
  return (
    <div style={{ padding: "20px", background: "#fafaf9" }}>
      {/* label badge row */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
        <S w="44px" h="22px" style={{ borderRadius: "1px" }} />
      </div>
      {/* name */}
      <S w="60%" h="13px" style={{ marginBottom: "4px" }} />
      {/* phone */}
      <S w="45%" h="12px" style={{ marginBottom: "12px" }} />
      {/* address lines */}
      <S w="85%" h="12px" style={{ marginBottom: "4px" }} />
      <S w="65%" h="12px" />
      {/* divider + action buttons */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginTop: "16px",
          paddingTop: "16px",
          borderTop: "1px solid #e7e5e4",
        }}
      >
        <S w="72px" h="10px" />
        <S w="52px" h="10px" style={{ marginLeft: "auto" }} />
      </div>
    </div>
  );
}

export default function ProfileLoading() {
  return (
    <>
      <style>{keyframes}</style>
      <div style={{ minHeight: "100vh", background: "#fafaf9" }}>

        {/* Sticky Top Nav — bg-white h-12, flex justify-between */}
        <div style={{ background: "white", position: "sticky", top: 0, zIndex: 10 }}>
          <div
            style={{
              maxWidth: "1024px",
              margin: "0 auto",
              padding: "0 40px",
              height: "48px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* BackLink */}
            <S w="60px" h="10px" />
            {/* Sign Out button — border py-2 px-3 bg-black */}
            <S w="80px" h="32px" style={{ borderRadius: "1px" }} />
          </div>
        </div>

        {/* Hero — bg-white */}
        <div style={{ background: "white" }}>
          <div style={{ maxWidth: "1024px", margin: "0 auto", padding: "32px 40px 0" }}>

            {/* Avatar + name row — flex items-center gap-7 pb-8 */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "28px",
                paddingBottom: "32px",
              }}
            >
              {/* Avatar — w-[76px] h-[76px] bg-stone-100, relative for camera btn */}
              <div style={{ position: "relative", flexShrink: 0 }}>
                <S
                  style={{
                    width: "76px",
                    height: "76px",
                    borderRadius: "2px",
                    flexShrink: 0,
                  }}
                />
                {/* Camera button — absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-stone-900 */}
                <span
                  style={{
                    ...base,
                    position: "absolute",
                    bottom: "-6px",
                    right: "-6px",
                    width: "24px",
                    height: "24px",
                    borderRadius: "2px",
                    background: "#1c1917",
                    animation: "none",
                  }}
                />
              </div>

              {/* Name + email — flex-1 */}
              <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "6px" }}>
                {/* "Profile" label — text-[10px] tracking uppercase */}
                <S w="44px" h="10px" />
                {/* Name — Cormorant text-[36px] font-light */}
                <S w="220px" h="36px" />
                {/* shield + email — flex items-center gap-1.5 mt-1.5 */}
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "6px" }}>
                  <S w="12px" h="12px" style={{ borderRadius: "50%", flexShrink: 0 }} />
                  <S w="180px" h="11px" />
                </div>
              </div>

              {/* Addresses count — hidden lg:flex, right side */}
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", paddingBottom: "4px" }}>
                <S w="28px" h="28px" />
                <S w="60px" h="10px" style={{ marginTop: "4px" }} />
              </div>
            </div>

            {/* Tabs — Profile (active) | Orders */}
            <div style={{ display: "flex" }}>
              {[{ w: "44px", active: true }, { w: "48px", active: false }].map((tab, i) => (
                <div
                  key={i}
                  style={{
                    marginRight: "32px",
                    paddingBottom: "16px",
                    borderBottom: tab.active ? "2px solid #1c1917" : "2px solid transparent",
                  }}
                >
                  <S w={tab.w} h="10px" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Page Content — max-w-5xl py-6, space-y-2 */}
        <div
          style={{
            maxWidth: "1024px",
            margin: "0 auto",
            padding: "24px 0",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {/* ── Personal Information card ── */}
          <div style={{ background: "white", overflow: "hidden" }}>

            {/* Card header — flex items-center gap-3 px-10 py-5 */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "20px 40px",
              }}
            >
              <S w="16px" h="16px" style={{ borderRadius: "2px", flexShrink: 0 }} />
              <S w="140px" h="10px" />
            </div>

            {/* Divider */}
            <div style={{ height: "1px", background: "#f5f5f4", margin: "0 40px" }} />

            {/* Form — px-10 py-7, grid grid-cols-3 gap-8 */}
            <div style={{ padding: "28px 40px" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "32px 32px",
                  marginBottom: "32px",
                }}
              >
                <InputSkeleton />
                <InputSkeleton />
                <InputSkeleton />
              </div>

              {/* Save Changes button — px-8 py-3 bg-stone-900 */}
              <S w="140px" h="44px" style={{ borderRadius: "1px" }} />
            </div>
          </div>

          {/* ── Saved Addresses card ── */}
          <div style={{ background: "white", overflow: "hidden" }}>

            {/* Card header — flex justify-between px-10 py-5 */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "20px 40px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <S w="16px" h="16px" style={{ borderRadius: "2px", flexShrink: 0 }} />
                <S w="130px" h="10px" />
              </div>
              {/* "Add New" button */}
              <S w="60px" h="10px" />
            </div>

            {/* Divider */}
            <div style={{ height: "1px", background: "#f5f5f4", margin: "0 40px" }} />

            {/* Address grid — px-10 py-7, grid grid-cols-3 gap-4 */}
            <div style={{ padding: "28px 40px" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "16px",
                }}
              >
                {[...Array(3)].map((_, i) => (
                  <AddressCardSkeleton key={i} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
