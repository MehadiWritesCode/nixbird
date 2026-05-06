'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Users,
  Tag,
  LogOut,
  ExternalLink,
} from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { useAuth } from '@/hooks/useAuth'
import Image from 'next/image'

const navItems = [
  {
    label: 'Dashboard',
    href: ROUTES.dashboard,
    icon: LayoutDashboard,
  },
  {
    label: 'Products',
    href: ROUTES.adminProducts,
    icon: ShoppingBag,
  },
  {
    label: 'Orders',
    href: ROUTES.adminOrders,
    icon: ClipboardList,
  },
  {
    label: 'Categories',
    href: ROUTES.adminCategories,
    icon: Tag,
  },
  {
    label: 'Users',
    href: ROUTES.adminUsers,
    icon: Users,
  },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const { user, signOut } = useAuth()

  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 bg-white border-r border-stone-200 flex flex-col">

      {/* Logo */}
      <div className="px-6 py-5 border-b border-stone-100">
        <Link
              href={ROUTES.home}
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
        <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400 mt-0.5">
          Admin Panel
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="flex flex-col gap-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              pathname === item.href ||
              (item.href !== ROUTES.dashboard && pathname.startsWith(item.href))

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 text-[12px] tracking-[0.08em] uppercase rounded-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-stone-800 text-white'
                      : 'text-stone-500 hover:text-stone-800 hover:bg-stone-50'
                  }`}
                >
                  <Icon
                    className="w-4 h-4 shrink-0"
                    strokeWidth={1.5}
                  />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-stone-100 flex flex-col gap-1">

        {/* View Store */}
        <Link
          href={ROUTES.home}
          target="_blank"
          className="flex items-center gap-3 px-3 py-2.5 text-[12px] tracking-[0.08em] uppercase text-stone-400 hover:text-stone-700 hover:bg-stone-50 rounded-sm transition-all duration-150"
        >
          <ExternalLink className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          View Store
        </Link>

        {/* User Info */}
        {user && (
          <div className="px-3 py-2.5 flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[11px] text-stone-600 truncate tracking-wide">
                {user.email}
              </p>
              <p className="text-[10px] text-stone-400 tracking-wide">
                Administrator
              </p>
            </div>
          </div>
        )}

        {/* Sign Out */}
        <button
          onClick={signOut}
          className="flex items-center gap-3 px-3 py-2.5 text-[12px] tracking-[0.08em] uppercase text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-sm transition-all duration-150 w-full text-left"
        >
          <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          Sign Out
        </button>
      </div>

    </aside>
  )
}
