import { AdminShell } from "@/components/admin/admin-shell";
import { requireStaff } from "@/lib/admin/auth";
import { adminSandboxMode } from "@/lib/admin/sandbox";

export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Operations", template: "%s | Campo MMA Admin" }, robots: { index: false, follow: false } };

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireStaff();
  return <AdminShell session={session} sandbox={adminSandboxMode()}>{children}</AdminShell>;
}
