import { ROUTES } from "@/constants/routes";

export type SectionKey = "contact" | "shop" | "help" | "company";

export type NavLink = {
  label: string;
  href: string;
  active?: boolean; // false = "Soon" badge
};

export type Section = {
  label: string;
  links?: NavLink[];
};

export const FOOTER_SECTIONS: Record<SectionKey, Section> = {
  contact: {
    label: "Contact",
  },
  shop: {
    label: "Shop",
    links: [
      {
        label: "Men's Collection",
        href: ROUTES.department("clothing", "men"),
        active: true,
      },
      {
        label: "T-Shirts",
        href: ROUTES.category("clothing", "men", "t-shirt"),
        active: true,
      },
      {
        label: "Shirts",
        href: ROUTES.category("clothing", "men", "shirt"),
        active: true,
      },
      {
        label: "Jerseys",
        href: ROUTES.category("clothing", "men", "jersey"),
        active: true,
      },
      {
        label: "Women's",
        href: ROUTES.department("clothing", "women"),
        active: false,
      },
      {
        label: "New Arrivals",
        href: ROUTES.department("clothing", "men"),
        active: true,
      },
    ],
  },
  help: {
    label: "Help",
    links: [
      { label: "Size Guide", href: "/size-guide", active: true },
      { label: "Shipping Info", href: "/shipping-info", active: true },
      { label: "Returns", href: "/returns", active: true },
      { label: "Track Order", href: "/track-order", active: true },
      { label: "Contact Us", href: "/contact", active: true },
      { label: "FAQ", href: "/faq", active: true },
    ],
  },
  company: {
    label: "Company",
    links: [
      { label: "About Nixbird", href: "/about", active: true },
      { label: "Our Story", href: "/about#story", active: true },
      { label: "Privacy Policy", href: "/privacy-policy", active: true },
      { label: "Terms of Service", href: "/terms-of-service", active: true },
    ],
  },
};

export const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://instagram.com/nixbird",
    icon: "instagram",
  },
  { label: "Facebook", href: "https://facebook.com/nixbird", icon: "facebook" },
  { label: "TikTok", href: "https://tiktok.com/@nixbird", icon: "tiktok" },
] as const;
