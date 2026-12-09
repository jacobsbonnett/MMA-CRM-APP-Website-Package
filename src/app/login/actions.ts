"use server";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
export async function login(_previous: { error: string }, form: FormData) {
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  if (!email || !password || email.length > 254 || password.length > 512)
    return { error: "Enter your email and password." };
  const db = await createSupabaseServer();
  if (!db) return { error: "Member sign-in is not available yet." };
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error)
    return { error: "Unable to sign in. Check your details and try again." };
  redirect("/member");
}
export async function logout() {
  const db = await createSupabaseServer();
  if (db) await db.auth.signOut();
  redirect("/login");
}
