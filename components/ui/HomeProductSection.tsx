import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/constants/routes";
import { Product } from "@/types/product";

type Props = {
  products: Product[];
  eyebrow: string;        // e.g. "Handpicked for you" / "Just dropped"
  title: string;          // e.g. "Our Picks" / "New Arrivals"
  viewAllHref?: string;   // defaults to ROUTES.men
};

export default function HomeProductSection({
  products,
  eyebrow,
  title,
  viewAllHref = ROUTES.men,
}: Props) {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[10px] tracking-[0.22em] uppercase text-[#c4a882] mb-2">
              {eyebrow}
            </p>
            <h2
              className="text-4xl font-light text-black tracking-wide"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              {title}
            </h2>
          </div>
          <Link
            href={viewAllHref}
            className="hidden sm:flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-stone-500 hover:text-black transition-colors duration-200 group"
          >
            View All
            <span className="group-hover:translate-x-1 transition-transform duration-200">→</span>
          </Link>
        </div>
      </div>

      {products.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-0.5 gap-y-0.5 px-3 md:px-0">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <div className="sm:hidden mt-8 text-center px-5 pb-8">
        <Link
          href={viewAllHref}
          className="text-[11px] tracking-[0.14em] uppercase text-stone-500 hover:text-black transition-colors border-b border-stone-300 pb-0.5"
        >
          View All
        </Link>
      </div>
    </section>
  );
}

// ── Product Card ──────────────────────────────────────────────────────────────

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
    ? Math.round(((product.price - product.discount_price!) / product.price) * 100)
    : null;

  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[3/4] bg-[#f0ede8] overflow-hidden">
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-700"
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
        {discountPercent && (
          <span className="absolute top-3 left-3 bg-black text-white text-[8px] tracking-[0.1em] uppercase px-1.5 py-0.5">
            -{discountPercent}%
          </span>
        )}
      </div>

      <div className="px-3 pt-3 pb-1 flex flex-col md:flex-row md:items-center md:justify-between gap-1">
        <p className="text-[13px] text-black tracking-wide group-hover:opacity-50 transition-opacity duration-300 truncate">
          {product.name}
        </p>
        <div className="flex items-center gap-1.5 shrink-0">
          {hasDiscount ? (
            <>
              <span className="text-[12px] font-medium text-stone-800">
                ৳{product.discount_price!.toLocaleString()}
              </span>
              <span className="text-[11px] text-stone-400 line-through">
                ৳{product.price.toLocaleString()}
              </span>
            </>
          ) : (
            <span className="text-[12px] font-medium text-stone-800">
              ৳{product.price.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

// ── Empty State ───────────────────────────────────────────────────────────────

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
        Check back soon
      </p>
    </div>
  );
}
