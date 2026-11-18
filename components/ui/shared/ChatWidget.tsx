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

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatWidgetProps {
  onClose: () => void;
  fixedTop: number;
  fixedLeft: number;
}

// ─── Configuration (move to .env later) ───────────────────────────────────
const CONFIG = {
  WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "01724953889",
  COMPANY_NAME: "NIXBIRD",
  MAX_MESSAGE_LENGTH: 5000,
  MAX_LOCAL_STORAGE_MB: 1,
  MESSAGE_RETRY_DELAY: 1000,
  MESSAGE_TIMEOUT: 10000,
};

const QUICK_REPLIES = [
  "Browse Products",
  "Track Order",
  "Size Guide",
  "Delivery Information",
];

const EDGE_MARGIN = 12;

const welcomeMsg: Message = {
  id: "welcome",
  role: "assistant",
  content: "Hi! I'm Nix, Nixbird's AI Assistant. How can I help you today?",
  timestamp: new Date(),
};

// ─── Utility Functions ─────────────────────────────────────────────────────

/**
 * Sanitize user input to prevent XSS
 */
function sanitizeInput(text: string): string {
  return text
    .trim()
    .slice(0, CONFIG.MAX_MESSAGE_LENGTH)
    .replace(/<[^>]*>/g, "") // Remove HTML tags
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, ""); // Remove event handlers
}

/**
 * Escape HTML entities to prevent XSS in display
 */
function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}

/**
 * Check if localStorage data exceeds size limit
 */
function checkAndTrimLocalStorage(): void {
  try {
    const data = localStorage.getItem("nix_chat");
    if (!data) return;

    const sizeInBytes = new Blob([data]).size;
    const sizeInMB = sizeInBytes / (1024 * 1024);

    if (sizeInMB > CONFIG.MAX_LOCAL_STORAGE_MB) {
      const parsed = JSON.parse(data);
      // Keep only last 50 messages
      const trimmed = parsed.slice(-50);
      localStorage.setItem("nix_chat", JSON.stringify(trimmed));
    }
  } catch (err) {
    console.error("[Chat Widget] localStorage check failed:", err);
  }
}

/**
 * Detect if error is rate limiting (429)
 */
function isRateLimitError(status: number): boolean {
  return status === 429;
}

function TypingIndicator() {
  return (
    <div
      className="flex items-center gap-[5px] px-4 py-3"
      role="status"
      aria-label="Loading"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-[#999] block"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex mb-[10px] items-end gap-2 ${
        isUser ? "justify-end" : "justify-start"
      }`}
      role="article"
      aria-label={`${isUser ? "Your" : "Assistant"} message`}
    >
      {!isUser && (
        <div
          className="w-[26px] h-[26px] rounded-full bg-[#111] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
      )}
      <div
        className={`
          max-w-[72%] px-[14px] py-[10px] text-[13px] leading-relaxed tracking-[0.01em]
          whitespace-pre-wrap break-words
          ${
            isUser
              ? "bg-[#111] text-white rounded-[16px_16px_3px_16px]"
              : "bg-[#f5f5f5] text-[#111] rounded-[16px_16px_16px_3px]"
          }
        `}
      >
        {message.content}
      </div>
    </motion.div>
  );
}

export default function ChatWidget({
  onClose,
  fixedTop,
  fixedLeft,
}: ChatWidgetProps) {
  const [messages, setMessages] = useState<Message[]>(() => {
    if (typeof window === "undefined") return [welcomeMsg];
    checkAndTrimLocalStorage();
    const saved = localStorage.getItem("nix_chat");
    return saved ? JSON.parse(saved) : [welcomeMsg];
  });

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(
    () => messages.length <= 1,
  );
  const [awaitingOrderId, setAwaitingOrderId] = useState(false);
  const [awaitingSizeInfo, setAwaitingSizeInfo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [rateLimitRetryAfter, setRateLimitRetryAfter] = useState<number | null>(
    null,
  );
  const [pendingRetryMessage, setPendingRetryMessage] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (messages.length > 1) {
      try {
        localStorage.setItem("nix_chat", JSON.stringify(messages));
        checkAndTrimLocalStorage();
      } catch (err) {
        console.error("[Chat Widget] Failed to save messages:", err);
      }
    }
  }, [messages]);

  const clearChat = () => {
    try {
      localStorage.removeItem("nix_chat");
    } catch (err) {
      console.error("[Chat Widget] Failed to clear localStorage:", err);
    }
    setMessages([welcomeMsg]);
    setShowQuickReplies(true);
    setAwaitingOrderId(false);
    setAwaitingSizeInfo(false);
    setError(null);
    setRetryCount(0);
    setRateLimitRetryAfter(null);
    setPendingRetryMessage(null);
  };

  const [vpHeight, setVpHeight] = useState(600);
  const [vpOffsetTop, setVpOffsetTop] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [innerWidth, setInnerWidth] = useState(400);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const updateDimensions = () => {
      const vv = window.visualViewport;
      setVpHeight(vv?.height ?? window.innerHeight);
      setVpOffsetTop(vv?.offsetTop ?? 0);
      setIsMobile(window.innerWidth < 480);
      setInnerWidth(window.innerWidth);
    };

    updateDimensions();

    const vv = window.visualViewport;
    vv?.addEventListener("resize", updateDimensions);
    vv?.addEventListener("scroll", updateDimensions);
    window.addEventListener("resize", updateDimensions);

    return () => {
      vv?.removeEventListener("resize", updateDimensions);
      vv?.removeEventListener("scroll", updateDimensions);
      window.removeEventListener("resize", updateDimensions);
    };
  }, []);

  const WIDGET_WIDTH = isMobile ? innerWidth - EDGE_MARGIN * 2 : 360;
  const WIDGET_HEIGHT = isMobile ? vpHeight - EDGE_MARGIN * 2 : 580;

  const computedTop = isMobile
    ? vpOffsetTop + EDGE_MARGIN
    : Math.max(
        EDGE_MARGIN,
        Math.min(fixedTop, vpHeight - WIDGET_HEIGHT - EDGE_MARGIN),
      );

  const computedLeft = Math.max(
    EDGE_MARGIN,
    Math.min(fixedLeft, innerWidth - WIDGET_WIDTH - EDGE_MARGIN),
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 200);
  }, []);

  // ── Placeholder text based on current awaiting state ─────────────────────
  const inputPlaceholder = awaitingOrderId
    ? "Enter your Order ID..."
    : awaitingSizeInfo
      ? "e.g. 175cm, 70kg, regular fit..."
      : "Ask ...";

  // ── Retry Effect ───────────────────────────────────────────────────────
  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = sanitizeInput(text);

      // Validation
      if (!trimmed) {
        setError("Message cannot be empty");
        return;
      }

      if (trimmed.length > CONFIG.MAX_MESSAGE_LENGTH) {
        setError(`Message exceeds ${CONFIG.MAX_MESSAGE_LENGTH} characters`);
        return;
      }

      if (isLoading) return;

      setError(null);
      setShowQuickReplies(false);
      setInput("");

      const userMsg: Message = {
        id: Date.now().toString(),
        role: "user",
        content: trimmed,
        timestamp: new Date(),
      };

      const apiMessages = [...messages, userMsg]
        .filter((m) => m.id !== "welcome")
        .map(({ role, content }) => ({ role, content }));

      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);
      abortRef.current?.abort();
      abortRef.current = new AbortController();

      // Timeout handler
      const timeoutId = setTimeout(() => {
        abortRef.current?.abort();
      }, CONFIG.MESSAGE_TIMEOUT);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: apiMessages,
            awaitingOrderId,
            awaitingSizeInfo,
          }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));

          // Handle rate limiting
          if (isRateLimitError(res.status)) {
            const retryAfter = res.headers.get("Retry-After");
            const retryAfterSeconds = retryAfter ? parseInt(retryAfter) : 60;
            setRateLimitRetryAfter(retryAfterSeconds);

            setMessages((prev) => [
              ...prev,
              {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: `Please wait ${retryAfterSeconds} second${retryAfterSeconds > 1 ? "s" : ""} before sending another message. You've exceeded the message limit.`,
                timestamp: new Date(),
              },
            ]);
            setRetryCount(0);
            return;
          }

          throw new Error(errorData?.error || `API error: ${res.status}`);
        }

        const data = await res.json();

        // Validate API response
        if (!data.reply || typeof data.reply !== "string") {
          throw new Error("Invalid response from server");
        }

        setAwaitingOrderId(data.awaitingOrderId ?? false);
        setAwaitingSizeInfo(data.awaitingSizeInfo ?? false);
        setRetryCount(0);

        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: escapeHtml(data.reply),
            timestamp: new Date(),
          },
        ]);
      } catch (err: unknown) {
        clearTimeout(timeoutId);

        if (err instanceof Error && err.name === "AbortError") {
          setMessages((prev) => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: "Request timeout. Please try again.",
              timestamp: new Date(),
            },
          ]);
          return;
        }

        const errorMessage =
          err instanceof Error ? err.message : "Unknown error occurred";
        console.error("[Chat Widget] Error:", errorMessage);

        setAwaitingOrderId(false);
        setAwaitingSizeInfo(false);

        //  Fixed: Use state instead of direct function call
        if (retryCount < 2) {
          setRetryCount(retryCount + 1);
          setError(`Retrying... (Attempt ${retryCount + 1}/2)`);
          setPendingRetryMessage(text); // Trigger retry effect
        } else {
          setError(null);
          setMessages((prev) => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: `Sorry, I'm experiencing connection issues. Please try again or contact us on WhatsApp (${CONFIG.WHATSAPP_NUMBER}).`,
              timestamp: new Date(),
            },
          ]);
          setRetryCount(0);
        }
      } finally {
        clearTimeout(timeoutId);
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [isLoading, awaitingOrderId, awaitingSizeInfo, messages, retryCount],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 12 }}
      transition={{ type: "spring", stiffness: 360, damping: 30 }}
      className="fixed flex flex-col overflow-hidden bg-white border border-[#e8e8e8] shadow-[0_4px_32px_rgba(0,0,0,0.12),0_1px_6px_rgba(0,0,0,0.06)] z-[10000] font-[Geist,Inter,sans-serif]"
      style={{
        top: computedTop,
        left: computedLeft,
        width: WIDGET_WIDTH,
        height: WIDGET_HEIGHT,
      }}
      role="complementary"
      aria-label="Chat widget"
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="px-[18px] py-4 bg-[#0a0a0a] flex items-center justify-between shrink-0 border-b border-[#1a1a1a]">
        <div className="flex items-center gap-[11px]">
          <div className="w-[38px] h-[38px] rounded-full bg-white flex items-center justify-center shrink-0">
            <Image
              src="/logo.png"
              alt={`${CONFIG.COMPANY_NAME} logo`}
              width={38}
              height={38}
              className="rounded-full object-cover"
              priority
            />
          </div>
          <div>
            <p className="text-white font-semibold text-[13.5px] m-0 tracking-[0.02em]">
              Nix
            </p>
            <p className="text-[#666] text-[11px] m-0 flex items-center gap-[5px] tracking-[0.03em]">
              <span
                className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"
                aria-hidden="true"
              />
              {CONFIG.COMPANY_NAME} ASSISTANT
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu((v) => !v)}
              aria-label="Menu"
              aria-expanded={showMenu}
              className="
                bg-transparent border border-[#2a2a2a] rounded-full w-[30px] h-[30px]
                flex items-center justify-center cursor-pointer text-stone-400
                transition-all duration-150 hover:border-white hover:text-white
              "
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <circle cx="5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="19" cy="12" r="2" />
              </svg>
            </button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 top-[36px] w-[160px] bg-[#111] border border-[#2a2a2a] shadow-[0_8px_24px_rgba(0,0,0,0.4)] z-50 overflow-hidden"
                  style={{ borderRadius: "10px" }}
                  role="menu"
                >
                  <button
                    onClick={() => {
                      clearChat();
                      setShowMenu(false);
                    }}
                    className="
                      w-full px-4 py-[10px] text-left text-[12.5px] text-[#ccc]
                      flex items-center gap-[10px] cursor-pointer bg-transparent border-none
                      font-[inherit] tracking-[0.02em]
                      hover:bg-[#1e1e1e] hover:text-white transition-colors duration-100
                    "
                    role="menuitem"
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v6M14 11v6" />
                      <path d="M9 6V4h6v2" />
                    </svg>
                    Clear Chat
                  </button>

                  <div
                    className="h-[1px] bg-[#2a2a2a] mx-3"
                    aria-hidden="true"
                  />

                  <Link
                    href={`https://wa.me/${CONFIG.WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowMenu(false)}
                    className="
                      w-full px-4 py-[10px] text-left text-[12.5px] text-[#ccc]
                      flex items-center gap-[10px] cursor-pointer no-underline
                      font-[inherit] tracking-[0.02em]
                      hover:bg-[#1e1e1e] hover:text-white transition-colors duration-100
                    "
                    role="menuitem"
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                    </svg>
                    Contact Us
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={onClose}
            aria-label="Close chat"
            className="
              bg-transparent border border-[#2a2a2a] rounded-full w-[30px] h-[30px]
              flex items-center justify-center cursor-pointer text-stone-300
              transition-all duration-150 hover:border-white hover:text-white
            "
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Messages ────────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-[14px] pt-4 pb-2 flex flex-col [scrollbar-width:none]">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start mb-2"
          >
            <div className="bg-[#f5f5f5] rounded-[16px_16px_16px_3px]">
              <TypingIndicator />
            </div>
          </motion.div>
        )}

        {/* ── Error Display ────────────────────────────────────────────────── */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[11px] text-[#d32f2f] bg-[#ffebee] px-3 py-2 rounded-lg mb-2"
            role="alert"
          >
            {error}
          </motion.div>
        )}

        {/* ── Rate Limit Warning ────────────────────────────────────────────── */}
        {rateLimitRetryAfter && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[11px] text-[#f57c00] bg-[#fff3e0] px-3 py-2 rounded-lg mb-2"
            role="alert"
          >
            Please wait {rateLimitRetryAfter} second
            {rateLimitRetryAfter > 1 ? "s" : ""} before sending another message
          </motion.div>
        )}

        <AnimatePresence>
          {showQuickReplies && !isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-wrap gap-[6px] py-[6px] pb-[10px]"
              role="group"
              aria-label="Quick replies"
            >
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr}
                  onClick={() => sendMessage(qr)}
                  className="
                    px-3 py-[5px] rounded-[20px] border border-[#e0e0e0]
                    bg-white text-[11.5px] text-[#444] cursor-pointer
                    tracking-[0.02em] font-[inherit]
                    transition-all duration-150
                    hover:bg-[#111] hover:text-white hover:border-[#111]
                  "
                >
                  {qr}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* ── Input ────────────────────────────────────────────────────────────── */}
      <div className="px-[14px] pt-[10px] pb-[14px] border-t border-[#f0f0f0] flex gap-2 items-center shrink-0 bg-white">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={inputPlaceholder}
          disabled={isLoading || rateLimitRetryAfter !== null}
          maxLength={CONFIG.MAX_MESSAGE_LENGTH}
          aria-label="Message input"
          className="
            flex-1 px-[14px] py-[10px] border border-[#e4e4e4] bg-[#f8f8f8]
            text-[13px] text-[#111] outline-none font-[inherit]
            tracking-[0.01em] transition-[border-color] duration-150
            focus:border-[#111] disabled:opacity-60
          "
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || isLoading || rateLimitRetryAfter !== null}
          aria-label="Send message"
          className={`
            w-[38px] h-[38px] border-none flex items-center justify-center
            shrink-0 transition-all duration-150 hover:scale-105
            ${
              input.trim() && !isLoading && !rateLimitRetryAfter
                ? "bg-[#111] cursor-pointer"
                : "bg-[#ebebeb] cursor-not-allowed"
            }
          `}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke={
              input.trim() && !isLoading && !rateLimitRetryAfter
                ? "#fff"
                : "#bbb"
            }
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}
