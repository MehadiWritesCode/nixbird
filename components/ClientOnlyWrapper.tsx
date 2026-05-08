'use client'
import dynamic from 'next/dynamic'

const FloatingContact = dynamic(() => import('@/components/ui/FloatingContact'), { ssr: false })
const Analytics = dynamic(() => import('@/components/analytics'), { ssr: false })
const CookieConsent = dynamic(() => import('@/components/CookieConsent'), { ssr: false })

export default function ClientOnlyWrapper() {
  return (
    <>
      <Analytics />
      <CookieConsent />
      <FloatingContact />
    </>
  )
}
