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

import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/validator/auth/userAuth";
import {
  getUserProfile,
  getUserAddresses,
  getUserOrders,
} from "@/lib/queries/account";
import ProfileClient from "@/components/account/userProfile/ProfileClient";

export const metadata: Metadata = {
  title: "My Profile",
  robots: { index: false },
};

export default async function ProfilePage() {
  const auth = await requireUser();
  if (!auth.authorized) redirect(auth.redirectTo);

  const [profile, addresses, orders] = await Promise.all([
    getUserProfile(),
    getUserAddresses(),
    getUserOrders(),
  ]);

  return (
    <ProfileClient
      user={auth.user}
      profile={profile}
      addresses={addresses}
      orders={orders}
    />
  );
}
