
const keyframes = `@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}`;

const shimmerBase: React.CSSProperties = {
  background: "linear-gradient(90deg, #f5f5f4 25%, #e7e5e4 50%, #f5f5f4 75%)",
  backgroundSize: "200% 100%",
  animation: "shimmer 1.6s infinite linear",
  borderRadius: "2px",
  display: "block",
};

function S({ w, h, style }: { w?: string; h?: string; style?: React.CSSProperties }) {
  return <span style={{ ...shimmerBase, width: w ?? "100%", height: h ?? "12px", ...style }} />;
}

export default function ProductDetailLoading() {
  return (
    <>
      <style>{keyframes}</style>
      {/* Outer wrapper — matches w-full px-4 lg:px-16 xl:px-24 py-8 bg-white */}
      <div style={{ padding: "32px 96px", background: "white" }}>

        {/* Breadcrumb — flex items-center gap-1.5 text-[11px] text-stone-400 mb-8 */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "32px" }}>
          <S w="32px" h="11px" />
          <S w="6px" h="11px" style={{ borderRadius: "1px" }} />
          <S w="36px" h="11px" />
          <S w="6px" h="11px" style={{ borderRadius: "1px" }} />
          <S w="56px" h="11px" />
          <S w="6px" h="11px" style={{ borderRadius: "1px" }} />
          <S w="120px" h="11px" />
        </div>

        {/* Main Grid — grid-cols-1 lg:grid-cols-[480px_1fr] gap-16 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "480px 1fr",
            gap: "64px",
            alignItems: "flex-start",
          }}
        >
          {/* ── LEFT: Images ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>

            {/* Main image — relative w-full bg-stone-100, height:420px */}
            <S style={{ width: "100%", height: "420px", borderRadius: "2px" }} />

            {/* Thumbnails — grid grid-cols-4 gap-1 */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "4px" }}>
              {[...Array(4)].map((_, i) => (
                <S
                  key={i}
                  style={{
                    aspectRatio: "3/4",
                    width: "100%",
                    height: undefined,
                    opacity: i === 0 ? 1 : 0.6,
                    borderRadius: "2px",
                  }}
                />
              ))}
            </div>
          </div>

          {/* ── RIGHT: Info ── */}
          <div style={{ paddingTop: "8px", display: "flex", flexDirection: "column", gap: 0 }}>

            {/* Category label — text-[10px] tracking uppercase text-[#c4a882] mb-2 */}
            <S w="80px" h="10px" style={{ marginBottom: "8px" }} />

            {/* Product name — Cormorant text-[38px] font-light mb-4 */}
            <S w="88%" h="38px" style={{ marginBottom: "6px" }} />
            <S w="62%" h="38px" style={{ marginBottom: "16px" }} />

            {/* Price + divider — mb-5 pb-5 border-b border-stone-200 */}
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
              <S w="110px" h="22px" />
              <S w="80px" h="16px" style={{ opacity: 0.5 }} />
              <S w="48px" h="22px" style={{ borderRadius: "1px" }} />
            </div>

            {/* Size section — mb-5 */}
            <div style={{ marginBottom: "20px" }}>
              {/* "Size — M · 4 in stock" row */}
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                <S w="140px" h="10px" />
                {/* size guide link */}
                <S w="64px" h="10px" />
              </div>
              {/* Size buttons — flex flex-wrap gap-2, each min-w-[48px] h-12 */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {["S", "M", "L", "XL", "XXL"].map((_, i) => (
                  <S
                    key={i}
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "2px",
                      flexShrink: 0,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Stock indicator — flex items-center gap-2 mb-5 */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
              <S w="6px" h="6px" style={{ borderRadius: "50%", flexShrink: 0 }} />
              <S w="120px" h="12px" />
            </div>

            {/* Action buttons — flex gap-2 mb-6 */}
            {/* Add to Cart | Buy Now | Wishlist heart */}
            <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
              <S style={{ flex: 1, height: "56px", borderRadius: "1px" }} />
              <S style={{ flex: 1, height: "56px", borderRadius: "1px" }} />
              {/* w-14 h-14 wishlist */}
              <S style={{ width: "56px", height: "56px", flexShrink: 0, borderRadius: "1px" }} />
            </div>

            {/* Accordions — 3 items, border-b border-stone-200 */}
            <div style={{ marginBottom: "24px" }}>
              {["Product Details", "Care Instructions", "Shipping & Returns"].map((_, i) => (
                <div
                  key={i}
                  style={{ borderBottom: "1px solid #e7e5e4", padding: "16px 0" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <S w={`${90 + i * 30}px`} h="11px" />
                    <S w="14px" h="14px" style={{ borderRadius: "2px", flexShrink: 0 }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery info box — bg-stone-50 p-4, 3 rows */}
            <div
              style={{
                background: "#fafaf9",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {[...Array(3)].map((_, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <S w="16px" h="16px" style={{ flexShrink: 0, borderRadius: "2px" }} />
                  <S w={`${55 + i * 12}%`} h="12px" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
