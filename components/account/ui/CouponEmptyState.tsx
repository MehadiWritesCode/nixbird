import { Tag } from "lucide-react";

export function CouponEmptyState() {
  return (
    <div className="py-20 flex flex-col items-center gap-4">
      <Tag className="w-5 h-5 text-stone-300" strokeWidth={1} />
      <div className="text-center space-y-1.5">
        <p className="text-[13px] text-stone-500 tracking-wide">
          No offers yet
        </p>
        <p className="text-[9px] tracking-[0.2em] uppercase text-stone-300">
          Exclusive discounts will appear here
        </p>
      </div>
    </div>
  );
}
