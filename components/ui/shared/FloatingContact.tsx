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
import ChatWidget from "./ChatWidget";

// ─── Config ───────────────────────────────────────────────────────────────────

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "8801724953889";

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
          `*Total: ৳${cartTotal.toLocaleString()}*\n\nCould you assist me?`;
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
          `*Total: ৳${cartTotal.toLocaleString()}*\n\nPlease help me with the checkout process.`;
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
  const [chatOpen, setChatOpen] = useState(false);
  const [side, setSide] = useState<Side>("right");
  const [mounted, setMounted] = useState(false);

  const [anchorPos, setAnchorPos] = useState({ x: 0, y: 0 });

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
    const initX = window.innerWidth - BUTTON_SIZE - EDGE_MARGIN;
    const initY = window.innerHeight - BUTTON_SIZE - EDGE_MARGIN * 5;
    x.set(initX);
    y.set(initY);
    setAnchorPos({ x: initX, y: initY });
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const unsubX = x.on("change", (v) => setAnchorPos((p) => ({ ...p, x: v })));
    const unsubY = y.on("change", (v) => setAnchorPos((p) => ({ ...p, y: v })));
    return () => {
      unsubX();
      unsubY();
    };
  }, [x, y]);

  useEffect(() => {
    if (!open) setChatOpen(false);
  }, [open]);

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
        setChatOpen(false);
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

  if (!mounted || pageContext.type === "hidden") return null;

  const isRight = side === "right";
  const isBottom = anchorPos.y > window.innerHeight / 2;

  // ── Fan items ─────────────────────────────────────────────────────────────
  const fanItems = [
    {
      key: "whatsapp",
      href: whatsappUrl,
      label: "WhatsApp",
      icon: <WhatsAppIcon />,
      offset: { x: isRight ? -64 : 64, y: 0 },
      delay: 0,
      isChat: false,
    },
    {
      key: "ai-chat",
      href: null,
      label: "AI Chat",
      icon: <AIChatIcon />,
      offset: { x: isRight ? -44 : 44, y: isBottom ? -44 : 44 },
      delay: 0.12,
      isChat: true,
    },
  ];

  // ── ChatWidget position ───────────────────────────────────────────────────
  const CHAT_WIDTH = 340;
  const CHAT_HEIGHT = 520;
  const GAP = 12;

  let chatLeft: number;
  if (isRight) {
    chatLeft = anchorPos.x - CHAT_WIDTH + BUTTON_SIZE;
  } else {
    chatLeft = anchorPos.x;
  }
  chatLeft = Math.max(
    EDGE_MARGIN,
    Math.min(chatLeft, window.innerWidth - CHAT_WIDTH - EDGE_MARGIN),
  );

  let chatTop: number;
  if (isBottom) {
    chatTop = anchorPos.y - CHAT_HEIGHT - GAP;
  } else {
    chatTop = anchorPos.y + BUTTON_SIZE + GAP;
  }
  chatTop = Math.max(
    EDGE_MARGIN,
    Math.min(chatTop, window.innerHeight - CHAT_HEIGHT - EDGE_MARGIN),
  );

  return (
    <>
      {/* ── ChatWidget ── */}
      <AnimatePresence>
        {chatOpen && (
          <ChatWidget
            onClose={() => {
              setChatOpen(false);
              setOpen(false);
            }}
            fixedTop={chatTop}
            fixedLeft={chatLeft}
          />
        )}
      </AnimatePresence>

      {/* ── Draggable button container ── */}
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
          // ── Hide floating button when chat is open ──
          opacity: chatOpen ? 0 : 1,
          pointerEvents: chatOpen ? "none" : "auto",
          transition: "opacity 0.2s ease",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {/* Fan buttons */}
        <AnimatePresence>
          {open &&
            fanItems.map((item) => (
              <motion.div
                key={item.key}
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
                className="absolute top-1 left-1 z-[9]"
                style={{ width: BUTTON_SIZE - 8, height: BUTTON_SIZE - 8 }}
              >
                {item.isChat ? (
                  <button
                    aria-label="AI Chat"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setChatOpen((prev) => !prev);
                    }}
                    className={`
                      flex items-center justify-center w-full h-full rounded-full
                      border shadow-[0_4px_16px_rgba(0,0,0,0.10)]
                      cursor-pointer transition-all duration-150
                      hover:scale-105
                      ${
                        chatOpen
                          ? "bg-[#111] border-[#111]"
                          : "bg-white border-[#e4e4e4] hover:bg-[#111] hover:border-[#111]"
                      }
                    `}
                  >
                    <AIChatIcon inverted={chatOpen} />
                  </button>
                ) : (
                  <Link
                    href={item.href!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    className="
                      flex items-center justify-center w-full h-full rounded-full
                      bg-white border border-[#e4e4e4]
                      shadow-[0_4px_16px_rgba(0,0,0,0.10)]
                      transition-all duration-150
                      hover:bg-[#111] hover:border-[#111] hover:scale-105
                    "
                  >
                    {item.icon}
                  </Link>
                )}
              </motion.div>
            ))}
        </AnimatePresence>

        {/* Main toggle button */}
        <motion.button
          aria-label={open ? "Close contact menu" : "Open contact menu"}
          whileTap={{ scale: 0.92 }}
          className="
            absolute inset-0 rounded-full border-none bg-white
            shadow-[0_2px_20px_rgba(0,0,0,0.13),0_1px_4px_rgba(0,0,0,0.07)]
            flex items-center justify-center cursor-grab outline-none z-10
          "
          style={{ width: BUTTON_SIZE, height: BUTTON_SIZE }}
        >
          <motion.span
            animate={{
              opacity: open ? 0 : 1,
              rotate: open ? 90 : 0,
              scale: open ? 0.5 : 1,
            }}
            transition={{ duration: 0.18 }}
            className="absolute flex"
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
            className="absolute flex"
          >
            <CloseIcon />
          </motion.span>
        </motion.button>
      </motion.div>
    </>
  );
}

// ─── Icons ────────────────────────────────────────────────────────────────────

// Main floating button icon — clean chat bubble (user instantly understands "chat/help")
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
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

// Fan button icon for AI Chat — sparkle, invertible
function AIChatIcon({ inverted = false }: { inverted?: boolean }) {
  const fill = inverted ? "#fff" : "#111";
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      {/* Large sparkle */}
      <path
        d="M9 2l1.2 4.8L15 8l-4.8 1.2L9 14 7.8 9.2 3 8l4.8-1.2z"
        fill={fill}
      />
      {/* Small sparkle — top right */}
      <path
        d="M18.5 2l.7 2.8 2.8.7-2.8.7-.7 2.8-.7-2.8-2.8-.7 2.8-.7z"
        fill={fill}
        opacity="0.55"
      />
      {/* Tiny sparkle — bottom right */}
      <path
        d="M19 15l.5 1.8 1.8.5-1.8.5-.5 1.8-.5-1.8-1.8-.5 1.8-.5z"
        fill={fill}
        opacity="0.35"
      />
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
