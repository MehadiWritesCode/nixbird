"use client"

import Image from "next/image"
import Link from "next/link"
import { useState, useEffect } from "react"

const slides = [
  {
    src: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1400&q=80",
    alt: "HELYX SS 2025 — Dark Editorial",
    headline: ["Wear", "the", "Unseen."],
  },
  {
    src: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=1400&q=80",
    alt: "HELYX — Men's Collection",
    headline: ["Wear", "what", "you are."],
  },
  {
    src: "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=1400&q=80",
    alt: "HELYX — Premium Streetwear",
    headline: ["Born", "from", "DNA."],
  },
]


const stats = [
  { num: "100%", label: "Premium Fabric" },
  { num: "Hand", label: "Stitched Details" },
  { num: "Zero", label: "Compromise" },
  { num: "One", label: "Standard: Perfect" },
]

export default function HeroSection() {
  const [current, setCurrent] = useState(0)
  const [fading, setFading]   = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setFading(true)
      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % slides.length)
        setFading(false)
      }, 800)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const goTo = (i: number) => {
    if (i === current) return
    setFading(true)
    setTimeout(() => {
      setCurrent(i)
      setFading(false)
    }, 800)
  }

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative h-[91vh] min-h-[580px] overflow-hidden">

        {/* Slides */}
        {slides.map((slide, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-opacity duration-[800ms] ease-in-out"
            style={{ opacity: current === i && !fading ? 1 : 0, zIndex: current === i ? 1 : 0 }}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              priority={i === 0}
              className="object-cover object-top"
              sizes="100vw"
            />
          </div>
        ))}

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/35 z-10" />

        {/* Top badge */}
        <div
          className="absolute top-7 left-1/2 -translate-x-1/2 z-20 border border-white/20 px-5 py-1.5 whitespace-nowrap"
        >
          <span className="text-[9px] tracking-[0.2em] uppercase text-white/80">
            SS 2025 — New Collection
          </span>
        </div>

        {/* Main content */}
        <div className="absolute inset-0 flex flex-col justify-end px-14 pb-14 z-20">
          <div className="flex items-end justify-between gap-10">

            {/* Left */}
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <span className="w-7 h-px bg-white/50" />
                <span
                  className="text-[9px] tracking-[0.22em] uppercase text-white/60"

                >
                  Woven into your DNA
                </span>
              </div>

              <h1
                className="text-[80px] leading-[.95] tracking-tight text-white mb-7 transition-opacity duration-700"
                style={{fontWeight: 300, opacity: fading ? 0 : 1 }}
              >
                {slides[current].headline[0]}<br />
                <em className="text-white/70 not-italic">
                  {slides[current].headline[1]}
                </em><br />
                {slides[current].headline[2]}
              </h1>

              <div className="flex items-center gap-5">
                <Link
                  href="/shop"
                  className="bg-white text-zinc-900 text-[10px] tracking-[0.18em] uppercase px-9 py-3.5 hover:bg-white/88 transition-colors"

                >
                  Explore Collection
                </Link>
                <Link
                  href="/lookbook"
                  className="text-[10px] tracking-[0.16em] uppercase text-white/55 border-b border-white/25 pb-0.5 hover:text-white hover:border-white/70 transition-all"

                >
                  View Lookbook →
                </Link>
              </div>
            </div>

            {/* Right — quality stats */}
            <div className="flex flex-col min-w-[200px] pb-1">
              <div className="flex gap-7 py-4">
                {stats.slice(0, 2).map((s) => (
                  <div key={s.label}>
                    <p className="text-[28px] leading-none text-white" style={{fontWeight: 300 }}>
                      {s.num}
                    </p>
                    <p className="text-[9px] tracking-[0.16em] uppercase text-white/40 mt-1.5" >
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex gap-7 py-4 border-t border-white/12">
                {stats.slice(2, 4).map((s) => (
                  <div key={s.label}>
                    <p className="text-[28px] leading-none text-white" style={{fontWeight: 300 }}>
                      {s.num}
                    </p>
                    <p className="text-[9px] tracking-[0.16em] uppercase text-white/40 mt-1.5" >
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Slide indicators */}
          <div className="flex items-center gap-2 mt-10">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className="transition-all duration-500 cursor-pointer"
                style={{
                  width: current === i ? "32px" : "6px",
                  height: "2px",
                  background: current === i ? "#fff" : "rgba(255,255,255,0.3)",
                  border: "none",
                  padding: 0,
                }}
              />
            ))}
            <span
              className="ml-3 text-[10px] text-white/40 tracking-widest"

            >
              0{current + 1} / 0{slides.length}
            </span>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5">
          <div className="w-px h-10 overflow-hidden bg-white/15">
            <div className="w-px h-10 bg-white animate-scroll-down" />
          </div>
          <span className="text-[9px] tracking-[0.18em] uppercase text-white/35" >
            Scroll
          </span>
        </div>

        {/* Vertical text */}
        <p
          className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-[9px] tracking-[0.22em] uppercase text-white/18 whitespace-nowrap pointer-events-none z-20"

        >
          NIXBIRD — Premium Clothing
        </p>
      </section>

    </>
  )
}
