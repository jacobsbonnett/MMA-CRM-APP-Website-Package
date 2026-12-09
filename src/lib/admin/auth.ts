import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { adminSandboxMode } from "./sandbox";

export type AdminRole = "super_admin" | "admin" | "coach";
export type StaffSession = {
  userId: string;
  email: string;
  displayName: string;
  role: AdminRole;
  coachProfileId: string | null;
  mfaRequired: boolean;
  aal: "aal1" | "aal2" | null;
};

export const getStaffSession = cache(async (): Promise<StaffSession | null> => {
  if (adminSandboxMode()) return {
    userId: "sandbox-owner", email: "local-sandbox@campo.test", displayName: "Campo Owner",
    role: "super_admin", coachProfileId: null, mfaRequired: false, aal: "aal2",
  };
  const db = await createSupabaseServer();
  if (!db) return null;
  const { data: auth, error } = await db.auth.getUser();
  if (error || !auth.user) return null;
  const { data: profile } = await db
    .from("admin_profiles")
    .select("display_name,role,coach_profile_id,is_active,mfa_required")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (!profile || !profile.is_active) return null;
  const { data: assurance } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  return {
    userId: auth.user.id,
    email: auth.user.email || "",
    displayName: profile.display_name,
    role: profile.role as AdminRole,
    coachProfileId: profile.coach_profile_id,
    mfaRequired: profile.mfa_required,
    aal: assurance?.currentLevel === "aal2" ? "aal2" : assurance?.currentLevel === "aal1" ? "aal1" : null,
  };
});

export async function requireStaff(roles?: AdminRole[]) {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  if (roles && !roles.includes(session.role)) redirect("/admin?denied=1");
  if (session.mfaRequired && session.aal !== "aal2") redirect("/admin/mfa");
  return session;
}

export async function requireStaffWithoutMfa() {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  return session;
}

export const isManager = (role: AdminRole) =>
  role === "super_admin" || role === "admin";
