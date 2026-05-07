"use client";

import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { RecentProduct } from "@/hooks/useRecentlyViewed";

type RecentlyViewedProps = {
  items: RecentProduct[];
};

export default function RecentlyViewed({ items }: RecentlyViewedProps) {
  if (items.length === 0) return null;

  return (
    <div className="mt-16 pt-12 border-t border-stone-100">
      <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-6">
        Recently Viewed
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {items.map((product) => {
          const href = ROUTES.product(product.gender, product.category, product.slug);
          return (
            <Link
              key={product.id}
              href={href}
              className="group flex flex-col gap-2"
            >
              <div className="relative aspect-[3/4] bg-stone-100 overflow-hidden">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-[8px] tracking-[0.15em] uppercase text-stone-300">
                      Nixbird
                    </span>
                  </div>
                )}
              </div>
              <div>
                <p className="text-[12px] text-stone-700 truncate group-hover:text-stone-400 transition-colors">
                  {product.name}
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  ৳{product.price.toLocaleString()}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
