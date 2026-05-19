import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { Product } from "@/lib/queries/products";

type Props = {
  product: Product;
  category: Product["categories"];
};

export default function ProductBreadcrumb({ product, category }: Props) {
  const departmentSlug = category?.departments?.slug ?? "clothing";
  const gender = category?.gender ?? "";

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
        href={ROUTES.department(departmentSlug, gender)}
        className="hover:text-stone-700 transition-colors capitalize"
      >
        {gender}
      </Link>
      {category && (
        <>
          <span>›</span>
          <Link
            href={ROUTES.category(departmentSlug, gender, category.slug)}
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
