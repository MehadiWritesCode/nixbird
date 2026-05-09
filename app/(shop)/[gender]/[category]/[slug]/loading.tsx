'use client'

import { useState, useEffect } from 'react'

// ─── Shimmer ──────────────────────────────────────────────────────────────────

const KEYFRAMES = `
@keyframes pd-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`

const SHIMMER: React.CSSProperties = {
  display: 'block',
  background: 'linear-gradient(90deg, #f5f5f4 25%, #ebe8e4 50%, #f5f5f4 75%)',
  backgroundSize: '200% 100%',
  animation: 'pd-shimmer 1.5s ease-in-out infinite',
  borderRadius: '2px',
}

function Bone({
  w = '100%',
  h = '12px',
  style,
}: {
  w?: string | number
  h?: string | number
  style?: React.CSSProperties
}) {
  return <span style={{ ...SHIMMER, width: w, height: h, ...style }} />
}

// ─── Breakpoint hook ──────────────────────────────────────────────────────────

function useBreakpoint() {
  const get = () => {
    if (typeof window === 'undefined') return 'lg'
    return window.innerWidth < 1024 ? 'sm' : 'lg'
  }
  const [bp, setBp] = useState<'sm' | 'lg'>(get)
  useEffect(() => {
    const fn = () => setBp(get())
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return bp
}

// ─── Sub-skeletons ────────────────────────────────────────────────────────────

/** Mirrors: grid grid-cols-4 gap-1 thumbnail strip */
function ThumbnailStrip() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
      {[1, 0.55, 0.55, 0.55].map((opacity, i) => (
        <Bone
          key={i}
          style={{ aspectRatio: '3/4', width: '100%', height: undefined, opacity, borderRadius: '2px' }}
        />
      ))}
    </div>
  )
}

/** Mirrors: flex flex-wrap gap-2, min-w-[48px] h-12 size buttons */
function SizeGrid() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
      {[48, 48, 48, 56, 64].map((w, i) => (
        <Bone key={i} w={`${w}px`} h="48px" style={{ flexShrink: 0 }} />
      ))}
    </div>
  )
}

/** Mirrors: 3 accordion rows with border-b border-stone-200 */
function AccordionRows() {
  return (
    <div style={{ marginBottom: '24px' }}>
      {[100, 130, 150].map((w, i) => (
        <div key={i} style={{ borderBottom: '1px solid #e7e5e4', padding: '16px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Bone w={`${w}px`} h="11px" />
            <Bone w="14px" h="14px" style={{ flexShrink: 0 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Mirrors: bg-stone-50 p-4 delivery box */
function DeliveryBox() {
  return (
    <div style={{ background: '#fafaf9', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {['55%', '68%', '42%'].map((w, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Bone w="16px" h="16px" style={{ flexShrink: 0 }} />
          <Bone w={w} h="12px" />
        </div>
      ))}
    </div>
  )
}

/** Mirrors: SimilarProducts / RecentlyViewed horizontal scroll strip */
function HorizontalStrip({ label }: { label: string }) {
  const CARD_W = 'clamp(120px, 15vw, 160px)'
  return (
    <section style={{ marginTop: '40px', paddingTop: '28px', borderTop: '1px solid #f5f5f4' }}>
      {/* section label */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <Bone w="110px" h="9px" />
        {/* dot indicators placeholder */}
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          {[1, 0.3, 0.3].map((op, i) => (
            <Bone key={i} w={i === 0 ? '16px' : '6px'} h="6px" style={{ borderRadius: '999px', opacity: op }} />
          ))}
        </div>
      </div>
      {/* card strip */}
      <div style={{ display: 'flex', gap: '12px', overflow: 'hidden' }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} style={{ flexShrink: 0, width: CARD_W, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Bone style={{ aspectRatio: '3/4', width: '100%', height: undefined, borderRadius: '2px' }} />
            <Bone w="80%" h="11px" />
            <Bone w="45%" h="11px" />
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function ProductDetailLoading() {
  const bp = useBreakpoint()
  const isLg = bp === 'lg'

  // Mirrors: px-4 lg:px-16 xl:px-24  py-8
  const hPad = isLg ? '32px 96px' : '32px 16px'

  return (
    <>
      <style>{KEYFRAMES}</style>

      <div style={{ background: '#ffffff', padding: hPad }}>

        {/* ── Breadcrumb ──────────────────────────────────────────────────── */}
        {/* Mirrors: flex items-center gap-1.5 text-[11px] mb-8 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '32px' }}>
          {['28px', '6px', '32px', '6px', '52px', '6px', '110px'].map((w, i) => (
            <Bone key={i} w={w} h="11px" style={{ borderRadius: i % 2 === 1 ? '1px' : '2px' }} />
          ))}
        </div>

        {/* ── Main grid ───────────────────────────────────────────────────── */}
        {/* Mirrors: grid-cols-1 lg:grid-cols-[480px_1fr] gap-8 lg:gap-16 */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isLg ? '480px 1fr' : '1fr',
            gap: isLg ? '64px' : '32px',
            alignItems: 'flex-start',
          }}
        >

          {/* ── LEFT: Images ──────────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {/* Main image — height: 420px */}
            <Bone style={{ width: '100%', height: '420px', borderRadius: '2px' }} />
            {/* Thumbnails */}
            <ThumbnailStrip />
          </div>

          {/* ── RIGHT: Info ───────────────────────────────────────────────── */}
          <div style={{ paddingTop: isLg ? '8px' : '0', display: 'flex', flexDirection: 'column', gap: 0 }}>

            {/* Category label — text-[10px] uppercase text-[#c4a882] mb-2 */}
            <Bone w="72px" h="10px" style={{ marginBottom: '8px' }} />

            {/* Product name — Cormorant text-[38px] font-light mb-4 */}
            <Bone w="90%" h="36px" style={{ marginBottom: '6px' }} />
            <Bone w="58%" h="36px" style={{ marginBottom: '16px' }} />

            {/* Price row — flex items-center gap-3 mb-5 pb-5 border-b */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                paddingBottom: '20px',
                borderBottom: '1px solid #e7e5e4',
                marginBottom: '20px',
              }}
            >
              <Bone w="110px" h="22px" />
              <Bone w="80px" h="16px" style={{ opacity: 0.5 }} />
              <Bone w="46px" h="22px" style={{ borderRadius: '1px' }} />
            </div>

            {/* Size section — mb-5 */}
            <div style={{ marginBottom: '20px' }}>
              {/* "Size" label + size guide link */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <Bone w="130px" h="10px" />
                <Bone w="60px" h="10px" />
              </div>
              <SizeGrid />
            </div>

            {/* Stock indicator — flex items-center gap-2 mb-5 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <Bone w="6px" h="6px" style={{ borderRadius: '50%', flexShrink: 0 }} />
              <Bone w="120px" h="12px" />
            </div>

            {/* Action buttons — flex gap-2 mb-6 */}
            {/* Add to Cart | Buy Now | ♡ */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
              <Bone style={{ flex: 1, height: '56px', borderRadius: '1px' }} />
              <Bone style={{ flex: 1, height: '56px', borderRadius: '1px' }} />
              <Bone w="56px" h="56px" style={{ flexShrink: 0, borderRadius: '1px' }} />
            </div>

            {/* Accordions */}
            <AccordionRows />

            {/* Delivery info box */}
            <DeliveryBox />
          </div>
        </div>

        {/* ── SimilarProducts + RecentlyViewed strips ──────────────────────── */}
        <HorizontalStrip label="Picked for You" />
        <HorizontalStrip label="Recently Viewed" />
      </div>
    </>
  )
}
