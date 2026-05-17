"use client";
import dynamic from "next/dynamic";

const FloatingContact = dynamic(
  () => import("@/components/ui/FloatingContact"),
  { ssr: false },
);
const Analytics = dynamic(
  () => import("@/components/pixel-google/FGAnalytics"),
  {
    ssr: false,
  },
);
const CookieConsent = dynamic(
  () => import("@/components/pixel-google/CookieConsent"),
  { ssr: false },
);

const WelcomeCouponProvider = dynamic(
  () => import("@/components/providers/WelcomeCouponProvider"),
  { ssr: false },
);

export default function ClientOnlyWrapper() {
  return (
    <>
      <Analytics />
      <CookieConsent />
      <FloatingContact />
      <WelcomeCouponProvider />
    </>
  );
}
