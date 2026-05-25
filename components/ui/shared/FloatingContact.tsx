"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  motion,
  useMotionValue,
  animate,
  AnimatePresence,
} from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import type { CartItem } from "@/store/cartStore";

// ─── Config ───────────────────────────────────────────────────────────────────

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "8801724953889";
const MESSENGER_PAGE = "YOUR_PAGE";
const EMAIL_ADDRESS = "nixbird.fashion@gmail.com";

const BUTTON_SIZE = 52;
const EDGE_MARGIN = 16;
const DRAG_THRESHOLD = 6;

type Side = "left" | "right";

// ─── Types ────────────────────────────────────────────────────────────────────

type PageType =
  | "home"
  | "product"
  | "checkout"
  | "cart"
  | "wishlist"
  | "hidden"
  | "default";

export interface ProductContext {
  name: string;
  url: string;
  price?: number;
}

interface PageContext {
  type: PageType;
  product?: ProductContext;
}

// ─── Page context hook ────────────────────────────────────────────────────────

function usePageContext(productData?: ProductContext): PageContext {
  const pathname = usePathname();

  if (pathname === "/") return { type: "home" };
  if (pathname.includes("/checkout")) return { type: "checkout" };
  if (pathname.includes("/cart")) return { type: "cart" };
  if (pathname.includes("/wishlist")) return { type: "wishlist" };
  if (productData) return { type: "product", product: productData };

  // Product page detected by segment count: /dept/gender/cat/slug = 4 segments
  // Hide layout's generic button so ProductFloatingContact can take over
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length >= 4) return { type: "hidden" };

  return { type: "default" };
}

// ─── WhatsApp message generator ───────────────────────────────────────────────

function buildWhatsAppUrl(
  pageContext: PageContext,
  cartItems: CartItem[],
  cartTotal: number,
): string {
  let message = "";

  switch (pageContext.type) {
    case "home":
      message =
        "Hi Nixbird! 👋 I'd like to know more about your products and collections.";
      break;

    case "product":
      if (pageContext.product) {
        message =
          `Hi Nixbird! 👋 I'm interested in this product:\n\n` +
          `*${pageContext.product.name}*\n` +
          (pageContext.product.price
            ? `Price: ৳${pageContext.product.price.toLocaleString()}\n`
            : "") +
          `Link: ${pageContext.product.url}\n\n` +
          `Could you please give me more details?`;
      } else {
        message = "Hi Nixbird! 👋 I'd like to know more about this product.";
      }
      break;

    case "cart":
      if (cartItems.length > 0) {
        const itemLines = cartItems
          .map(
            (i: CartItem) =>
              `• ${i.name} (${i.size}, ${i.color}) x${i.quantity} = ৳${(
                i.price * i.quantity
              ).toLocaleString()}`,
          )
          .join("\n");
        message =
          `Hi Nixbird! 👋 I have some items in my cart and need help:\n\n` +
          `*My Cart:*\n${itemLines}\n\n` +
          `*Total: ৳${cartTotal.toLocaleString()}*\n\n` +
          `Could you assist me?`;
      } else {
        message = "Hi Nixbird! 👋 I need help with my cart. Can you assist me?";
      }
      break;

    case "checkout":
      if (cartItems.length > 0) {
        const itemLines = cartItems
          .map(
            (i: CartItem) =>
              `• ${i.name} (${i.size}, ${i.color}) x${i.quantity} = ৳${(
                i.price * i.quantity
              ).toLocaleString()}`,
          )
          .join("\n");
        message =
          `Hi Nixbird! 👋 I need help completing my order:\n\n` +
          `*Order Items:*\n${itemLines}\n\n` +
          `*Total: ৳${cartTotal.toLocaleString()}*\n\n` +
          `Please help me with the checkout process.`;
      } else {
        message =
          "Hi Nixbird! 👋 I need help completing my checkout. Can you assist me?";
      }
      break;

    case "wishlist":
      message =
        "Hi Nixbird! 👋 I have some items in my wishlist I'd like to ask about.";
      break;

    default:
      message = "Hi Nixbird! 👋 I need some help. Could you assist me?";
  }

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// ─── Snap helpers ─────────────────────────────────────────────────────────────

function getSnapX(side: Side) {
  return side === "right"
    ? window.innerWidth - BUTTON_SIZE - EDGE_MARGIN
    : EDGE_MARGIN;
}

function getClampedY(y: number) {
  return Math.min(
    Math.max(y, EDGE_MARGIN),
    window.innerHeight - BUTTON_SIZE - EDGE_MARGIN,
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface FloatingContactProps {
  product?: ProductContext;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function FloatingContact({ product }: FloatingContactProps) {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<Side>("right");
  const [mounted, setMounted] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, px: 0, py: 0 });
  const hasMoved = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const items = useCartStore((s) => s.items);
  const totalPrice = useCartStore((s) => s.totalPrice);

  const pageContext = usePageContext(product);
  const whatsappUrl = buildWhatsAppUrl(pageContext, items, totalPrice());

  useEffect(() => {
    x.set(window.innerWidth - BUTTON_SIZE - EDGE_MARGIN);
    y.set(window.innerHeight - BUTTON_SIZE - EDGE_MARGIN * 5);
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const snapToEdge = useCallback(
    (currentX: number, currentY: number) => {
      const mid = window.innerWidth / 2;
      const newSide: Side = currentX + BUTTON_SIZE / 2 < mid ? "left" : "right";
      const snapX = getSnapX(newSide);
      const snapY = getClampedY(currentY);

      setSide(newSide);
      animate(x, snapX, { type: "spring", stiffness: 400, damping: 35 });
      animate(y, snapY, { type: "spring", stiffness: 400, damping: 35 });
    },
    [x, y],
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      containerRef.current?.setPointerCapture(e.pointerId);
      isDragging.current = true;
      hasMoved.current = false;
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        px: x.get(),
        py: y.get(),
      };
    },
    [x, y],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      if (!hasMoved.current) {
        if (Math.sqrt(dx * dx + dy * dy) < DRAG_THRESHOLD) return;
        hasMoved.current = true;
        setOpen(false);
      }
      x.set(
        Math.min(
          Math.max(dragStart.current.px + dx, 0),
          window.innerWidth - BUTTON_SIZE,
        ),
      );
      y.set(
        Math.min(
          Math.max(dragStart.current.py + dy, 0),
          window.innerHeight - BUTTON_SIZE,
        ),
      );
    },
    [x, y],
  );

  const onPointerUp = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    if (hasMoved.current) {
      snapToEdge(x.get(), y.get());
    } else {
      setOpen((prev) => !prev);
    }
  }, [x, y, snapToEdge]);

  // ── Hide on product pages (ProductFloatingContact takes over) ──────────────
  if (!mounted || pageContext.type === "hidden") return null;

  const isRight = side === "right";
  const isBottom = y.get() > window.innerHeight / 2;

  const fanItems = [
    {
      href: whatsappUrl,
      label: "WhatsApp",
      icon: <WhatsAppIcon />,
      offset: { x: isRight ? -64 : 64, y: 0 },
      delay: 0,
    },
    {
      href: `https://m.me/${MESSENGER_PAGE}`,
      label: "Messenger",
      icon: <MessengerIcon />,
      offset: { x: isRight ? -44 : 44, y: isBottom ? -44 : 44 },
      delay: 0.04,
    },
    {
      href: `mailto:${EMAIL_ADDRESS}`,
      label: "Email",
      icon: <EmailIcon />,
      offset: { x: 0, y: isBottom ? -64 : 64 },
      delay: 0.08,
    },
  ];

  return (
    <motion.div
      ref={containerRef}
      style={{
        position: "fixed",
        left: x,
        top: y,
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
        zIndex: 9999,
        touchAction: "none",
        userSelect: "none",
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <AnimatePresence>
        {open &&
          fanItems.map((item) => (
            <motion.div
              key={item.label}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
              animate={{
                x: item.offset.x,
                y: item.offset.y,
                opacity: 1,
                scale: 1,
              }}
              exit={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 28,
                delay: item.delay,
              }}
              style={{
                position: "absolute",
                top: 4,
                left: 4,
                width: BUTTON_SIZE - 8,
                height: BUTTON_SIZE - 8,
                zIndex: 9,
              }}
            >
              <Link
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                onClick={(e) => e.stopPropagation()}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  background: "#fff",
                  border: "1px solid #e4e4e4",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.10)",
                  transition: "background 0.15s, border 0.15s, transform 0.15s",
                  pointerEvents: "auto",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget;
                  el.style.background = "#111";
                  el.style.border = "1px solid #111";
                  el.style.transform = "scale(1.08)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  el.style.background = "#fff";
                  el.style.border = "1px solid #e4e4e4";
                  el.style.transform = "scale(1)";
                }}
              >
                {item.icon}
              </Link>
            </motion.div>
          ))}
      </AnimatePresence>

      <motion.button
        aria-label={open ? "Close contact menu" : "Open contact menu"}
        whileTap={{ scale: 0.92 }}
        style={{
          position: "absolute",
          inset: 0,
          width: BUTTON_SIZE,
          height: BUTTON_SIZE,
          borderRadius: "50%",
          border: "none",
          background: "#fff",
          boxShadow: "0 2px 20px rgba(0,0,0,0.13), 0 1px 4px rgba(0,0,0,0.07)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "grab",
          outline: "none",
          zIndex: 10,
        }}
      >
        <motion.span
          animate={{
            opacity: open ? 0 : 1,
            rotate: open ? 90 : 0,
            scale: open ? 0.5 : 1,
          }}
          transition={{ duration: 0.18 }}
          style={{ position: "absolute", display: "flex" }}
        >
          <ChatIcon />
        </motion.span>
        <motion.span
          animate={{
            opacity: open ? 1 : 0,
            rotate: open ? 0 : -90,
            scale: open ? 1 : 0.5,
          }}
          transition={{ duration: 0.18 }}
          style={{ position: "absolute", display: "flex" }}
        >
          <CloseIcon />
        </motion.span>
      </motion.button>
    </motion.div>
  );
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ChatIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#111"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      <circle cx="9" cy="12" r="0.9" fill="#111" />
      <circle cx="12" cy="12" r="0.9" fill="#111" />
      <circle cx="15" cy="12" r="0.9" fill="#111" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#111"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#111">
      <path d="M20.52 3.48A11.93 11.93 0 0 0 12 0C5.37 0 0 5.37 0 12c0 2.11.55 4.17 1.59 5.98L0 24l6.19-1.62A11.94 11.94 0 0 0 12 24c6.63 0 12-5.37 12-12 0-3.2-1.25-6.21-3.48-8.52zM12 22c-1.85 0-3.66-.5-5.23-1.43l-.37-.22-3.87 1.01 1.04-3.76-.24-.39A9.94 9.94 0 0 1 2 12C2 6.48 6.48 2 12 2c2.67 0 5.18 1.04 7.07 2.93A9.93 9.93 0 0 1 22 12c0 5.52-4.48 10-10 10zm5.44-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.6-.91-2.19-.24-.57-.48-.5-.67-.5-.17 0-.37-.02-.57-.02s-.52.07-.8.37c-.27.3-1.04 1.01-1.04 2.47s1.06 2.87 1.21 3.07c.15.2 2.09 3.19 5.06 4.47.71.3 1.26.48 1.69.62.71.22 1.36.19 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z" />
    </svg>
  );
}

function MessengerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#111">
      <path d="M12 0C5.37 0 0 5.02 0 11.21c0 3.53 1.74 6.68 4.47 8.75V24l4.09-2.25c1.09.3 2.25.46 3.44.46 6.63 0 12-5.02 12-11.21S18.63 0 12 0zm1.19 15.1l-3.05-3.26-5.96 3.26L10.5 8.6l3.13 3.26L19.5 8.6l-6.31 6.5z" />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#111"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M2 7l10 7 10-7" />
    </svg>
  );
}
