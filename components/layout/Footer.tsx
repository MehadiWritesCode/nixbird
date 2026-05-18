import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/constants/routes";
import { FOOTER_SECTIONS, SOCIAL_LINKS } from "@/constants/footerData";
import NewsletterForm from "../ui/Footer/NewsletterForm";

const paymentMethods = ["bKash", "Nagad", "SSL", "COD"];

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] text-white">
      {/* ── Newsletter strip ── */}
      <div
        className="grid grid-cols-2 gap-8 px-8 py-7 border-b border-white/[0.08]
                      max-[700px]:grid-cols-1 max-[700px]:gap-5 max-[700px]:px-5"
      >
        <div>
          <p className="text-[9px] tracking-[0.2em] uppercase text-white/20 mb-2">
            Stay in the loop
          </p>
          <p className="text-[12.5px] text-white/30 leading-[1.8]">
            New arrivals, restocks, and exclusive drops — straight to your
            inbox.
          </p>
        </div>
        <div className="flex items-center">
          <NewsletterForm />
        </div>
      </div>

      {/* ── Grid ── */}
      <div
        className="grid border-b border-white/[0.08]
                      grid-cols-4
                      max-[900px]:grid-cols-2
                      max-[460px]:grid-cols-1"
      >
        {/* Logo + Social */}
        <div
          className="px-8 py-10 flex flex-col justify-between
                        border-r border-white/[0.08]
                        max-[900px]:border-b max-[900px]:col-span-2 max-[900px]:border-r-0
                        max-[460px]:col-span-1
                        max-[460px]:border-b"
        >
          <div>
            <Link href={ROUTES.home} aria-label="Nixbird home">
              <div className="bg-white rounded-full inline-block">
                <Image
                  src="/logo.png"
                  alt="Nixbird"
                  width={100}
                  height={30}
                  style={{ width: "50px", height: "auto" }}
                />
              </div>
            </Link>
            <p className="text-[10px] text-white/20 leading-[1.8] mt-3 tracking-wide">
              Premium streetwear
              <br />
              crafted for the bold.
            </p>
          </div>
          <div
            className="flex flex-row gap-6 mt-8
                          max-[900px]:flex-row
                          max-[460px]:flex-col max-[460px]:gap-3"
          >
            {SOCIAL_LINKS.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Nixbird on ${s.label}`}
                className="flex items-center gap-2 text-[10px] tracking-[0.14em] uppercase
                           text-white/22 hover:text-white/60 transition-colors duration-150
                           focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/20"
              >
                <span className="w-[3px] h-[3px] rounded-full bg-white/20 shrink-0" />
                {s.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Shop */}
        <FooterCol
          label="Shop"
          links={FOOTER_SECTIONS.shop.links ?? []}
          className="border-r border-white/[0.08]
                     max-[900px]:border-b max-[900px]:border-r
                     max-[460px]:border-r-0 max-[460px]:border-b"
        />

        {/* Help */}
        <FooterCol
          label="Help"
          links={FOOTER_SECTIONS.help.links ?? []}
          className="border-r border-white/[0.08]
                     max-[900px]:border-b max-[900px]:border-r-0
                     max-[460px]:border-r-0 max-[460px]:border-b"
        />

        {/* Company */}
        <FooterCol
          label="Company"
          links={FOOTER_SECTIONS.company.links ?? []}
          className="max-[900px]:border-r-0"
        />
      </div>

      {/* ── Bottom bar ── */}
      <div
        className="flex items-center justify-between flex-wrap gap-3 px-8 py-4
                      max-[460px]:px-5"
      >
        <p className="text-[10.5px] text-white/18 tracking-wide">
          © {new Date().getFullYear()} Nixbird. All rights reserved.
        </p>
        <div className="flex items-center gap-1.5 flex-wrap">
          {paymentMethods.map((m) => (
            <span
              key={m}
              className="text-[8.5px] tracking-[0.06em] uppercase text-white/18
                         border border-white/[0.08] px-2 py-1"
            >
              {m}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}

// ── Column ────────────────────────────────────────────────────────────────────
function FooterCol({
  label,
  links,
  className = "",
}: {
  label: string;
  links: { label: string; href: string; active?: boolean }[];
  className?: string;
}) {
  return (
    <div className={`px-8 py-10 max-[460px]:px-5 ${className}`}>
      <p className="text-[9px] tracking-[0.2em] uppercase text-white/25 mb-5">
        {label}
      </p>
      <ul className="flex flex-col">
        {links.map((link) =>
          link.active === false ? (
            <li
              key={link.label}
              className="flex items-center gap-2.5 py-[8px] border-b border-white/[0.05] last:border-b-0"
            >
              <span className="text-[12.5px] text-white/20">{link.label}</span>
              <span
                className="text-[7px] tracking-[0.12em] uppercase text-amber-600/60
                               border border-amber-600/20 px-1.5 py-[2px]"
              >
                Soon
              </span>
            </li>
          ) : (
            <li
              key={link.label}
              className="border-b border-white/[0.05] last:border-b-0"
            >
              <Link
                href={link.href}
                className="block py-[8px] text-[12.5px] text-white/38 hover:text-white/85
                           hover:pl-1 transition-all duration-150
                           focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/20"
              >
                {link.label}
              </Link>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
