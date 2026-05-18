"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  ReactNode,
  CSSProperties,
} from "react";

type DrawerSide = "left" | "right" | "top" | "bottom";

type DrawerTransitionProps = {
  open: boolean;
  onClose: () => void;
  side?: DrawerSide;
  width?: number | string; // used for left/right drawers
  height?: number | string; // used for top/bottom drawers
  zIndex?: number;
  backdropColor?: string;
  animationDuration?: number; // ms
  children: (args: { handleClose: () => void }) => ReactNode;
  drawerStyle?: CSSProperties;
  /** Called after mount, before visible — use to reset internal state */
  onBeforeOpen?: () => void;
};

const SIDE_HIDDEN: Record<DrawerSide, string> = {
  left: "translateX(-100%)",
  right: "translateX(100%)",
  top: "translateY(-100%)",
  bottom: "translateY(100%)",
};

const SIDE_VISIBLE = "translate(0, 0)";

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

export default function DrawerTransition({
  open,
  onClose,
  side = "left",
  width = 300,
  height = "auto",
  zIndex = 50,
  backdropColor = "rgba(0,0,0,0.3)",
  animationDuration = 400,
  children,
  drawerStyle,
  onBeforeOpen,
}: DrawerTransitionProps) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (open) {
      setMounted(true);
      onBeforeOpen?.();
      const t = setTimeout(() => setVisible(true), 10);
      return () => clearTimeout(t);
    } else {
      setVisible(false);
      const t = setTimeout(() => setMounted(false), animationDuration);
      return () => clearTimeout(t);
    }
  }, [open, animationDuration, onBeforeOpen]);

  // Focus trap + Escape key
  useEffect(() => {
    if (!open) return;
    const drawer = drawerRef.current;
    if (!drawer) return;

    const focusable = drawer.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    const handleKeyDown = (e: KeyboardEvent) => {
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

    document.addEventListener("keydown", handleKeyDown);
    // slight delay so focus doesn't fire before transition
    const ft = setTimeout(() => first?.focus(), 50);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      clearTimeout(ft);
    };
  }, [open, handleClose]);

  if (!mounted) return null;

  const sizeStyle: CSSProperties =
    side === "left" || side === "right"
      ? { width: typeof width === "number" ? width : width }
      : { height: typeof height === "number" ? height : height };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={handleClose}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: zIndex - 1,
          backgroundColor: backdropColor,
          opacity: visible ? 1 : 0,
          transition: `opacity ${animationDuration - 50}ms cubic-bezier(0.4, 0, 0.2, 1)`,
        }}
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        style={{
          position: "fixed",
          zIndex,
          backgroundColor: "#fff",
          display: "flex",
          flexDirection: "column",
          transform: visible ? SIDE_VISIBLE : SIDE_HIDDEN[side],
          transition: `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
          willChange: "transform",
          ...SIDE_POSITION[side],
          ...sizeStyle,
          ...drawerStyle,
        }}
      >
        {children({ handleClose })}
      </div>
    </>
  );
}
