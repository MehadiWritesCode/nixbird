"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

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

const QUICK_REPLIES = [
  "Browse Products",
  "Track Order",
  "Size Guide",
  "Delivery Information",
];

function TypingIndicator() {
  return (
    <div className="flex items-center gap-[5px] px-4 py-3">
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
    >
      {!isUser && (
        <div className="w-[26px] h-[26px] rounded-full bg-[#111] flex items-center justify-center shrink-0">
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
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hi! I'm Nix, Nixbird's AI Assistant. How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);

  // ── visualViewport state — keyboard tracking ──────────────────────────────
  const [vpHeight, setVpHeight] = useState<number>(
    typeof window !== "undefined"
      ? (window.visualViewport?.height ?? window.innerHeight)
      : 800,
  );
  const [vpOffsetTop, setVpOffsetTop] = useState<number>(
    typeof window !== "undefined" ? (window.visualViewport?.offsetTop ?? 0) : 0,
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // ── Track visual viewport (handles keyboard open/close on mobile) ─────────
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const update = () => {
      setVpHeight(vv.height);
      setVpOffsetTop(vv.offsetTop);
    };

    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  // ── Dimensions ────────────────────────────────────────────────────────────
  const EDGE_MARGIN = 12;
  const isMobile = typeof window !== "undefined" && window.innerWidth < 480;
  const WIDGET_WIDTH = isMobile ? window.innerWidth - EDGE_MARGIN * 2 : 360;

  // On mobile: fill the entire visible viewport height so keyboard never causes gap
  const WIDGET_HEIGHT = isMobile ? vpHeight - EDGE_MARGIN * 2 : 580;

  // On mobile: always pin to top of visual viewport (tracks keyboard movement)
  const computedTop = isMobile
    ? vpOffsetTop + EDGE_MARGIN
    : Math.max(
        EDGE_MARGIN,
        Math.min(
          fixedTop,
          (window.innerHeight ?? 800) - WIDGET_HEIGHT - EDGE_MARGIN,
        ),
      );

  const computedLeft =
    typeof window !== "undefined"
      ? Math.max(
          EDGE_MARGIN,
          Math.min(fixedLeft, window.innerWidth - WIDGET_WIDTH - EDGE_MARGIN),
        )
      : fixedLeft;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 200);
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      setShowQuickReplies(false);
      setInput("");

      const userMsg: Message = {
        id: Date.now().toString(),
        role: "user",
        content: trimmed,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);
      abortRef.current = new AbortController();

      try {
        const history = [...messages, userMsg]
          .filter((m) => m.id !== "welcome")
          .map(({ role, content }) => ({ role, content }));

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) throw new Error("API error");
        const data = await res.json();

        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: data.reply,
            timestamp: new Date(),
          },
        ]);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content:
              "Experiencing an issue? Contact us by clicking the WhatsApp button below.",
            timestamp: new Date(),
          },
        ]);
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [messages, isLoading],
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
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="px-[18px] py-4 bg-[#0a0a0a] flex items-center justify-between shrink-0 border-b border-[#1a1a1a]">
        <div className="flex items-center gap-[11px]">
          <div className="w-[38px] h-[38px] rounded-full bg-white flex items-center justify-center shrink-0">
            <Image
              src="/logo.png"
              alt="Nixbird"
              width={38}
              height={38}
              className="rounded-full object-cover"
            />
          </div>
          <div>
            <p className="text-white font-semibold text-[13.5px] m-0 tracking-[0.02em]">
              Nix
            </p>
            <p className="text-[#666] text-[11px] m-0 flex items-center gap-[5px] tracking-[0.03em]">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
              NIXBIRD ASSISTANT
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          aria-label="Close"
          className="
            bg-transparent border border-[#2a2a2a] rounded-full w-[30px] h-[30px]
            flex items-center justify-center cursor-pointer text-stone-300
            transition-all duration-150
            hover:border-white hover:text-white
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
          >
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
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

        <AnimatePresence>
          {showQuickReplies && !isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-wrap gap-[6px] py-[6px] pb-[10px]"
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
          placeholder="Ask ..."
          disabled={isLoading}
          className="
            flex-1 px-[14px] py-[10px] border border-[#e4e4e4] bg-[#f8f8f8]
            text-[13px] text-[#111] outline-none font-[inherit]
            tracking-[0.01em] transition-[border-color] duration-150
            focus:border-[#111]
            disabled:opacity-60
          "
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || isLoading}
          aria-label="Send"
          className={`
            w-[38px] h-[38px] border-none flex items-center justify-center
            shrink-0 transition-all duration-150 hover:scale-105
            ${
              input.trim() && !isLoading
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
            stroke={input.trim() && !isLoading ? "#fff" : "#bbb"}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}
