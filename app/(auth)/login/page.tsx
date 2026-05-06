import type { Metadata } from 'next'
import AuthForm from '@/components/auth/AuthForm'

export const metadata: Metadata = {
  title: 'Sign In — Nixbird',
  description: 'Sign in or create your Nixbird account.',
}

export default function AuthPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-sm py-12">
        <AuthForm />
      </div>
    </main>
  )
}
