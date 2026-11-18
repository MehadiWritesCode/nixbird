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

// app/admin/dashboard/loading.tsx
export default function Loading() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-stone-50 min-h-screen">

      {/* Shimmer Top Bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] bg-stone-200 z-50 overflow-hidden">
        <div className="h-full w-1/3 bg-gradient-to-r from-stone-200 via-stone-500 to-stone-200 animate-[shimmer-bar_1.4s_ease-in-out_infinite]" />
      </div>

      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <Bone className="h-2.5 w-16 mb-2" />
          <Bone className="h-7 w-36" />
        </div>
        <Bone className="w-8 h-8" />
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white border border-stone-200 p-4 sm:p-5">
            <div className="flex items-start justify-between mb-4">
              <Bone className="w-8 h-8" />
              <Bone className="w-3 h-3" />
            </div>
            <Bone className="h-7 w-20 mb-2" />
            <Bone className="h-2 w-24" />
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 mb-8">
        <div className="xl:col-span-2 bg-white border border-stone-200 p-4 sm:p-6">
          <Bone className="h-2 w-12 mb-2" />
          <Bone className="h-5 w-36 mb-6" />
          {/* Fake bars */}
          <div className="flex items-end gap-3 h-[200px] pt-4">
            {[60, 30, 80, 45, 90, 20].map((h, i) => (
              <Bone key={i} className="flex-1" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
        <div className="bg-white border border-stone-200 p-4 sm:p-6">
          <Bone className="h-2 w-16 mb-2" />
          <Bone className="h-5 w-28 mb-6" />
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Bone className="w-32 h-32 rounded-full" style={{ borderRadius: '50%' }} />
            <div className="flex flex-col gap-2 w-full">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex justify-between">
                  <Bone className="h-2.5 w-16" />
                  <Bone className="h-2.5 w-6" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-stone-200 p-4 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <Bone className="h-2 w-10 mb-2" />
            <Bone className="h-5 w-32" />
          </div>
          <Bone className="h-3 w-12" />
        </div>
        <div className="flex flex-col divide-y divide-stone-50">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="py-3.5 flex items-center gap-4">
              <Bone className="h-3 w-20" />
              <Bone className="h-3 w-24" />
              <Bone className="h-5 w-16 hidden sm:block" />
              <Bone className="h-3 w-14 hidden sm:block ml-auto" />
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

// Reusable shimmer bone
function Bone({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`relative overflow-hidden bg-stone-100 ${className}`}
      style={style}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  )
}
