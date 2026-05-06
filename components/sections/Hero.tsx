"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { ROUTES } from "@/constants/routes";

export default function Hero() {
  const leftRef  = useRef<HTMLDivElement>(null);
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
      if (leftRef.current)  leftRef.current.style.transform  = `translateX(${shift * -0.6}px) scale(1.06)`;
      if (rightRef.current) rightRef.current.style.transform = `translateX(${shift *  0.6}px) scale(1.06)`;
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
    <section className="relative w-full h-screen min-h-[640px] overflow-hidden bg-[#0c0c0c] flex">

      {/* Left image */}
      <div className="relative flex-1 overflow-hidden hero-panel-left">
        <div ref={leftRef} className="absolute inset-[-6%] will-change-transform">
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
      <div className="relative flex-1 overflow-hidden hero-panel-right">
        <div ref={rightRef} className="absolute inset-[-6%] will-change-transform">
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
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-white/10 z-10 hero-line-fade" />

      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20 px-6 text-center">

        <p
          className="text-[8px] tracking-[0.35em] uppercase text-white/40 mb-8 hero-fade"
          style={{ animationDelay: "0.8s" }}
        >
          Nixbird — SS &apos;25
        </p>

        <h1
          className="text-white font-light leading-[0.88] mb-6 hero-line"
          style={{
            fontFamily: "'Cormorant Garamond', 'Cormorant', Georgia, serif",
            fontSize: "clamp(64px, 9vw, 130px)",
            letterSpacing: "-0.02em",
            animationDelay: "0.6s",
          }}
        >
          The New<br />
          <em className="not-italic text-white/50">Quiet.</em>
        </h1>

        <div
          className="w-px bg-white/20 mb-6 hero-fade"
          style={{ animationDelay: "1s", height: "40px" }}
        />

        <p
          className="text-[10px] tracking-[0.18em] uppercase text-stone-300 font-light mb-10 hero-fade"
          style={{ animationDelay: "1.1s" }}
        >
          Considered Menswear
        </p>

        <Link
          href={ROUTES.men}
          className="group relative inline-flex items-center justify-center hero-fade"
          style={{ animationDelay: "1.25s" }}
        >
          <span className="absolute inset-0 border border-stone-300 group-hover:border-white/50 transition-colors duration-500" />
          <span className="text-[9px] tracking-[0.28em] uppercase text-stone-300 group-hover:text-white transition-colors duration-400 px-8 py-4 font-light">
            Shop Collection
          </span>
        </Link>
      </div>

      {/* Scroll hint */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20 hero-fade"
        style={{ animationDelay: "1.5s" }}
      >
        <div className="w-px h-8 bg-white/15 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full bg-white/40 scroll-line" />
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
        .hero-panel-left {
          opacity: 0;
          animation: panelRevealLeft 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .hero-panel-right {
          opacity: 0;
          animation: panelRevealRight 1.4s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards;
        }
        .hero-line-fade {
          opacity: 0;
          animation: lineFade 0.8s ease forwards;
          animation-delay: 1.3s;
        }
        .hero-line {
          opacity: 0;
          animation: heroReveal 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .hero-fade {
          opacity: 0;
          animation: heroReveal 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .scroll-line {
          animation: scrollLine 2.2s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}
