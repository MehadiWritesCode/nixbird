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

import { redirect } from "next/navigation";

import { QueryProvider } from "@/components/providers/QueryProvider";
import { requireUser } from "@/lib/validator/auth/userAuth";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireUser();
  if (!auth.authorized) redirect(auth.redirectTo);

  return (
    <QueryProvider>
      <div className="min-h-screen bg-stone-50">
        <main className="flex-1">{children}</main>
      </div>
    </QueryProvider>
  );
}
