'use client'

import Script from 'next/script'
import { useEffect, useState, startTransition } from 'react'

const GA_ID = process.env.NEXT_PUBLIC_GA_ID!

export default function Analytics() {
  const [accepted, setAccepted] = useState<boolean | null>(null)

  useEffect(() => {
    const consent = localStorage.getItem('nixbird_cookie_consent')
    startTransition(() => {
      setAccepted(consent === 'accepted')
    })
  }, [])

  if (accepted !== true) return null

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  )
}
