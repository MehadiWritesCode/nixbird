import { Truck, RotateCcw, Shield, Package } from "lucide-react";

const features = [
  { icon: Truck, title: "Free Delivery", desc: "On orders over ৳2,000" },
  { icon: RotateCcw, title: "Easy Returns", desc: "7-day hassle-free returns" },
  { icon: Shield, title: "Secure Payment", desc: "bKash, Cards & COD" },
  { icon: Package, title: "Quality Assured", desc: "Premium materials only" },
];

export default function TrustBar() {
  return (
    <section className="bg-white border-y border-stone-200">
      <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, desc }, i) => (
          <div
            key={title}
            className={`flex items-center gap-3 px-6 py-6 lg:px-8 lg:py-7
              ${i % 2 === 0 ? "" : "border-l border-stone-200"}
              ${i < 2 ? "border-b border-stone-200 lg:border-b-0" : ""}
              ${i > 0 ? "lg:border-l lg:border-stone-200" : ""}
            `}
          >
            <Icon
              className="w-[18px] h-[18px] text-stone-700 shrink-0"
              strokeWidth={1.5}
            />
            <div>
              <p className="text-[11px] tracking-[0.12em] uppercase text-stone-800 mb-0.5">
                {title}
              </p>
              <p className="text-[12px] font-light text-stone-500">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
