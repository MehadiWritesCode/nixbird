import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
//import AdminSidebar from '@/components/layout/AdminSidebar'
import { ROLES } from '@/constants/roles'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== ROLES.ADMIN) {
    redirect('/')
  }

  return (
    <div className="min-h-screen flex">
      {/* <AdminSidebar /> */}
      <main className="flex-1 p-8 bg-gray-50">{children}</main>
    </div>
  )
}
