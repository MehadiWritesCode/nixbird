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
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ROUTES } from "@/constants/routes";
import { DepartmentWithCategories } from "@/app/(shop)/layout";

type MegaMenuProps = { departments: DepartmentWithCategories[] };

const menuVariants: Variants = {
  hidden: { opacity: 0, y: -8, clipPath: "inset(0% 0% 100% 0%)" },
  visible: {
    opacity: 1,
    y: 0,
    clipPath: "inset(0% 0% 0% 0%)",
    transition: {
      duration: 0.22,
      ease: [0.16, 1, 0.3, 1],
      clipPath: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
      staggerChildren: 0.03,
      delayChildren: 0.05,
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    clipPath: "inset(0% 0% 100% 0%)",
    transition: { duration: 0.16, ease: "easeIn" },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 4 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.18, ease: "easeOut" },
  },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};

export default function MegaMenu({ departments }: MegaMenuProps) {
  const [openDept, setOpenDept] = useState<string | null>(null);
  const [activeGender, setActiveGender] = useState<"men" | "women">("men");
  const pathname = usePathname();

  const activeDept = departments.find((d) => d.slug === openDept) ?? null;
  const categories =
    activeGender === "men"
      ? (activeDept?.menCategories ?? [])
      : (activeDept?.womenCategories ?? []);

  return (
    <>
      {departments.map((dept) => {
        const deptLandingHref = ROUTES.category(dept.slug, "men", ""); // department landing
        const isDeptActive = pathname.startsWith(`/${dept.slug}/`);
        const isOpen = openDept === dept.slug;

        return (
          <li
            key={dept.slug}
            className="relative h-16 flex items-center"
            onMouseEnter={() => setOpenDept(dept.slug)}
            onMouseLeave={() => setOpenDept(null)}
          >
            <button
              className="flex items-center gap-1 text-[14px] font-normal tracking-normal normal-case transition-colors relative group text-black hover:text-stone-400"
              aria-haspopup="true"
              aria-expanded={isOpen}
            >
              {dept.name}
              <motion.span
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                style={{ display: "flex" }}
              >
                <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
              </motion.span>
              <span
                className={`absolute -bottom-0.5 left-0 h-px bg-black transition-all duration-300 ${
                  isDeptActive ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </button>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  variants={menuVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="absolute top-full left-1/2 -translate-x-1/2 bg-white border-t-2 border-t-black border border-stone-100 min-w-[360px] shadow-[0_8px_32px_rgba(0,0,0,0.08)] z-[51] overflow-hidden"
                  role="menu"
                >
                  {/* Gender toggle */}
                  <div className="flex border-b border-stone-100">
                    {(["men", "women"] as const).map((g) => (
                      <button
                        key={g}
                        onClick={() => setActiveGender(g)}
                        className={`flex-1 py-2.5 text-[10px] tracking-[0.18em] uppercase font-semibold transition-colors ${
                          activeGender === g
                            ? "bg-black text-white"
                            : "text-black/40 hover:text-black/70"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 divide-x divide-stone-100">
                    {/* Left — categories */}
                    <div className="flex flex-col py-2">
                      <motion.p
                        variants={itemVariants}
                        className="px-6 pt-4 pb-3 text-[10px] tracking-[0.2em] uppercase text-black/40 font-semibold"
                      >
                        Shop by Category
                      </motion.p>

                      <motion.div variants={itemVariants}>
                        <Link
                          href={ROUTES.category(dept.slug, activeGender, "")}
                          role="menuitem"
                          onClick={() => setOpenDept(null)}
                          className="block px-6 py-[13px] text-[14px] font-normal text-black leading-none border-b border-stone-100 hover:opacity-50 transition-opacity duration-150"
                        >
                          All {dept.name}&apos;s
                        </Link>
                      </motion.div>

                      {categories.map((cat) => {
                        const catHref = ROUTES.category(
                          dept.slug,
                          activeGender,
                          cat.slug,
                        );
                        return (
                          <motion.div key={cat.id} variants={itemVariants}>
                            <Link
                              href={catHref}
                              role="menuitem"
                              onClick={() => setOpenDept(null)}
                              className={`block px-6 py-[13px] text-[14px] font-normal text-black leading-none border-b border-stone-100 last:border-none hover:opacity-50 transition-opacity duration-150 ${
                                pathname === catHref ? "opacity-50" : ""
                              }`}
                            >
                              {cat.name}
                            </Link>
                          </motion.div>
                        );
                      })}

                      <motion.div variants={itemVariants} className="px-6 py-4">
                        <Link
                          href={ROUTES.category(dept.slug, activeGender, "")}
                          onClick={() => setOpenDept(null)}
                          className="text-[10px] font-semibold tracking-[0.18em] uppercase text-black border-b border-black pb-[2px] hover:opacity-40 transition-opacity duration-150"
                        >
                          View all →
                        </Link>
                      </motion.div>
                    </div>

                    {/* Right — collections */}
                    <div className="flex flex-col py-2">
                      <motion.p
                        variants={itemVariants}
                        className="px-6 pt-4 pb-3 text-[10px] tracking-[0.2em] uppercase text-black/40 font-semibold"
                      >
                        Collections
                      </motion.p>

                      <motion.div variants={itemVariants}>
                        <Link
                          href={`/${dept.slug}/${activeGender}#new-arrivals`}
                          role="menuitem"
                          onClick={() => setOpenDept(null)}
                          className="block px-6 py-[13px] text-[14px] font-normal text-black leading-none border-b border-stone-100 hover:opacity-50 transition-opacity duration-150"
                        >
                          New Arrivals
                        </Link>
                      </motion.div>

                      <motion.div variants={itemVariants}>
                        <Link
                          href={`/${dept.slug}/${activeGender}`}
                          role="menuitem"
                          onClick={() => setOpenDept(null)}
                          className="block px-6 py-[13px] text-[14px] font-normal text-black leading-none border-b border-stone-100 hover:opacity-50 transition-opacity duration-150"
                        >
                          Best Sellers
                        </Link>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </>
  );
}
