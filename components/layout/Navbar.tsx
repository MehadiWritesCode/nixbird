'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ShoppingBag, Heart, User, Search, Menu, X } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  const cartCount = useCartStore((state) => state.totalItems())
  const wishlistCount = useWishlistStore((state) => state.totalItems())

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Search submit
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    router.push(`${ROUTES.search}?q=${encodeURIComponent(searchQuery.trim())}`)
    setSearchQuery('')
    setSearchOpen(false)
  }

  const navLinks = [
    { label: 'Men', href: ROUTES.men, active: true },
    { label: 'Women', href: ROUTES.women, active: false },
    { label: 'New Arrivals', href: ROUTES.men, active: true },
    { label: 'About', href: '/about', active: true },
  ]

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-black text-white text-center py-2 text-[11px] tracking-[0.12em] uppercase font-sans">
        Free shipping on orders over ৳2,000 — Bangladesh wide
      </div>

      {/* Navbar */}
      <nav
        className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${
          scrolled ? 'shadow-sm' : ''
        } border-b border-stone-200`}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between gap-6">

          {/* Logo */}
          <Link
            href={ROUTES.home}
            className="font-serif text-xl font-light tracking-[0.25em] uppercase text-black shrink-0"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Nixbird
          </Link>

          {/* Desktop Nav Links */}
          <ul className="hidden md:flex items-center gap-8 list-none">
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
                  <span className="text-[11px] tracking-[0.12em] uppercase text-stone-300 cursor-default">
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
          <div className="flex items-center gap-3 shrink-0">

            {/* Desktop Search */}
            <form
              onSubmit={handleSearch}
              className="hidden md:flex items-center gap-2 bg-stone-100 border border-transparent focus-within:border-stone-200 focus-within:bg-white rounded px-3 py-1.5 transition-all duration-200 w-40"
            >
              <Search className="w-3.5 h-3.5 text-stone-400 shrink-0" strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent outline-none text-[12px] text-black placeholder:text-stone-400 w-full tracking-wide"
              />
            </form>

            <div className="hidden md:block w-px h-4 bg-stone-200" />

            {/* Wishlist */}
            <Link
              href={ROUTES.wishlist}
              className="relative p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 bg-black text-white text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-medium">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href={ROUTES.cart}
              className="relative p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-black text-white text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-medium">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User */}
            <Link
              href={ROUTES.profile}
              className="p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </Link>

            {/* Mobile Search */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="md:hidden p-1.5 text-stone-500 hover:text-black transition-colors duration-200"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>

            {/* Hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-1.5 text-stone-600 hover:text-black transition-colors duration-200"
            >
              {mobileOpen
                ? <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
                : <Menu className="w-[18px] h-[18px]" strokeWidth={1.5} />
              }
            </button>

          </div>
        </div>

        {/* Mobile Search Bar */}
        {searchOpen && (
          <div className="md:hidden border-t border-stone-200 px-5 py-3">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <Search className="w-4 h-4 text-stone-400 shrink-0" strokeWidth={1.5} />
              <input
                autoFocus
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 outline-none text-sm text-black placeholder:text-stone-400 bg-transparent"
              />
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white">
            <div className="flex flex-col px-5 py-4 gap-0">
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
                      <span className="text-[12px] tracking-[0.1em] uppercase text-stone-300">
                        {link.label}
                      </span>
                      <span className="text-[8px] tracking-[0.08em] uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-sm">
                        Soon
                      </span>
                    </div>
                  )}
                  {i < navLinks.length - 1 && (
                    <div className="h-px bg-stone-100" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </nav>
    </>
  )
}
