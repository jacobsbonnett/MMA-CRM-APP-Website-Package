import { LockKeyhole } from "lucide-react";
import { MfaSetup } from "@/components/admin/admin-forms";
import { requireStaffWithoutMfa } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Verify Admin Access", robots: { index: false, follow: false } };

export default async function MfaPage() {
  const session = await requireStaffWithoutMfa();
  return <div className="admin-auth admin-root"><section className="admin-auth-card"><div className="admin-auth-icon"><LockKeyhole/></div><p className="admin-kicker">Second security step</p><h1>Verify it’s you.</h1><p>Signed in as {session.email}. Use a time-based authenticator app to continue.</p><MfaSetup/></section></div>;
}
