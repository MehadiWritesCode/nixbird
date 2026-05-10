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
      {/* Nav trigger — font matches NAV_LINKS */}
      <button
        className={`flex items-center gap-1 text-[14px] font-normal tracking-normal normal-case transition-colors relative group ${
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

      {/* Dropdown panel */}
      <div
        className={`absolute top-full left-1/2 -translate-x-1/2 bg-white border-t-2 border-t-black border border-stone-100 min-w-[360px] shadow-[0_8px_32px_rgba(0,0,0,0.08)] z-[51] transition-all duration-200 ${
          open
            ? "opacity-100 visible translate-y-0"
            : "opacity-0 invisible -translate-y-1 pointer-events-none"
        }`}
        role="menu"
      >
        <div className="grid grid-cols-2 divide-x divide-stone-100">

          {/* Left — categories */}
          <div className="flex flex-col py-2">
            <p className="px-6 pt-4 pb-3 text-[10px] tracking-[0.2em] uppercase text-black/40 font-semibold">
              Shop by Category
            </p>

            <Link
              href={ROUTES.men}
              role="menuitem"
              onClick={() => setOpen(false)}
              className={`px-6 py-[13px] text-[14px] font-normal text-black leading-none border-b border-stone-100 hover:opacity-50 transition-opacity duration-150 ${
                pathname === ROUTES.men ? "opacity-50" : ""
              }`}
            >
              All Men&apos;s
            </Link>

            {menCategories.map((cat) => {
              const catHref = ROUTES.category("men", cat.slug);
              return (
                <Link
                  key={cat.id}
                  href={catHref}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className={`px-6 py-[13px] text-[14px] font-normal text-black leading-none border-b border-stone-100 last:border-none hover:opacity-50 transition-opacity duration-150 ${
                    pathname === catHref ? "opacity-50" : ""
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}

            <div className="px-6 py-4">
              <Link
                href={ROUTES.men}
                onClick={() => setOpen(false)}
                className="text-[10px] font-semibold tracking-[0.18em] uppercase text-black border-b border-black pb-[2px] hover:opacity-40 transition-opacity duration-150"
              >
                View all →
              </Link>
            </div>
          </div>

          {/* Right — collections */}
          <div className="flex flex-col py-2">
            <p className="px-6 pt-4 pb-3 text-[10px] tracking-[0.2em] uppercase text-black/40 font-semibold">
              Collections
            </p>

            <Link
              href={`${ROUTES.men}#new-arrivals`}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="px-6 py-[13px] text-[14px] font-normal text-black leading-none border-b border-stone-100 hover:opacity-50 transition-opacity duration-150"
            >
              New Arrivals
            </Link>

            <Link
              href={ROUTES.men}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="px-6 py-[13px] text-[14px] font-normal text-black leading-none border-b border-stone-100 hover:opacity-50 transition-opacity duration-150"
            >
              Best Sellers
            </Link>
          </div>

        </div>
      </div>
    </li>
  );
}
