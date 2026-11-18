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
import Image from "next/image";
import { useEffect, useRef } from "react";

export default function Hero() {
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId: number;
    let targetX = 0;
    let currentX = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      targetX = (e.clientX - cx) / cx;
    };

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null) return;
      targetX = Math.max(-1, Math.min(1, e.gamma / 30));
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.06;
      const shift = currentX * 14;
      if (leftRef.current)
        leftRef.current.style.transform = `translateX(${shift * -0.6}px) scale(1.06)`;
      if (rightRef.current)
        rightRef.current.style.transform = `translateX(${shift * 0.6}px) scale(1.06)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("deviceorientation", handleDeviceOrientation);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("deviceorientation", handleDeviceOrientation);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section className="relative w-full h-[100dvh] min-h-[600px] overflow-hidden bg-[#0c0c0c] flex">
      {/* Left image */}
      <div className="relative flex-1 overflow-hidden opacity-0 animate-[panelRevealLeft_1.4s_cubic-bezier(0.16,1,0.3,1)_forwards]">
        <div
          ref={leftRef}
          className="absolute inset-[-6%] will-change-transform"
        >
          <Image
            src="/hero-left.jpg"
            alt=""
            fill
            priority
            className="object-cover object-center"
            sizes="50vw"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-black/70" />
      </div>

      {/* Right image */}
      <div className="relative flex-1 overflow-hidden opacity-0 animate-[panelRevealRight_1.4s_cubic-bezier(0.16,1,0.3,1)_0.1s_forwards]">
        <div
          ref={rightRef}
          className="absolute inset-[-6%] will-change-transform"
        >
          <Image
            src="/hero-right.jpg"
            alt=""
            fill
            priority
            className="object-cover object-center"
            sizes="50vw"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-black/70" />
      </div>

      {/* Center reveal line */}
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-white/10 z-10 opacity-0 animate-[lineFade_0.8s_ease_1.3s_forwards]" />

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center z-20 px-6 text-center justify-start pt-[30dvh] sm:justify-center sm:pt-0">
        <p className="text-[8px] tracking-[0.35em] uppercase text-white/40 mb-6 sm:mb-8 opacity-0 animate-[heroReveal_1s_cubic-bezier(0.16,1,0.3,1)_0.8s_forwards]">
          Nixbird — SS &apos;25
        </p>

        <h1
          className="text-white font-light leading-[0.88] mb-5 sm:mb-6 opacity-0 animate-[heroReveal_1.2s_cubic-bezier(0.16,1,0.3,1)_0.6s_forwards]"
          style={{
            fontFamily: "'Cormorant Garamond', 'Cormorant', Georgia, serif",
            fontSize: "clamp(52px, 9vw, 130px)",
            letterSpacing: "-0.02em",
          }}
        >
          The New
          <br />
          <em className="not-italic text-white/50">Quiet.</em>
        </h1>

        <div className="w-px h-8 bg-white/20 mb-5 sm:mb-6 opacity-0 animate-[heroReveal_1s_cubic-bezier(0.16,1,0.3,1)_1s_forwards]" />

        <p className="text-[10px] tracking-[0.18em] uppercase text-stone-300 font-light mb-8 sm:mb-10 opacity-0 animate-[heroReveal_1s_cubic-bezier(0.16,1,0.3,1)_1.1s_forwards]">
          Considered Menswear
        </p>

        {/* ✅ Now links to /shop — shows all departments */}
        <Link
          href="/shop"
          className="
            inline-flex items-center justify-center
            bg-white text-[#0c0c0c]
            text-[9px] tracking-[0.28em] uppercase font-light
            px-10 py-4
            transition-all duration-200
            hover:bg-white/90 active:scale-[0.97]
            opacity-0 animate-[heroReveal_1s_cubic-bezier(0.16,1,0.3,1)_1.25s_forwards]
          "
        >
          Shop Collection
        </Link>
      </div>

      {/* Scroll hint — desktop only */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 hidden sm:flex flex-col items-center gap-2 opacity-0 animate-[heroReveal_1s_cubic-bezier(0.16,1,0.3,1)_1.5s_forwards]">
        <div className="w-px h-8 bg-white/15 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full bg-white/40 animate-[scrollLine_2.2s_ease-in-out_infinite]" />
        </div>
        <span className="text-[7px] tracking-[0.28em] uppercase text-white/20">
          Scroll
        </span>
      </div>

      <style>{`
        @keyframes panelRevealLeft {
          from { transform: translateX(-100%); opacity: 0; }
          to   { transform: translateX(0);     opacity: 1; }
        }
        @keyframes panelRevealRight {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        @keyframes heroReveal {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes lineFade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes scrollLine {
          0%   { height: 0%;   top: 0%; }
          50%  { height: 100%; top: 0%; }
          100% { height: 0%;   top: 100%; }
        }
      `}</style>
    </section>
  );
}
