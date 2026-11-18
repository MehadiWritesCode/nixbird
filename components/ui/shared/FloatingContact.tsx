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
import ChatWidget from "./ChatWidget";

import {
  BUTTON_SIZE,
  EDGE_MARGIN,
  DRAG_THRESHOLD,
  type Side,
  type InteractionMood,
  type Mood,
} from "../floating-contact/types";
import type { ProductContext } from "../floating-contact/types";

export type { ProductContext };
import {
  isMobile,
  getChatWidth,
  getChatHeight,
  getSnapX,
  getClampedY,
  buildWhatsAppUrl,
} from "../floating-contact/utils";
import { getRouteMood, usePageContext } from "../floating-contact/hooks";
import { Robot } from "../floating-contact/Robot";
import { AIChatIcon, WhatsAppIcon } from "../floating-contact/Icons";

// ─── Props ────────────────────────────────────────────────────────────────────

interface FloatingContactProps {
  product?: ProductContext;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function FloatingContact({ product }: FloatingContactProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [side, setSide] = useState<Side>("right");
  const [mounted, setMounted] = useState(false);
  const [anchorPos, setAnchorPos] = useState({ x: 0, y: 0 });
  const [interactionMood, setInteractionMood] = useState<InteractionMood>(null);
  const [interactionTimer, setInteractionTimer] = useState<ReturnType<
    typeof setTimeout
  > | null>(null);
  const [mobile, setMobile] = useState(false);

  const routeMood = getRouteMood(pathname);
  const activeMood: Mood = open ? "excited" : (interactionMood ?? routeMood);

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

  // ── Responsive ──────────────────────────────────────────────────
  useEffect(() => {
    const check = () => setMobile(isMobile());
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // ── Mood helpers ────────────────────────────────────────────────
  const triggerMood = useCallback(
    (mood: InteractionMood, duration = 2000) => {
      if (interactionTimer) clearTimeout(interactionTimer);
      setInteractionMood(mood);
      if (mood !== null && duration > 0) {
        const t = setTimeout(() => setInteractionMood(null), duration);
        setInteractionTimer(t);
      }
    },
    [interactionTimer],
  );

  const clearMood = useCallback(() => {
    if (interactionTimer) clearTimeout(interactionTimer);
    setInteractionMood(null);
  }, [interactionTimer]);

  // ── Mount & initial position ────────────────────────────────────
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

  // ── Re-snap on resize ───────────────────────────────────────────
  useEffect(() => {
    const onResize = () => {
      const snapX = getSnapX(side);
      const snapY = getClampedY(y.get());
      animate(x, snapX, { type: "spring", stiffness: 400, damping: 35 });
      animate(y, snapY, { type: "spring", stiffness: 400, damping: 35 });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [side, x, y]);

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

  // ── Global error/success events ─────────────────────────────────
  useEffect(() => {
    const onError = () => triggerMood("sorry", 3000);
    const onSuccess = () => clearMood();
    window.addEventListener("bot:error", onError);
    window.addEventListener("bot:success", onSuccess);
    return () => {
      window.removeEventListener("bot:error", onError);
      window.removeEventListener("bot:success", onSuccess);
    };
  }, [triggerMood, clearMood]);

  // ── Snap to edge ────────────────────────────────────────────────
  const snapToEdge = useCallback(
    (currentX: number, currentY: number) => {
      const mid = window.innerWidth / 2;
      const newSide: Side = currentX + BUTTON_SIZE / 2 < mid ? "left" : "right";
      setSide(newSide);
      animate(x, getSnapX(newSide), {
        type: "spring",
        stiffness: 400,
        damping: 35,
      });
      animate(y, getClampedY(currentY), {
        type: "spring",
        stiffness: 400,
        damping: 35,
      });
    },
    [x, y],
  );

  // ── Pointer handlers ────────────────────────────────────────────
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
      triggerMood("jump", 500);
      setTimeout(() => {
        setOpen((prev) => {
          const next = !prev;
          if (!next) clearMood();
          return next;
        });
      }, 300);
    }
  }, [x, y, snapToEdge, triggerMood, clearMood]);

  if (!mounted || pageContext.type === "hidden") return null;

  const isRight = side === "right";
  const isBottom = anchorPos.y > window.innerHeight / 2;

  // ── Chat widget positioning ──────────────────────────────────────
  const CHAT_WIDTH = getChatWidth();
  const CHAT_HEIGHT = getChatHeight();
  const GAP = 12;

  let chatLeft: number;
  let chatTop: number;

  if (mobile) {
    chatLeft = EDGE_MARGIN;
    chatTop = window.innerHeight - CHAT_HEIGHT - BUTTON_SIZE - GAP * 3;
  } else {
    chatLeft = isRight ? anchorPos.x - CHAT_WIDTH + BUTTON_SIZE : anchorPos.x;
    chatLeft = Math.max(
      EDGE_MARGIN,
      Math.min(chatLeft, window.innerWidth - CHAT_WIDTH - EDGE_MARGIN),
    );
    chatTop = isBottom
      ? anchorPos.y - CHAT_HEIGHT - GAP
      : anchorPos.y + BUTTON_SIZE + GAP;
    chatTop = Math.max(
      EDGE_MARGIN,
      Math.min(chatTop, window.innerHeight - CHAT_HEIGHT - EDGE_MARGIN),
    );
  }

  // ── Fan offsets ──────────────────────────────────────────────────
  const fanOffset = mobile
    ? {
        wa: { x: isRight ? -44 : 44, y: isBottom ? -20 : 20 },
        ai: { x: 0, y: isBottom ? -52 : 52 },
      }
    : {
        wa: { x: isRight ? -64 : 64, y: 0 },
        ai: { x: isRight ? -44 : 44, y: isBottom ? -44 : 44 },
      };

  const fanItems = [
    {
      key: "whatsapp",
      href: whatsappUrl,
      label: "WhatsApp",
      icon: <WhatsAppIcon />,
      offset: fanOffset.wa,
      delay: 0,
      isChat: false,
    },
    {
      key: "ai-chat",
      href: null,
      label: "AI Chat",
      icon: <AIChatIcon />,
      offset: fanOffset.ai,
      delay: 0.12,
      isChat: true,
    },
  ];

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

      {/* ── Draggable robot ── */}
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
          overflow: "visible",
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
                className="absolute top-1 left-1 z-[9] overflow-visible"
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
                    cursor-pointer transition-all duration-150 active:scale-95
                    ${
                      chatOpen
                        ? "bg-[#111] border-[#111] text-white"
                        : "bg-white border-[#e4e4e4] text-[#111] hover:bg-[#111] hover:border-[#111] hover:text-white"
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
                    bg-white border border-[#e4e4e4] text-[#111]
                    shadow-[0_4px_16px_rgba(0,0,0,0.10)]
                    transition-all duration-150
                    hover:bg-[#111] hover:border-[#111] hover:text-white active:scale-95
                  "
                  >
                    {item.icon}
                  </Link>
                )}
              </motion.div>
            ))}
        </AnimatePresence>

        {/* ── Robot toggle ── */}
        <motion.div
          aria-label={open ? "Close contact menu" : "Open contact menu"}
          whileTap={{ scale: 0.9 }}
          onMouseEnter={() => {
            if (!open && !mobile)
              triggerMood(Math.random() > 0.5 ? "shy" : "peek", 99999);
          }}
          onMouseLeave={() => {
            if (!open && !mobile) clearMood();
          }}
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "grab",
            zIndex: 10,
          }}
        >
          <motion.div
            animate={
              activeMood === "jump" ? { y: [0, -18, 0] } : { y: [0, -4, 0] }
            }
            transition={
              activeMood === "jump"
                ? { duration: 0.4, ease: "easeOut" }
                : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
            }
            style={{ position: "relative" }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMood}
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.82 }}
                transition={{ duration: 0.18 }}
              >
                <Robot mood={activeMood} />
              </motion.div>
            </AnimatePresence>

            {/* Close badge */}
            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -4,
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: "#1A1A1A",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 700,
                    pointerEvents: "none",
                    lineHeight: 1,
                  }}
                >
                  ×
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </motion.div>
    </>
  );
}

// ─── Event helpers ────────────────────────────────────────────────────────────

export const botError = () => window.dispatchEvent(new Event("bot:error"));
export const botSuccess = () => window.dispatchEvent(new Event("bot:success"));
