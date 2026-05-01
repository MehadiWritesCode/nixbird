import { Metadata } from 'next'
import SignupForm from '@/components/auth/SignupForm'

export const metadata: Metadata = {
  title: 'Sign Up',
  robots: { index: false },
}

export default function SignupPage() {
  return <SignupForm />
}
