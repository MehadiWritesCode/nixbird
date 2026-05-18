import { redirect } from "next/navigation";

import { QueryProvider } from "@/components/providers/QueryProvider";
import { requireUser } from "@/lib/utils/auth-validation/userAuth";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireUser();
  if (!auth.authorized) redirect(auth.redirectTo);

  return (
    <QueryProvider>
      <div className="min-h-screen bg-stone-50">
        <main className="flex-1">{children}</main>
      </div>
    </QueryProvider>
  );
}
