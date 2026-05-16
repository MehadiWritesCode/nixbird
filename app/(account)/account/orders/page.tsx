import { Metadata } from "next";
import { getUserOrders } from "@/lib/queries/account";
import OrdersClient from "@/components/account/OrdersClient";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/utils/userAuth";

export const metadata: Metadata = {
  title: "My Orders",
  robots: { index: false },
};

export default async function OrdersPage() {
  const auth = await requireUser();
  if (!auth.authorized) redirect(auth.redirectTo);

  const orders = await getUserOrders(auth.user.id);
  return <OrdersClient orders={orders} userId={auth.user.id} />;
}
