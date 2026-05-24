"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [shown, setShown] = useState(false);

  return (
    <div role="form" aria-label="Newsletter subscription" className="w-full">
      <div className="flex">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          placeholder="Your email address"
          autoComplete="email"
          className="flex-1 bg-white/[0.06] border border-white/10 border-r-0
                     text-white text-[12px] px-3 py-2.5 outline-none
                     placeholder:text-white/25 tracking-wide
                     focus:border-white/30 transition-colors duration-150"
        />
        <button
          onClick={() => setShown(true)}
          className="bg-white text-black text-[11px] tracking-[0.1em] uppercase
                     px-4 py-2.5 hover:bg-stone-100 active:opacity-50
                     transition-colors duration-200 whitespace-nowrap
                     focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/60"
        >
          Subscribe
        </button>
      </div>

      {shown && (
        <p
          className="text-[11px] text-white/35 tracking-wide mt-2"
          role="status"
        >
          Coming soon — we&apos;ll notify you when it&apos;s ready.
        </p>
      )}
    </div>
  );
}
