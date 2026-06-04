"use client";

import Link from "next/link";
import NewsletterForm from "./NewsletterForm";

const socialLinks = [
  {
    label: "Instagram",
    href: "https://instagram.com/nixbird",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        width="15"
        height="15"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://facebook.com/nixbird",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        width="15"
        height="15"
        aria-hidden="true"
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/880xxxxxxxxxx",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        width="15"
        height="15"
        aria-hidden="true"
      >
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.556 4.112 1.523 5.83L.044 23.447a.75.75 0 0 0 .92.92l5.687-1.498A11.952 11.952 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22a9.952 9.952 0 0 1-5.042-1.362l-.361-.214-3.737.984.984-3.672-.235-.374A9.953 9.953 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
      </svg>
    ),
  },
  {
    label: "Twitter / X",
    href: "https://x.com/nixbird",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        width="15"
        height="15"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

const navLinks = [
  {
    heading: "Shop",
    links: [
      { label: "New Arrivals", href: "/new" },
      { label: "Men", href: "/men" },
      { label: "Women", href: "/women" },
      { label: "Accessories", href: "/accessories" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Sustainability", href: "/sustainability" },
      { label: "Careers", href: "/careers" },
      { label: "Press", href: "/press" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "Shipping & Returns", href: "/shipping" },
      { label: "Size Guide", href: "/size-guide" },
      { label: "FAQ", href: "/faq" },
    ],
  },
];

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Cookie Policy", href: "/cookies" },
];

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] text-white border-t border-white/10">
      {/* ── Main Section ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {/*
          Mobile:  stacked — brand → nav → newsletter
          Desktop: 2-col — [brand + newsletter | nav]
        */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* Left col — Brand + Newsletter */}
          <div className="flex flex-col justify-between gap-10">
            {/* Brand */}
            <Link
              href="/"
              className="text-white text-base tracking-[0.2em] uppercase font-light hover:text-white/70 active:text-white/40 transition-colors duration-150 self-start"
            >
              Nixbird
            </Link>

            {/* Newsletter */}
            <div>
              <span className="text-[10px] tracking-[0.3em] text-white/30 uppercase block mb-1.5">
                Inner Circle
              </span>
              <p className="text-xs text-white/40 font-light mb-4">
                New arrivals. Early access. Nothing more.
              </p>
              <NewsletterForm />
              <p className="mt-3 text-white/20 text-[10px] font-light leading-relaxed">
                By joining, you agree to our{" "}
                <Link
                  href="/privacy"
                  className="underline underline-offset-2 hover:text-white/45 transition-colors duration-150"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/terms"
                  className="underline underline-offset-2 hover:text-white/45 transition-colors duration-150"
                >
                  Terms of Use
                </Link>
                .
              </p>
            </div>
          </div>

          {/* Right col — Nav */}
          <nav aria-label="Footer navigation">
            <div className="grid grid-cols-3 gap-6 sm:gap-8">
              {navLinks.map((col) => (
                <div key={col.heading}>
                  <p className="text-[10px] tracking-[0.25em] text-white/30 uppercase mb-3 sm:mb-4">
                    {col.heading}
                  </p>
                  <ul className="flex flex-col gap-2 sm:gap-2.5 list-none m-0 p-0">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="text-white/45 text-[11px] sm:text-xs font-light leading-none hover:text-white active:text-white/50 transition-colors duration-150"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        </div>
      </div>

      {/* ── Bottom Bar ── */}
      <div className="border-t border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex flex-col-reverse items-center gap-3 sm:flex-row sm:justify-between">
            {/* Copyright + Legal */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
              <span className="text-white/20 text-[10px] tracking-widest uppercase">
                © {new Date().getFullYear()} Nixbird
              </span>
              {legalLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-white/20 text-[10px] tracking-wider uppercase hover:text-white/50 active:text-white/30 transition-colors duration-150"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Social */}
            <nav aria-label="Social media links">
              <ul className="flex items-center gap-4 list-none m-0 p-0">
                {socialLinks.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="text-white/30 hover:text-white/70 active:text-white/40 transition-colors duration-150 block"
                    >
                      {s.icon}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
