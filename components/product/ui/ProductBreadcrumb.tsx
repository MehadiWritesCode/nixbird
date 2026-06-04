// components/ui/shared/ProductBreadcrumb.tsx

import Link from "next/link";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type Props = {
  items: BreadcrumbItem[];
};

export default function ProductBreadcrumb({ items }: Props) {
  return (
    <nav className="flex items-center gap-1.5 text-[11px] text-stone-400 tracking-wide">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <span>›</span>}
          {item.href ? (
            <Link
              href={item.href}
              className="hover:text-stone-700 transition-colors capitalize"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-stone-700">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
