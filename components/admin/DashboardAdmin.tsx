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

import {
  ShoppingBag,
  ClipboardList,
  Users,
  TrendingUp,
  ArrowRight,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { DashboardStats, RecentOrder } from "@/lib/queries/admin";
import AdminNotifications from "./ui/AdminNotification";

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  processing: "#8b5cf6",
  shipped: "#06b6d4",
  delivered: "#10b981",
  cancelled: "#ef4444",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function DashboardClient({ stats }: { stats: DashboardStats }) {
  const statCards = [
    {
      label: "Total Revenue",
      value: `৳${stats.revenue.toLocaleString()}`,
      icon: TrendingUp,
      href: ROUTES.adminOrders,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders,
      icon: ClipboardList,
      href: ROUTES.adminOrders,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Products",
      value: stats.totalProducts,
      icon: ShoppingBag,
      href: ROUTES.adminProducts,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      href: ROUTES.adminUsers,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  const pieData = stats.statusCounts.filter((s) => s.count > 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-stone-50 min-h-screen">
      {/* Header */}
      <div className="mb-6 sm:mb-8 flex items-start justify-between">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">
            Overview
          </p>
          <h1 className="text-[24px] sm:text-[28px] font-light text-stone-800 tracking-wide">
            Dashboard
          </h1>
        </div>

        {/* Notification Bell — top right */}
        <AdminNotifications />
      </div>

      {/* Stat Cards — 2 cols on mobile, 4 on xl */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white border border-stone-200 p-4 sm:p-5 hover:shadow-sm transition-shadow duration-200 group"
            >
              <div className="flex items-start justify-between mb-3 sm:mb-4">
                <div
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-sm flex items-center justify-center ${card.color}`}
                >
                  <Icon
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                    strokeWidth={1.5}
                  />
                </div>
                <ArrowRight
                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-stone-300 group-hover:text-stone-600 group-hover:translate-x-0.5 transition-all duration-200"
                  strokeWidth={1.5}
                />
              </div>
              <p className="text-[20px] sm:text-[24px] font-light text-stone-800 mb-1 leading-tight">
                {card.value}
              </p>
              <p className="text-[10px] tracking-[0.1em] uppercase text-stone-400 leading-tight">
                {card.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {/* Bar Chart */}
        <div className="xl:col-span-2 bg-white border border-stone-200 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div>
              <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 mb-1">
                Overview
              </p>
              <h2 className="text-[16px] sm:text-[18px] font-light text-stone-800">
                Orders by Status
              </h2>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={stats.statusCounts}
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" />
              <XAxis
                dataKey="status"
                tick={{ fontSize: 9, fill: "#a8a29e" }}
                tickFormatter={(v) => {
                  // Shorten labels on small screens
                  const short: Record<string, string> = {
                    pending: "Pend",
                    confirmed: "Conf",
                    processing: "Proc",
                    shipped: "Ship",
                    delivered: "Deliv",
                    cancelled: "Canc",
                  };
                  return short[v] ?? STATUS_LABELS[v] ?? v;
                }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 9, fill: "#a8a29e" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  border: "1px solid #e7e5e4",
                  borderRadius: "2px",
                  fontSize: "12px",
                  boxShadow: "none",
                }}
                formatter={(value, name) => [
                  value,
                  STATUS_LABELS[name as string] ?? name,
                ]}
                labelFormatter={(label) => STATUS_LABELS[label] ?? label}
              />
              <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                {stats.statusCounts.map((entry) => (
                  <Cell
                    key={entry.status}
                    fill={STATUS_COLORS[entry.status] ?? "#a8a29e"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-white border border-stone-200 p-4 sm:p-6">
          <div className="mb-4 sm:mb-6">
            <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 mb-1">
              Distribution
            </p>
            <h2 className="text-[16px] sm:text-[18px] font-light text-stone-800">
              Order Status
            </h2>
          </div>

          {pieData.length > 0 ? (
            /* On mobile: pie + legend side by side; on sm+: stacked */
            <div className="flex flex-row sm:flex-col items-center gap-4">
              <div className="w-full sm:w-full" style={{ maxWidth: 160 }}>
                <ResponsiveContainer width="100%" height={130}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={36}
                      outerRadius={58}
                      dataKey="count"
                      strokeWidth={0}
                    >
                      {pieData.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] ?? "#a8a29e"}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        border: "1px solid #e7e5e4",
                        fontSize: "12px",
                        boxShadow: "none",
                      }}
                      formatter={(value, name) => [
                        value,
                        STATUS_LABELS[name as string] ?? name,
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div className="flex flex-col gap-1.5 sm:gap-2 flex-1 sm:mt-2 w-full">
                {pieData.map((entry) => (
                  <div
                    key={entry.status}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: STATUS_COLORS[entry.status] }}
                      />
                      <span className="text-[11px] text-stone-500 capitalize">
                        {STATUS_LABELS[entry.status]}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-stone-700">
                      {entry.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-40">
              <p className="text-[12px] text-stone-300 tracking-wide">
                No orders yet
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-stone-200 p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4 sm:mb-5">
          <div>
            <p className="text-[10px] tracking-[0.16em] uppercase text-stone-400 mb-1">
              Latest
            </p>
            <h2 className="text-[16px] sm:text-[18px] font-light text-stone-800">
              Recent Orders
            </h2>
          </div>
          <Link
            href={ROUTES.adminOrders}
            className="flex items-center gap-1.5 text-[11px] tracking-[0.1em] uppercase text-stone-400 hover:text-stone-700 transition-colors group"
          >
            View All
            <ArrowRight
              className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
              strokeWidth={1.5}
            />
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-[12px] text-stone-300 tracking-wide">
              No orders yet
            </p>
          </div>
        ) : (
          <>
            {/* ── DESKTOP TABLE (sm+) ── */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-stone-100">
                    {["Order ID", "Customer", "Status", "Total", "Date"].map(
                      (h) => (
                        <th
                          key={h}
                          className="text-left pb-3 text-[10px] tracking-[0.14em] uppercase text-stone-400 font-normal"
                        >
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order: RecentOrder) => (
                    <tr
                      key={order.id}
                      className="border-b border-stone-50 hover:bg-stone-50 transition-colors"
                    >
                      <td className="py-3.5 pr-4">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-[12px] text-stone-600 hover:text-stone-900 font-mono tracking-wide"
                        >
                          #{order.id.slice(0, 8).toUpperCase()}
                        </Link>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="text-[13px] text-stone-600">
                          {order.profiles?.full_name ?? "Guest"}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className="text-[10px] tracking-[0.08em] uppercase px-2 py-1 rounded-sm font-medium"
                          style={{
                            background: `${STATUS_COLORS[order.status ?? "pending"]}20`,
                            color: STATUS_COLORS[order.status ?? "pending"],
                          }}
                        >
                          {STATUS_LABELS[order.status ?? "pending"] ??
                            order.status}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="text-[13px] font-medium text-stone-700">
                          ৳{order.total_price?.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-1.5 text-[12px] text-stone-400">
                          <Clock className="w-3 h-3" strokeWidth={1.5} />
                          {order.created_at
                            ? new Date(order.created_at).toLocaleDateString(
                                "en-US",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )
                            : "—"}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── MOBILE CARDS (< sm) ── */}
            <div className="sm:hidden flex flex-col divide-y divide-stone-50">
              {stats.recentOrders.map((order: RecentOrder) => (
                <div key={order.id} className="py-3 first:pt-0 last:pb-0">
                  {/* Top row: ID + total */}
                  <div className="flex items-center justify-between mb-1.5">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-[12px] text-stone-600 hover:text-stone-900 font-mono tracking-wide"
                    >
                      #{order.id.slice(0, 8).toUpperCase()}
                    </Link>
                    <span className="text-[13px] font-medium text-stone-700">
                      ৳{order.total_price?.toLocaleString()}
                    </span>
                  </div>

                  {/* Bottom row: customer + status + date */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] text-stone-500 truncate">
                      {order.profiles?.full_name ?? "Guest"}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className="text-[9px] tracking-[0.08em] uppercase px-2 py-0.5 rounded-sm font-medium"
                        style={{
                          background: `${STATUS_COLORS[order.status ?? "pending"]}20`,
                          color: STATUS_COLORS[order.status ?? "pending"],
                        }}
                      >
                        {STATUS_LABELS[order.status ?? "pending"] ??
                          order.status}
                      </span>
                      <div className="flex items-center gap-1 text-[11px] text-stone-400">
                        <Clock className="w-3 h-3" strokeWidth={1.5} />
                        {order.created_at
                          ? new Date(order.created_at).toLocaleDateString(
                              "en-US",
                              {
                                day: "numeric",
                                month: "short",
                              },
                            )
                          : "—"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
