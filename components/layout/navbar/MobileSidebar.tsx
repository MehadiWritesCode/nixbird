"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { X, ChevronRight, ChevronLeft, LogIn, User } from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";
import { ROUTES } from "@/constants/routes";
import { Category } from "@/lib/queries/categories";
import { useSwipeToClose } from "@/hooks/useSwipetoClose";

type NavLink = {
  label: string;
  href: string;
  active: boolean;
};

type MobileSidebarProps = {
  open: boolean;
  onClose: () => void;
  menCategories: Category[];
  navLinks: NavLink[];
  user: { id: string } | null;
  loading: boolean;
  onUserClick: (cb?: () => void) => void;
};

export default function MobileSidebar({
  open,
  onClose,
  menCategories,
  navLinks,
  user,
  loading,
  onUserClick,
}: MobileSidebarProps) {
  const [menAccordionOpen, setMenAccordionOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDivElement>(null);
  const isHomeActive = pathname === ROUTES.home;

  const handleClose = useCallback(() => {
    setMenAccordionOpen(false);
    onClose();
  }, [onClose]);

  // Mount → next tick → visible (triggers CSS transition)
  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    } else {
      setVisible(false);
      const t = setTimeout(() => {
        setMounted(false);
        setMenAccordionOpen(false);
      }, 400);
      return () => clearTimeout(t);
    }
  }, [open]);

  const { onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose({
    onClose: handleClose,
    direction: "left",
    drawerRef,
  });

  // Focus trap
  useEffect(() => {
    if (!open) return;
    const drawer = drawerRef.current;
    if (!drawer) return;

    const focusable = drawer.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
    first?.focus();
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, handleClose]);

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={handleClose}
        aria-hidden="true"
        className="fixed inset-0 z-40 md:hidden"
        style={{
          backgroundColor: "rgba(0,0,0,0.3)",
          opacity: visible ? 1 : 0,
          transition: "opacity 350ms cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="md:hidden"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "100%",
          width: 300,
          backgroundColor: "#fff",
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          borderRight: "1px solid rgba(0,0,0,0.07)",
          transform: visible ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 400ms cubic-bezier(0.4, 0, 0.2, 1)",
          willChange: "transform",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 68,
            padding: "0 20px",
            flexShrink: 0,
            borderBottom: "1px solid rgba(0,0,0,0.07)",
          }}
        >
          <Link href={ROUTES.home} onClick={handleClose}>
            <Image
              src="/logo.png"
              alt="Nixbird"
              width={56}
              height={56}
              priority
              style={{ width: "auto", height: "48px" }}
            />
          </Link>
          <button
            onClick={handleClose}
            aria-label="Close menu"
            style={{
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#1A1A18",
              borderRadius: 4,
              transition: "background 150ms",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(0,0,0,0.05)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable nav */}
        <nav
          style={{
            flex: 1,
            overflowY: "auto",
            overscrollBehavior: "contain",
            scrollbarWidth: "none",
          }}
        >
          {/* Home */}
          <div style={{ borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
            <Link
              href={ROUTES.home}
              onClick={handleClose}
              aria-current={isHomeActive ? "page" : undefined}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "18px 20px",
                fontSize: 14,
                color: "#1A1A18",
                textDecoration: "none",
              }}
            >
              Home
            </Link>
          </div>

          {/* Men accordion */}
          <div style={{ borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
            <button
              onClick={() => setMenAccordionOpen((p) => !p)}
              aria-expanded={menAccordionOpen}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "18px 20px",
                fontSize: 14,
                color: "#1A1A18",
                background: "none",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              {menAccordionOpen ? (
                <span
                  style={{ display: "flex", alignItems: "center", gap: 10 }}
                >
                  <ChevronLeft size={17} strokeWidth={1.5} />
                  Men
                </span>
              ) : (
                <span>Men</span>
              )}
              {!menAccordionOpen && (
                <ChevronRight size={17} strokeWidth={1.5} />
              )}
            </button>

            <div
              style={{
                overflow: "hidden",
                maxHeight: menAccordionOpen ? 9999 : 0,
                opacity: menAccordionOpen ? 1 : 0,
                transition: "max-height 300ms ease-out, opacity 250ms ease-out",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column" }}>
                <Link
                  href={ROUTES.men}
                  onClick={handleClose}
                  style={{
                    padding: "18px 20px",
                    fontSize: 14,
                    color: "#1A1A18",
                    textDecoration: "none",
                    borderBottom: "1px solid rgba(0,0,0,0.07)",
                    transition: "opacity 150ms",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.4")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                >
                  All Men&apos;s
                </Link>

                {menCategories.length > 0 ? (
                  menCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={ROUTES.category("men", cat.slug)}
                      onClick={handleClose}
                      style={{
                        padding: "18px 20px",
                        fontSize: 14,
                        color: "#1A1A18",
                        textDecoration: "none",
                        borderBottom: "1px solid rgba(0,0,0,0.07)",
                        transition: "opacity 150ms",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.opacity = "0.4")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.opacity = "1")
                      }
                    >
                      {cat.name}
                    </Link>
                  ))
                ) : (
                  <div
                    style={{
                      padding: "18px 20px",
                      fontSize: 14,
                      color: "rgba(0,0,0,0.3)",
                      borderBottom: "1px solid rgba(0,0,0,0.07)",
                    }}
                  >
                    No categories yet
                  </div>
                )}

                <div
                  style={{
                    padding: "14px 20px",
                    borderBottom: "1px solid rgba(0,0,0,0.07)",
                  }}
                >
                  <Link
                    href={ROUTES.men}
                    onClick={handleClose}
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: "#1A1A18",
                      textDecoration: "none",
                      borderBottom: "1px solid #1A1A18",
                      paddingBottom: 2,
                      transition: "opacity 150ms",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.opacity = "0.4")
                    }
                    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                  >
                    View all →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Other nav links */}
          {navLinks.map((link) => {
            const isActive =
              link.active &&
              (pathname === link.href || pathname.startsWith(link.href + "/"));
            return (
              <div
                key={link.label}
                style={{ borderBottom: "1px solid rgba(0,0,0,0.07)" }}
              >
                {link.active ? (
                  <Link
                    href={link.href}
                    onClick={handleClose}
                    aria-current={isActive ? "page" : undefined}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "18px 20px",
                      fontSize: 14,
                      color: "#1A1A18",
                      textDecoration: "none",
                      transition: "opacity 150ms",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.opacity = "0.4")
                    }
                    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                  >
                    {link.label}
                    <ChevronRight size={17} strokeWidth={1.5} />
                  </Link>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "18px 20px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 14,
                        color: "rgba(0,0,0,0.25)",
                        userSelect: "none",
                      }}
                    >
                      {link.label}
                    </span>
                    <span
                      style={{
                        fontSize: 8,
                        fontWeight: 600,
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        color: "#92400E",
                        background: "#FFFBEB",
                        padding: "3px 6px",
                        lineHeight: 1,
                      }}
                    >
                      Soon
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Account — pinned bottom */}
        <div
          style={{
            flexShrink: 0,
            padding: 20,
            borderTop: "1px solid rgba(0,0,0,0.07)",
            background: "#fff",
          }}
        >
          {loading ? (
            <div
              style={{
                width: "100%",
                height: 50,
                background: "#F2F0EC",
                borderRadius: 4,
              }}
            />
          ) : (
            <button
              onClick={() => {
                handleClose();
                onUserClick();
              }}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                background: "#1A1A18",
                color: "#fff",
                fontSize: 11,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                fontWeight: 500,
                padding: "14px 0",
                border: "none",
                cursor: "pointer",
                transition: "background 150ms, transform 100ms",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(26,26,24,0.85)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "#1A1A18")
              }
              onMouseDown={(e) =>
                (e.currentTarget.style.transform = "scale(0.985)")
              }
              onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              {user ? (
                <>
                  <User size={15} strokeWidth={1.5} />
                  My Account
                </>
              ) : (
                <>
                  <LogIn size={15} strokeWidth={1.5} />
                  Sign In
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
