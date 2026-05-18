import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/utils/auth-validation/userAuth";
import { getUserProfile, getUserAddresses } from "@/lib/queries/account";
import ProfileClient from "@/components/account/userProfile/ProfileClient";

export const metadata: Metadata = {
  title: "My Profile",
  robots: { index: false },
};

export default async function ProfilePage() {
  const auth = await requireUser();
  if (!auth.authorized) redirect(auth.redirectTo);

  const [profile, addresses] = await Promise.all([
    getUserProfile(),
    getUserAddresses(),
  ]);

  return (
    <ProfileClient user={auth.user} profile={profile} addresses={addresses} />
  );
}
