import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import AdminUsersClient from '@/components/admin/AdminUsersClient'

export const metadata: Metadata = {
  title: 'Users — Admin',
  robots: { index: false },
}

export type AdminUser = {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  role: number | null
  created_at: string | null
  email?: string
}

export default async function AdminUsersPage() {
  const supabase = await createClient()

  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  return <AdminUsersClient users={profiles ?? []} />
}
