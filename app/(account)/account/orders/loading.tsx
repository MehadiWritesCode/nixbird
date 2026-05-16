export default function OrdersLoading() {
  return (
    <div className="min-h-screen bg-stone-50">
      {/* Sticky Top Nav skeleton */}
      <div className="bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 flex items-center h-12">
          <div className="shimmer h-3 w-16 rounded-sm" />
        </div>
      </div>

      {/* Hero skeleton */}
      <div className="bg-white">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 pt-8 lg:pt-12 pb-0">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-8 pb-8">
            <div className="flex-1 space-y-3">
              <div className="shimmer h-2.5 w-16 rounded-sm" />
              <div className="shimmer h-9 w-40 rounded-sm" />
            </div>
            <div className="hidden sm:flex items-baseline gap-2 pb-1">
              <div className="shimmer h-8 w-8 rounded-sm" />
              <div className="shimmer h-2.5 w-12 rounded-sm" />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-8">
            <div className="shimmer h-2.5 w-12 rounded-sm mb-4" />
            <div className="shimmer h-2.5 w-14 rounded-sm mb-4" />
          </div>
        </div>
      </div>

      {/* Order cards skeleton */}
      <div className="max-w-5xl mx-auto py-6 lg:py-8 space-y-2">
        {[0, 1, 2].map((i) => (
          <OrderCardSkeleton key={i} index={i} />
        ))}
      </div>

      <style>{`
        @keyframes shimmer {
          0%   { background-position: -600px 0; }
          100% { background-position: 600px 0; }
        }
        .shimmer {
          background: linear-gradient(
            90deg,
            #f1ede9 0%,
            #e8e3de 40%,
            #f5f2ef 60%,
            #f1ede9 100%
          );
          background-size: 600px 100%;
          animation: shimmer 1.6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

function OrderCardSkeleton({ index }: { index: number }) {
  // Stagger animation delay per card
  const delay = `${index * 0.12}s`;

  return (
    <div className="bg-white overflow-hidden" style={{ animationDelay: delay }}>
      {/* Header row */}
      <div className="flex items-start justify-between px-6 lg:px-10 pt-6 pb-5">
        {/* Left: price + meta */}
        <div className="space-y-3 flex-1">
          {/* Price */}
          <div
            className="shimmer h-7 rounded-sm"
            style={{ width: "7rem", animationDelay: delay }}
          />
          {/* Meta row: order id · date · items */}
          <div className="flex items-center gap-3">
            <div
              className="shimmer h-2.5 w-20 rounded-sm"
              style={{ animationDelay: `calc(${delay} + 0.05s)` }}
            />
            <div
              className="shimmer h-2.5 w-24 rounded-sm"
              style={{ animationDelay: `calc(${delay} + 0.08s)` }}
            />
            <div
              className="shimmer h-2.5 w-12 rounded-sm"
              style={{ animationDelay: `calc(${delay} + 0.11s)` }}
            />
          </div>
          {/* Payment badge */}
          <div
            className="shimmer h-4 w-24 rounded-sm"
            style={{ animationDelay: `calc(${delay} + 0.14s)` }}
          />
        </div>

        {/* Right: status pill */}
        <div
          className="shimmer h-3 w-16 rounded-sm mt-1"
          style={{ animationDelay: `calc(${delay} + 0.06s)` }}
        />
      </div>

      {/* Divider */}
      <div className="h-px bg-stone-100 mx-6 lg:mx-10" />

      {/* Items */}
      <div className="px-6 lg:px-10 pb-5">
        {[0, 1, 2].map((j) => (
          <div
            key={j}
            className={`flex items-center gap-4 py-4 ${
              j < 2 ? "border-b border-stone-50" : ""
            }`}
          >
            {/* Thumbnail */}
            <div
              className="shimmer w-10 h-[52px] shrink-0 rounded-sm"
              style={{ animationDelay: `calc(${delay} + ${0.05 * j}s)` }}
            />
            {/* Name + meta */}
            <div className="flex-1 space-y-2">
              <div
                className="shimmer h-3 rounded-sm"
                style={{
                  width: `${65 + j * 8}%`,
                  animationDelay: `calc(${delay} + ${0.05 * j + 0.04}s)`,
                }}
              />
              <div
                className="shimmer h-2.5 w-20 rounded-sm"
                style={{
                  animationDelay: `calc(${delay} + ${0.05 * j + 0.07}s)`,
                }}
              />
            </div>
            {/* Price */}
            <div
              className="shimmer h-3 w-14 rounded-sm shrink-0"
              style={{ animationDelay: `calc(${delay} + ${0.05 * j + 0.09}s)` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
