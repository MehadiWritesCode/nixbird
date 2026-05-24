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
