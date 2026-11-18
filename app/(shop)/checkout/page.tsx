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
import { getUserAddresses } from "@/lib/queries/account";
import dynamic from "next/dynamic";
import { CheckoutSkeleton } from "@/components/checkout/ui/CheckoutSkeleton";

const CheckoutWrapper = dynamic(
  () => import("@/components/checkout/CheckoutWrapper"),
  { loading: () => <CheckoutSkeleton /> },
);

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const auth = await requireUser();
  if (!auth.authorized) redirect("/login?next=/checkout");

  const addresses = await getUserAddresses();

  return <CheckoutWrapper addresses={addresses} userId={auth.user.id} />;
}
