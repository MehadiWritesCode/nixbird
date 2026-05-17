"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { X, Minus, Plus, ArrowRight, ShoppingBag } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useCartStore } from "@/store/cartStore";
import { useSwipeToClose } from "@/hooks/useSwipetoClose";

const CLOSE_ANIMATION_MS = 480;
const OPEN_ANIMATION_MS = 520;

function isValidCssColor(color: string): boolean {
  if (typeof window === "undefined") return false;
  return CSS.supports("color", color);
}

type CartDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const router = useRouter();
  const drawerRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const firstFocusableRef = useRef<HTMLButtonElement>(null);
  const lastFocusableRef = useRef<HTMLButtonElement>(null);

  // mounted controls whether the drawer is in the DOM at all (for exit animation)
  const [mounted, setMounted] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [itemsVisible, setItemsVisible] = useState(false);

  const { onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose({
    onClose,
    direction: "right",
    threshold: 90,
    drawerRef,
    overlayRef,
  });

  // Open sequence: mount → next frame trigger animateIn → stagger items
  useEffect(() => {
    if (open) {
      setMounted(true);
      setItemsVisible(false);
      // Double rAF ensures the browser has painted the initial (off-screen) state
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setAnimateIn(true);
          // Items stagger starts slightly after drawer begins sliding
          setTimeout(() => setItemsVisible(true), 160);
        });
      });
    } else {
      setAnimateIn(false);
      setItemsVisible(false);
      // Unmount after exit animation finishes
      const t = setTimeout(() => setMounted(false), CLOSE_ANIMATION_MS);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Body scroll lock
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Reset inline styles (swipe gesture leaves inline transforms)
  useEffect(() => {
    if (!open) {
      const drawer = drawerRef.current;
      const overlay = overlayRef.current;
      if (drawer) {
        drawer.style.transform = "";
        drawer.style.transition = "";
      }
      if (overlay) {
        overlay.style.opacity = "";
        overlay.style.transition = "";
      }
    }
  }, [open]);

  // Keyboard: Escape + Tab focus trap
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

  const {
    items,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    totalItems,
    totalPrice,
  } = useCartStore();

  const subtotal = totalPrice();
  const total = subtotal;

  const navigateAfterClose = useCallback(
    (route: string) => {
      onClose();
      setTimeout(() => router.push(route), CLOSE_ANIMATION_MS);
    },
    [onClose, router],
  );

  const goCheckout = useCallback(
    () => navigateAfterClose(ROUTES.checkout),
    [navigateAfterClose],
  );
  const goFullCart = useCallback(
    () => navigateAfterClose(ROUTES.cart),
    [navigateAfterClose],
  );

  if (!mounted) return null;

  return (
    <>
      {/* ── Overlay ── */}
      <div
        ref={overlayRef}
        onClick={onClose}
        aria-hidden="true"
        style={{
          transition: `opacity ${animateIn ? OPEN_ANIMATION_MS : CLOSE_ANIMATION_MS}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
        }}
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] ${
          animateIn
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* ── Drawer ── */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{
          transition: `transform ${
            animateIn ? OPEN_ANIMATION_MS : CLOSE_ANIMATION_MS
          }ms cubic-bezier(0.22, 1, 0.36, 1)`,
          willChange: "transform",
        }}
        className={`fixed top-0 right-0 bottom-0 z-50 w-[390px] max-w-full bg-white flex flex-col shadow-2xl ${
          animateIn ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Swipe hint — mobile only */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden shrink-0">
          <div className="w-9 h-[3px] rounded-full bg-black/10" />
        </div>

        {/* ── Header ── */}
        <div
          style={{
            transition: `opacity ${OPEN_ANIMATION_MS}ms ease, transform ${OPEN_ANIMATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
            transitionDelay: animateIn ? "80ms" : "0ms",
          }}
          className={`flex items-center justify-between px-6 py-3 border-b border-black/10 shrink-0 ${
            animateIn ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
          }`}
        >
          <h2
            className="text-[18px] font-normal text-black leading-none"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            Shopping Bag
          </h2>
          <button
            ref={firstFocusableRef}
            onClick={onClose}
            aria-label="Close cart"
            className="w-10 h-10 flex items-center justify-center text-black hover:bg-black/5 transition-all duration-150 rounded-sm"
          >
            <X size={20} strokeWidth={2} />
          </button>
        </div>

        {items.length === 0 ? (
          <EmptyState
            onClose={onClose}
            lastFocusableRef={lastFocusableRef}
            visible={itemsVisible}
          />
        ) : (
          <>
            {/* ── Items list ── */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div className="divide-y divide-black/10">
                {items.map((item, index) => {
                  const atMax =
                    item.maxQty != null ? item.quantity >= item.maxQty : false;
                  const swatchColor = isValidCssColor(item.color)
                    ? item.color
                    : undefined;

                  const staggerDelay = itemsVisible
                    ? `${100 + index * 55}ms`
                    : "0ms";

                  return (
                    <div
                      key={`${item.id}-${item.size}-${item.color}`}
                      style={{
                        transition: `opacity 420ms ease, transform 420ms cubic-bezier(0.22, 1, 0.36, 1)`,
                        transitionDelay: staggerDelay,
                      }}
                      className={`flex gap-4 px-6 py-4 group ${
                        itemsVisible
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 translate-y-4"
                      }`}
                    >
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

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] text-black/70">
                            {item.size}
                          </span>
                          <span className="text-black/25 select-none">·</span>
                          <span className="flex items-center gap-1 text-[11px] text-black/70">
                            {swatchColor ? (
                              <span
                                className="w-2 h-2 rounded-full border border-black/20 shrink-0"
                                style={{ backgroundColor: swatchColor }}
                                aria-hidden="true"
                              />
                            ) : (
                              <span
                                className="w-2 h-2 rounded-full bg-black/15 border border-black/20 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span className="capitalize">{item.color}</span>
                          </span>
                        </div>

                        <span className="text-[14px] font-semibold text-black tabular-nums">
                          ৳{(item.price * item.quantity).toLocaleString()}
                        </span>

                        <div className="flex items-center gap-2.5 mt-1">
                          <div
                            className="inline-flex items-center border border-black/20"
                            role="group"
                            aria-label={`Quantity for ${item.name}`}
                          >
                            <button
                              onClick={() =>
                                decreaseQuantity(item.id, item.size, item.color)
                              }
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="w-7 h-7 flex items-center justify-center text-black hover:bg-black/5 transition-all"
                            >
                              <Minus size={9} strokeWidth={2} />
                            </button>
                            <span
                              className="w-8 text-center text-[12px] text-black font-semibold border-x border-black/20 leading-7 tabular-nums select-none"
                              aria-live="polite"
                              aria-label={`Quantity: ${item.quantity}`}
                            >
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                increaseQuantity(item.id, item.size, item.color)
                              }
                              disabled={atMax}
                              aria-label={`Increase quantity of ${item.name}`}
                              aria-disabled={atMax}
                              className={`w-7 h-7 flex items-center justify-center transition-all ${
                                atMax
                                  ? "text-black/20 cursor-not-allowed"
                                  : "text-black hover:bg-black/5"
                              }`}
                            >
                              <Plus size={9} strokeWidth={2} />
                            </button>
                          </div>
                          {atMax && (
                            <span
                              className="text-[9.5px] text-black uppercase font-medium tracking-wider"
                              role="status"
                            >
                              Max
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          removeItem(item.id, item.size, item.color)
                        }
                        aria-label={`Remove ${item.name} from cart`}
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
            <div
              style={{
                transition: `opacity 400ms ease, transform 400ms cubic-bezier(0.22, 1, 0.36, 1)`,
                transitionDelay: itemsVisible
                  ? `${100 + items.length * 55}ms`
                  : "0ms",
              }}
              className={`px-6 pt-4 pb-6 border-t border-black/10 shrink-0 space-y-3 ${
                itemsVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span className="text-[12px] text-black">
                  Total ({totalItems()} {totalItems() === 1 ? "item" : "items"})
                </span>
                <span
                  className="text-[28px] font-normal text-black tabular-nums leading-none"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                >
                  ৳{total.toLocaleString()}
                </span>
              </div>

              <button
                onClick={goCheckout}
                className="w-full bg-black hover:bg-black/85 active:scale-[0.99] text-white text-[11px] tracking-[0.2em] uppercase py-4 flex items-center justify-center gap-2 transition-all duration-150 font-semibold mt-1"
              >
                Checkout
                <ArrowRight size={12} strokeWidth={2} />
              </button>

              <button
                ref={lastFocusableRef}
                onClick={goFullCart}
                className="w-full border border-black/20 hover:border-black text-black text-[10px] tracking-[0.16em] uppercase py-3 transition-all duration-200 font-medium"
              >
                View Full Cart
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

function EmptyState({
  onClose,
  lastFocusableRef,
  visible,
}: {
  onClose: () => void;
  lastFocusableRef: React.RefObject<HTMLButtonElement | null>;
  visible: boolean;
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8 text-center">
      <div
        style={{
          transition:
            "opacity 500ms ease, transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
          transitionDelay: visible ? "100ms" : "0ms",
        }}
        className={`w-14 h-14 border border-black/15 flex items-center justify-center ${
          visible ? "opacity-100 scale-100" : "opacity-0 scale-90"
        }`}
      >
        <ShoppingBag size={20} strokeWidth={1} className="text-black" />
      </div>
      <div
        style={{
          transition:
            "opacity 500ms ease, transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
          transitionDelay: visible ? "180ms" : "0ms",
        }}
        className={
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
        }
      >
        <p
          className="text-[28px] font-normal text-black leading-tight mb-1"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          Bag is empty
        </p>
        <p className="text-[12px] text-black/60">Add something you love</p>
      </div>
      <button
        ref={lastFocusableRef}
        onClick={onClose}
        style={{
          transition:
            "opacity 500ms ease, transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
          transitionDelay: visible ? "260ms" : "0ms",
        }}
        className={`inline-flex items-center gap-2 text-[10.5px] tracking-[0.18em] uppercase text-white bg-black hover:bg-black/80 px-8 py-3.5 transition-colors duration-200 font-semibold ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
        }`}
      >
        Continue Shopping
        <ArrowRight size={11} strokeWidth={2} />
      </button>
    </div>
  );
}
