import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/constants/routes";
import { Product } from "@/types/product";

type Props = {
  products: Product[];
};

export default function NewArrivals({ products }: Props) {
  return (
    <section className="py-20 bg-[#f5f0e8]">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-10">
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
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
      <div className="relative aspect-[3/4] bg-[#e8e3da] overflow-hidden mb-3">
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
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
          <span className="absolute top-3 left-3 bg-black text-white text-[9px] tracking-[0.08em] uppercase px-2 py-1">
            -{discountPercent}%
          </span>
        )}

        {/* New Badge */}
        <span className="absolute top-3 right-3 bg-[#c4a882] text-white text-[9px] tracking-[0.08em] uppercase px-2 py-1">
          New
        </span>
      </div>

      {/* Info */}
      <div className="space-y-1">
        <p className="text-[10px] tracking-[0.12em] uppercase text-stone-400">
          {category?.name ?? "Men"}
        </p>
        <p className="text-[14px] text-black tracking-wide group-hover:opacity-70 transition-opacity duration-200 line-clamp-1">
          {product.name}
        </p>
        <div className="flex items-center gap-2">
          {hasDiscount ? (
            <>
              <span className="text-[14px] font-medium text-black">
                ৳{product.discount_price!.toLocaleString()}
              </span>
              <span className="text-[12px] text-stone-400 line-through">
                ৳{product.price.toLocaleString()}
              </span>
            </>
          ) : (
            <span className="text-[14px] font-medium text-black">
              ৳{product.price.toLocaleString()}
            </span>
          )}
        </div>
      </div>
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
