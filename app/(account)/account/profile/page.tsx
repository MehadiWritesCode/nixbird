// app/(account)/profile/page.tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Metadata } from 'next'

  export const metadata: Metadata = {
  title: 'My Account',
  robots: { index: false },
  }

export default async function ProfilePage() {


  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, avatar_url')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <p className="text-[10px] tracking-[0.22em] uppercase text-stone-400 mb-3">
          My Account
        </p>
        <h1
          className="text-[36px] font-light text-stone-800"
          style={{ fontFamily: 'var(--font-cormorant)' }}
        >
          Hello, {profile?.full_name ?? user.email}
        </h1>
      </div>
    </div>
  )
}
