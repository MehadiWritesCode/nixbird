
const shimmerStyle = {
  background: "linear-gradient(90deg, #f5f5f4 25%, #e7e5e4 50%, #f5f5f4 75%)",
  backgroundSize: "200% 100%",
  animation: "shimmer 1.6s infinite linear",
  borderRadius: "2px",
  display: "block" as const,
};

const keyframes = `@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}`;

function S({ w, h, style }: { w?: string; h?: string; style?: React.CSSProperties }) {
  return <span style={{ ...shimmerStyle, width: w ?? "100%", height: h ?? "12px", ...style }} />;
}

// ProductCard.tsx এর border-r border-b border-stone-200 grid layout match করে
function ProductCardSkeleton() {
  return (
    <div style={{ borderRight: "1px solid #e7e5e4", borderBottom: "1px solid #e7e5e4" }}>
      {/* aspect-[3/4] bg-stone-100 — image area */}
      <div style={{ position: "relative", aspectRatio: "3/4", background: "#f5f5f4", overflow: "hidden" }}>
        <S style={{ position: "absolute", inset: 0, borderRadius: 0, height: "100%" }} />
      </div>

      {/* p-3 lg:p-4 space-y-0.5 — info area */}
      <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: "6px" }}>
        {/* category name: text-[10px] tracking uppercase text-stone-400 */}
        <S w="38%" h="10px" />
        {/* product name + price row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginTop: "2px" }}>
          <S w="60%" h="13px" />
          <S w="22%" h="13px" />
        </div>
      </div>
    </div>
  );
}

// FilterPanel sidebar skeleton — matches FilterSection + FilterCheckbox pattern
function SidebarSkeleton() {
  return (
    <aside
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 0,
      }}
    >
      {/* 4 FilterSection blocks */}
      {["Category", "Size", "Price", "Availability"].map((_, i) => (
        <div key={i} style={{ borderBottom: "1px solid #f5f5f4", paddingBottom: "20px", marginBottom: "20px" }}>
          {/* section title */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <S w="55%" h="10px" />
            <S w="12px" h="12px" style={{ borderRadius: "2px" }} />
          </div>
          {/* checkboxes */}
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {[...Array(i === 1 ? 2 : 3)].map((_, j) => (
              <div key={j} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 0" }}>
                <S w="16px" h="16px" style={{ flexShrink: 0, borderRadius: "2px" }} />
                <S w={`${45 + j * 15}%`} h="13px" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}

export default function CategoryLoading() {
  return (
    <>
      <style>{keyframes}</style>
      <div style={{ background: "white", minHeight: "100vh" }}>

        {/* Header — matches px-4 lg:px-12 xl:px-16 py-4 border-b border-stone-200 */}
        <div
          style={{
            padding: "16px 48px",
            borderBottom: "1px solid #e7e5e4",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* title + count */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {/* Cormorant font title: text-[18px] font-light */}
            <S w="140px" h="18px" />
            <S w="80px" h="11px" />
          </div>
          {/* sort select */}
          <S w="148px" h="34px" style={{ borderRadius: "2px" }} />
        </div>

        <div style={{ display: "flex", alignItems: "flex-start" }}>

          {/* Desktop Sidebar — hidden lg:block w-64 xl:w-72 sticky border-r */}
          <div
            style={{
              width: "256px",
              flexShrink: 0,
              borderRight: "1px solid #f5f5f4",
              padding: "32px 24px",
              background: "white",
              // sticky + h-screen omitted in skeleton; fine
            }}
            className="hidden lg:block"
          >
            <SidebarSkeleton />
          </div>

          {/* Products Grid — grid-cols-2 md:grid-cols-3 xl:grid-cols-4 border-l border-t */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              borderLeft: "1px solid #e7e5e4",
              borderTop: "1px solid #e7e5e4",
            }}
          >
            {[...Array(16)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
