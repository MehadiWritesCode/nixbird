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

function OrderCardSkeleton() {
  return (
    <div style={{ background: "white", overflow: "hidden" }}>

      {/* Order header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          padding: "24px 40px 20px",
        }}
      >
        {/* Left — price + meta */}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <S w="140px" h="30px" />
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <S w="80px" h="11px" />
            <S w="4px" h="4px" style={{ borderRadius: "50%", opacity: 0.4 }} />
            <S w="90px" h="11px" />
            <S w="4px" h="4px" style={{ borderRadius: "50%", opacity: 0.4 }} />
            <S w="48px" h="11px" />
          </div>
        </div>

        {/* Right — status badge + invoice button (flex-col items-end gap-2) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "8px",
            marginTop: "2px",
          }}
        >
          {/* Status badge — rounded-full */}
          <S w="88px" h="26px" style={{ borderRadius: "9999px" }} />
          {/* Invoice button — border px-4 py-2 */}
          <S w="80px" h="28px" style={{ borderRadius: "2px" }} />
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: "1px", background: "#f5f5f4", margin: "0 40px" }} />

      {/* Items */}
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
            <S style={{ width: "40px", height: "52px", flexShrink: 0, borderRadius: "1px" }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "5px" }}>
              <S w="55%" h="13px" />
              <S w="35%" h="11px" />
            </div>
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

        {/* Sticky Top Nav */}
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
            <S w="72px" h="10px" />
          </div>
        </div>

        {/* Hero */}
        <div style={{ background: "white" }}>
          <div style={{ maxWidth: "1024px", margin: "0 auto", padding: "32px 40px 0" }}>

            {/* Title row */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "32px",
                paddingBottom: "32px",
              }}
            >
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                <S w="52px" h="10px" />
                <S w="220px" h="38px" />
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", paddingBottom: "4px" }}>
                <S w="32px" h="32px" />
                <S w="44px" h="10px" />
              </div>
            </div>

            {/* Tabs */}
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

        {/* Order cards */}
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
