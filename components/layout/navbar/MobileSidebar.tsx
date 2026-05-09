"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { X, ChevronDown, LogIn, User } from "lucide-react";
import { useState } from "react";
import { ROUTES } from "@/constants/routes";
import { Category } from "@/lib/queries/categories";

type NavLink = {
  label: string;
  href: string;
  active: boolean;
};

type MobileSidebarProps = {
  open: boolean;
  onClose: () => void;
  menCategories: Category[];
  navLinks: NavLink[];
  user: { id: string } | null;
  loading: boolean;
  onUserClick: (cb?: () => void) => void;
};

export default function MobileSidebar({
  open,
  onClose,
  menCategories,
  navLinks,
  user,
  loading,
  onUserClick,
}: MobileSidebarProps) {
  const [menAccordionOpen, setMenAccordionOpen] = useState(false);
  const pathname = usePathname();

  const isMenActive = pathname === ROUTES.men || pathname.startsWith("/men/");
  const isHomeActive = pathname === ROUTES.home;

  const handleClose = () => {
    setMenAccordionOpen(false);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 md:hidden ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 left-0 h-full w-[300px] bg-white z-50 flex flex-col transition-transform duration-300 ease-in-out md:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        {/* Header */}
        {/* Header */}
        <div className="flex items-center justify-between h-14 border-b border-stone-100 shrink-0">
          <Link
            href={ROUTES.home}
            onClick={handleClose}
            className="flex items-center pl-5"
          >
            <Image
              src="/logo.png"
              alt="Nixbird"
              width={42}
              height={42}
              priority
              style={{ width: "auto", height: "42px" }}
            />
          </Link>
          <button
            onClick={handleClose}
            className="p-1.5 mr-4 text-stone-400 hover:text-black transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable nav */}
        <div className="flex-1 overflow-y-auto py-2">
          {/* Home */}
          <div className="border-b border-stone-100 mx-5">
            <Link
              href={ROUTES.home}
              onClick={handleClose}
              aria-current={isHomeActive ? "page" : undefined}
              className={`flex items-center py-4 text-[13px] tracking-[0.12em] font-medium uppercase transition-colors ${
                isHomeActive ? "text-black" : "text-stone-600 hover:text-black"
              }`}
            >
              Home
              {isHomeActive && (
                <span className="ml-2 w-1 h-1 rounded-full bg-black inline-block" />
              )}
            </Link>
          </div>

          {/* Men accordion */}
          <div className="border-b border-stone-100 mx-5">
            <button
              onClick={() => setMenAccordionOpen((p) => !p)}
              className={`w-full flex items-center justify-between py-4 text-[13px] tracking-[0.12em] font-medium uppercase transition-colors ${
                isMenActive ? "text-black" : "text-stone-600 hover:text-black"
              }`}
              aria-expanded={menAccordionOpen}
            >
              <span className="flex items-center gap-2">
                Men
                {isMenActive && (
                  <span className="w-1 h-1 rounded-full bg-black inline-block" />
                )}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 text-stone-400 ${
                  menAccordionOpen ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
              />
            </button>

            {menAccordionOpen && (
              <div className="pb-3 flex flex-col">
                <Link
                  href={ROUTES.men}
                  onClick={handleClose}
                  className={`py-2.5 pl-3 text-[12px] tracking-wide transition-all block ${
                    pathname === ROUTES.men
                      ? "text-black font-medium"
                      : "text-stone-400 hover:text-black"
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
                      onClick={handleClose}
                      className={`py-2.5 pl-3 text-[12px] tracking-wide transition-all block ${
                        pathname === catHref
                          ? "text-black font-medium"
                          : "text-stone-400 hover:text-black"
                      }`}
                    >
                      {cat.name}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Other nav links */}
          {navLinks.map((link) => {
            const isActive =
              link.active &&
              (pathname === link.href || pathname.startsWith(link.href + "/"));
            return (
              <div key={link.label} className="border-b border-stone-100 mx-5">
                {link.active ? (
                  <Link
                    href={link.href}
                    onClick={handleClose}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-2 py-4 text-[13px] tracking-[0.12em] font-medium uppercase transition-colors ${
                      isActive
                        ? "text-black"
                        : "text-stone-600 hover:text-black"
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="w-1 h-1 rounded-full bg-black inline-block" />
                    )}
                  </Link>
                ) : (
                  <div className="flex items-center gap-2.5 py-4">
                    <span className="text-[13px] tracking-[0.12em] font-medium uppercase text-stone-300 select-none">
                      {link.label}
                    </span>
                    <span className="text-[8px] font-medium uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-sm">
                      Soon
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Account — pinned bottom */}
        <div className="shrink-0 p-5 border-t border-stone-100 relative z-10 bg-white">
          {loading ? (
            <div className="w-full h-12 bg-stone-100 animate-pulse rounded" />
          ) : user ? (
            <button
              onClick={() => onUserClick(handleClose)}
              className="w-full flex items-center justify-center gap-3 bg-black text-white py-3.5 text-[12px] tracking-[0.16em] font-medium uppercase transition-all hover:bg-stone-800 active:bg-stone-900 active:scale-[0.99]"
            >
              <User className="w-4 h-4" strokeWidth={1.5} />
              My Account
            </button>
          ) : (
            <button
              onClick={() => onUserClick(handleClose)}
              className="w-full flex items-center justify-center gap-3 bg-black text-white py-3.5 text-[12px] tracking-[0.16em] font-medium uppercase transition-all hover:bg-stone-800 active:bg-stone-900 active:scale-[0.99]"
            >
              <LogIn className="w-4 h-4" strokeWidth={1.5} />
              Sign In
            </button>
          )}
        </div>
      </div>
    </>
  );
}
