"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { X, ChevronRight, ChevronLeft, LogIn, User } from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";
import { ROUTES } from "@/constants/routes";
import { Category } from "@/lib/queries/categories";
import { useSwipeToClose } from "@/hooks/useSwipetoClose";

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
  const drawerRef = useRef<HTMLDivElement>(null);
  const isHomeActive = pathname === ROUTES.home;

  const handleClose = useCallback(() => {
    setMenAccordionOpen(false);
    onClose();
  }, [onClose]);

  const { onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose({
    onClose: handleClose,
    direction: "left",
    drawerRef,
  });

  // Focus trap
  useEffect(() => {
    if (!open) return;
    const drawer = drawerRef.current;
    if (!drawer) return;

    const focusable = drawer.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
        return;
      }
      if (e.key !== "Tab" || focusable.length === 0) return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    first?.focus();
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, handleClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/25 transition-opacity duration-300 md:hidden ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`fixed top-0 left-0 h-full w-[300px] bg-white z-50 flex flex-col transition-transform duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-[68px] px-5 shrink-0 border-b border-stone-100">
          <Link
            href={ROUTES.home}
            onClick={handleClose}
            className="flex items-center"
          >
            <Image
              src="/logo.png"
              alt="Nixbird"
              width={56}
              height={56}
              priority
              style={{ width: "auto", height: "48px" }}
            />
          </Link>
          <button
            onClick={handleClose}
            aria-label="Close menu"
            className="p-2 text-black hover:opacity-50 transition-opacity"
          >
            <X className="w-[20px] h-[20px]" strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable nav */}
        <nav className="flex-1 overflow-y-auto overscroll-contain">
          {/* Home */}
          <div className="border-b border-stone-200">
            <Link
              href={ROUTES.home}
              onClick={handleClose}
              aria-current={isHomeActive ? "page" : undefined}
              className="flex items-center justify-between px-5 py-[18px] text-[14px] font-normal tracking-normal normal-case text-black leading-none"
            >
              Home
            </Link>
          </div>

          {/* Men accordion */}
          <div className="border-b border-stone-200">
            <button
              onClick={() => setMenAccordionOpen((p) => !p)}
              aria-expanded={menAccordionOpen}
              className="w-full flex items-center justify-between px-5 py-[18px] text-[14px] font-normal tracking-normal normal-case text-black leading-none"
            >
              {menAccordionOpen ? (
                <span className="flex items-center gap-3">
                  <ChevronLeft
                    className="w-[18px] h-[18px] text-black flex-shrink-0"
                    strokeWidth={1.5}
                  />
                  Men
                </span>
              ) : (
                <span>Men</span>
              )}
              {!menAccordionOpen && (
                <ChevronRight
                  className="w-[18px] h-[18px] text-black flex-shrink-0"
                  strokeWidth={1.5}
                />
              )}
            </button>

            <div
              className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-out ${
                menAccordionOpen
                  ? "max-h-[9999px] opacity-100"
                  : "max-h-0 opacity-0"
              }`}
            >
              <div className="flex flex-col">
                <Link
                  href={ROUTES.men}
                  onClick={handleClose}
                  className="px-5 py-[18px] text-[14px] font-normal text-black leading-none border-b border-stone-200 hover:opacity-50 transition-opacity duration-150"
                >
                  All Men&apos;s
                </Link>

                {menCategories.length > 0 ? (
                  menCategories.map((cat) => {
                    const catHref = ROUTES.category("men", cat.slug);
                    return (
                      <Link
                        key={cat.id}
                        href={catHref}
                        onClick={handleClose}
                        className="px-5 py-[18px] text-[14px] font-normal text-black leading-none border-b border-stone-200 last:border-none hover:opacity-50 transition-opacity duration-150"
                      >
                        {cat.name}
                      </Link>
                    );
                  })
                ) : (
                  <div className="px-5 py-[18px] text-[14px] text-black/30 leading-none border-b border-stone-200">
                    No categories yet
                  </div>
                )}

                <div className="px-5 py-4 border-b border-stone-200">
                  <Link
                    href={ROUTES.men}
                    onClick={handleClose}
                    className="text-[10px] font-semibold tracking-[0.16em] uppercase text-black border-b border-black pb-[2px] hover:opacity-40 transition-opacity duration-150"
                  >
                    View all →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Other nav links */}
          {navLinks.map((link) => {
            const isActive =
              link.active &&
              (pathname === link.href || pathname.startsWith(link.href + "/"));
            return (
              <div key={link.label} className="border-b border-stone-200">
                {link.active ? (
                  <Link
                    href={link.href}
                    onClick={handleClose}
                    aria-current={isActive ? "page" : undefined}
                    className="flex items-center justify-between px-5 py-[18px] text-[14px] font-normal tracking-normal normal-case text-black leading-none hover:opacity-50 transition-opacity duration-150"
                  >
                    {link.label}
                    <ChevronRight
                      className="w-[18px] h-[18px] text-black flex-shrink-0"
                      strokeWidth={1.5}
                    />
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-5 py-[18px]">
                    <span className="text-[14px] font-normal tracking-normal normal-case leading-none text-black/25 select-none">
                      {link.label}
                    </span>
                    <span className="text-[8px] font-semibold uppercase tracking-[0.1em] text-amber-700 bg-amber-50 px-1.5 py-[3px] leading-none">
                      Soon
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Account — pinned bottom */}
        <div className="shrink-0 p-5 border-t border-stone-200 bg-white">
          {loading ? (
            <div className="w-full h-[50px] bg-stone-100 animate-pulse rounded" />
          ) : user ? (
            <button
              onClick={() => {
                handleClose();
                onUserClick();
              }}
              className="w-full flex items-center justify-center gap-3 bg-black text-white py-[14px] text-[11px] tracking-[0.18em] font-semibold uppercase transition-all hover:bg-neutral-800 active:scale-[0.99]"
            >
              <User className="w-4 h-4" strokeWidth={1.5} />
              My Account
            </button>
          ) : (
            <button
              onClick={() => {
                handleClose();
                onUserClick();
              }}
              className="w-full flex items-center justify-center gap-3 bg-black text-white py-[14px] text-[11px] tracking-[0.18em] font-semibold uppercase transition-all hover:bg-neutral-800 active:scale-[0.99]"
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
