import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false },
}

export default function DashboardPage() {
  return (
    <div>
      <h1>Admin Dashboard</h1>
    </div>
  )
}
