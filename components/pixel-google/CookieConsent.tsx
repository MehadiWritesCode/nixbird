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
    setTimeout(() => startTransition(() => setVisible(false)), 380)
  }

  if (!visible) return null

  return (
    <>
      <style>{`
        @keyframes nb-up {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes nb-down {
          from { opacity: 1; transform: translateY(0); }
          to   { opacity: 0; transform: translateY(16px); }
        }
        .nb-up   { animation: nb-up   0.45s cubic-bezier(0.16,1,0.3,1) forwards; }
        .nb-down { animation: nb-down 0.38s ease forwards; }
      `}</style>

      <div
        className={`fixed bottom-0 left-0 right-0 z-[9999] flex justify-center px-4 pb-6
          ${hiding ? 'nb-down' : 'nb-up'}`}
      >
        <div className="w-full max-w-2xl border-t border-[#d6cfc4] bg-[#faf9f7] px-8 py-7">

          <p className="mb-4 text-[9px] font-light tracking-[0.22em] uppercase text-[#b0a99e]">
            Cookie preferences
          </p>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-10">

            <p className="flex-1 text-[12.5px] font-light leading-[1.85] tracking-[0.02em] text-[#7a7268]">
              We use cookies for analytics and personalisation via{' '}
              <span className="font-normal text-[#2c2a26]">Google Analytics</span> and{' '}
              <span className="font-normal text-[#2c2a26]">Meta Pixel</span>.
              You may accept or decline at any time.
            </p>

            <div className="flex flex-row gap-2 sm:flex-col">
              <button
                onClick={() => dismiss('accepted')}
                className="flex-1 sm:flex-none bg-[#1e1c19] px-7 py-2.5 text-[9px] font-light tracking-[0.22em] uppercase text-[#faf9f7] transition-colors duration-200 hover:bg-black active:scale-[0.98]"
              >
                Accept all
              </button>
              <button
                onClick={() => dismiss('declined')}
                className="flex-1 sm:flex-none border border-[#d6cfc4] bg-transparent px-7 py-2.5 text-[9px] font-light tracking-[0.22em] uppercase text-[#9e9890] transition-all duration-200 hover:border-[#9e9890] hover:text-[#2c2a26] active:scale-[0.98]"
              >
                Decline
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#ede8e1] pt-4">
            <span className="text-[13px] font-light tracking-[0.18em] uppercase text-[#2c2a26]">
              Nixbird
            </span>
            <span className="text-[9px] font-light tracking-[0.14em] text-[#b0a99e]">
              nixbird.com
            </span>
          </div>

        </div>
      </div>
    </>
  )
}
