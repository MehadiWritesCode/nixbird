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

import { useState, useEffect, useCallback } from "react";
import { Share2, Link, Check, MessageCircle } from "lucide-react";
import { IconBrandFacebook } from "@tabler/icons-react";

type Props = {
  title: string;
  price: number;
  slug: string;
  canonicalUrl?: string;
};

export default function ShareButton({ title, price, canonicalUrl }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false); // সবসময় false দিয়ে শুরু

  const [resolvedUrl] = useState<string>(
    () =>
      canonicalUrl ||
      (typeof window !== "undefined" ? window.location.href : ""),
  );

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const shareText = `Check out "${title}" at Nixbird — ৳${price.toLocaleString()}`;

  const copyToClipboard = useCallback(async (): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return true;
    } catch (err) {
      console.error("[ShareButton] Clipboard write failed:", err);
      return false;
    }
  }, [resolvedUrl]);

  const handleNativeShare = useCallback(async () => {
    if (!canNativeShare) {
      setOpen((prev) => !prev);
      return;
    }
    try {
      await navigator.share({ title, text: shareText, url: resolvedUrl });
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        console.error("[ShareButton] navigator.share failed:", err);
        setOpen(true);
      }
    }
  }, [canNativeShare, title, shareText, resolvedUrl]);

  const shareOptions = [
    {
      label: "Facebook",
      icon: <IconBrandFacebook className="w-4 h-4" />,
      color: "text-[#1877F2] hover:bg-[#1877F2]/10",
      sticky: false,
      action: () =>
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(resolvedUrl)}`,
          "_blank",
          "noopener,noreferrer",
        ),
    },
    {
      label: "Messenger",
      icon: <MessageCircle className="w-4 h-4" />,
      color: "text-[#0084FF] hover:bg-[#0084FF]/10",
      sticky: false,
      action: () =>
        window.open(
          `https://m.me/?link=${encodeURIComponent(resolvedUrl)}`,
          "_blank",
          "noopener,noreferrer",
        ),
    },
    {
      label: "X / Twitter",
      icon: (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.748l7.73-8.835L2.25 2.25h6.921l4.255 5.637L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
      color: "text-stone-800 hover:bg-stone-100",
      sticky: false,
      action: () =>
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(resolvedUrl)}`,
          "_blank",
          "noopener,noreferrer",
        ),
    },
    {
      label: "WhatsApp",
      icon: (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
          <path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.558 4.118 1.535 5.845L.057 23.886l6.196-1.448A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.817 9.817 0 01-5.002-1.366l-.359-.214-3.718.868.934-3.41-.234-.371A9.817 9.817 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z" />
        </svg>
      ),
      color: "text-[#25D366] hover:bg-[#25D366]/10",
      sticky: false,
      action: () =>
        window.open(
          `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${resolvedUrl}`)}`,
          "_blank",
          "noopener,noreferrer",
        ),
    },
    {
      label: "Instagram",
      icon: (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden
        >
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
        </svg>
      ),
      color: "text-[#E1306C] hover:bg-[#E1306C]/10",
      sticky: true,
      action: async () => {
        await copyToClipboard();
        window.open(
          "https://www.instagram.com/",
          "_blank",
          "noopener,noreferrer",
        );
      },
    },
    {
      label: copied ? "Copied!" : "Copy Link",
      icon: copied ? (
        <Check className="w-4 h-4" />
      ) : (
        <Link className="w-4 h-4" />
      ),
      color: copied
        ? "text-emerald-600 hover:bg-emerald-50"
        : "text-stone-500 hover:bg-stone-100",
      sticky: true,
      action: copyToClipboard,
    },
  ];

  return (
    <div className="relative">
      <button
        onClick={
          canNativeShare ? handleNativeShare : () => setOpen((prev) => !prev)
        }
        aria-expanded={!canNativeShare ? open : undefined}
        aria-haspopup={!canNativeShare ? "menu" : undefined}
        className={`flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase transition-colors border px-3 py-2 ${
          open
            ? "bg-stone-800 text-white border-stone-800"
            : "text-stone-600 hover:text-stone-900 border-stone-400 hover:border-stone-800 hover:bg-stone-50"
        }`}
      >
        <Share2 className="w-3.5 h-3.5" strokeWidth={1.5} />
        Share
      </button>

      {!canNativeShare && open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div
            role="menu"
            aria-label="Share options"
            className="absolute left-0 top-full mt-1 bg-white border border-stone-200 shadow-lg z-50 w-48 py-1"
          >
            {shareOptions.map((option) => (
              <button
                key={option.label}
                role="menuitem"
                onClick={async () => {
                  await option.action();
                  if (!option.sticky) setOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-[12px] tracking-wide transition-colors ${option.color}`}
              >
                {option.icon}
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
