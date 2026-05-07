// app/(admin)/admin/users/page.tsx

import { Metadata } from 'next'
import { supabaseAdmin } from '@/lib/supabase/admin'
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
  const { data: profiles } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  const { data: authData } = await supabaseAdmin.auth.admin.listUsers()

  const emailMap = Object.fromEntries(
    (authData?.users ?? []).map((u) => [u.id, u.email])
  )

  const users: AdminUser[] = (profiles ?? []).map((p) => ({
    ...p,
    email: emailMap[p.id] ?? undefined,
  }))

  return <AdminUsersClient users={users} />
}
