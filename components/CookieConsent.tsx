'use client'

import { useState, useEffect, startTransition } from 'react'

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)
  const [hiding, setHiding] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('nixbird_cookie_consent')
    if (!consent) {
      const timer = setTimeout(() => {
        startTransition(() => setVisible(true))
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [])

  const dismiss = (choice: 'accepted' | 'declined') => {
    localStorage.setItem('nixbird_cookie_consent', choice)
    setHiding(true)
    setTimeout(() => startTransition(() => setVisible(false)), 400)
  }

  if (!visible) return null

  return (
    <>
      <style>{`
        @keyframes nb-slide-up {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes nb-slide-down {
          from { opacity: 1; transform: translateY(0); }
          to   { opacity: 0; transform: translateY(24px); }
        }
        .nb-slide-up { animation: nb-slide-up 0.45s cubic-bezier(0.16,1,0.3,1) forwards; }
        .nb-slide-down { animation: nb-slide-down 0.4s ease forwards; }
      `}</style>

      <div
        className={`fixed bottom-0 left-0 right-0 z-[9999] px-4 pb-5 ${hiding ? 'nb-slide-down' : 'nb-slide-up'}`}
      >
        <div className="max-w-3xl mx-auto bg-white border border-gray-200 shadow-[0_4px_32px_rgba(0,0,0,0.08)] px-6 py-5">

          {/* Label */}
          <p className="text-[0.6rem] tracking-[0.18em] uppercase text-gray-300 mb-2 font-[family-name:var(--font-dm-sans)]">
            Cookie Preferences
          </p>

          {/* Inner row */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">

            {/* Text */}
            <p className="text-[0.8rem] leading-relaxed text-gray-400 font-[family-name:var(--font-dm-sans)] m-0 flex-1">
              We use cookies to analyse traffic and personalise your experience via{' '}
              <span className="text-gray-900 font-medium">Google Analytics</span> and{' '}
              <span className="text-gray-900 font-medium">Meta Pixel</span>.
              You can accept or decline at any time.
            </p>

            {/* Divider - desktop only */}
            <div className="hidden sm:block w-px h-9 bg-gray-100 shrink-0" />

            {/* Buttons */}
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => dismiss('declined')}
                className="flex-1 sm:flex-none text-[0.65rem] tracking-[0.14em] uppercase px-5 py-2.5 border border-gray-200 text-gray-400 bg-white font-[family-name:var(--font-dm-sans)] cursor-pointer transition-all duration-150 hover:bg-gray-50 hover:text-gray-700 hover:border-gray-300 active:scale-95 active:bg-gray-100 active:text-gray-900"
              >
                Decline
              </button>

              <button
                onClick={() => dismiss('accepted')}
                className="flex-1 sm:flex-none text-[0.65rem] tracking-[0.14em] uppercase px-6 py-2.5 bg-gray-900 text-white border border-gray-900 font-[family-name:var(--font-dm-sans)] cursor-pointer transition-all duration-150 hover:bg-gray-700 active:scale-95 active:bg-black"
              >
                Accept All
              </button>
            </div>
          </div>

          {/* Bottom branding */}
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[0.58rem] tracking-[0.2em] uppercase text-gray-400 font-[family-name:var(--font-dm-sans)]">
              Nixbird — Considered Menswear
            </span>
            <span className="text-[0.58rem] tracking-wide text-gray-400 font-[family-name:var(--font-dm-sans)]">
              nixbird.com
            </span>
          </div>

        </div>
      </div>
    </>
  )
}
