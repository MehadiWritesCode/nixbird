'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Shield, User, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { ROLES } from '@/constants/roles'
import { AdminUser } from '@/app/(admin)/admin/users/page'

type Props = {
  users: AdminUser[]
}

export default function AdminUsersClient({ users }: Props) {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all')
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const supabase = createClient()

  const filtered = users.filter((u) => {
    const matchSearch =
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.includes(search) ||
      u.id.toLowerCase().includes(search.toLowerCase())

    const matchRole =
      roleFilter === 'all' ||
      (roleFilter === 'admin' && u.role === ROLES.ADMIN) ||
      (roleFilter === 'user' && u.role !== ROLES.ADMIN)

    return matchSearch && matchRole
  })

  const handleRoleToggle = async (id: string, currentRole: number | null) => {
    setUpdatingId(id)
    const newRole = currentRole === ROLES.ADMIN ? ROLES.USER : ROLES.ADMIN

    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', id)

    if (!error) {
      startTransition(() => router.refresh())
    }
    setUpdatingId(null)
  }

  const adminCount = users.filter((u) => u.role === ROLES.ADMIN).length
  const userCount = users.filter((u) => u.role !== ROLES.ADMIN).length

  return (
    <div className="p-6 lg:p-8 bg-stone-50 min-h-screen">

      {/* Header */}
      <div className="mb-8">
        <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">
          Manage
        </p>
        <h1
          className="text-[28px] font-light text-stone-800 tracking-wide"
          style={{ fontFamily: 'var(--font-cormorant)' }}
        >
          Users
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Users', value: users.length, color: 'text-stone-800' },
          { label: 'Admins', value: adminCount, color: 'text-purple-600' },
          { label: 'Customers', value: userCount, color: 'text-emerald-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-stone-200 px-5 py-4">
            <p className={`text-[24px] font-light mb-1 ${stat.color}`}
              style={{ fontFamily: 'var(--font-cormorant)' }}
            >
              {stat.value}
            </p>
            <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-[12px] border border-stone-200 bg-white outline-none focus:border-stone-400 transition-colors w-56 tracking-wide"
          />
        </div>

        <div className="flex items-center gap-1 border border-stone-200 bg-white p-1">
          {(['all', 'admin', 'user'] as const).map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 text-[11px] tracking-[0.08em] uppercase transition-colors ${
                roleFilter === role
                  ? 'bg-stone-800 text-white'
                  : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        <p className="text-[12px] text-stone-400 tracking-wide ml-auto">
          {filtered.length} users
        </p>
      </div>

      {/* Table */}
      <div className="bg-white border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                {['User', 'Phone', 'Role', 'Joined', 'Actions'].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-[10px] tracking-[0.14em] uppercase text-stone-400 font-normal"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16">
                    <p
                      className="text-2xl font-light text-stone-300 mb-2"
                      style={{ fontFamily: 'var(--font-cormorant)' }}
                    >
                      No users found
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-stone-50 hover:bg-stone-50 transition-colors"
                  >
                    {/* User */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                          {user.avatar_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={user.avatar_url}
                              alt={user.full_name ?? ''}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <User className="w-3.5 h-3.5 text-stone-400" strokeWidth={1.5} />
                          )}
                        </div>
                        <div>
                          <p className="text-[13px] text-stone-700 font-medium">
                            {user.full_name ?? 'No name'}
                          </p>
                          <p className="text-[11px] text-stone-400 font-mono">
                            {user.id.slice(0, 8)}...
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="px-4 py-3">
                      <span className="text-[13px] text-stone-500">
                        {user.phone ?? '—'}
                      </span>
                    </td>

                    {/* Role */}
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-[10px] tracking-[0.08em] uppercase px-2.5 py-1 rounded-sm font-medium ${
                        user.role === ROLES.ADMIN
                          ? 'bg-purple-50 text-purple-600'
                          : 'bg-stone-100 text-stone-500'
                      }`}>
                        {user.role === ROLES.ADMIN ? (
                          <Shield className="w-3 h-3" strokeWidth={1.5} />
                        ) : (
                          <User className="w-3 h-3" strokeWidth={1.5} />
                        )}
                        {user.role === ROLES.ADMIN ? 'Admin' : 'User'}
                      </span>
                    </td>

                    {/* Joined */}
                    <td className="px-4 py-3">
                      <span className="text-[12px] text-stone-400">
                        {user.created_at
                          ? new Date(user.created_at).toLocaleDateString('en-US', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleRoleToggle(user.id, user.role)}
                        disabled={updatingId === user.id}
                        className={`text-[10px] tracking-[0.1em] uppercase px-3 py-1.5 border transition-colors disabled:opacity-40 ${
                          user.role === ROLES.ADMIN
                            ? 'border-red-200 text-red-500 hover:bg-red-50'
                            : 'border-purple-200 text-purple-600 hover:bg-purple-50'
                        }`}
                      >
                        {updatingId === user.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" strokeWidth={1.5} />
                        ) : user.role === ROLES.ADMIN ? (
                          'Remove Admin'
                        ) : (
                          'Make Admin'
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}
