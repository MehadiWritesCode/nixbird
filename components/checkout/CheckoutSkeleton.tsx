// components/checkout/CheckoutSkeleton.tsx

function Shimmer({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-gradient-to-r from-stone-100 via-stone-200 to-stone-100 bg-[length:600px_100%] ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(90deg, #f5f2ef 25%, #ede9e4 50%, #f5f2ef 75%)",
        backgroundSize: "600px 100%",
        animation: "shimmer 1.6s infinite linear",
      }}
    />
  );
}

function SectionSkeleton({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: boolean;
}) {
  return (
    <div className="bg-white border border-stone-200">
      <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-stone-100">
        <div className="flex items-center gap-2.5">
          <Shimmer className="w-3.5 h-3.5 rounded-full" />
          <Shimmer className="w-24 h-2.5" />
        </div>
        {action && <Shimmer className="w-16 h-2.5" />}
      </div>
      <div className="px-5 sm:px-6 py-5">{children}</div>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% { background-position: -600px 0; }
          100% { background-position: 600px 0; }
        }
      `}</style>

      <div className="bg-white min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-24">
          {/* Header */}
          <div className="flex items-end gap-4 mb-8 sm:mb-10 pb-5 border-b border-stone-100">
            <Shimmer className="w-9 h-9" />
            <div className="flex flex-col gap-2">
              <Shimmer className="w-36 h-2.5" />
              <Shimmer className="w-28 h-7 mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 lg:gap-10 items-start">
            {/* Left */}
            <div className="flex flex-col gap-4 sm:gap-5">

              {/* Address */}
              <SectionSkeleton action>
                {[0, 1].map((i) => (
                  <div key={i} className={`flex items-start gap-3 py-4 ${i === 0 ? "" : "border-t border-stone-100"}`}>
                    <Shimmer className="w-4 h-4 rounded-full mt-0.5 shrink-0" />
                    <div className="flex-1 flex flex-col gap-2">
                      <div className="flex gap-2 items-center">
                        <Shimmer className="w-24 h-3" />
                        <Shimmer className="w-9 h-4" />
                        {i === 0 && <Shimmer className="w-12 h-4" />}
                      </div>
                      <Shimmer className="w-20 h-2.5" />
                      <Shimmer className="w-48 h-2.5" />
                    </div>
                  </div>
                ))}
              </SectionSkeleton>

              {/* Payment */}
              <SectionSkeleton>
                {[0, 1].map((i) => (
                  <div key={i} className={`flex items-start gap-3 py-4 ${i === 0 ? "" : "border-t border-stone-100"}`}>
                    <Shimmer className="w-4 h-4 rounded-full mt-0.5 shrink-0" />
                    <div className="flex-1 flex flex-col gap-2">
                      <Shimmer className="w-28 h-3" />
                      <Shimmer className="w-36 h-2.5" />
                    </div>
                  </div>
                ))}
              </SectionSkeleton>

              {/* Notes */}
              <SectionSkeleton>
                <Shimmer className="w-full h-2.5 mb-2" />
                <Shimmer className="w-3/4 h-2.5 mb-2" />
                <Shimmer className="w-1/2 h-2.5" />
                <div className="h-px bg-stone-200 mt-4" />
              </SectionSkeleton>
            </div>

            {/* Right */}
            <div className="lg:sticky lg:top-24 space-y-3">
              <div className="border border-stone-200">
                {/* Summary header */}
                <div className="px-5 sm:px-6 py-5 border-b border-stone-100">
                  <Shimmer className="w-20 h-2.5 mb-3" />
                  <Shimmer className="w-16 h-7" />
                </div>

                {/* Items */}
                <div className="px-5 sm:px-6 py-4 flex flex-col divide-y divide-stone-100">
                  {[0, 1].map((i) => (
                    <div key={i} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                      <Shimmer className="w-10 h-14 sm:w-11 sm:h-14 shrink-0" />
                      <div className="flex-1 flex flex-col gap-2 pt-0.5">
                        <Shimmer className="w-24 h-2.5" />
                        <Shimmer className="w-16 h-2" />
                        <Shimmer className="w-14 h-3 mt-1" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="px-5 sm:px-6 py-4 space-y-2.5 border-t border-stone-100">
                  {[0, 1].map((i) => (
                    <div key={i} className="flex justify-between items-center">
                      <Shimmer className="w-12 h-2.5" />
                      <Shimmer className="w-14 h-2.5" />
                    </div>
                  ))}
                </div>

                {/* Grand total */}
                <div className="flex justify-between items-center px-5 sm:px-6 py-4 border-t border-stone-200">
                  <Shimmer className="w-10 h-2.5" />
                  <Shimmer className="w-20 h-6" />
                </div>

                {/* CTA */}
                <div className="px-5 sm:px-6 pb-5">
                  <Shimmer className="w-full h-12 mb-3" />
                  <Shimmer className="w-full h-11" />
                </div>
              </div>

              {/* Trust */}
              <div className="border border-stone-100 p-4 space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Shimmer className="w-3.5 h-3.5 rounded-full shrink-0" />
                    <Shimmer className={`h-2.5 ${i === 0 ? "w-36" : i === 1 ? "w-24" : "w-40"}`} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
