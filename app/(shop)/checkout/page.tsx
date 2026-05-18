import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/utils/auth-validation/userAuth";
import { getUserAddresses } from "@/lib/queries/account";
import dynamic from "next/dynamic";
import { CheckoutSkeleton } from "@/components/checkout/CheckoutUI/CheckoutSkeleton";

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
