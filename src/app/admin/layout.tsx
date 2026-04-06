import { auth } from "@/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/signin?callbackUrl=/admin");
  }
  if (session.user.role !== "ADMIN" && session.user.role !== "EDITOR") {
    redirect("/");
  }

  return (
    <AdminShell userName={session.user.name} userEmail={session.user.email ?? undefined}>
      {children}
    </AdminShell>
  );
}
