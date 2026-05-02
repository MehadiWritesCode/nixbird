import { Truck, RotateCcw, Shield, Package } from 'lucide-react'

const features = [
  {
    icon: Truck,
    title: 'Free Delivery',
    desc: 'On orders over ৳2,000',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    desc: '7-day hassle-free returns',
  },
  {
    icon: Shield,
    title: 'Secure Payment',
    desc: 'bKash, Cards & COD',
  },
  {
    icon: Package,
    title: 'Quality Assured',
    desc: 'Premium materials only',
  },
]

export default function TrustBar() {
  return (
    <section className="border-t border-stone-200 bg-white">
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-stone-200">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-center gap-4 px-8 py-7">
            <Icon className="w-5 h-5 text-stone-400 shrink-0" strokeWidth={1.5} />
            <div>
              <p className="text-[11px] tracking-[0.12em] uppercase text-stone-800 mb-0.5">
                {title}
              </p>
              <p className="text-[12px] font-light text-stone-500">
                {desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
