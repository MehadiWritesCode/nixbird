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

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, ChevronLeft, LogIn, User } from "lucide-react";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ROUTES } from "@/constants/routes";
import { DepartmentWithCategories } from "@/app/(shop)/layout";
import DrawerTransition from "@/components/ui/shared/DrawerTransition";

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
  const [openDepts, setOpenDepts] = useState<Record<string, boolean>>({});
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
      enableSwipeToClose
      drawerStyle={{
        fontFamily: "inherit",
        top: topOffset,
        height: `calc(100% - ${topOffset}px)`,
      }}
    >
      {({ handleClose }) => (
        <>
          <nav
            className="flex-1 overflow-y-auto overscroll-contain"
            style={{ scrollbarWidth: "none" }}
          >
            {/* Department accordions */}
            {departments.map((dept) => {
              const isOpen = !!openDepts[dept.slug];
              const gender = getGender(dept.slug);
              const categories =
                gender === "men" ? dept.menCategories : dept.womenCategories;

              return (
                <div key={dept.slug} className="border-b border-black/[0.07]">
                  <button
                    onClick={() => toggleDept(dept.slug)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between px-5 py-[18px] text-[14px] text-[#1A1A18] bg-transparent border-none cursor-pointer text-left"
                  >
                    {isOpen ? (
                      <span className="flex items-center gap-[10px]">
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
                        className="overflow-hidden"
                      >
                        {/* Gender toggle */}
                        <div className="flex border-b border-black/[0.07]">
                          {(["men", "women"] as const).map((g) => (
                            <button
                              key={g}
                              onClick={() => setGender(dept.slug, g)}
                              className={`flex-1 py-[10px] text-[10px] tracking-[0.16em] uppercase font-semibold border-none cursor-pointer transition-all duration-150 ${
                                gender === g
                                  ? "bg-[#1A1A18] text-white"
                                  : "bg-transparent text-black/35"
                              }`}
                            >
                              {g}
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-col">
                          {/* All */}
                          <Link
                            href={`/${dept.slug}/${gender}`}
                            onClick={handleClose}
                            className="px-5 py-[18px] text-[14px] text-[#1A1A18] no-underline border-b border-black/[0.07]"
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
                                className="px-5 py-[18px] text-[14px] text-[#1A1A18] no-underline border-b border-black/[0.07]"
                              >
                                {cat.name}
                              </Link>
                            ))
                          ) : (
                            <div className="px-5 py-[18px] text-[14px] text-black/30 border-b border-black/[0.07]">
                              No categories
                            </div>
                          )}

                          <div className="px-5 py-[14px] border-b border-black/[0.07]">
                            <Link
                              href={`/${dept.slug}/${gender}`}
                              onClick={handleClose}
                              className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#1A1A18] no-underline border-b border-[#1A1A18] pb-[2px]"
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
                <div key={link.label} className="border-b border-black/[0.07]">
                  {link.active ? (
                    <Link
                      href={link.href}
                      onClick={handleClose}
                      aria-current={isActive ? "page" : undefined}
                      className="flex items-center justify-between px-5 py-[18px] text-[14px] text-[#1A1A18] no-underline"
                    >
                      {link.label}
                      <ChevronRight size={17} strokeWidth={1.5} />
                    </Link>
                  ) : (
                    <div className="flex items-center gap-[10px] px-5 py-[18px]">
                      <span className="text-[14px] text-black/25 select-none">
                        {link.label}
                      </span>
                      <span className="text-[8px] font-semibold uppercase tracking-[0.1em] text-amber-800 bg-amber-50 px-[6px] py-[3px] leading-none">
                        Soon
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Bottom actions */}
          <div className="shrink-0 px-5 pt-2 pb-5 flex flex-col gap-2 bg-white">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/outfit-builder"
                onClick={handleClose}
                className="flex items-center justify-center border border-black/50 py-3 text-[12px] tracking-[0.04em] uppercase text-[#1A1A18] hover:bg-black hover:text-white transition-all duration-150"
              >
                Outfit Builder
              </Link>
              <Link
                href="/compare"
                onClick={handleClose}
                className="flex items-center justify-center border border-black/50 py-3 text-[11px] tracking-[0.08em] uppercase text-[#1A1A18] hover:bg-black hover:text-white transition-all duration-150"
              >
                Compare
              </Link>
            </div>

            {loading ? (
              <div className="w-full h-[50px] bg-[#F2F0EC] rounded" />
            ) : (
              <button
                onClick={() => {
                  handleClose();
                  onUserClick();
                }}
                className="w-full flex items-center justify-center gap-[10px] bg-[#1A1A18] text-white text-[12px] tracking-[0.06em] uppercase font-medium py-[14px] border-none cursor-pointer"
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
        </>
      )}
    </DrawerTransition>
  );
}
