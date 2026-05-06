"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  ShoppingBag,
  Heart,
  User,
  Search,
  Menu,
  X,
  ChevronDown,
  LogIn,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { Category } from "@/lib/queries/categories";
import Image from "next/image";

type NavbarProps = { menCategories: Category[] };

const formatCount = (n: number) => (n > 9 ? "9+" : String(n));

const iconClass = "w-[18px] h-[18px]";
const actionBtnClass =
  "p-1.5 text-stone-500 hover:text-black transition-colors duration-200";
const badgeClass =
  "absolute -top-0.5 -right-0.5 bg-black text-white text-[8px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center font-medium leading-none";

async function getRoleDestination(userId: string) {
  const { createClient } = await import("@/lib/supabase/client");
  const supabase = createClient();
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();
  return Number(data?.role) === Number(ROLES.ADMIN)
    ? ROUTES.dashboard
    : ROUTES.profile;
}

export default function Navbar({ menCategories }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [menAccordionOpen, setMenAccordionOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { user, loading } = useAuth();
  const router = useRouter();
  const cartCount = useCartStore((s) => s.totalItems());
  const wishlistCount = useWishlistStore((s) => s.totalItems());

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      useCartStore.persist.rehydrate();
      useWishlistStore.persist.rehydrate();
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen || searchOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen, searchOpen]);

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!searchQuery.trim()) return;
      router.push(`${ROUTES.search}?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setSearchOpen(false);
    },
    [searchQuery, router]
  );

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    setSearchQuery("");
  }, []);

  const openSearch = useCallback(() => {
    setMobileOpen(false);
    setSearchOpen(true);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setMobileOpen((prev) => {
      if (!prev) setSearchOpen(false);
      return !prev;
    });
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
    setMenAccordionOpen(false);
  }, []);

  const handleUserClick = useCallback(
    async (onBeforeNav?: () => void) => {
      onBeforeNav?.();
      if (!user) {
        router.push(ROUTES.login);
        return;
      }
      const dest = await getRoleDestination(user.id);
      router.push(dest);
    },
    [user, router]
  );

  const navLinks = [
    { label: "Women", href: ROUTES.women, active: false },
    { label: "New Arrivals", href: `${ROUTES.men}#new-arrivals`, active: true },
    { label: "About", href: "/about", active: true },
  ];

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-black text-white text-center py-2 text-[10px] tracking-[0.12em] uppercase px-4">
        Free shipping on orders over ৳2,000 — Bangladesh wide
      </div>

      <nav
        role="navigation"
        aria-label="Main navigation"
        className={`sticky top-0 z-50 bg-white transition-shadow duration-300 border-b border-stone-200 ${scrolled ? "shadow-sm" : ""}`}
      >
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 h-14 md:h-16 flex items-center justify-between">

          {/* ── Logo — always left ── */}
          <Link
            href={ROUTES.home}
            className="shrink-0 flex items-center"
            aria-label="Nixbird home"
          >
            <Image
              src="/logo.png"
              alt="Nixbird"
              width={120}
              height={30}
              priority
             style={{ width: '120px', height: 'auto' }}
            />
          </Link>

          {/* ── Desktop Nav ── */}
          <ul className="hidden md:flex items-center gap-8 list-none">
            {/* Men Mega Menu */}
            <li
              className="relative h-16 flex items-center"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onMouseLeave={() => setMegaMenuOpen(false)}
            >
              <button
                className="flex items-center gap-1 text-[13px] tracking-[0.1em] uppercase text-black hover:text-stone-600 transition-colors relative group"
                aria-haspopup="true"
                aria-expanded={megaMenuOpen}
              >
                Men
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${megaMenuOpen ? "rotate-180" : ""}`}
                  strokeWidth={1.5}
                />
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-black group-hover:w-full transition-all duration-300" />
              </button>

              {/* Mega Menu Dropdown */}
              <div
                className={`absolute top-full left-1/2 -translate-x-1/2 bg-white border border-stone-200 border-t-2 border-t-black min-w-[520px] p-8 shadow-lg grid grid-cols-3 gap-8 z-[51] transition-all duration-200 ${megaMenuOpen ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-1 pointer-events-none"}`}
                role="menu"
              >
                <div>
                  <p className="text-[10px] tracking-[0.18em] uppercase text-black font-semibold mb-5">
                    Shop by Category
                  </p>
                  <ul className="flex flex-col gap-3">
                    <li>
                      <Link
                        href={ROUTES.men}
                        className="text-[14px] text-stone-700 hover:text-black transition-colors font-medium tracking-wide"
                        role="menuitem"
                      >
                        All Men&apos;s
                      </Link>
                    </li>
                    {menCategories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          href={ROUTES.category("men", cat.slug)}
                          className="text-[14px] text-stone-500 hover:text-black transition-colors tracking-wide"
                          role="menuitem"
                        >
                          {cat.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-[10px] tracking-[0.18em] uppercase text-black font-semibold mb-5">
                    Collections
                  </p>
                  <ul className="flex flex-col gap-3">
                    <li>
                      <Link
                        href={`${ROUTES.men}#new-arrivals`}
                        className="text-[14px] text-black tracking-wide font-medium"
                        role="menuitem"
                      >
                        New Arrivals
                      </Link>
                    </li>
                    <li>
                      <Link
                        href={ROUTES.men}
                        className="text-[14px] text-stone-500 hover:text-black transition-colors tracking-wide"
                        role="menuitem"
                      >
                        Best Sellers
                      </Link>
                    </li>
                  </ul>
                </div>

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

            {navLinks.map((link) =>
              link.active ? (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[13px] tracking-[0.1em] uppercase text-black transition-colors relative group"
                  >
                    {link.label}
                    <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-black group-hover:w-full transition-all duration-300" />
                  </Link>
                </li>
              ) : (
                <li key={link.label} className="flex items-center gap-1.5">
                  <span className="text-[13px] tracking-[0.1em] uppercase text-stone-300 cursor-default select-none">
                    {link.label}
                  </span>
                  <span className="text-[8px] tracking-[0.08em] uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-sm">
                    Soon
                  </span>
                </li>
              )
            )}
          </ul>

          {/* ── Actions ── */}
          <div className="flex items-center gap-1 md:gap-2 shrink-0">
            <button
              onClick={searchOpen ? closeSearch : openSearch}
              className={actionBtnClass}
              aria-label={searchOpen ? "Close search" : "Open search"}
            >
              {searchOpen ? (
                <X className={iconClass} strokeWidth={1.5} />
              ) : (
                <Search className={iconClass} strokeWidth={1.5} />
              )}
            </button>

            <div className="hidden md:block w-px h-4 bg-stone-200 mx-1" />

            {/* Wishlist */}
            <Link
              href={ROUTES.wishlist}
              className={`relative ${actionBtnClass}`}
              aria-label="Wishlist"
            >
              <Heart className={iconClass} strokeWidth={1.5} />
              {mounted && wishlistCount > 0 && (
                <span className={badgeClass}>{formatCount(wishlistCount)}</span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href={ROUTES.cart}
              className={`relative ${actionBtnClass}`}
              aria-label="Cart"
            >
              <ShoppingBag className={iconClass} strokeWidth={1.5} />
              {mounted && cartCount > 0 && (
                <span className={badgeClass}>{formatCount(cartCount)}</span>
              )}
            </Link>

            {/* User — Desktop only */}
            {loading ? (
              <div className="hidden md:block p-1.5">
                <User className="w-[18px] h-[18px] text-stone-300" strokeWidth={1.5} />
              </div>
            ) : (
              <button
                onClick={() => handleUserClick()}
                className={`hidden md:block ${actionBtnClass}`}
                aria-label="My account"
              >
                <User className={iconClass} strokeWidth={1.5} />
              </button>
            )}

            {/* Hamburger — Mobile only */}
            <button
              onClick={toggleMobileMenu}
              className="md:hidden p-1.5 text-stone-600 hover:text-black transition-colors"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" strokeWidth={1.5} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* ── Search Panel ── */}
        {searchOpen && (
          <div className="absolute top-full left-0 right-0 bg-white border-t border-stone-100 shadow-lg z-[51]">
            <div className="max-w-3xl mx-auto px-4 py-6">
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-3 border-b border-stone-200 pb-3"
              >
                <Search className="w-4 h-4 text-stone-300 shrink-0" strokeWidth={1} />
                <input
                  autoFocus
                  type="search"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 outline-none text-[14px] text-stone-600 placeholder:text-stone-300 bg-transparent tracking-[0.08em] font-light"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="text-stone-300 hover:text-stone-600 transition-colors"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                )}
              </form>
            </div>
          </div>
        )}
      </nav>

      {/* ── Mobile Sidebar ── */}
      <>
        {/* Backdrop */}
        <div
          className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 md:hidden ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
          onClick={closeMobileMenu}
          aria-hidden="true"
        />

        {/* Drawer */}
        <div
          className={`fixed top-0 left-0 h-full w-[300px] bg-white z-50 flex flex-col transition-transform duration-300 ease-in-out md:hidden ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-5 h-14 border-b border-stone-100 shrink-0">
            <Link
              href={ROUTES.home}
              onClick={closeMobileMenu}
              className="flex items-center"
            >
              <Image
              src="/logo.png"
              alt="Nixbird"
              width={120}
              height={30}
              priority
             style={{ width: '120px', height: 'auto' }}
            />
            </Link>
            <button
              onClick={closeMobileMenu}
              className="p-1.5 text-stone-400 hover:text-black transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Drawer Nav — scrollable */}
          <div className="flex-1 overflow-y-auto px-5 py-4">

            {/* Men accordion */}
            <div className="border-b border-stone-100">
              <button
                onClick={() => setMenAccordionOpen((p) => !p)}
                className="w-full flex items-center justify-between py-4 text-[13px] tracking-[0.12em] uppercase text-stone-700 hover:text-black transition-colors active:bg-stone-50 -mx-1 px-1 rounded"
                aria-expanded={menAccordionOpen}
              >
                Men
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 text-stone-400 ${menAccordionOpen ? "rotate-180" : ""}`}
                  strokeWidth={1.5}
                />
              </button>

              {menAccordionOpen && (
                <div className="pb-4 pl-4 flex flex-col gap-1">
                  <Link
                    href={ROUTES.men}
                    onClick={closeMobileMenu}
                    className="py-2.5 text-[13px] tracking-wide text-stone-600 hover:text-black active:text-black transition-colors block"
                  >
                    All Men&apos;s
                  </Link>
                  {menCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={ROUTES.category("men", cat.slug)}
                      onClick={closeMobileMenu}
                      className="py-2.5 text-[13px] tracking-wide text-stone-500 hover:text-black active:text-black transition-colors block"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {navLinks.map((link) => (
              <div key={link.label} className="border-b border-stone-100">
                {link.active ? (
                  <Link
                    href={link.href}
                    onClick={closeMobileMenu}
                    className="flex items-center py-4 text-[13px] tracking-[0.12em] uppercase text-stone-700 hover:text-black active:text-black transition-colors"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <div className="flex items-center gap-2.5 py-4">
                    <span className="text-[13px] tracking-[0.12em] uppercase text-stone-300 select-none">
                      {link.label}
                    </span>
                    <span className="text-[8px] uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-sm">
                      Soon
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* ── Account Button — pinned bottom ── */}
          <div className="shrink-0 p-5 border-t border-stone-100">
            {loading ? (
              <div className="w-full h-12 bg-stone-100 animate-pulse rounded" />
            ) : user ? (
              <button
                onClick={() => handleUserClick(closeMobileMenu)}
                className="w-full flex items-center justify-center gap-3 bg-black text-white py-3.5 text-[12px] tracking-[0.16em] uppercase transition-colors hover:bg-stone-800 active:bg-stone-900 active:scale-[0.99]"
              >
                <User className="w-4 h-4" strokeWidth={1.5} />
                My Account
              </button>
            ) : (
              <button
                onClick={() => handleUserClick(closeMobileMenu)}
                className="w-full flex items-center justify-center gap-3 bg-black text-white py-3.5 text-[12px] tracking-[0.16em] uppercase transition-colors hover:bg-stone-800 active:bg-stone-900 active:scale-[0.99]"
              >
                <LogIn className="w-4 h-4" strokeWidth={1.5} />
                Sign In
              </button>
            )}
          </div>
        </div>
      </>

      {/* Desktop backdrop (search) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 hidden md:block"
          onClick={closeSearch}
          aria-hidden="true"
        />
      )}
    </>
  );
}
