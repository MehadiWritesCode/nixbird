'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Mail, User, ArrowRight, Loader2, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { ROUTES } from '@/constants/routes'
import { Turnstile } from '@marsidev/react-turnstile'

export default function SignupForm() {
  const [step, setStep] = useState<'info' | 'sent'>('info')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const [turnstileToken, setTurnstileToken] = useState('')
  const supabase = createClient()

  // Cooldown timer
  const startCooldown = () => {
    setResendCooldown(60)
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) { clearInterval(interval); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  // Disposable email check
  const checkDisposableEmail = async (email: string) => {
    try {
      const res = await fetch(`https://api.mailcheck.ai/email/${email}`)
      const data = await res.json()
      return data.disposable
    } catch {
      return false // API fail dont block
    }
  }

  // Google Signup
  const handleGoogleSignup = async () => {
    setGoogleLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (error) {
      setError(error.message)
      setGoogleLoading(false)
    }
  }

  // Send Magic Link
  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !fullName.trim()) return
    setLoading(true)
    setError('')

    // Disposable email check
    const isDisposable = await checkDisposableEmail(email)
    if (isDisposable) {
      setError('Disposable email addresses are not allowed.')
      setLoading(false)
      return
    }

    // Turnstile check
    if (!turnstileToken) {
      setError('Please complete the verification.')
      setLoading(false)
      return
    }
    const nextPath = window.location.pathname
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${nextPath}`,
        captchaToken: turnstileToken,
      },
    })

    if (error) {
      setError(error.message)
    } else {
      setStep('sent')
      startCooldown()
    }
    setLoading(false)
  }

  // Resend Magic Link
  const handleResend = async () => {
    if (resendCooldown > 0) return
    setLoading(true)
    setError('')

    if (!turnstileToken) {
    setError('Please complete verification again.')
    setLoading(false)
    return
    }
    const token = turnstileToken


    const nextPath =
    window.location.pathname === '/login' ||
    window.location.pathname === '/signup'
    ? '/account'
    : window.location.pathname

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${nextPath}`,
        captchaToken: token,
      },
    })

    if (error) {
      setError(error.message)
    } else {
      startCooldown()
      setTurnstileToken('')
    }
    setLoading(false)
  }

  return (
    <div className="w-full">

      {/* Logo */}
      <div className="text-center mb-10">
        <Link
          href={ROUTES.home}
          className="text-[28px] font-light tracking-[0.25em] uppercase text-stone-800"
          style={{ fontFamily: 'var(--font-cormorant)' }}
        >
          Nixbird
        </Link>
        <p className="text-[11px] tracking-[0.14em] uppercase text-stone-400 mt-2">
          {step === 'sent' ? 'Check your inbox' : 'Create your account'}
        </p>
      </div>

      {step === 'info' ? (
        <>
          {/* Google */}
          <button
            onClick={handleGoogleSignup}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 border border-stone-200 py-3.5 text-[13px] text-stone-600 hover:bg-stone-50 hover:border-stone-300 transition-all duration-200 mb-5 disabled:opacity-50"
          >
            {googleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-stone-400" strokeWidth={1.5} />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-stone-200" />
            <span className="text-[11px] tracking-[0.1em] uppercase text-stone-300">or</span>
            <div className="flex-1 h-px bg-stone-200" />
          </div>

          {/* Form */}
          <form onSubmit={handleSendMagicLink} className="flex flex-col gap-4">
            <div>
              <label className="text-[10px] tracking-[0.16em] uppercase text-stone-500 font-medium block mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-300" strokeWidth={1.5} />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  required
                  className="w-full border border-stone-200 pl-10 pr-4 py-3 text-[13px] text-stone-700 placeholder:text-stone-300 outline-none focus:border-stone-400 transition-colors bg-white tracking-wide"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] tracking-[0.16em] uppercase text-stone-500 font-medium block mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-300" strokeWidth={1.5} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="w-full border border-stone-200 pl-10 pr-4 py-3 text-[13px] text-stone-700 placeholder:text-stone-300 outline-none focus:border-stone-400 transition-colors bg-white tracking-wide"
                />
              </div>
            </div>

            {/* Turnstile - Invisible */}
            <Turnstile
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
              onSuccess={(token) => setTurnstileToken(token)}
              onError={() => setError('Verification failed. Please refresh.')}
            />

            {error && (
              <p className="text-[12px] text-red-500 tracking-wide">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.16em] uppercase py-3.5 transition-colors duration-200 flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
              ) : (
                <>
                  Continue with Email
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" strokeWidth={1.5} />
                </>
              )}
            </button>
          </form>
        </>
      ) : (
        /* Magic Link Sent */
        <div className="flex flex-col items-center gap-5 text-center">
          <CheckCircle className="w-10 h-10 text-stone-400" strokeWidth={1} />

          <div className="flex flex-col gap-1.5">
            <p className="text-[13px] text-stone-700 tracking-wide">
              We sent a magic link to
            </p>
            <p className="text-[14px] font-medium text-stone-900 tracking-wide">
              {email}
            </p>
            <p className="text-[12px] text-stone-400 tracking-wide mt-1">
              Click the link in your email to create your account.
            </p>
          </div>

          {error && (
            <p className="text-[12px] text-red-500 tracking-wide">{error}</p>
          )}

          <div className="flex flex-col items-center gap-2 w-full">
            <button
              onClick={handleResend}
              disabled={resendCooldown > 0 || loading}
              className="text-[11px] tracking-[0.12em] uppercase text-stone-400 hover:text-stone-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin inline" strokeWidth={1.5} />
              ) : resendCooldown > 0 ? (
                `Resend in ${resendCooldown}s`
              ) : (
                'Resend email'
              )}
            </button>

            <button
              onClick={() => { setStep('info'); setError(''); setTurnstileToken('') }}
              className="text-[11px] tracking-[0.1em] uppercase text-stone-300 hover:text-stone-600 transition-colors"
            >
              ← Use different email
            </button>
          </div>
        </div>
      )}

      {step === 'info' && (
        <p className="text-[12px] text-stone-400 text-center mt-6 tracking-wide">
          Already have an account?{' '}
          <Link
            href={ROUTES.login}
            className="text-stone-700 hover:text-stone-900 transition-colors underline underline-offset-2"
          >
            Login
          </Link>
        </p>
      )}
    </div>
  )
}
