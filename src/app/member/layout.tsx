import { redirect } from "next/navigation";
import type { Viewport } from "next";
import { createSupabaseServer } from "@/lib/supabase/server";
import { adminSandboxMode } from "@/lib/admin/sandbox";
import "./mobile.css";
import "./training.css";
import "./progress.css";
import "./polish.css";
import "./achievements.css";
export const dynamic = "force-dynamic";
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0d0f14" };
export const metadata = {
  title: "Member Portal",
  robots: { index: false, follow: false },
};
export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (adminSandboxMode()) return <>{children}</>;
  const db = await createSupabaseServer();
  if (!db) redirect("/login");
  const {
    data: { user },
    error,
  } = await db.auth.getUser();
  if (error || !user) redirect("/login");
  return <>{children}</>;
}
