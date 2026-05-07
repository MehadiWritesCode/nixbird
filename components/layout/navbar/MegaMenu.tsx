"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { ROUTES } from "@/constants/routes";
import { Category } from "@/lib/queries/categories";

type MegaMenuProps = {
  menCategories: Category[];
};

export default function MegaMenu({ menCategories }: MegaMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isMenActive = pathname === ROUTES.men || pathname.startsWith("/men/");

  return (
    <li
      className="relative h-16 flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        className={`flex items-center gap-1 text-[13px] tracking-[0.1em] font-medium uppercase transition-colors relative group ${
          isMenActive ? "text-black" : "text-stone-600 hover:text-black"
        }`}
        aria-haspopup="true"
        aria-expanded={open}
      >
        Men
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          strokeWidth={1.5}
        />
        <span
          className={`absolute -bottom-0.5 left-0 h-px bg-black transition-all duration-300 ${
            isMenActive ? "w-full" : "w-0 group-hover:w-full"
          }`}
        />
      </button>

      <div
        className={`absolute top-full left-1/2 -translate-x-1/2 bg-white border border-stone-200 border-t-2 border-t-black min-w-[520px] p-8 shadow-lg grid grid-cols-3 gap-8 z-[51] transition-all duration-200 ${
          open
            ? "opacity-100 visible translate-y-0"
            : "opacity-0 invisible -translate-y-1 pointer-events-none"
        }`}
        role="menu"
      >
        {/* Shop by Category */}
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase text-black font-semibold mb-5">
            Shop by Category
          </p>
          <ul className="flex flex-col gap-3">
            <li>
              <Link
                href={ROUTES.men}
                className={`text-[13px] tracking-wide transition-colors font-medium ${
                  pathname === ROUTES.men
                    ? "text-black"
                    : "text-stone-600 hover:text-black"
                }`}
                role="menuitem"
              >
                All Men&apos;s
              </Link>
            </li>
            {menCategories.map((cat) => {
              const catHref = ROUTES.category("men", cat.slug);
              return (
                <li key={cat.id}>
                  <Link
                    href={catHref}
                    className={`text-[13px] tracking-wide transition-colors ${
                      pathname === catHref
                        ? "text-black font-medium"
                        : "text-stone-500 hover:text-black"
                    }`}
                    role="menuitem"
                  >
                    {cat.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Collections */}
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase text-black font-semibold mb-5">
            Collections
          </p>
          <ul className="flex flex-col gap-3">
            <li>
              <Link
                href={`${ROUTES.men}#new-arrivals`}
                className="text-[13px] text-black tracking-wide font-medium hover:text-stone-600 transition-colors"
                role="menuitem"
              >
                New Arrivals
              </Link>
            </li>
            <li>
              <Link
                href={ROUTES.men}
                className="text-[13px] text-stone-500 hover:text-black transition-colors tracking-wide"
                role="menuitem"
              >
                Best Sellers
              </Link>
            </li>
          </ul>
        </div>

        {/* Featured */}
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 font-semibold mb-5">
            Featured
          </p>
          <div className="p-4 flex flex-col justify-end min-h-[120px] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#ede7db] to-[#d4c9b8]" />
            <div className="relative z-10">
              <p className="text-[9px] tracking-[0.15em] uppercase text-[#c4a882] mb-1">
                New Drop
              </p>
              <p
                className="text-[20px] font-light text-black"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                Oversized Tee
              </p>
              <p className="text-[12px] text-stone-500">From ৳850</p>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
