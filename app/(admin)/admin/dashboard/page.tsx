import { Metadata } from 'next'
import { getDashboardStats } from '@/lib/queries/admin'
import DashboardClient from '@/components/admin/DashboardClient'

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false },
}

export default async function DashboardPage() {
  const stats = await getDashboardStats()
  return <DashboardClient stats={stats} />
}
