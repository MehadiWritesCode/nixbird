'use client'

import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import {
  ShoppingBag,
  Heart,
  User,
  Search,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import { Category } from '@/lib/queries/categories'
import Image from 'next/image'

type NavbarProps = {
  menCategories: Category[]
}

const formatCount = (n: number) => (n > 9 ? '9+' : String(n))

export default function Navbar({ menCategories }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [megaMenuOpen, setMegaMenuOpen] = useState(false)
  const [menAccordionOpen, setMenAccordionOpen] = useState(false)

  const { user, loading, signOut } = useAuth()
  const router = useRouter()

  const cartCount = useCartStore((state) => state.totalItems())
  const wishlistCount = useWishlistStore((state) => state.totalItems())

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen || searchOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen, searchOpen])

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      if (!searchQuery.trim()) return
      router.push(`${ROUTES.search}?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setSearchOpen(false)
    },
    [searchQuery, router]
  )

  const closeSearch = useCallback(() => {
    setSearchOpen(false)
    setSearchQuery('')
  }, [])

  const openSearch = useCallback(() => {
    setMobileOpen(false)
    setSearchOpen(true)
  }, [])

  const toggleMobileMenu = useCallback(() => {
    setMobileOpen((prev) => {
      if (!prev) setSearchOpen(false)
      return !prev
    })
  }, [])

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false)
    setMenAccordionOpen(false)
  }, [])

  const navLinks = [
    { label: 'Women', href: ROUTES.women, active: false },
    { label: 'New Arrivals', href: `${ROUTES.men}#new-arrivals`, active: true },
    { label: 'About', href: '/about', active: true },
  ]

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-black text-white text-center py-2 text-[10px] tracking-[0.12em] uppercase font-sans px-4">
        Free shipping on orders over ৳2,000 — Bangladesh wide
      </div>

      {/* Navbar */}
      <nav
        role="navigation"
        aria-label="Main navigation"
        className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${
          scrolled ? 'shadow-sm' : ''
        } border-b border-stone-200`}
      >
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 h-14 md:h-16 flex items-center justify-between">

          {/* MOBILE — Hamburger */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-1.5 text-stone-600 hover:text-black transition-colors duration-200 w-9 flex justify-start"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen
              ? <X className="w-5 h-5" strokeWidth={1.5} />
              : <Menu className="w-5 h-5" strokeWidth={1.5} />
            }
          </button>

          {/* LOGO */}
          <Link
            href={ROUTES.home}
            className="absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0 shrink-0"
            aria-label="Nixbird home"
          >
            <Image
              src="/logo.png"
              alt="Nixbird"
              width={120}
              height={40}
              className="object-contain"
              style={{ width: 'auto', height: 'auto' }}
              priority
            />
          </Link>

          {/* DESKTOP Nav */}
          <ul className="hidden md:flex items-center gap-8 list-none">

            {/* Men — Mega Menu */}
            <li
              className="relative h-16 flex items-center"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onMouseLeave={() => setMegaMenuOpen(false)}
            >
              <button
                className="flex items-center gap-1 text-[11px] tracking-[0.12em] uppercase text-black hover:text-gray-800 transition-colors duration-200 relative group"
                aria-haspopup="true"
                aria-expanded={megaMenuOpen}
              >
                Men
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-200 ${megaMenuOpen ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-black group-hover:w-full transition-all duration-300" />
              </button>

              <div
                className={`absolute top-full left-1/2 -translate-x-1/2 bg-white border border-stone-200 border-t-2 border-t-black min-w-[480px] p-6 shadow-lg grid grid-cols-3 gap-6 z-[51] transition-all duration-200 ${
                  megaMenuOpen
                    ? 'opacity-100 visible translate-y-0'
                    : 'opacity-0 invisible -translate-y-1 pointer-events-none'
                }`}
                role="menu"
              >
                {/* Col 1 */}
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-black font-medium mb-4">
                    Shop by Category
                  </p>
                  <ul className="flex flex-col gap-2">
                    <li>
                      <Link
                        href={ROUTES.men}
                        className="text-[13px] text-stone-600 hover:text-black transition-colors font-medium"
                        role="menuitem"
                      >
                        All Men&apos;s
                      </Link>
                    </li>
                    {menCategories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          href={ROUTES.category('men', cat.slug)}
                          className="text-[13px] text-stone-500 hover:text-black transition-colors"
                          role="menuitem"
                        >
                          {cat.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Col 2 */}
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-black font-medium mb-4">
                    Collections
                  </p>
                  <ul className="flex flex-col gap-2">
                    <li>
                      <Link
                        href={`${ROUTES.men}#new-arrivals`}
                        className="text-[13px] text-black hover:text-black transition-colors"
                        role="menuitem"
                      >
                        New Arrivals
                      </Link>
                    </li>
                    <li>
                      <Link
                        href={ROUTES.men}
                        className="text-[13px] text-stone-500 hover:text-black transition-colors"
                        role="menuitem"
                      >
                        Best Sellers
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Col 3 */}
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-stone-400 font-medium mb-4">
                    Featured
                  </p>
                  <div className="bg-[#f5f0e8] p-4 flex flex-col justify-end min-h-[120px] relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#ede7db] to-[#d4c9b8]" />
                    <div className="relative z-10">
                      <p className="text-[9px] tracking-[0.15em] uppercase text-[#c4a882] mb-1">
                        New Drop
                      </p>
                      <p
                        className="text-[18px] font-light text-black"
                        style={{ fontFamily: 'var(--font-cormorant)' }}
                      >
                        Oversized Tee
                      </p>
                      <p className="text-[11px] text-stone-500">From ৳850</p>
                    </div>
                  </div>
                </div>
              </div>
            </li>

            {/* Other Links */}
            {navLinks.map((link) =>
              link.active ? (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[11px] tracking-[0.12em] uppercase text-black hover:text-black transition-colors duration-200 relative group"
                  >
                    {link.label}
                    <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-black group-hover:w-full transition-all duration-300" />
                  </Link>
                </li>
              ) : (
                <li key={link.label} className="flex items-center gap-1.5">
                  <span className="text-[11px] tracking-[0.12em] uppercase text-black cursor-default select-none">
                    {link.label}
                  </span>
                  <span className="text-[8px] tracking-[0.08em] uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-sm">
                    Soon
                  </span>
                </li>
              )
            )}
          </ul>

          {/* Actions */}
          <div className="flex items-center gap-1 md:gap-2 shrink-0">

            {/* Search */}
            <button
              onClick={searchOpen ? closeSearch : openSearch}
              className="p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
              aria-label={searchOpen ? 'Close search' : 'Open search'}
            >
              {searchOpen
                ? <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
                : <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
              }
            </button>

            <div className="hidden md:block w-px h-4 bg-stone-200 mx-1" />

            {/* Wishlist */}
            <Link
              href={ROUTES.wishlist}
              className="relative p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
              aria-label={`Wishlist${wishlistCount > 0 ? `, ${wishlistCount} items` : ''}`}
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-black text-white text-[8px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center font-medium leading-none">
                  {formatCount(wishlistCount)}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href={ROUTES.cart}
              className="relative p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
              aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ''}`}
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-black text-white text-[8px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center font-medium leading-none">
                  {formatCount(cartCount)}
                </span>
              )}
            </Link>

            {/* User — Desktop */}
            {loading ? (
              <div className="hidden md:block p-1.5">
                <User className="w-[18px] h-[18px] text-stone-300" strokeWidth={1.5} />
              </div>
            ) : user ? (
              <div className="relative group hidden md:block">
                <button className="p-1.5 text-stone-500 hover:text-black transition-colors duration-200">
                  <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </button>
                <div className="absolute right-0 top-full mt-1 bg-white border border-stone-200 shadow-lg w-44 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[51]">
                  <Link
                    href={ROUTES.profile}
                    className="block px-4 py-3 text-[12px] text-stone-600 hover:text-black hover:bg-stone-50 tracking-wide transition-colors"
                  >
                    My Profile
                  </Link>
                  <Link
                    href={ROUTES.orders}
                    className="block px-4 py-3 text-[12px] text-stone-600 hover:text-black hover:bg-stone-50 tracking-wide transition-colors"
                  >
                    My Orders
                  </Link>
                  <div className="border-t border-stone-100" />
                  <button
                    onClick={signOut}
                    className="w-full text-left px-4 py-3 text-[12px] text-stone-600 hover:text-black hover:bg-stone-50 tracking-wide transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Link
                href={ROUTES.login}
                className="hidden md:block p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
                aria-label="My account"
              >
                <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
              </Link>
            )}

          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white">
            <div className="flex flex-col px-5 py-2">

              {/* Men Accordion */}
              <div>
                <button
                  onClick={() => setMenAccordionOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between py-4 text-[12px] tracking-[0.1em] uppercase text-stone-500 hover:text-black transition-colors"
                  aria-expanded={menAccordionOpen}
                >
                  Men
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${menAccordionOpen ? 'rotate-180' : ''}`}
                    strokeWidth={1.5}
                  />
                </button>

                {menAccordionOpen && (
                  <div className="pb-2 pl-3 flex flex-col gap-3">
                    <Link
                      href={ROUTES.men}
                      onClick={closeMobileMenu}
                      className="text-[12px] tracking-wide text-stone-500 hover:text-black transition-colors"
                    >
                      All Men&apos;s
                    </Link>
                    {menCategories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={ROUTES.category('men', cat.slug)}
                        onClick={closeMobileMenu}
                        className="text-[12px] tracking-wide text-stone-500 hover:text-black transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="h-px bg-stone-100" />

              {/* Other Links */}
              {navLinks.map((link, i) => (
                <div key={link.label}>
                  {link.active ? (
                    <Link
                      href={link.href}
                      onClick={closeMobileMenu}
                      className="flex items-center py-4 text-[12px] tracking-[0.1em] uppercase text-stone-500 hover:text-black transition-colors"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <div className="flex items-center gap-2 py-4">
                      <span className="text-[12px] tracking-[0.1em] uppercase text-stone-300 select-none">
                        {link.label}
                      </span>
                      <span className="text-[8px] uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-sm">
                        Soon
                      </span>
                    </div>
                  )}
                  {i < navLinks.length - 1 && <div className="h-px bg-stone-100" />}
                </div>
              ))}

              <div className="h-px bg-stone-100" />

              {/* Mobile User */}
              {loading ? (
                <div className="flex items-center gap-3 py-4">
                  <User className="w-4 h-4 text-stone-300" strokeWidth={1.5} />
                  <span className="text-[12px] tracking-[0.1em] uppercase text-stone-300">
                    Account
                  </span>
                </div>
              ) : user ? (
                <>
                  <Link
                    href={ROUTES.profile}
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 py-4 text-[12px] tracking-[0.1em] uppercase text-stone-500 hover:text-black transition-colors"
                  >
                    <User className="w-4 h-4" strokeWidth={1.5} />
                    My Profile
                  </Link>
                  <div className="h-px bg-stone-100" />
                  <Link
                    href={ROUTES.orders}
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 py-4 text-[12px] tracking-[0.1em] uppercase text-stone-500 hover:text-black transition-colors"
                  >
                    My Orders
                  </Link>
                  <div className="h-px bg-stone-100" />
                  <button
                    onClick={() => { signOut(); closeMobileMenu() }}
                    className="flex items-center gap-3 py-4 text-[12px] tracking-[0.1em] uppercase text-stone-500 hover:text-black transition-colors w-full text-left"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href={ROUTES.login}
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 py-4 text-[12px] tracking-[0.1em] uppercase text-stone-500 hover:text-black transition-colors"
                >
                  <User className="w-4 h-4" strokeWidth={1.5} />
                  Login
                </Link>
              )}

            </div>
          </div>
        )}

        {/* Search Panel */}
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
                  className="flex-1 outline-none text-[13px] text-stone-600 placeholder:text-stone-300 bg-transparent tracking-[0.08em] font-light"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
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

      {/* Backdrop */}
      {(mobileOpen || searchOpen) && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={() => {
            setMobileOpen(false)
            setMenAccordionOpen(false)
            closeSearch()
          }}
          aria-hidden="true"
        />
      )}
    </>
  )
}
