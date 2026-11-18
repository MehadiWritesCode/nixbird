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
import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/queries/admin";
import AdminOrderDetail from "@/components/admin/orders/OrderDetails";

export const metadata: Metadata = {
  title: "Order Detail — Admin",
  robots: { index: false },
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function OrderDetailPage({ params }: Props) {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) notFound();
  return <AdminOrderDetail order={order} />;
}
