import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserProfile, getUserAddresses } from '@/lib/queries/account'
import ProfileClient from '@/components/account/ProfileClient'

export const metadata: Metadata = {
  title: 'My Profile',
  robots: { index: false },
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [profile, addresses] = await Promise.all([
    getUserProfile(user.id),
    getUserAddresses(user.id),
  ])

  return (
    <ProfileClient
      user={user}
      profile={profile}
      addresses={addresses}
    />
  )
}
