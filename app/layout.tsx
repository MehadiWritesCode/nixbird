import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  metadataBase: new URL( process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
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
    url: 'https://nixbird.com',
    siteName: 'Nixbird',
    title: 'Nixbird — Premium Minimal Fashion',
    description:
      'Premium minimal clothing for men. T-shirts, shirts, and jerseys crafted for the modern generation.',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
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
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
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
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
