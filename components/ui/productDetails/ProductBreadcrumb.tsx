import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { Product } from "@/lib/queries/products";

type Props = {
  product: Product;
  category: Product["categories"];
};

export default function ProductBreadcrumb({ product, category }: Props) {
  return (
    <nav className="flex items-center gap-1.5 text-[11px] text-stone-400 tracking-wide mb-8">
      <Link
        href={ROUTES.home}
        className="hover:text-stone-700 transition-colors"
      >
        Home
      </Link>
      <span>›</span>
      <Link
        href={ROUTES.men}
        className="hover:text-stone-700 transition-colors capitalize"
      >
        {product.gender}
      </Link>
      {category && (
        <>
          <span>›</span>
          <Link
            href={ROUTES.category(product.gender, category.slug)}
            className="hover:text-stone-700 transition-colors"
          >
            {category.name}
          </Link>
        </>
      )}
      <span>›</span>
      <span className="text-stone-700">{product.name}</span>
    </nav>
  );
}
