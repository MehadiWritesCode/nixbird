"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  LogIn,
  User,
} from "lucide-react";
import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ROUTES } from "@/constants/routes";
import { DepartmentWithCategories } from "@/app/(shop)/layout";
import { useSwipeToClose } from "@/hooks/useSwipetoClose";
import DrawerTransition from "@/components/ui/reusableUI/DrawerTransition";

type NavLink = { label: string; href: string; active: boolean };

type MobileSidebarProps = {
  open: boolean;
  onClose: () => void;
  departments: DepartmentWithCategories[];
  navLinks: NavLink[];
  user: { id: string } | null;
  loading: boolean;
  onUserClick: (cb?: () => void) => void;
  topOffset?: number;
};

export default function MobileSidebar({
  open,
  onClose,
  departments,
  navLinks,
  user,
  loading,
  onUserClick,
  topOffset = 0,
}: MobileSidebarProps) {
  // Per-department accordion state: slug → open boolean
  const [openDepts, setOpenDepts] = useState<Record<string, boolean>>({});
  // Per-department active gender
  const [deptGender, setDeptGender] = useState<Record<string, "men" | "women">>(
    {},
  );
  const pathname = usePathname();

  const toggleDept = (slug: string) =>
    setOpenDepts((p) => ({ ...p, [slug]: !p[slug] }));

  const getGender = (slug: string): "men" | "women" =>
    deptGender[slug] ?? "men";

  const setGender = (slug: string, g: "men" | "women") =>
    setDeptGender((p) => ({ ...p, [slug]: g }));

  const handleBeforeOpen = useCallback(() => {
    setOpenDepts({});
  }, []);

  return (
    <DrawerTransition
      open={open}
      onClose={onClose}
      side="left"
      width={300}
      zIndex={50}
      animationDuration={400}
      onBeforeOpen={handleBeforeOpen}
      drawerStyle={{
        fontFamily: "inherit",
        top: topOffset,
        height: `calc(100% - ${topOffset}px)`,
      }}
    >
      {({ handleClose }) => (
        <SwipeWrapper onClose={handleClose}>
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
                aria-current={pathname === ROUTES.home ? "page" : undefined}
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

            {/* Department accordions */}
            {departments.map((dept) => {
              const isOpen = !!openDepts[dept.slug];
              const gender = getGender(dept.slug);
              const categories =
                gender === "men" ? dept.menCategories : dept.womenCategories;

              return (
                <div
                  key={dept.slug}
                  style={{ borderBottom: "1px solid rgba(0,0,0,0.07)" }}
                >
                  <button
                    onClick={() => toggleDept(dept.slug)}
                    aria-expanded={isOpen}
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
                    {isOpen ? (
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <ChevronLeft size={17} strokeWidth={1.5} />
                        {dept.name}
                      </span>
                    ) : (
                      <span>{dept.name}</span>
                    )}
                    {!isOpen && <ChevronRight size={17} strokeWidth={1.5} />}
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key={`${dept.slug}-accordion`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
                          opacity: { duration: 0.2, ease: "easeOut" },
                        }}
                        style={{ overflow: "hidden" }}
                      >
                        {/* Gender toggle */}
                        <div
                          style={{
                            display: "flex",
                            borderBottom: "1px solid rgba(0,0,0,0.07)",
                          }}
                        >
                          {(["men", "women"] as const).map((g) => (
                            <button
                              key={g}
                              onClick={() => setGender(dept.slug, g)}
                              style={{
                                flex: 1,
                                padding: "10px 0",
                                fontSize: 10,
                                letterSpacing: "0.16em",
                                textTransform: "uppercase",
                                fontWeight: 600,
                                border: "none",
                                cursor: "pointer",
                                transition: "background 150ms, color 150ms",
                                background:
                                  gender === g ? "#1A1A18" : "transparent",
                                color:
                                  gender === g ? "#fff" : "rgba(0,0,0,0.35)",
                              }}
                            >
                              {g}
                            </button>
                          ))}
                        </div>

                        <div
                          style={{ display: "flex", flexDirection: "column" }}
                        >
                          {/* All */}
                          <Link
                            href={`/${dept.slug}/${gender}`}
                            onClick={handleClose}
                            style={{
                              padding: "18px 20px",
                              fontSize: 14,
                              color: "#1A1A18",
                              textDecoration: "none",
                              borderBottom: "1px solid rgba(0,0,0,0.07)",
                            }}
                          >
                            All {dept.name}&apos;s
                          </Link>

                          {categories.length > 0 ? (
                            categories.map((cat) => (
                              <Link
                                key={cat.id}
                                href={ROUTES.category(
                                  dept.slug,
                                  gender,
                                  cat.slug,
                                )}
                                onClick={handleClose}
                                style={{
                                  padding: "18px 20px",
                                  fontSize: 14,
                                  color: "#1A1A18",
                                  textDecoration: "none",
                                  borderBottom: "1px solid rgba(0,0,0,0.07)",
                                }}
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
                              No categories
                            </div>
                          )}

                          <div
                            style={{
                              padding: "14px 20px",
                              borderBottom: "1px solid rgba(0,0,0,0.07)",
                            }}
                          >
                            <Link
                              href={`/${dept.slug}/${gender}`}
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
                              }}
                            >
                              View all →
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {/* Other nav links */}
            {navLinks.map((link) => {
              const isActive =
                link.active &&
                (pathname === link.href ||
                  pathname.startsWith(link.href + "/"));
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
                      }}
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
                }}
              >
                {user ? (
                  <>
                    <User size={15} strokeWidth={1.5} /> My Account
                  </>
                ) : (
                  <>
                    <LogIn size={15} strokeWidth={1.5} /> Sign In
                  </>
                )}
              </button>
            )}
          </div>
        </SwipeWrapper>
      )}
    </DrawerTransition>
  );
}

// ─── Swipe wrapper ────────────────────────────────────────────────────────────
function SwipeWrapper({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  const drawerRef = useRef<HTMLDivElement>(null!);
  const { onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose({
    onClose,
    direction: "left",
    drawerRef,
  });

  return (
    <div
      ref={drawerRef}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        minHeight: 0,
      }}
    >
      {children}
    </div>
  );
}
