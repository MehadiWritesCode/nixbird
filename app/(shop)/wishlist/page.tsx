"use client";

import Image from "next/image";
import Link from "next/link";
import { X, ShoppingBag, ArrowRight } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";
import { ROUTES } from "@/constants/routes";
import { BackLink } from "@/components/ui/reusableUI/BackLink";

export default function WishlistPage() {
  const { items, removeItem } = useWishlistStore();

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8">
        <div className="mb-6">
          <BackLink />
        </div>

        <div className="pb-6 border-b border-stone-200 mb-8">
          <p className="text-[10px] tracking-[0.22em] uppercase text-stone-400 mb-2">
            Saved Items
          </p>
          <h1
            className="text-[32px] font-light text-stone-900"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            My Wishlist
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="py-24 flex flex-col items-center gap-5 text-center">
            <ShoppingBag className="w-10 h-10 text-stone-200" strokeWidth={1} />
            <p
              className="text-[28px] font-light text-stone-300"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              No saved items yet
            </p>
            <Link
              href={ROUTES.home}
              className="flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-stone-800 border-b border-stone-300 pb-0.5 hover:border-stone-800 transition-colors group mt-2"
            >
              Browse Collection
              <span className="group-hover:translate-x-1 transition-transform">
                →
              </span>
            </Link>
          </div>
        ) : (
          <>
            <p className="text-[12px] text-stone-400 tracking-wide mb-6">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>

            <div className="divide-y divide-stone-100">
              {items.map((item) => (
                <div key={item.id} className="flex gap-5 py-5 group">
                  <Link
                    href={
                      item.department
                        ? ROUTES.product(
                            item.department,
                            item.gender,
                            item.category,
                            item.slug,
                          )
                        : ROUTES.home
                    }
                  >
                    <div
                      className="relative w-20 bg-stone-100 shrink-0 overflow-hidden"
                      style={{ height: "104px" }}
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover hover:scale-105 transition-transform duration-500"
                          sizes="80px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-[8px] tracking-[0.15em] uppercase text-stone-300">
                            Nixbird
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>

                  <div className="flex flex-1 items-start justify-between min-w-0">
                    <div className="flex flex-col gap-1 min-w-0">
                      <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400">
                        {item.category}
                      </p>
                      <Link
                        href={
                          item.department
                            ? ROUTES.product(
                                item.department,
                                item.gender,
                                item.category,
                                item.slug,
                              )
                            : ROUTES.home
                        }
                      >
                        <p className="text-[14px] text-stone-800 tracking-wide hover:text-stone-500 transition-colors truncate">
                          {item.name}
                        </p>
                      </Link>
                      <p className="text-[13px] font-medium text-stone-800 mt-1">
                        ৳{item.price.toLocaleString()}
                      </p>

                      <Link
                        href={
                          item.department
                            ? ROUTES.product(
                                item.department,
                                item.gender,
                                item.category,
                                item.slug,
                              )
                            : ROUTES.home
                        }
                        className="mt-3 flex items-center gap-2 text-[10px] tracking-[0.14em] uppercase text-stone-600 hover:text-black transition-colors w-fit border-b border-stone-300 pb-0.5 hover:border-stone-800 group/link"
                      >
                        <ShoppingBag className="w-3 h-3" strokeWidth={1.5} />
                        Add to Cart
                        <ArrowRight
                          className="w-3 h-3 group-hover/link:translate-x-0.5 transition-transform"
                          strokeWidth={1.5}
                        />
                      </Link>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 text-black hover:text-stone-700 transition-colors shrink-0 ml-4"
                      aria-label="Remove from wishlist"
                    >
                      <X className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
