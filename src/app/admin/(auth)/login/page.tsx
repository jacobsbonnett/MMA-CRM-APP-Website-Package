import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/admin-forms";
import { authConfigured } from "@/lib/supabase/server";
import Link from "next/link";
import { adminSandboxMode } from "@/lib/admin/sandbox";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin Sign In", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  const sandbox=adminSandboxMode();
  return <div className="admin-auth admin-root"><div className="admin-auth-brand"><Image src="/brand/campo-badge.png" alt="Campo MMA" width={128} height={128}/><p>CAMPO <span>MMA</span></p></div><section className="admin-auth-card"><div className="admin-auth-icon"><ShieldCheck/></div><p className="admin-kicker">Protected operations</p><h1>{sandbox?"Local sandbox.":"Staff sign in."}</h1><p>{sandbox?"Preview and refine the operations console without connecting a live database.":"Manage the academy through Campo MMA’s secure operations console."}</p>{sandbox?<Link className="admin-button primary admin-sandbox-enter" href="/admin">Enter local admin sandbox</Link>:<AdminLoginForm available={authConfigured()}/>}<small>{sandbox?"Development only. Local records are stored under .local and never included in production.":"Administrative access is logged. Multifactor authentication is required for active staff accounts."}</small></section></div>;
}
