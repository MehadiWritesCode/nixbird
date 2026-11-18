"use client";

/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import Link from "next/link";
import Image from "next/image";
import {
  useState,
  useEffect,
  useCallback,
  startTransition,
  useRef,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/hooks/useAuth";
import {
  IconShoppingBag,
  IconHeart,
  IconHeartFilled,
  IconUser,
  IconSearch,
  IconX,
} from "@tabler/icons-react";

import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import MegaMenu from "./MegaMenu";
import SearchOverlay from "@/components/search/SearchOverlay";
import MobileSidebar from "./MobileSidebar";
import CartDrawer from "@/components/cart/CartDrawer";
import WishlistDrawer from "@/components/wishlist/WishlistDrawer";
import { useHydrated } from "@/hooks/useHydrated";
import IconToast from "@/components/ui/shared/NavbarIconToast";
import { motion, AnimatePresence } from "framer-motion";
import { DepartmentWithCategories } from "@/app/(shop)/layout";

type NavbarProps = { departments: DepartmentWithCategories[] };

const formatCount = (n: number) => (n > 9 ? "9+" : String(n));

const actionBtnClass =
  "p-1.5 text-black/80 hover:text-black transition-colors duration-200";

const badgeClass =
  "absolute -top-0.5 -right-0.5 bg-black text-white text-[8px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center font-medium leading-none";

const NAV_LINKS = [
  { label: "New Arrivals", href: "#new-arrivals", active: true },
];

const MOBILE_NAV_HEIGHT = 56;

export default function Navbar({ departments }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [cartToast, setCartToast] = useState(false);
  const [wishlistToast, setWishlistToast] = useState(false);

  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const cartCount = useCartStore((s) => s.totalItems());
  const wishlistCount = useWishlistStore((s) => s.totalItems());
  const hydrated = useHydrated();
  const roleCache = useRef<number | null>(null);

  const navRef = useRef<HTMLElement>(null);
  const [drawerTopOffset, setDrawerTopOffset] = useState(MOBILE_NAV_HEIGHT);

  useEffect(() => {
    const measure = () => {
      if (navRef.current) {
        const bottom = navRef.current.getBoundingClientRect().bottom;
        setDrawerTopOffset(bottom);
        document.documentElement.style.setProperty(
          "--navbar-bottom",
          `${bottom}px`,
        );
      }
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const isCart = pathname === ROUTES.cart;
  const isWishlist = pathname === ROUTES.wishlist;

  const showToast = useCallback((setter: (v: boolean) => void) => {
    setter(true);
    setTimeout(() => setter(false), 2000);
  }, []);

  useEffect(() => {
    startTransition(() => {
      setMobileOpen(false);
      setSearchOpen(false);
    });
  }, [pathname]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    roleCache.current = null;
  }, [user?.id]);

  const closeSearch = useCallback(() => {
    startTransition(() => setSearchOpen(false));
  }, []);

  const openSearch = useCallback(() => {
    startTransition(() => {
      setMobileOpen(false);
      setSearchOpen(true);
    });
  }, []);

  const handleCartClick = useCallback(() => {
    if (!hydrated || cartCount === 0) {
      showToast(setCartToast);
      return;
    }
    setCartDrawerOpen(true);
  }, [hydrated, cartCount, showToast]);

  const handleWishlistClick = useCallback(() => {
    if (!hydrated || wishlistCount === 0) {
      showToast(setWishlistToast);
      return;
    }
    setWishlistDrawerOpen(true);
  }, [hydrated, wishlistCount, showToast]);

  const handleUserClick = useCallback(
    async (onBeforeNav?: () => void) => {
      onBeforeNav?.();
      if (!user) {
        router.push(ROUTES.login);
        return;
      }
      if (roleCache.current !== null) {
        router.push(
          roleCache.current === ROLES.ADMIN ? ROUTES.dashboard : ROUTES.profile,
        );
        return;
      }
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { data } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      roleCache.current = Number(data?.role ?? ROLES.USER);
      router.push(
        roleCache.current === ROLES.ADMIN ? ROUTES.dashboard : ROUTES.profile,
      );
    },
    [user, router],
  );

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-[#1a1a1a] text-white text-center py-2 text-[10px] tracking-[0.1em] font-medium uppercase px-4">
        Free shipping on orders over ৳2,000 — Bangladesh wide
      </div>

      <nav
        ref={navRef}
        role="navigation"
        aria-label="Main navigation"
        className={`sticky top-0 z-50 bg-white transition-shadow duration-300 border-b border-stone-200 ${
          scrolled ? "shadow-sm" : ""
        }`}
      >
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 h-14 md:h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
            href={ROUTES.home}
            className="shrink-0 flex items-center relative z-10"
            aria-label="Nixbird home"
          >
            <Image
              src="/logo.png"
              alt="Nixbird"
              width={50}
              height={30}
              priority
            />
          </Link>

          {/* Desktop Nav */}
          <ul className="hidden md:flex items-center gap-8 list-none">
            <MegaMenu departments={departments} />
            {NAV_LINKS.map((link) => {
              const isActive =
                link.active &&
                (pathname === link.href ||
                  pathname.startsWith(link.href + "/"));
              return link.active ? (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className="text-[14px] font-normal tracking-normal normal-case transition-colors relative group text-black hover:text-stone-400"
                  >
                    {link.label}
                    <span
                      className={`absolute -bottom-0.5 left-0 h-px bg-black transition-all duration-300 ${
                        isActive ? "w-full" : "w-0 group-hover:w-full"
                      }`}
                    />
                  </Link>
                </li>
              ) : (
                <li key={link.label} className="flex items-center gap-1.5">
                  <span className="text-[14px] font-normal tracking-normal normal-case text-stone-300 cursor-default select-none">
                    {link.label}
                  </span>
                  <span className="text-[8px] tracking-[0.08em] font-medium uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-sm">
                    Soon
                  </span>
                </li>
              );
            })}

            <li>
              <Link
                href="/outfit-builder"
                className="text-[14px] font-normal tracking-normal normal-case transition-colors relative group text-black hover:text-stone-400"
              >
                Outfit Builder
                <span className="absolute -bottom-0.5 left-0 h-px bg-black transition-all duration-300 w-0 group-hover:w-full" />
              </Link>
            </li>

            {/* Compare */}
            <li>
              <Link
                href="/compare"
                className="text-[14px] font-normal tracking-normal normal-case transition-colors relative group text-black hover:text-stone-400"
              >
                Compare
                <span className="absolute -bottom-0.5 left-0 h-px bg-black transition-all duration-300 w-0 group-hover:w-full" />
              </Link>
            </li>
          </ul>

          {/* Action Icons */}
          <div className="flex items-center gap-1 md:gap-2 shrink-0">
            {/* Search */}
            <button
              onClick={searchOpen ? closeSearch : openSearch}
              className={actionBtnClass}
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={searchOpen ? "close" : "search"}
                  initial={{ opacity: 0, scale: 0.7, rotate: -15 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.7, rotate: 15 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  style={{ display: "flex" }}
                >
                  {searchOpen ? (
                    <IconX size={22} stroke={1.5} />
                  ) : (
                    <IconSearch size={22} stroke={1.5} />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>

            <div className="hidden md:block w-px h-4 bg-stone-200 mx-1" />

            {/* Wishlist */}
            <div className="relative">
              <button
                onClick={handleWishlistClick}
                className={`relative ${actionBtnClass} ${isWishlist ? "text-black" : ""}`}
                aria-label="Wishlist"
              >
                {isWishlist ? (
                  <IconHeartFilled size={22} />
                ) : (
                  <IconHeart size={22} stroke={1.5} />
                )}
                {hydrated && wishlistCount > 0 && (
                  <span className={badgeClass}>
                    {formatCount(wishlistCount)}
                  </span>
                )}
              </button>
              <IconToast
                show={wishlistToast}
                message="Wishlist is empty"
                description="Save items you love"
              />
            </div>

            {/* Cart */}
            <div className="relative">
              <button
                onClick={handleCartClick}
                className={`relative ${actionBtnClass} ${isCart ? "text-black" : ""}`}
                aria-label="Cart"
              >
                {isCart ? (
                  <IconShoppingBag size={22} stroke={2} />
                ) : (
                  <IconShoppingBag size={22} stroke={1.4} />
                )}
                {hydrated && cartCount > 0 && (
                  <span className={badgeClass}>{formatCount(cartCount)}</span>
                )}
              </button>
              <IconToast
                show={cartToast}
                message="Bag is empty"
                description="Add something you love"
              />
            </div>

            {/* User — Desktop */}
            {loading ? (
              <div className="hidden md:block p-1.5">
                <IconUser size={22} stroke={1.5} className="text-stone-300" />
              </div>
            ) : (
              <button
                onClick={() => handleUserClick()}
                className={`hidden md:block ${actionBtnClass}`}
                aria-label="My account"
              >
                <IconUser size={22} stroke={1.5} />
              </button>
            )}

            {/* Hamburger — Mobile */}
            <button
              onClick={() => setMobileOpen((p) => !p)}
              className="md:hidden p-1.5 text-black hover:text-stone-400 transition-colors"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <IconX size={22} stroke={1.5} />
              ) : (
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                  <line
                    x1="3"
                    y1="8"
                    x2="19"
                    y2="8"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="3"
                    y1="14"
                    x2="14"
                    y2="14"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* MobileSidebar */}
      <MobileSidebar
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        departments={departments}
        navLinks={NAV_LINKS}
        user={user}
        loading={loading}
        onUserClick={handleUserClick}
        topOffset={drawerTopOffset}
      />

      <SearchOverlay open={searchOpen} onClose={closeSearch} />
      <CartDrawer
        open={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
      />
      <WishlistDrawer
        open={wishlistDrawerOpen}
        onClose={() => setWishlistDrawerOpen(false)}
      />
    </>
  );
}
