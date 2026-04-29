import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Profile',
  robots: { index: false },
}

export default function ProfilePage() {
  return (
    <div>
      <h1>Profile</h1>
    </div>
  )
}
