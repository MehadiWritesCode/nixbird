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

import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

import ClientOnlyWrapper from "../components/providers/ClientOnlyWrapper";
import PWARegister from "../components/providers/PWARegister";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: {
    default: "Nixbird — Premium Minimal Fashion",
    template: "%s | Nixbird",
  },
  description:
    "Nixbird is a premium Bangladeshi fashion brand offering minimal, clean clothing for men. Shop T-shirts, shirts, and jerseys.",
  keywords: [
    "Nixbird",
    "fashion bangladesh",
    "men clothing bangladesh",
    "premium t-shirt bangladesh",
    "minimal fashion bd",
    "shirt jersey bangladesh",
  ],
  authors: [{ name: "Nixbird" }],
  creator: "Nixbird",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    siteName: "Nixbird",
    title: "Nixbird — Premium Minimal Fashion",
    description:
      "Premium minimal clothing for men. T-shirts, shirts, and jerseys crafted for the modern generation.",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Nixbird — Premium Minimal Fashion",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nixbird — Premium Minimal Fashion",
    description:
      "Premium minimal clothing for men. T-shirts, shirts, and jerseys crafted for the modern generation.",
    images: ["/images/twitter-image.jpg"],
  },
  robots: {
    index: false, // need true later
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className={`${cormorant.variable} ${dmSans.variable} antialiased`}
      >
        <PWARegister />
        <ClientOnlyWrapper />
        {children}
        <Toaster position="top-center" richColors />
        <Analytics />
      </body>
    </html>
  );
}
