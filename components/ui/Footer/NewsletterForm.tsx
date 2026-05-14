"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [showMsg, setShowMsg] = useState(false);

  function handleSubmit() {
    setShowMsg(true);
    setTimeout(() => setShowMsg(false), 3000);
  }

  return (
    <div>
      <div className="flex">
        <input
          type="email"
          placeholder="Your email address"
          className="flex-1 bg-white/[0.06] border border-white/10 border-r-0 text-white text-[12px] px-3 py-2.5 outline-none placeholder:text-white/25 tracking-wide"
        />
        <button
          onClick={handleSubmit}
          className="bg-white text-black text-[11px] tracking-[0.1em] uppercase px-4 py-2.5 hover:bg-stone-100 active:opacity-50 transition-colors duration-200 whitespace-nowrap"
        >
          Subscribe
        </button>
      </div>

      <p
        className={`text-[11px] text-white/40 tracking-wide mt-2 transition-opacity duration-300 ${
          showMsg ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        Coming soon — we&apos;ll notify you when it&apos;s ready.
      </p>
    </div>
  );
}
