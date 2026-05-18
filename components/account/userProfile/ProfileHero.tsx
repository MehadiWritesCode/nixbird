import { Camera, Loader2, Shield } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { UserProfile, UserAddress } from "@/lib/queries/account";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import Image from "next/image";

interface ProfileHeroProps {
  user: SupabaseUser;
  profile: UserProfile | null;
  avatarUrl: string | null; // Passed from ProfileClient for optimistic updates
  addresses: UserAddress[];
  avatarUploading: boolean;
  onAvatarClick: () => void;
}

export function ProfileHero({
  user,
  profile,
  avatarUrl,
  addresses,
  avatarUploading,
  onAvatarClick,
}: ProfileHeroProps) {
  return (
    <div className="bg-white">
      <div className="max-w-5xl mx-auto px-6 lg:px-10 pt-8 lg:pt-12 pb-0">
        <div className="flex items-center gap-5 sm:gap-7 pb-8">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="relative w-[64px] h-[64px] lg:w-[76px] lg:h-[76px] bg-stone-100 overflow-hidden flex items-center justify-center">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt="Profile photo"
                  fill
                  className="object-cover"
                  sizes="76px"
                />
              ) : (
                <svg
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-full p-3"
                  aria-label="Default profile"
                >
                  <circle
                    cx="32"
                    cy="22"
                    r="10"
                    stroke="#a8a29e"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M10 56 C10 38 54 38 54 56"
                    stroke="#a8a29e"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
            <button
              onClick={onAvatarClick}
              disabled={avatarUploading}
              aria-label="Upload profile photo"
              className="absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-stone-900 flex items-center justify-center hover:bg-black transition-colors disabled:opacity-50"
            >
              {avatarUploading ? (
                <Loader2
                  className="w-2.5 h-2.5 text-white animate-spin"
                  strokeWidth={1.5}
                />
              ) : (
                <Camera className="w-2.5 h-2.5 text-white" strokeWidth={1.5} />
              )}
            </button>
          </div>

          {/* Name & email */}
          <div className="flex-1 min-w-0">
            <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1.5">
              Profile
            </p>
            <h1
              className="text-[28px] lg:text-[36px] font-light text-stone-900 tracking-wide leading-none"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              {profile?.full_name || "Welcome"}
            </h1>
            <div className="flex items-center gap-1.5 mt-1.5">
              <Shield
                className="w-3 h-3 text-emerald-500 shrink-0"
                strokeWidth={1.5}
              />
              <p className="text-[11px] text-stone-400 tracking-wide truncate">
                {user.email}
              </p>
            </div>
          </div>

          {/* Address count — desktop only */}
          <div className="hidden lg:flex items-baseline gap-6 pb-1">
            <div>
              <p
                className="text-[28px] font-light text-stone-900 leading-none"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                {addresses.length}
              </p>
              <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400 mt-1">
                Addresses
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0">
          <Link
            href={ROUTES.profile}
            className="mr-8 pb-4 text-[10px] tracking-[0.14em] uppercase text-stone-900 border-b-2 border-stone-900 font-semibold"
          >
            Profile
          </Link>
          <Link
            href={ROUTES.orders}
            className="mr-8 pb-4 text-[10px] tracking-[0.14em] uppercase text-stone-400 hover:text-stone-600 border-b-2 border-transparent transition-colors"
          >
            Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
