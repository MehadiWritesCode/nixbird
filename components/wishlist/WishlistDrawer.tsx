"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X, ArrowRight, Heart } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useWishlistStore } from "@/store/wishlistStore";
import { useSwipeToClose } from "@/hooks/useSwipetoClose";
import DrawerTransition from "@/components/ui/reusableUI/DrawerTransition";

const CLOSE_ANIMATION_MS = 400;

type WishlistDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export default function WishlistDrawer({ open, onClose }: WishlistDrawerProps) {
  const router = useRouter();
  const { items, removeItem, totalItems } = useWishlistStore();

  // ── Responsive width ──────────────────────────────────────
  const [drawerWidth, setDrawerWidth] = useState(390);

  useEffect(() => {
    const updateWidth = () => {
      setDrawerWidth(window.innerWidth < 480 ? window.innerWidth : 390);
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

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

  return (
    <DrawerTransition
      open={open}
      onClose={onClose}
      side="right"
      width={drawerWidth}
      zIndex={50}
      animationDuration={CLOSE_ANIMATION_MS}
    >
      {({ handleClose }) => (
        <SwipeWrapper onClose={handleClose}>
          {/* ── Header ── */}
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
              onClick={handleClose}
              aria-label="Close wishlist"
              className="w-10 h-10 flex items-center justify-center text-black hover:bg-black/5 transition-all duration-150 rounded-sm"
            >
              <X size={20} strokeWidth={2} />
            </button>
          </div>

          {items.length === 0 ? (
            <EmptyState onClose={handleClose} />
          ) : (
            <>
              {/* ── Items list ── */}
              <div className="flex-1 overflow-y-auto overscroll-contain">
                <div className="divide-y divide-black/10">
                  {items.map((item) => {
                    const productHref = ROUTES.product(
                      item.department,
                      item.gender,
                      item.category,
                      item.slug,
                    );

                    return (
                      <div key={item.id} className="flex gap-4 px-6 py-4 group">
                        <Link
                          href={productHref}
                          onClick={handleClose}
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

                        <div className="flex-1 min-w-0 flex flex-col gap-1 pt-0.5">
                          <Link
                            href={productHref}
                            onClick={handleClose}
                            className="text-[13px] text-black hover:opacity-50 transition-opacity leading-snug line-clamp-2 font-medium"
                          >
                            {item.name}
                          </Link>
                          <span className="text-[14px] font-semibold text-black tabular-nums">
                            ৳{item.price.toLocaleString()}
                          </span>
                          <Link
                            href={productHref}
                            onClick={handleClose}
                            className="inline-flex items-center gap-1 mt-1 text-[10px] tracking-[0.15em] uppercase font-semibold text-black border-b border-black pb-[1px] hover:opacity-40 transition-opacity duration-150 w-fit"
                          >
                            View Product
                            <ArrowRight size={9} strokeWidth={2} />
                          </Link>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name} from wishlist`}
                          className="w-8 h-8 flex items-center justify-center text-black hover:bg-black/5 transition-all shrink-0 mt-0.5 rounded-sm"
                        >
                          <X size={16} strokeWidth={2} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── Footer ── */}
              <div className="px-6 pt-4 pb-6 border-t border-black/10 shrink-0">
                <button
                  onClick={goWishlist}
                  className="w-full bg-black hover:bg-black/85 active:scale-[0.99] text-white text-[11px] tracking-[0.2em] uppercase py-4 flex items-center justify-center gap-2 transition-all duration-150 font-semibold"
                >
                  View All Wishlist
                  <ArrowRight size={12} strokeWidth={2} />
                </button>
              </div>
            </>
          )}
        </SwipeWrapper>
      )}
    </DrawerTransition>
  );
}

// ─── Swipe wrapper ────────────────────────────────────────────────────────────
function SwipeWrapper({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  const drawerRef = useRef<HTMLDivElement>(null!);

  const { onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose({
    onClose,
    direction: "right",
    threshold: 90,
    drawerRef,
  });

  return (
    <div
      ref={drawerRef}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        minHeight: 0,
      }}
    >
      {children}
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState({ onClose }: { onClose: () => void }) {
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
        onClick={onClose}
        className="inline-flex items-center gap-2 text-[10.5px] tracking-[0.18em] uppercase text-white bg-black hover:bg-black/80 px-8 py-3.5 transition-colors duration-200 font-semibold"
      >
        Continue Shopping
        <ArrowRight size={11} strokeWidth={2} />
      </button>
    </div>
  );
}
