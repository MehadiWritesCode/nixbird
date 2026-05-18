"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  ReactNode,
  CSSProperties,
} from "react";
import { flushSync } from "react-dom";

type DrawerSide = "left" | "right" | "top" | "bottom";

type DrawerTransitionProps = {
  open: boolean;
  onClose: () => void;
  side?: DrawerSide;
  width?: number | string;
  height?: number | string;
  zIndex?: number;
  backdropColor?: string;
  animationDuration?: number;
  labelledById?: string;
  children: (args: { handleClose: () => void }) => ReactNode;
  drawerStyle?: CSSProperties;
  onBeforeOpen?: () => void;
};

const SIDE_HIDDEN: Record<DrawerSide, string> = {
  left: "translateX(-100%)",
  right: "translateX(100%)",
  top: "translateY(-100%)",
  bottom: "translateY(100%)",
};

const SIDE_POSITION: Record<DrawerSide, CSSProperties> = {
  left: {
    top: 0,
    left: 0,
    height: "100%",
    borderRight: "1px solid rgba(0,0,0,0.07)",
  },
  right: {
    top: 0,
    right: 0,
    height: "100%",
    borderLeft: "1px solid rgba(0,0,0,0.07)",
  },
  top: {
    top: 0,
    left: 0,
    width: "100%",
    borderBottom: "1px solid rgba(0,0,0,0.07)",
  },
  bottom: {
    bottom: 0,
    left: 0,
    width: "100%",
    borderTop: "1px solid rgba(0,0,0,0.07)",
  },
};

function lockScroll() {
  const y = window.scrollY;
  document.body.style.cssText += `position:fixed;top:-${y}px;width:100%`;
  return y;
}

function unlockScroll(y: number) {
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.width = "";
  window.scrollTo(0, y);
}

export default function DrawerTransition({
  open,
  onClose,
  side = "left",
  width = 300,
  height = "auto",
  zIndex = 50,
  backdropColor = "rgba(0,0,0,0.3)",
  animationDuration = 400,
  labelledById,
  children,
  drawerStyle,
  onBeforeOpen,
}: DrawerTransitionProps) {
  const [mounted, setMounted] = useState(false);

  const drawerRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRef = useRef<Element | null>(null);
  const scrollYRef = useRef(0);

  const handleClose = useCallback(() => onClose(), [onClose]);

  const setDataState = useCallback((state: "open" | "closed") => {
    drawerRef.current?.setAttribute("data-state", state);
    backdropRef.current?.setAttribute("data-state", state);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      if (closeTimerRef.current != null) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    if (closeTimerRef.current != null) clearTimeout(closeTimerRef.current);

    if (open) {
      triggerRef.current = document.activeElement;
      onBeforeOpen?.();
      scrollYRef.current = lockScroll();

      flushSync(() => setMounted(true));

      rafRef.current = requestAnimationFrame(() => setDataState("open"));
    } else {
      setDataState("closed");
      unlockScroll(scrollYRef.current);

      closeTimerRef.current = setTimeout(() => {
        flushSync(() => setMounted(false));
        (triggerRef.current as HTMLElement | null)?.focus();
      }, animationDuration);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const drawer = drawerRef.current;
    if (!drawer) return;

    const focusable = drawer.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
        return;
      }
      if (e.key !== "Tab" || focusable.length === 0) return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const ft = setTimeout(() => first?.focus(), 50);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      clearTimeout(ft);
    };
  }, [open, handleClose]);

  const sizeStyle: CSSProperties =
    side === "left" || side === "right"
      ? { width: typeof width === "number" ? `${width}px` : width }
      : { height: typeof height === "number" ? `${height}px` : height };

  if (!mounted) return null;

  return (
    <>
      <div
        ref={backdropRef}
        onClick={handleClose}
        aria-hidden="true"
        data-state="closed"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: zIndex - 1,
          backgroundColor: backdropColor,
          opacity: 0,
          transition: `opacity ${animationDuration - 50}ms cubic-bezier(0.4, 0, 0.2, 1)`,
        }}
      />

      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledById}
        data-state="closed"
        style={{
          position: "fixed",
          zIndex,
          backgroundColor: "#fff",
          display: "flex",
          flexDirection: "column",
          transform: SIDE_HIDDEN[side],
          transition: `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
          willChange: "transform",
          ...SIDE_POSITION[side],
          ...sizeStyle,
          ...drawerStyle,
        }}
      >
        <style>{`
          [data-state="open"] { transform: translate(0,0) !important; opacity: 1 !important; }
          [data-state="closed"] { opacity: 0; }
        `}</style>
        {children({ handleClose })}
      </div>
    </>
  );
}
