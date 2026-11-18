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

export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      {/* Top progress bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] bg-stone-100 z-50">
        <div className="h-full bg-stone-800 animate-[loading_1s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}
