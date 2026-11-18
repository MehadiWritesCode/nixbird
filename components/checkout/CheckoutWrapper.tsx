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

import dynamic from "next/dynamic";
import { UserAddress } from "@/lib/queries/account";

const CheckoutPage = dynamic(() => import("./CheckoutPage"), {
  ssr: false,
  loading: () => (
    <div className="max-w-[1060px] mx-auto px-5 py-10">
      <div className="h-8 w-48 animate-pulse mb-8 bg-zinc-100" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 animate-pulse bg-zinc-100" />
        <div className="h-64 animate-pulse bg-zinc-100" />
      </div>
    </div>
  ),
});

type Props = {
  addresses: UserAddress[];
  userId: string;
};

export default function CheckoutWrapper({ addresses, userId }: Props) {
  return <CheckoutPage addresses={addresses} userId={userId} />;
}
