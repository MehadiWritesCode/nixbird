import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/utils/auth-validation/adminAuth";
import AdminCouponsPage from "@/components/admin/adminCoupon/AdminCuponPage";

export const metadata: Metadata = {
  title: "Cupons — Admin",
  robots: { index: false },
};

export default async function CuponPage() {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  return <AdminCouponsPage />;
}
