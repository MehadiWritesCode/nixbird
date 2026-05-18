import { Metadata } from "next";
import { getUserOrders } from "@/lib/queries/account";
import OrdersClient from "@/components/account/userOrders/OrdersClient";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/utils/auth-validation/userAuth";

export const metadata: Metadata = {
  title: "My Orders",
  robots: { index: false },
};

export default async function OrdersPage() {
  const auth = await requireUser();
  if (!auth.authorized) redirect(auth.redirectTo);

  const orders = await getUserOrders();
  return <OrdersClient orders={orders} userId={auth.user.id} />;
}
