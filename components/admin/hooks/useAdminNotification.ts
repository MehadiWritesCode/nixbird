'use client'

/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

export type Notification = {
  id: string
  order_id: string
  message: string
  created_at: string
  read: boolean
}

type OrderPayload = {
  id: string
  total_price: number | null
  created_at: string | null
}

export function useAdminNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const supabase = createClient()

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const markRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }, [])

  const clearAll = useCallback(() => setNotifications([]), [])

  useEffect(() => {
    const channel = supabase
      .channel('admin-orders')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          const order = payload.new as OrderPayload  // ✅ typed, not `any`
          const notification: Notification = {
            id: crypto.randomUUID(),
            order_id: order.id,
            message: `New order #${order.id.slice(0, 8).toUpperCase()} — ৳${order.total_price?.toLocaleString()}`,
            created_at: order.created_at ?? new Date().toISOString(),
            read: false,
          }
          setNotifications((prev) => [notification, ...prev].slice(0, 50))

          if (Notification.permission === 'granted') {
            new Notification('New Order — Nixbird', {
              body: notification.message,
              icon: '/logo.png',
            })
          }
        }
      )
      .subscribe()

    if (Notification.permission === 'default') {
      Notification.requestPermission()
    }

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return { notifications, unreadCount, markRead, markAllRead, clearAll }
}
