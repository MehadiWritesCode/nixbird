import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/constants/routes";
import { Product } from "@/types/product";

type Props = {
  products: Product[];
};

export default function NewArrivals({ products }: Props) {
  return (
    <section className="py-5 bg-white">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[10px] tracking-[0.22em] uppercase text-[#c4a882] mb-2">
              Just dropped
            </p>
            <h2
              className="text-4xl font-light text-black tracking-wide"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              New Arrivals
            </h2>
          </div>
          <Link
            href={ROUTES.men}
            className="hidden sm:flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-stone-500 hover:text-black transition-colors duration-200 group"
          >
            View All
            <span className="group-hover:translate-x-1 transition-transform duration-200">
              →
            </span>
          </Link>
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Mobile View All */}
        <div className="sm:hidden mt-8 text-center">
          <Link
            href={ROUTES.men}
            className="text-[11px] tracking-[0.14em] uppercase text-stone-500 hover:text-black transition-colors border-b border-stone-300 pb-0.5"
          >
            View All
          </Link>
        </div>
      </div>
    </section>
  );
}

// ── Product Card
function ProductCard({ product }: { product: Product }) {
  const category = product.categories;
  const href = ROUTES.product(
    product.gender,
    category?.slug ?? "uncategorized",
    product.slug,
  );

  const hasDiscount =
    product.discount_price !== null && product.discount_price < product.price;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.discount_price!) / product.price) * 100,
      )
    : null;

  return (
    <Link href={href} className="group block">
      {/* Image */}
      <div className="relative aspect-[2/3] bg-[#f0ede8] overflow-hidden mb-2">
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#ede9e3] to-[#d9d3c9]">
            <span
              className="text-[11px] tracking-[0.2em] uppercase text-black/20"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              Nixbird
            </span>
          </div>
        )}

        {/* Discount Badge */}
        {discountPercent && (
          <span className="absolute top-2.5 left-2.5 bg-black text-white text-[8px] tracking-[0.1em] uppercase px-1.5 py-0.5">
            -{discountPercent}%
          </span>
        )}

        {/* New Badge */}
        <span className="absolute top-2.5 right-2.5 bg-[#c4a882] text-white text-[8px] tracking-[0.1em] uppercase px-1.5 py-0.5">
          New
        </span>
      </div>

      {/* Name only */}
      <p className="text-[12px] text-black tracking-wide group-hover:opacity-60 transition-opacity duration-200 truncate">
        {product.name}
      </p>
    </Link>
  );
}

// ── Empty State
function EmptyState() {
  return (
    <div className="py-20 text-center">
      <p
        className="text-3xl font-light text-stone-300 mb-3"
        style={{ fontFamily: "var(--font-cormorant)" }}
      >
        Coming Soon
      </p>
      <p className="text-[12px] tracking-[0.1em] uppercase text-stone-400">
        New arrivals dropping soon
      </p>
    </div>
  );
}
