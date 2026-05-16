"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { X, ArrowRight, Heart } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useWishlistStore } from "@/store/wishlistStore";

const CLOSE_ANIMATION_MS = 380;
const SWIPE_CLOSE_THRESHOLD = 90;

type WishlistDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export default function WishlistDrawer({ open, onClose }: WishlistDrawerProps) {
  const router = useRouter();
  const drawerRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const firstFocusableRef = useRef<HTMLButtonElement>(null);
  const lastFocusableRef = useRef<HTMLButtonElement>(null);

  const touchStartX = useRef<number>(0);
  const touchCurrentX = useRef<number>(0);
  const isDragging = useRef<boolean>(false);

  // ── Touch handlers ──────────────────────────────────────────────────────────
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchCurrentX.current = e.touches[0].clientX;
    isDragging.current = true;
    if (drawerRef.current) drawerRef.current.style.transition = "none";
    if (overlayRef.current) overlayRef.current.style.transition = "none";
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current) return;
    touchCurrentX.current = e.touches[0].clientX;
    const delta = Math.max(0, touchCurrentX.current - touchStartX.current);
    if (drawerRef.current)
      drawerRef.current.style.transform = `translateX(${delta}px)`;
    if (overlayRef.current)
      overlayRef.current.style.opacity = String(Math.max(0, 1 - delta / 300));
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const delta = touchCurrentX.current - touchStartX.current;
    const easing = `transform ${CLOSE_ANIMATION_MS}ms cubic-bezier(0.22,1,0.36,1)`;
    if (drawerRef.current) drawerRef.current.style.transition = easing;
    if (overlayRef.current)
      overlayRef.current.style.transition = `opacity ${CLOSE_ANIMATION_MS}ms ease`;

    if (delta > SWIPE_CLOSE_THRESHOLD) {
      onClose();
    } else {
      if (drawerRef.current)
        drawerRef.current.style.transform = "translateX(0)";
      if (overlayRef.current) overlayRef.current.style.opacity = "1";
    }
  }, [onClose]);

  // ── Reset inline styles when closed ────────────────────────────────────────
  useEffect(() => {
    if (!open) {
      const drawer = drawerRef.current;
      const overlay = overlayRef.current;
      const easing = `transform ${CLOSE_ANIMATION_MS}ms cubic-bezier(0.22,1,0.36,1)`;
      if (drawer) {
        drawer.style.transform = "";
        drawer.style.transition = easing;
      }
      if (overlay) {
        overlay.style.opacity = "";
        overlay.style.transition = `opacity ${CLOSE_ANIMATION_MS}ms ease`;
      }
    }
  }, [open]);

  // ── Body scroll lock ────────────────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // ── Keyboard: Escape + Tab focus trap ──────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    firstFocusableRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const first = firstFocusableRef.current;
        const last = lastFocusableRef.current;
        if (!first || !last) return;
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  // ── Wishlist store ──────────────────────────────────────────────────────────
  const { items, removeItem, totalItems } = useWishlistStore();

  // ── Navigation ──────────────────────────────────────────────────────────────
  const navigateAfterClose = useCallback(
    (route: string) => {
      onClose();
      setTimeout(() => router.push(route), CLOSE_ANIMATION_MS);
    },
    [onClose, router],
  );

  const goWishlist = useCallback(
    () => navigateAfterClose(ROUTES.wishlist),
    [navigateAfterClose],
  );

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Drawer */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Wishlist"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`fixed top-0 right-0 bottom-0 z-50 w-[390px] max-w-full bg-white flex flex-col shadow-2xl transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Swipe hint — mobile only */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden shrink-0">
          <div className="w-9 h-[3px] rounded-full bg-black/10" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-black/10 shrink-0">
          <h2
            className="text-[18px] font-normal text-black leading-none"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            Wishlist
            {totalItems() > 0 && (
              <span className="ml-2 text-[13px] text-black/40 font-normal">
                ({totalItems()})
              </span>
            )}
          </h2>
          <button
            ref={firstFocusableRef}
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-10 h-10 flex items-center justify-center text-black hover:bg-black/5 transition-all duration-150 rounded-sm"
          >
            <X size={20} strokeWidth={2} />
          </button>
        </div>

        {items.length === 0 ? (
          <EmptyState onClose={onClose} lastFocusableRef={lastFocusableRef} />
        ) : (
          <>
            {/* Items list */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div className="divide-y divide-black/10">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4 px-6 py-4 group">
                    {/* Product image */}
                    <Link
                      href={ROUTES.product(
                        item.gender,
                        item.category,
                        item.slug,
                      )}
                      onClick={onClose}
                      className="shrink-0"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <div className="relative w-[72px] h-[90px] bg-black/5 overflow-hidden">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt=""
                            fill
                            className="object-cover group-hover:scale-[1.04] transition-transform duration-500"
                            sizes="72px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[9px] uppercase text-black/40">
                            No image
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* Info */}
                    <div className="flex-1 min-w-0 flex flex-col gap-1 pt-0.5">
                      <Link
                        href={ROUTES.product(
                          item.gender,
                          item.category,
                          item.slug,
                        )}
                        onClick={onClose}
                        className="text-[13px] text-black hover:opacity-50 transition-opacity leading-snug line-clamp-2 font-medium"
                      >
                        {item.name}
                      </Link>

                      <span className="text-[14px] font-semibold text-black tabular-nums">
                        ৳{item.price.toLocaleString()}
                      </span>

                      <Link
                        href={ROUTES.product(
                          item.gender,
                          item.category,
                          item.slug,
                        )}
                        onClick={onClose}
                        className="inline-flex items-center gap-1 mt-1 text-[10px] tracking-[0.15em] uppercase font-semibold text-black border-b border-black pb-[1px] hover:opacity-40 transition-opacity duration-150 w-fit"
                      >
                        View Product
                        <ArrowRight size={9} strokeWidth={2} />
                      </Link>
                    </div>

                    {/* Remove button */}
                    <button
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      className="w-8 h-8 flex items-center justify-center text-black hover:bg-black/5 transition-all shrink-0 mt-0.5 rounded-sm"
                    >
                      <X size={16} strokeWidth={2} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pt-4 pb-6 border-t border-black/10 shrink-0 space-y-3">
              <button
                ref={lastFocusableRef}
                onClick={goWishlist}
                className="w-full bg-black hover:bg-black/85 active:scale-[0.99] text-white text-[11px] tracking-[0.2em] uppercase py-4 flex items-center justify-center gap-2 transition-all duration-150 font-semibold"
              >
                View All Wishlist
                <ArrowRight size={12} strokeWidth={2} />
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState({
  onClose,
  lastFocusableRef,
}: {
  onClose: () => void;
  lastFocusableRef: React.RefObject<HTMLButtonElement | null>;
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8 text-center">
      <div className="w-14 h-14 border border-black/15 flex items-center justify-center">
        <Heart size={20} strokeWidth={1} className="text-black" />
      </div>

      <div>
        <p
          className="text-[28px] font-normal text-black leading-tight mb-1"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          Wishlist is empty
        </p>
        <p className="text-[12px] text-black/60">Save items you love</p>
      </div>

      <button
        ref={lastFocusableRef}
        onClick={onClose}
        className="inline-flex items-center gap-2 text-[10.5px] tracking-[0.18em] uppercase text-white bg-black hover:bg-black/80 px-8 py-3.5 transition-all duration-200 font-semibold"
      >
        Continue Shopping
        <ArrowRight size={11} strokeWidth={2} />
      </button>
    </div>
  );
}
