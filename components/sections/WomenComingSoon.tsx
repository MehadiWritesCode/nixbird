'use client'

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

export default function WomensComingSoon() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
    setEmail('')
  }

  return (
    <div className="min-h-[85vh] bg-white grid grid-cols-1 lg:grid-cols-2">

      {/* Left — Image */}
      <div className="relative bg-stone-100 order-2 lg:order-1 min-h-[50vh] lg:min-h-full overflow-hidden">
        <div className="w-full h-full bg-gradient-to-br from-[#f0ebe3] via-[#e8e0d4] to-[#d8d0c4] flex items-center justify-center">
          <span
            className="text-[14px] tracking-[0.3em] uppercase text-stone-300"
            style={{ fontFamily: 'var(--font-cormorant)' }}
          >
            Women`s Collection
          </span>
        </div>

        {/* Corner Tag */}
        <div className="absolute top-8 left-8 flex flex-col gap-1">
          <div className="w-8 h-px bg-[#c4a882]" />
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#c4a882]">
            Coming Soon
          </span>
        </div>
      </div>

      {/* Right — Content */}
      <div className="flex flex-col justify-center px-8 py-16 lg:px-16 order-1 lg:order-2">

        {/* Eyebrow */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-px bg-[#c4a882]" />
          <span className="text-[10px] tracking-[0.22em] uppercase text-[#c4a882]">
            Launching Soon
          </span>
        </div>

        {/* Title */}
        <h1
          className="text-[48px] lg:text-[60px] font-light text-stone-800 leading-[1.05] tracking-tight mb-6"
          style={{ fontFamily: 'var(--font-cormorant)' }}
        >
          Women`s
          <span className="block italic text-stone-400">
            Collection
          </span>
        </h1>

        {/* Description */}
        <p className="text-[13px] text-stone-400 leading-[1.9] tracking-wide max-w-sm mb-10">
          We`re crafting something special for you. Minimal, intentional pieces designed for the modern woman. Be the first to know when we launch.
        </p>

        {/* Email Form */}
        {!submitted ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 max-w-sm">
            <p className="text-[10px] tracking-[0.16em] uppercase text-stone-500 font-medium">
              Get early access
            </p>
            <div className="flex">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                className="flex-1 border border-stone-200 border-r-0 px-4 py-3 text-[13px] text-stone-700 placeholder:text-stone-300 outline-none focus:border-stone-400 transition-colors bg-white tracking-wide"
              />
              <button
                type="submit"
                className="bg-stone-800 hover:bg-black text-white text-[10px] tracking-[0.14em] uppercase px-5 py-3 transition-colors duration-200 flex items-center gap-2 group shrink-0"
              >
                Notify
                <ArrowRight
                  className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
                  strokeWidth={1.5}
                />
              </button>
            </div>
            <p className="text-[11px] text-stone-300 tracking-wide">
              No spam. Unsubscribe anytime.
            </p>
          </form>
        ) : (
          <div className="max-w-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
                <svg className="w-3 h-3 text-emerald-600" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="text-[13px] text-stone-600 tracking-wide">
                You`re on the list!
              </p>
            </div>
            <p className="text-[12px] text-stone-400 tracking-wide">
              We`ll notify you as soon as the women`s collection launches.
            </p>
          </div>
        )}

        {/* Stats */}
        <div className="flex gap-8 mt-12 pt-8 border-t border-stone-100">
          <div>
            <p
              className="text-[28px] font-light text-stone-800"
              style={{ fontFamily: 'var(--font-cormorant)' }}
            >
              2025
            </p>
            <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400">
              Launch Year
            </p>
          </div>
          <div className="w-px bg-stone-100" />
          <div>
            <p
              className="text-[28px] font-light text-stone-800"
              style={{ fontFamily: 'var(--font-cormorant)' }}
            >
              100%
            </p>
            <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400">
              Premium Quality
            </p>
          </div>
          <div className="w-px bg-stone-100" />
          <div>
            <p
              className="text-[28px] font-light text-stone-800"
              style={{ fontFamily: 'var(--font-cormorant)' }}
            >
              BD
            </p>
            <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400">
              Made Local
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
