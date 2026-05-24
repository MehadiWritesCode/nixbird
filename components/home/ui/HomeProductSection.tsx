import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { Product } from "@/types/product";
import ProductCard from "@/components/ui/shared/ProductCard";

type Props = {
  products: Product[];
  eyebrow: string;
  title: string;
  viewAllHref?: string;
};

export default function HomeProductSection({
  products,
  eyebrow,
  title,
  viewAllHref = ROUTES.department("clothing", "men"),
}: Props) {
  return (
    <section className="py-7 bg-white">
      <div>
        <div className="px-5 lg:px-8 flex items-end justify-between mb-8">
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
            <span className="group-hover:translate-x-1 transition-transform duration-200">
              →
            </span>
          </Link>
        </div>

        {products.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-[6px] px-2 md:px-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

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
