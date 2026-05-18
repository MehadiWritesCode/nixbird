import { redirect } from "next/navigation";
import AdminSidebar from "@/components/layout/AdminSidebar";
import { requireAdmin } from "@/lib/utils/auth-validation/adminAuth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireAdmin();
  if (!auth.authorized) redirect(auth.redirectTo);

  return (
    <div className="min-h-screen flex bg-stone-50">
      <AdminSidebar />
      <main className="flex-1 min-w-0 overflow-auto pt-14 md:pt-0">
        {children}
      </main>
    </div>
  );
}
