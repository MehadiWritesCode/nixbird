"use client";

import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/constants/routes";

export default function Hero() {
  return (
    <section className="relative w-full h-screen min-h-[640px] overflow-hidden bg-[#0c0c0c] flex">

      {/* Left image */}
      <div className="relative flex-1 overflow-hidden">
        <Image
          src="/hero-left.jpg"
          alt=""
          fill
          priority
          className="object-cover object-center scale-[1.02] hero-img-left"
          sizes="50vw"
        />
        {/* inner shadow toward center */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-black/60" />
      </div>

      {/* Right image */}
      <div className="relative flex-1 overflow-hidden">
        <Image
          src="/hero-right.jpg"
          alt=""
          fill
          priority
          className="object-cover object-center scale-[1.02] hero-img-right"
          sizes="50vw"
        />
        {/* inner shadow toward center */}
        <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-black/60" />
      </div>

      {/* Center text block — floats above both images */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 px-6 text-center">

        {/* Top label */}
        <p
          className="text-[8px] tracking-[0.35em] uppercase text-white/40 mb-8 hero-fade"
          style={{ animationDelay: "0.2s" }}
        >
          Nixbird — SS &apos;25
        </p>

        {/* Main headline */}
        <h1
          className="text-white font-light leading-[0.88] mb-6 hero-line"
          style={{
            fontFamily: "'Cormorant Garamond', 'Cormorant', Georgia, serif",
            fontSize: "clamp(64px, 9vw, 130px)",
            letterSpacing: "-0.02em",
            animationDelay: "0.1s",
          }}
        >
          The New<br />
          <em className="not-italic text-white/50">Quiet.</em>
        </h1>

        {/* Thin divider */}
        <div className="w-px h-10 bg-white/20 mb-6 hero-fade" style={{ animationDelay: "0.5s" }} />

        {/* Sub text */}
        <p
          className="text-[10px] tracking-[0.18em] uppercase text-gray-300 font-light mb-10 hero-fade"
          style={{ animationDelay: "0.6s" }}
        >
          Considered Menswear
        </p>

        {/* CTA */}
        <Link
          href={ROUTES.men}
          className="group relative inline-flex items-center justify-center hero-fade"
          style={{ animationDelay: "0.75s" }}
        >
          {/* Button border — animates on hover */}
          <span className="absolute inset-0 border border-gray-300 group-hover:border-white/50 transition-colors duration-500" />
          <span className="text-[9px] tracking-[0.28em] uppercase text-gray-300 group-hover:text-white transition-colors duration-400 px-8 py-4 font-light">
            Shop Collection
          </span>
        </Link>
      </div>

      {/* Bottom center — scroll hint */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10 hero-fade"
        style={{ animationDelay: "1.1s" }}
      >
        <div className="w-px h-8 bg-white/15 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full bg-white/40 scroll-line" />
        </div>
        <span className="text-[7px] tracking-[0.28em] uppercase text-white/20">
          Scroll
        </span>
      </div>

      <style>{`
        @keyframes heroReveal {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes imgReveal {
          from { opacity: 0; transform: scale(1.06); }
          to   { opacity: 1; transform: scale(1.02); }
        }
        @keyframes scrollLine {
          0%   { height: 0%;   top: 0%; }
          50%  { height: 100%; top: 0%; }
          100% { height: 0%;   top: 100%; }
        }
        .hero-line {
          opacity: 0;
          animation: heroReveal 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .hero-fade {
          opacity: 0;
          animation: heroReveal 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .hero-img-left {
          animation: imgReveal 1.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .hero-img-right {
          animation: imgReveal 1.6s cubic-bezier(0.16, 1, 0.3, 1) 0.15s forwards;
          opacity: 0;
        }
        .scroll-line {
          animation: scrollLine 2.2s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}
