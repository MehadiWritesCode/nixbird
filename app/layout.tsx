import type { Metadata } from 'next'
import { Cormorant_Garamond, DM_Sans } from 'next/font/google'
import './globals.css'
import FloatingContact from '@/components/ui/FloatingContact'
import Analytics from '@/components/analytics'
import CookieConsent from '../components/CookieConsent'
const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin'],
  weight: ['300', '400', '500'],
})

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
  weight: ['300', '400', '500'],
})

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  ),
  title: {
    default: 'Nixbird — Premium Minimal Fashion',
    template: '%s | Nixbird',
  },
  description:
    'Nixbird is a premium Bangladeshi fashion brand offering minimal, clean clothing for men. Shop T-shirts, shirts, and jerseys.',
  keywords: [
    'Nixbird',
    'fashion bangladesh',
    'men clothing bangladesh',
    'premium t-shirt bangladesh',
    'minimal fashion bd',
    'shirt jersey bangladesh',
  ],
  authors: [{ name: 'Nixbird' }],
  creator: 'Nixbird',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    siteName: 'Nixbird',
    title: 'Nixbird — Premium Minimal Fashion',
    description:
      'Premium minimal clothing for men. T-shirts, shirts, and jerseys crafted for the modern generation.',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1024,//1200
        height: 1024,//630
        alt: 'Nixbird — Premium Minimal Fashion',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nixbird — Premium Minimal Fashion',
    description:
      'Premium minimal clothing for men. T-shirts, shirts, and jerseys crafted for the modern generation.',
    images: ['/images/og-image.jpg'],
  },
  robots: {
    index: false, //need true later
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning
        className={`${cormorant.variable} ${dmSans.variable} antialiased`}
      >
        <Analytics />
        <CookieConsent/>
        {children}
        <FloatingContact />
      </body>
    </html>
  )
}
