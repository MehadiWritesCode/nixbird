'use client'

import { useState, useEffect } from 'react'

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('nixbird_cookie_consent')
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('nixbird_cookie_consent', 'accepted')
    setVisible(false)
  }

  const handleDecline = () => {
    localStorage.setItem('nixbird_cookie_consent', 'declined')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '2rem',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        width: '90%',
        maxWidth: '600px',
        backgroundColor: '#111',
        color: '#f5f5f5',
        padding: '1.5rem 2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        fontFamily: 'var(--font-dm-sans, sans-serif)',
        letterSpacing: '0.02em',
        boxShadow: '0 8px 40px rgba(0,0,0,0.25)',
        animation: 'slideUp 0.4s ease',
      }}
    >
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(20px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
        <div>
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#888', marginBottom: '0.4rem' }}>
            Cookie Preferences
          </p>
          <p style={{ fontSize: '0.85rem', lineHeight: '1.6', color: '#ccc', maxWidth: '420px' }}>
            We use cookies to analyse traffic and improve your experience. By continuing, you agree to our use of Google Analytics and Meta Pixel.
          </p>
        </div>
        {/* Nixbird wordmark accent */}
        <span style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: '#444', flexShrink: 0, paddingTop: '2px' }}>
          NIXBIRD
        </span>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button
          onClick={handleAccept}
          style={{
            backgroundColor: '#f5f5f5',
            color: '#111',
            border: 'none',
            padding: '0.6rem 1.75rem',
            fontSize: '0.7rem',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            fontFamily: 'inherit',
            transition: 'background 0.2s',
          }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#fff')}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#f5f5f5')}
        >
          Accept All
        </button>
        <button
          onClick={handleDecline}
          style={{
            backgroundColor: 'transparent',
            color: '#888',
            border: '1px solid #333',
            padding: '0.6rem 1.75rem',
            fontSize: '0.7rem',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            fontFamily: 'inherit',
            transition: 'color 0.2s, border-color 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#f5f5f5'; e.currentTarget.style.borderColor = '#666' }}
          onMouseLeave={e => { e.currentTarget.style.color = '#888'; e.currentTarget.style.borderColor = '#333' }}
        >
          Decline
        </button>
      </div>
    </div>
  )
}
