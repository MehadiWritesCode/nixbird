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

interface DeleteModalProps {
  onConfirm: () => void
  onCancel:  () => void
}

export function DeleteModal({ onConfirm, onCancel }: DeleteModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/20">
      <div className="bg-white w-full sm:max-w-sm sm:mx-4 p-6 lg:p-8">
        <p className="text-[13px] text-stone-700 font-medium mb-1">Remove address?</p>
        <p className="text-[12px] text-stone-400 mb-6">This action cannot be undone.</p>
        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className="flex-1 py-3 bg-stone-900 hover:bg-black text-white text-[10px] tracking-[0.2em] uppercase transition-colors"
          >
            Remove
          </button>
          <button
            onClick={onCancel}
            className="flex-1 py-3 border-b border-stone-300 text-stone-400 hover:text-stone-700 hover:border-stone-600 text-[10px] tracking-[0.12em] uppercase transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
