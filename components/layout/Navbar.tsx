'use client'

import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ShoppingBag, Heart, User, Search, Menu, X } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import Image from 'next/image'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  const cartCount = useCartStore((state) => state.totalItems())
  const wishlistCount = useWishlistStore((state) => state.totalItems())

  // Scroll shadow effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Scroll lock when mobile menu or search is open
  useEffect(() => {
    const isLocked = mobileOpen || searchOpen
    document.body.style.overflow = isLocked ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen, searchOpen])

  // Close everything on browser back
  useEffect(() => {
    const handleRouteChange = () => {
      setMobileOpen(false)
      setSearchOpen(false)
      setSearchQuery('')
    }
    window.addEventListener('popstate', handleRouteChange)
    return () => window.removeEventListener('popstate', handleRouteChange)
  }, [])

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

  const toggleMenu = useCallback(() => {
    setMobileOpen((prev) => {
      if (!prev) setSearchOpen(false)
      return !prev
    })
  }, [])

  // Cap badge count at 9+
  const formatCount = (n: number) => (n > 9 ? '9+' : String(n))

  const navLinks = [
    { label: 'Men', href: ROUTES.men, active: true },
    { label: 'Women', href: ROUTES.women, active: false },
    { label: 'New Arrivals', href: ROUTES.men, active: true },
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
        {/* Main Bar */}
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 h-14 md:h-16 flex items-center justify-between">

          {/* MOBILE LEFT — Hamburger */}
          <button
            onClick={toggleMenu}
            className="md:hidden p-1.5 text-stone-600 hover:text-black transition-colors duration-200 w-9 flex justify-start"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen
              ? <X className="w-5 h-5" strokeWidth={1.5} />
              : <Menu className="w-5 h-5" strokeWidth={1.5} />
            }
          </button>

          {/* LOGO — absolute center on mobile, normal flow on desktop */}
          <Link
            href={ROUTES.home}
            className="absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0 md:left-auto shrink-0"
            aria-label="Nixbird home"
          >
            <Image
              src="/logo.png"
              alt="Nixbird"
              width={120}
              height={40}
              className="object-contain"
              priority
            />
          </Link>

          {/* DESKTOP Nav Links */}
          <ul className="hidden md:flex items-center gap-8 list-none" role="list">
            {navLinks.map((link) =>
              link.active ? (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[11px] tracking-[0.12em] uppercase text-stone-500 hover:text-black transition-colors duration-200 relative group"
                  >
                    {link.label}
                    <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-black group-hover:w-full transition-all duration-300" />
                  </Link>
                </li>
              ) : (
                <li key={link.label} className="flex items-center gap-1.5">
                  <span className="text-[11px] tracking-[0.12em] uppercase text-stone-300 cursor-default select-none">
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

            {/* Desktop Search */}
            <form
              onSubmit={handleSearch}
              role="search"
              className="hidden md:flex items-center gap-2 bg-stone-100 border border-transparent focus-within:border-stone-300 focus-within:bg-white rounded px-3 py-1.5 transition-all duration-200 w-40"
            >
              <Search className="w-3.5 h-3.5 text-stone-400 shrink-0" strokeWidth={1.5} />
              <input
                type="search"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent outline-none text-[12px] text-black placeholder:text-stone-400 w-full tracking-wide"
                aria-label="Search products"
              />
            </form>

            <div className="hidden md:block w-px h-4 bg-stone-200 mx-1" />

            {/* Mobile Search toggle — becomes X when open */}
            <button
              onClick={searchOpen ? closeSearch : openSearch}
              className="md:hidden p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
              aria-label={searchOpen ? 'Close search' : 'Open search'}
              aria-expanded={searchOpen}
            >
              {searchOpen
                ? <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
                : <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
              }
            </button>

            {/* Wishlist */}
            <Link
              href={ROUTES.wishlist}
              className="relative p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
              aria-label={`Wishlist${wishlistCount > 0 ? `, ${wishlistCount} items` : ''}`}
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {wishlistCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 bg-black text-white text-[8px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center font-medium leading-none"
                >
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
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 bg-black text-white text-[8px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center font-medium leading-none"
                >
                  {formatCount(cartCount)}
                </span>
              )}
            </Link>

            {/* User — desktop only */}
            <Link
              href={ROUTES.profile}
              className="hidden md:block p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
              aria-label="My account"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </Link>

          </div>
        </div>

        {/* Mobile Search Bar */}
        {searchOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3">
            <form onSubmit={handleSearch} role="search" className="flex items-center gap-2 bg-stone-100 rounded-lg px-3 py-2.5">
              <Search className="w-4 h-4 text-stone-400 shrink-0" strokeWidth={1.5} />
              <input
                autoFocus
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 outline-none text-sm text-black placeholder:text-stone-400 bg-transparent"
                aria-label="Search products"
              />
              {searchQuery && (
                <>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="p-0.5 text-stone-400 hover:text-stone-700 transition-colors"
                    aria-label="Clear text"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                  <div className="w-px h-4 bg-stone-300 shrink-0" />
                </>
              )}
              <button
                type="button"
                onClick={closeSearch}
                className="shrink-0 text-[11px] tracking-wide text-stone-500 hover:text-black transition-colors font-medium"
              >
                Cancel
              </button>
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="md:hidden border-t border-stone-200 bg-white"
          >
            <div className="flex flex-col px-5 py-2">
              {navLinks.map((link, i) => (
                <div key={link.label}>
                  {link.active ? (
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center py-4 text-[12px] tracking-[0.1em] uppercase text-stone-500 hover:text-black transition-colors"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <div className="flex items-center gap-2 py-4">
                      <span className="text-[12px] tracking-[0.1em] uppercase text-stone-300 select-none">
                        {link.label}
                      </span>
                      <span className="text-[8px] tracking-[0.08em] uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-sm">
                        Soon
                      </span>
                    </div>
                  )}
                  {i < navLinks.length - 1 && <div className="h-px bg-stone-100" />}
                </div>
              ))}

              <div className="h-px bg-stone-100" />
              <Link
                href={ROUTES.profile}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 py-4 text-[12px] tracking-[0.1em] uppercase text-stone-500 hover:text-black transition-colors"
              >
                <User className="w-4 h-4" strokeWidth={1.5} />
                Account
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Backdrop — tap outside to close menu or search */}
      {(mobileOpen || searchOpen) && (
        <div
          className="fixed inset-0 z-40 bg-black/20 md:hidden"
          onClick={() => { setMobileOpen(false); closeSearch() }}
          aria-hidden="true"
        />
      )}
    </>
  )
}
