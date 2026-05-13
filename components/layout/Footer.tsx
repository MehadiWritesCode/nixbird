import Link from "next/link";
import { ROUTES } from "@/constants/routes";

const shopLinks = [
  { label: "Men's Collection", href: ROUTES.men, active: true },
  { label: "T-Shirts", href: ROUTES.category("men", "t-shirt"), active: true },
  { label: "Shirts", href: ROUTES.category("men", "shirt"), active: true },
  { label: "Jerseys", href: ROUTES.category("men", "jersey"), active: true },
  { label: "Women's", href: ROUTES.women, active: false },
  { label: "New Arrivals", href: ROUTES.men, active: true },
];

const helpLinks = [
  { label: "Size Guide", href: "/size-guide" },
  { label: "Shipping Info", href: "/shipping-info" },
  { label: "Returns", href: "/returns" },
  { label: "Track Order", href: "/track-order" },
  { label: "Contact Us", href: "/contact" },
  { label: "FAQ", href: "/faq" },
];

const companyLinks = [
  { label: "About Nixbird", href: "/about" },
  { label: "Our Story", href: "/about#story" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
];

const socialLinks = [
  { label: "Instagram", href: "https://instagram.com/nixbird" },
  { label: "Facebook", href: "https://facebook.com/nixbird" },
  { label: "TikTok", href: "https://tiktok.com/@nixbird" },
];

const paymentMethods = ["bKash", "Nagad", "SSL", "COD"];

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] text-white pt-16">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        {/* Top Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/[0.08]">
          {/* Brand Column */}
          <div>
            <Link
              href={ROUTES.home}
              className="block text-2xl font-light tracking-[0.25em] uppercase mb-4"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              Nixbird
            </Link>
            <p className="text-[13px] text-white/40 leading-[1.8] tracking-wide mb-6">
              Premium minimal clothing for the modern generation. Crafted with
              intention, worn with purpose.
            </p>

            {/* Newsletter */}
            <p className="text-[11px] tracking-[0.1em] uppercase text-white/30 mb-3">
              Stay updated
            </p>
            <NewsletterForm />
          </div>

          {/* Shop Links */}
          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-white/40 font-medium mb-5">
              Shop
            </p>
            <ul className="flex flex-col gap-3">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  {link.active ? (
                    <Link
                      href={link.href}
                      className="text-[13px] text-white/55 hover:text-white transition-colors duration-200 tracking-wide"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-2 text-[13px] text-white/25">
                      {link.label}
                      <span className="text-[8px] tracking-[0.08em] uppercase text-amber-600/80 border border-amber-600/20 px-1.5 py-0.5 rounded-sm">
                        Soon
                      </span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Help Links */}
          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-white/40 font-medium mb-5">
              Help
            </p>
            <ul className="flex flex-col gap-3">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-white/55 hover:text-white transition-colors duration-200 tracking-wide"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-white/40 font-medium mb-5">
              Company
            </p>
            <ul className="flex flex-col gap-3">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-white/55 hover:text-white transition-colors duration-200 tracking-wide"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 flex-wrap">
          {/* Copyright */}
          <p className="text-[11px] text-white/25 tracking-wide">
            © {new Date().getFullYear()} Nixbird. All rights reserved.
          </p>

          {/* Payment Methods */}
          <div className="flex items-center gap-2">
            {paymentMethods.map((method) => (
              <span
                key={method}
                className="text-[10px] tracking-[0.06em] uppercase text-white/25 border border-white/10 px-2 py-1 rounded-sm"
              >
                {method}
              </span>
            ))}
          </div>

          {/* Socials */}
          <div className="flex items-center gap-4">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] tracking-[0.1em] uppercase text-white/30 hover:text-white transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// Newsletter Form — client component
function NewsletterForm() {
  return (
    <div className="flex">
      <input
        type="email"
        placeholder="Your email address"
        className="flex-1 bg-white/[0.06] border border-white/10 border-r-0 text-white text-[12px] px-3 py-2.5 outline-none placeholder:text-white/25 tracking-wide rounded-l-sm"
      />
      <button className="bg-white text-black text-[11px] tracking-[0.1em] uppercase px-4 py-2.5 hover:bg-stone-100 transition-colors duration-200 rounded-r-sm whitespace-nowrap">
        Subscribe
      </button>
    </div>
  );
}
