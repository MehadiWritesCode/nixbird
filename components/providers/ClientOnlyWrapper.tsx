"use client";
/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import dynamic from "next/dynamic";

const FloatingContact = dynamic(
  () => import("@/components/ui/shared/FloatingContact"),
  { ssr: false },
);

const Analytics = dynamic(() => import("@/components/tracking/FGAnalytics"), {
  ssr: false,
});
const CookieConsent = dynamic(
  () => import("@/components/tracking/CookieConsent"),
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
