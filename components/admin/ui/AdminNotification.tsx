"use client";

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

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, X, Package } from "lucide-react";
import { useAdminNotifications } from "../hooks/useAdminNotification";

export default function AdminNotifications() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { notifications, unreadCount, markRead, markAllRead, clearAll } =
    useAdminNotifications();

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => {
          setOpen((prev) => !prev);
          if (!open && unreadCount > 0) markAllRead();
        }}
        aria-label="Notifications"
        className={`
          relative flex items-center justify-center
          w-8 h-8 border transition-all duration-150
          ${
            open
              ? "bg-stone-900 border-stone-900 text-white"
              : "bg-white border-stone-200 text-stone-400 hover:border-stone-400 hover:text-stone-700"
          }
        `}
      >
        <Bell className="w-[15px] h-[15px]" strokeWidth={1.5} />

        {/* Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-stone-900 text-white text-[8px] min-w-[15px] h-[15px] px-0.5 flex items-center justify-center font-medium leading-none border border-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Mobile Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-[55] sm:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Panel */}
      {open && (
        <div
          className="
          fixed left-0 right-0 bottom-0 z-[60]
          sm:absolute sm:left-auto sm:right-0 sm:bottom-auto sm:top-full sm:mt-1.5
          w-full sm:w-[320px]
          bg-white border-t sm:border border-stone-200
          rounded-t-lg sm:rounded-none
          shadow-2xl sm:shadow-lg
        "
        >
          {/* Mobile handle */}
          <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
            <div className="w-8 h-[3px] bg-stone-200 rounded-full" />
          </div>

          {/* Panel Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <span className="text-[10px] tracking-[0.18em] uppercase text-stone-800 font-semibold">
                Notifications
              </span>
              {notifications.length > 0 && (
                <span className="text-[9px] bg-stone-900 text-white px-1.5 py-0.5 font-medium">
                  {notifications.length}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {notifications.length > 0 && (
                <button
                  onClick={clearAll}
                  className="text-[10px] tracking-[0.08em] uppercase text-stone-400 hover:text-red-500 transition-colors"
                >
                  Clear all
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="text-stone-300 hover:text-stone-700 transition-colors"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-[60vh] sm:max-h-[360px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 gap-3">
                <div className="w-10 h-10 border border-stone-100 flex items-center justify-center">
                  <Bell className="w-4 h-4 text-stone-300" strokeWidth={1.5} />
                </div>
                <p className="text-[11px] tracking-[0.1em] uppercase text-stone-300">
                  No notifications yet
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-50">
                {notifications.map((notification) => {
                  const isOrderActive =
                    pathname === `/admin/orders/${notification.order_id}`;
                  return (
                    <div
                      key={notification.id}
                      className={`relative transition-colors ${
                        isOrderActive
                          ? "bg-stone-900"
                          : !notification.read
                            ? "bg-amber-50/40 hover:bg-stone-50"
                            : "hover:bg-stone-50"
                      }`}
                    >
                      {/* Unread indicator — left bar instead of dot */}
                      {!notification.read && !isOrderActive && (
                        <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-stone-900" />
                      )}

                      <Link
                        href={`/admin/orders/${notification.order_id}`}
                        onClick={() => {
                          markRead(notification.id);
                          setOpen(false);
                        }}
                        className="flex items-start gap-3 px-4 py-3"
                      >
                        {/* Icon */}
                        <div
                          className={`w-7 h-7 flex items-center justify-center shrink-0 mt-0.5 border ${
                            isOrderActive
                              ? "bg-white border-white"
                              : "bg-stone-50 border-stone-100"
                          }`}
                        >
                          <Package
                            className={`w-3.5 h-3.5 ${isOrderActive ? "text-stone-900" : "text-stone-500"}`}
                            strokeWidth={1.5}
                          />
                        </div>

                        {/* Text */}
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-[12.5px] tracking-wide line-clamp-2 leading-snug ${
                              isOrderActive ? "text-white" : "text-stone-700"
                            }`}
                          >
                            {notification.message}
                          </p>
                          <p
                            className={`text-[10px] mt-1 tracking-wide ${
                              isOrderActive
                                ? "text-stone-400"
                                : "text-stone-400"
                            }`}
                          >
                            {new Date(
                              notification.created_at,
                            ).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            <span className="mx-1">·</span>
                            {new Date(
                              notification.created_at,
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="border-t border-stone-100 px-4 py-3">
              <Link
                href="/admin/orders"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-stone-400 hover:text-stone-900 transition-colors"
              >
                View All Orders
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
