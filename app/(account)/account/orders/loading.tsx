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

// একটা order card skeleton
// bg-white — header (price + id/date + status badge) + divider + 3 item rows
function OrderCardSkeleton() {
  return (
    <div style={{ background: "white", overflow: "hidden" }}>

      {/* Order header — px-6 lg:px-10 pt-6 pb-5, flex items-start justify-between */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          padding: "24px 40px 20px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {/* ৳price — Cormorant text-[30px] font-light */}
          <S w="140px" h="30px" />
          {/* #id · date · N items — flex items-center gap-3 text-[11px] */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <S w="80px" h="11px" />
            <S w="4px" h="4px" style={{ borderRadius: "50%", opacity: 0.4 }} />
            <S w="90px" h="11px" />
            <S w="4px" h="4px" style={{ borderRadius: "50%", opacity: 0.4 }} />
            <S w="48px" h="11px" />
          </div>
        </div>

        {/* Status badge — rounded-full px-3 py-1.5 text-[9px] */}
        <S w="88px" h="26px" style={{ borderRadius: "9999px", marginTop: "2px" }} />
      </div>

      {/* Divider — h-px bg-stone-100 mx-10 */}
      <div style={{ height: "1px", background: "#f5f5f4", margin: "0 40px" }} />

      {/* Items — px-10 pb-5, 3 rows */}
      <div style={{ padding: "0 40px 20px" }}>
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              padding: "16px 0",
              borderBottom: i < 2 ? "1px solid #fafaf9" : "none",
            }}
          >
            {/* w-10 h-[52px] bg-stone-100 — product image */}
            <S style={{ width: "40px", height: "52px", flexShrink: 0, borderRadius: "1px" }} />

            {/* product name + size/qty */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "5px" }}>
              <S w="55%" h="13px" />
              <S w="35%" h="11px" />
            </div>

            {/* price — text-[13px] tabular-nums shrink-0 */}
            <S w="60px" h="13px" style={{ flexShrink: 0 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OrdersLoading() {
  return (
    <>
      <style>{keyframes}</style>
      <div style={{ minHeight: "100vh", background: "#fafaf9" }}>

        {/* Sticky Top Nav — bg-white h-12 */}
        <div style={{ background: "white", position: "sticky", top: 0, zIndex: 10 }}>
          <div
            style={{
              maxWidth: "1024px",
              margin: "0 auto",
              padding: "0 40px",
              height: "48px",
              display: "flex",
              alignItems: "center",
            }}
          >
            {/* "My Account" — text-[10px] tracking uppercase */}
            <S w="72px" h="10px" />
          </div>
        </div>

        {/* Hero — bg-white */}
        <div style={{ background: "white" }}>
          <div style={{ maxWidth: "1024px", margin: "0 auto", padding: "32px 40px 0" }}>

            {/* Title row — flex items-end gap-8 pb-8 */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "32px",
                paddingBottom: "32px",
              }}
            >
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                {/* "History" — text-[10px] tracking uppercase text-stone-400 */}
                <S w="52px" h="10px" />
                {/* "My Orders" — Cormorant text-[38px] font-light */}
                <S w="220px" h="38px" />
              </div>
              {/* order count — Cormorant text-[32px] + "Orders" label */}
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", paddingBottom: "4px" }}>
                <S w="32px" h="32px" />
                <S w="44px" h="10px" />
              </div>
            </div>

            {/* Tabs — Profile | Orders (border-b-2) */}
            <div style={{ display: "flex" }}>
              {[{ w: "44px", active: false }, { w: "48px", active: true }].map((tab, i) => (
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

        {/* Content — max-w-5xl py-6 lg:py-8, space-y-2 */}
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
          {[...Array(3)].map((_, i) => (
            <OrderCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </>
  );
}
