"use client";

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
import { useAuth } from "@/hooks/useAuth";
import {
  IconShoppingCart,
  IconShoppingCartFilled,
  IconHeart,
  IconHeartFilled,
  IconUser,
  IconSearch,
  IconX,
  IconMenu2,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { Category } from "@/lib/queries/categories";
import MegaMenu from "./MegaMenu";
import SearchPanel from "./SearchPanel";
import MobileSidebar from "./MobileSidebar";
import CartDrawer from "@/components/cart/CartDrawer";
import WishlistDrawer from "@/components/wishlist/WishlistDrawer";
import { useHydrated } from "@/hooks/useHydrated";

type NavbarProps = { menCategories: Category[] };

const formatCount = (n: number) => (n > 9 ? "9+" : String(n));

const actionBtnClass =
  "p-1.5 text-stone-500 hover:text-black transition-colors duration-200";

const badgeClass =
  "absolute -top-0.5 -right-0.5 bg-black text-white text-[8px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center font-medium leading-none";

const NAV_LINKS = [
  { label: "Women", href: ROUTES.women, active: false },
  { label: "New Arrivals", href: `${ROUTES.men}#new-arrivals`, active: true },
  { label: "About", href: "/about", active: true },
];

export default function Navbar({ menCategories }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const cartCount = useCartStore((s) => s.totalItems());
  const wishlistCount = useWishlistStore((s) => s.totalItems());
  const hydrated = useHydrated();

  const roleCache = useRef<number | null>(null);

  const isCart = pathname === ROUTES.cart;
  const isWishlist = pathname === ROUTES.wishlist;

  useEffect(() => {
    startTransition(() => {
      setMobileOpen(false);
      setSearchOpen(false);
      setSearchQuery("");
    });
  }, [pathname]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, searchOpen]);

  useEffect(() => {
    roleCache.current = null;
  }, [user?.id]);

  const closeSearch = useCallback(() => {
    startTransition(() => {
      setSearchOpen(false);
      setSearchQuery("");
    });
  }, []);

  const openSearch = useCallback(() => {
    startTransition(() => {
      setMobileOpen(false);
      setSearchOpen(true);
    });
  }, []);

  const handleCartClick = useCallback(() => {
    if (!hydrated || cartCount === 0) {
      toast("Your bag is empty", {
        description: "Add some items to get started",
        style: {
          background: "#1a1a1a",
          color: "#fff",
          border: "none",
          fontSize: "12px",
          letterSpacing: "0.05em",
        },
      });
      return;
    }
    setCartDrawerOpen(true);
  }, [hydrated, cartCount]);

  const handleWishlistClick = useCallback(() => {
    if (!hydrated || wishlistCount === 0) {
      toast("Your wishlist is empty", {
        description: "Save items you love",
        style: {
          background: "#1a1a1a",
          color: "#fff",
          border: "none",
          fontSize: "12px",
          letterSpacing: "0.05em",
        },
      });
      return;
    }
    setWishlistDrawerOpen(true);
  }, [hydrated, wishlistCount]);

  const handleUserClick = useCallback(
    async (onBeforeNav?: () => void) => {
      onBeforeNav?.();
      if (!user) {
        router.push(ROUTES.login);
        return;
      }
      if (roleCache.current !== null) {
        const dest =
          roleCache.current === ROLES.ADMIN ? ROUTES.dashboard : ROUTES.profile;
        router.push(dest);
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
      const dest =
        roleCache.current === ROLES.ADMIN ? ROUTES.dashboard : ROUTES.profile;
      router.push(dest);
    },
    [user, router],
  );

  return (
    <>
      <div className="bg-[#1a1a1a] text-white text-center py-2 text-[10px] tracking-[0.1em] font-medium uppercase px-4">
        Free shipping on orders over ৳2,000 — Bangladesh wide
      </div>

      <nav
        role="navigation"
        aria-label="Main navigation"
        className={`sticky top-0 z-50 bg-white transition-shadow duration-300 border-b border-stone-200 ${
          scrolled ? "shadow-sm" : ""
        }`}
      >
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 h-14 md:h-16 flex items-center justify-between">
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
              style={{ width: "50px", height: "auto" }}
            />
          </Link>

          <ul className="hidden md:flex items-center gap-8 list-none">
            <MegaMenu menCategories={menCategories} />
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
                    className={`text-[14px] font-normal tracking-normal normal-case transition-colors relative group ${
                      isActive
                        ? "text-black"
                        : "text-stone-600 hover:text-black"
                    }`}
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
          </ul>

          <div className="flex items-center gap-1 md:gap-2 shrink-0">
            {/* Search */}
            <button
              onClick={searchOpen ? closeSearch : openSearch}
              className={actionBtnClass}
              aria-label={searchOpen ? "Close search" : "Open search"}
            >
              {searchOpen ? (
                <IconX size={22} stroke={1.5} />
              ) : (
                <IconSearch size={22} stroke={1.5} />
              )}
            </button>

            <div className="hidden md:block w-px h-4 bg-stone-200 mx-1" />

            {/* Wishlist */}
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
                <span className={badgeClass}>{formatCount(wishlistCount)}</span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={handleCartClick}
              className={`relative ${actionBtnClass} ${isCart ? "text-black" : ""}`}
              aria-label="Cart"
            >
              {isCart ? (
                <IconShoppingCartFilled size={22} />
              ) : (
                <IconShoppingCart size={22} stroke={1.5} />
              )}
              {hydrated && cartCount > 0 && (
                <span className={badgeClass}>{formatCount(cartCount)}</span>
              )}
            </button>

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
              className="md:hidden p-1.5 text-stone-600 hover:text-black transition-colors"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <IconX size={22} stroke={1.5} />
              ) : (
                <IconMenu2 size={22} stroke={1.5} />
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <SearchPanel
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onClose={closeSearch}
          />
        )}
      </nav>

      <MobileSidebar
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        menCategories={menCategories}
        navLinks={NAV_LINKS}
        user={user}
        loading={loading}
        onUserClick={handleUserClick}
      />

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
