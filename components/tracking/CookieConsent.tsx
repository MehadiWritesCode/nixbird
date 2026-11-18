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

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("nixbird_cookie_consent");
    if (!consent) {
      const timer = setTimeout(() => setOpen(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = (choice: "accepted" | "declined") => {
    localStorage.setItem("nixbird_cookie_consent", choice);
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
            mass: 0.8,
          }}
          className="fixed bottom-0 left-0 right-0 z-[9999] flex justify-center px-4"
        >
          <div className="w-full max-w-2xl bg-white border border-b-0 border-black/10 px-8 py-7">
            <p className="mb-3 text-[10px] font-light tracking-[0.2em] uppercase text-[#9a9a9a]">
              Cookie preferences
            </p>

            <p className="mb-5 text-[13px] font-light leading-[1.75] tracking-[0.01em] text-[#6b6b6b] max-w-[480px]">
              We use{" "}
              <strong className="font-normal text-[#0a0a0a]">
                Google Analytics
              </strong>{" "}
              and{" "}
              <strong className="font-normal text-[#0a0a0a]">Meta Pixel</strong>{" "}
              to understand how people use Nixbird. No data is ever sold. You
              can change your choice at any time.
            </p>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => dismiss("accepted")}
                className="px-7 py-[11px] text-[10px] font-light tracking-[0.18em] uppercase whitespace-nowrap
                  bg-[#0a0a0a] text-white border border-[#0a0a0a]
                  hover:bg-black active:scale-[0.97] transition-colors duration-200 cursor-pointer outline-none"
              >
                Accept all
              </button>
              <button
                onClick={() => dismiss("declined")}
                className="px-7 py-[11px] text-[10px] font-light tracking-[0.18em] uppercase whitespace-nowrap
                  bg-transparent text-[#6b6b6b] border border-black/15
                  hover:text-[#0a0a0a] hover:border-[#6b6b6b] hover:bg-black/[0.03]
                  active:scale-[0.97] transition-all duration-200 cursor-pointer outline-none"
              >
                Decline
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
