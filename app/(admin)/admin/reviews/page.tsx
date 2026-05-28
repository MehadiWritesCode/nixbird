import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/validator/auth/adminAuth";
import { getAdminReviews } from "@/lib/queries/admin";
import AdminReviewsClient from "@/components/admin/reviews/ReviewManager";

export const metadata: Metadata = {
  title: "Reviews — Admin",
  robots: { index: false },
};

export default async function AdminReviewsPage() {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  const reviews = await getAdminReviews();
  return <AdminReviewsClient reviews={reviews} />;
}
