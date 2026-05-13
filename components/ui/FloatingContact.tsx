"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";

const WHATSAPP_NUMBER = "8801724953889";
const MESSENGER_PAGE = "YOUR_PAGE";
const EMAIL_ADDRESS = "nixbird.fashion@gmail.com";

export default function FloatingContact() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent | TouchEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("touchstart", handleClick);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("touchstart", handleClick);
    };
  }, []);

  return (
    <div ref={ref} className="fixed bottom-5 right-5 z-50 w-12 h-12">
      {/* WhatsApp — left */}
      <FloatIcon
        href={`https://wa.me/${WHATSAPP_NUMBER}`}
        open={open}
        style={{
          transform: open ? "translate(-58px, 0px)" : "translate(0,0)",
          opacity: open ? 1 : 0,
        }}
        icon={<WhatsAppIcon />}
      />

      {/* Messenger — diagonal */}
      <FloatIcon
        href={`https://m.me/${MESSENGER_PAGE}`}
        open={open}
        style={{
          transform: open ? "translate(-41px, -41px)" : "translate(0,0)",
          opacity: open ? 1 : 0,
        }}
        icon={<MessengerIcon />}
      />

      {/* Email — top */}
      <FloatIcon
        href={`mailto:${EMAIL_ADDRESS}`}
        open={open}
        style={{
          transform: open ? "translate(0px, -58px)" : "translate(0,0)",
          opacity: open ? 1 : 0,
        }}
        icon={<EmailIcon />}
      />

      {/* Main Button */}
      <button
        onClick={() => setOpen((p) => !p)}
        aria-label="Contact us"
        className="absolute bottom-0 right-0 w-12 h-12 rounded-full z-10
          bg-white border-none
          shadow-[0_2px_16px_rgba(0,0,0,0.14),0_1px_4px_rgba(0,0,0,0.08)]
          flex items-center justify-center
          hover:shadow-[0_4px_22px_rgba(0,0,0,0.18)]
          active:scale-95 transition-all duration-150"
      >
        <span
          className={`absolute transition-all duration-200 ${
            open
              ? "opacity-0 scale-50 rotate-90"
              : "opacity-100 scale-100 rotate-0"
          }`}
        >
          <ChatIcon />
        </span>
        <span
          className={`absolute transition-all duration-200 ${
            open
              ? "opacity-100 scale-100 rotate-0"
              : "opacity-0 scale-50 -rotate-90"
          }`}
        >
          <CloseIcon />
        </span>
      </button>
    </div>
  );
}

function FloatIcon({
  href,
  open,
  style,
  icon,
}: {
  href: string;
  open: boolean;
  style: React.CSSProperties;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="absolute bottom-0.5 right-0.5 w-11 h-11 rounded-full flex items-center justify-center
        bg-white border border-stone-200
        shadow-[0_3px_14px_rgba(0,0,0,0.10)]
        hover:bg-stone-900 hover:border-stone-900
        [&:hover_svg]:stroke-white [&:hover_path]:fill-white [&:hover_rect]:stroke-white
        active:scale-95
        transition-all duration-[250ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
      style={{
        pointerEvents: open ? "auto" : "none",
        ...style,
      }}
    >
      {icon}
    </Link>
  );
}

function ChatIcon() {
  return (
    <svg
      width="20"
      height="20"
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
