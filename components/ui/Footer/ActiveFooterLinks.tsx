"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type FooterLink = {
  label: string;
  href: string;
  active?: boolean; // false = "Soon" badge, not related to route active state
};

type Props = {
  links: FooterLink[];
};

export default function ActiveFooterLinks({ links }: Props) {
  const pathname = usePathname();

  return (
    <ul className="flex flex-col gap-3">
      {links.map((link) => {
        // "Soon" links — not navigable
        if (link.active === false) {
          return (
            <li key={link.label}>
              <span className="flex items-center gap-2 text-[13px] text-white/25">
                {link.label}
                <span className="text-[8px] tracking-[0.08em] uppercase text-amber-600/80 border border-amber-600/20 px-1.5 py-0.5">
                  Soon
                </span>
              </span>
            </li>
          );
        }

        const isActive =
          link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);

        return (
          <li key={link.label}>
            <Link
              href={link.href}
              className={`text-[13px] tracking-wide transition-colors duration-200 active:opacity-50 ${
                isActive ? "text-white" : "text-white/55 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
