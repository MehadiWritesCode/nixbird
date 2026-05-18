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
          <p className="text-[9px] tracking-[0.2em] uppercase text-white/40 mb-2">
            Stay in the loop
          </p>
          <p className="text-[12.5px] text-white/60 leading-[1.8]">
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
            <Link
              href={ROUTES.home}
              aria-label="Nixbird home"
              className="inline-block transition-opacity duration-200 hover:opacity-80 active:opacity-60 active:scale-95"
              style={{ transition: "opacity 200ms, transform 150ms" }}
            >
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
            <p className="text-[10px] text-white/55 leading-[1.8] mt-3 tracking-wide">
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
                className="
                  group flex items-center gap-2
                  text-[10px] tracking-[0.14em] uppercase
                  text-white/40
                  hover:text-white
                  active:text-white/70
                  transition-all duration-200
                  focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/30
                "
              >
                <span
                  className="
                    w-[3px] h-[3px] rounded-full bg-white/30 shrink-0
                    group-hover:bg-white group-hover:scale-150
                    group-active:scale-100
                    transition-all duration-200
                  "
                />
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
        <p className="text-[10.5px] text-white/40 tracking-wide">
          © {new Date().getFullYear()} Nixbird. All rights reserved.
        </p>
        <div className="flex items-center gap-1.5 flex-wrap">
          {paymentMethods.map((m) => (
            <span
              key={m}
              className="
                text-[8.5px] tracking-[0.06em] uppercase
                text-white/50
                border border-white/[0.12]
                px-2 py-1
                transition-all duration-200
                hover:text-white hover:border-white/30
              "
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
      <p className="text-[9px] tracking-[0.2em] uppercase text-white/45 mb-5">
        {label}
      </p>
      <ul className="flex flex-col">
        {links.map((link) =>
          link.active === false ? (
            <li
              key={link.label}
              className="flex items-center gap-2.5 py-[8px] border-b border-white/[0.05] last:border-b-0"
            >
              <span className="text-[12.5px] text-white/35">{link.label}</span>
              <span
                className="text-[7px] tracking-[0.12em] uppercase text-amber-500/70
                  border border-amber-500/25 px-1.5 py-[2px]"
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
                className="
                  group relative flex items-center
                  py-[8px] text-[12.5px]
                  text-white/55
                  hover:text-white
                  active:text-white/70
                  transition-all duration-200
                  focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/30
                  overflow-hidden
                "
              >
                {/* Sliding left accent bar on hover */}
                <span
                  className="
                    absolute left-0 top-1/2 -translate-y-1/2
                    w-[2px] h-0
                    bg-white
                    group-hover:h-[60%]
                    group-active:h-[40%] group-active:bg-white/50
                    transition-all duration-200 ease-out
                    rounded-full
                  "
                />
                {/* Text shifts right on hover */}
                <span
                  className="
                    translate-x-0
                    group-hover:translate-x-3
                    group-active:translate-x-2
                    transition-transform duration-200 ease-out
                  "
                >
                  {link.label}
                </span>
              </Link>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
