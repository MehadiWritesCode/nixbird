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

import { Camera, Loader2, Shield } from "lucide-react";
import { UserProfile, UserAddress, UserOrder } from "@/lib/queries/account";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import Image from "next/image";

export type Tab = "profile" | "orders" | "coupons";

interface ProfileHeroProps {
  user: SupabaseUser;
  profile: UserProfile | null;
  avatarUrl: string | null;
  addresses: UserAddress[];
  orders: UserOrder[];
  avatarUploading: boolean;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  onAvatarClick: () => void;
  onAddressClick: () => void;
}

const TABS: { key: Tab; label: string }[] = [
  { key: "profile", label: "Profile" },
  { key: "orders", label: "Orders" },
  { key: "coupons", label: "Coupons" },
];

export function ProfileHero({
  user,
  profile,
  avatarUrl,
  addresses,
  orders,
  avatarUploading,
  activeTab,
  onTabChange,
  onAvatarClick,
  onAddressClick,
}: ProfileHeroProps) {
  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="bg-white">
      <div className="max-w-5xl mx-auto px-6 lg:px-10">
        {/* ── Hero ── */}
        <div className="pt-10 lg:pt-16 pb-10 lg:pb-14 flex flex-col sm:flex-row sm:items-end gap-8 sm:gap-12">
          {/* Mobile: avatar + stats side by side | Desktop: avatar alone */}
          <div className="flex items-start justify-between sm:contents">
            {/* Avatar */}
            <div className="relative self-start shrink-0">
              <div className="relative w-20 h-20 lg:w-24 lg:h-24 bg-stone-100 overflow-hidden">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt="Profile photo"
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                ) : (
                  <svg
                    viewBox="0 0 64 64"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full p-4"
                  >
                    <circle
                      cx="32"
                      cy="22"
                      r="10"
                      stroke="#d6d3d1"
                      strokeWidth="2"
                    />
                    <path
                      d="M10 58 C10 40 54 40 54 58"
                      stroke="#d6d3d1"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>
              <button
                onClick={onAvatarClick}
                disabled={avatarUploading}
                aria-label="Change photo"
                className="absolute -bottom-2 -right-2 w-7 h-7 bg-stone-900 hover:bg-black flex items-center justify-center transition-colors disabled:opacity-40"
              >
                {avatarUploading ? (
                  <Loader2
                    className="w-3 h-3 text-white animate-spin"
                    strokeWidth={1.5}
                  />
                ) : (
                  <Camera className="w-3 h-3 text-white" strokeWidth={1.5} />
                )}
              </button>
            </div>

            {/* Stats — mobile: right of avatar, vertical */}
            <div className="flex flex-col gap-4 items-end sm:hidden">
              <button onClick={onAddressClick} className="group text-right">
                <p
                  className="text-[28px] font-light text-stone-900 leading-none group-hover:text-stone-600 transition-colors"
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  {addresses.length}
                </p>
                <p className="text-[10px] tracking-[0.1em] uppercase text-black mt-1">
                  Addresses
                </p>
              </button>

              <button
                onClick={() => onTabChange("orders")}
                className="group text-right"
              >
                <p
                  className="text-[28px] font-light text-stone-900 leading-none group-hover:text-stone-600 transition-colors"
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  {orders.length}
                </p>
                <p className="text-[10px] tracking-[0.1em] uppercase text-black mt-1">
                  Orders
                </p>
              </button>
            </div>
          </div>

          {/* Identity */}
          <div className="flex-1 min-w-0">
            {memberSince && (
              <p className="text-[10px] tracking-[0.22em] uppercase text-stone-400 mb-3">
                Member since {memberSince}
              </p>
            )}
            <h1
              className="text-[32px] sm:text-[40px] lg:text-[52px] font-light text-stone-900 leading-none tracking-wide mb-3 truncate"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              {profile?.full_name || "Welcome"}
            </h1>
            <div className="flex items-center gap-2">
              <Shield
                className="w-3 h-3 text-emerald-500 shrink-0"
                strokeWidth={1.5}
              />
              <span className="text-[12px] text-stone-400 tracking-wide truncate">
                {user.email}
              </span>
            </div>
          </div>

          {/* Stats — desktop only */}
          <div className="hidden sm:flex sm:flex-col gap-4 sm:items-end shrink-0">
            <button
              onClick={onAddressClick}
              className="group text-left sm:text-right"
            >
              <p
                className="text-[28px] lg:text-[34px] font-light text-stone-900 leading-none group-hover:text-stone-600 transition-colors"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                {addresses.length}
              </p>
              <p className="text-[10px] tracking-[0.1em] uppercase text-black mt-1">
                Addresses
              </p>
            </button>

            <button
              onClick={() => onTabChange("orders")}
              className="group text-left sm:text-right"
            >
              <p
                className="text-[28px] lg:text-[34px] font-light text-stone-900 leading-none group-hover:text-stone-600 transition-colors"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                {orders.length}
              </p>
              <p className="text-[10px] tracking-[0.1em] uppercase text-black mt-1">
                Orders
              </p>
            </button>
          </div>
        </div>

        {/* ── Tab bar ── */}
        <div className="flex border-t border-stone-100">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => onTabChange(key)}
              className={`relative mr-10 py-4 text-[10px] tracking-[0.18em] uppercase transition-colors duration-200 ${
                activeTab === key
                  ? "text-stone-900 font-semibold"
                  : "text-stone-400 hover:text-stone-600"
              }`}
            >
              {label}
              {activeTab === key && (
                <span className="absolute bottom-0 left-0 right-0 h-px bg-stone-900" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
