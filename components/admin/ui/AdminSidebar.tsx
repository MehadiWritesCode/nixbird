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
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Users,
  Tag,
  Ticket,
  LogOut,
  ExternalLink,
  Menu,
  X,
  MessageSquare,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/components/auth/hooks/useAuth";
import Image from "next/image";
import { useState } from "react";

const navItems = [
  { label: "Dashboard", href: ROUTES.dashboard, icon: LayoutDashboard },
  { label: "Products", href: ROUTES.adminProducts, icon: ShoppingBag },
  { label: "Orders", href: ROUTES.adminOrders, icon: ClipboardList },
  { label: "Categories", href: ROUTES.adminCategories, icon: Tag },
  { label: "Users", href: ROUTES.adminUsers, icon: Users },
  { label: "Coupons", href: ROUTES.adminCoupons, icon: Ticket },
  { label: "Reviews", href: ROUTES.adminReviews, icon: MessageSquare },
];

function SidebarContent({
  pathname,
  user,
  signOut,
  onClose,
}: {
  pathname: string;
  user: { email?: string | null } | null;
  signOut: () => void;
  onClose?: () => void;
}) {
  return (
    <aside className="w-60 h-full bg-white border-r border-stone-200 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-stone-100">
        <Link href={ROUTES.home} className="flex items-center">
          <Image
            src="/logo.png"
            alt="Nixbird"
            width={80}
            height={30}
            priority
            style={{ width: "80px", height: "auto" }}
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
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== ROUTES.dashboard &&
                pathname.startsWith(item.href));

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 text-[12px] tracking-[0.08em] uppercase rounded-sm transition-all duration-150
                    active:scale-95 active:opacity-80
                    ${
                      isActive
                        ? "bg-stone-800 text-white"
                        : "text-stone-500 hover:text-stone-800 hover:bg-stone-50 active:bg-stone-100"
                    }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-stone-100 flex flex-col gap-1">
        <Link
          href={ROUTES.home}
          target="_blank"
          className="flex items-center gap-3 px-3 py-2.5 text-[12px] tracking-[0.08em] uppercase text-stone-400 hover:text-stone-700 hover:bg-stone-50 active:bg-stone-100 active:scale-95 rounded-sm transition-all duration-150"
        >
          <ExternalLink className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          View Store
        </Link>

        {user && (
          <div className="px-3 py-2.5">
            <p className="text-[11px] text-stone-600 truncate tracking-wide">
              {user.email}
            </p>
            <p className="text-[10px] text-stone-400 tracking-wide">
              Administrator
            </p>
          </div>
        )}

        <button
          onClick={signOut}
          className="flex items-center justify-center gap-3 px-3 py-2.5 text-[12px] tracking-[0.08em] uppercase text-white hover:text-red-500 active:text-red-500 bg-black active:scale-95 rounded-sm transition-all duration-150 w-full "
        >
          <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden md:flex h-screen sticky top-0 shrink-0">
        <SidebarContent pathname={pathname} user={user} signOut={signOut} />
      </div>

      {/* Mobile: hamburger button */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-white border border-stone-200 active:scale-95 transition-all"
      >
        <Menu className="w-5 h-5 text-stone-700" strokeWidth={1.5} />
      </button>

      {/* Mobile: overlay drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Drawer */}
          <div className="relative w-60 h-full shadow-xl animate-slide-in">
            <SidebarContent
              pathname={pathname}
              user={user}
              signOut={signOut}
              onClose={() => setOpen(false)}
            />
            {/* Close button */}
            <button
              onClick={() => setOpen(false)}
              className="absolute top-4 right-3 p-1.5 rounded-sm hover:bg-stone-100 active:scale-95 transition-all"
            >
              <X className="w-4 h-4 text-stone-500" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
