import "server-only";
import { adminSandboxMode, getSandboxData } from "@/lib/admin/sandbox";
import { createSupabaseServer } from "@/lib/supabase/server";
export async function getAnnouncements(channel: "website" | "app") {
  const flag = channel === "website" ? "is_public" : "is_app";
  if (adminSandboxMode())
    return (await getSandboxData()).academy_announcements
      .filter((r) => r.is_active && r[flag])
      .map((r) => ({
        id: String(r.id),
        title: String(r.title),
        body: String(r.body),
      }));
  const db = await createSupabaseServer();
  if (!db) return [];
  const { data } = await db
    .from("academy_announcements")
    .select("id,title,body")
    .eq(flag, true)
    .eq("is_active", true)
    .order("updated_at", { ascending: false })
    .limit(20);
  return data || [];
}
