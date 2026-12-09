"use server";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin/auth";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import {
  adminSandboxMode,
  mutateSandbox,
  sandboxId,
} from "@/lib/admin/sandbox";
import { publication } from "@/lib/app-access";
import type { AdminActionState } from "@/app/admin/actions";
const text = (f: FormData, k: string) => String(f.get(k) || "").trim();
export async function manageApp(
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  const session = await requireStaff(["super_admin", "admin"]);
  try {
    const task = text(form, "task"),
      id = text(form, "id");
    const db = createSupabaseAdmin();
    const local = adminSandboxMode();
    if (!local && !db) throw new Error("Database not connected.");
    if (task === "announcement") {
      const title = text(form, "title"),
        body = text(form, "body");
      if (!title || title.length > 160 || !body || body.length > 3000)
        throw new Error(
          "Enter a title up to 160 characters and announcement up to 3,000 characters.",
        );
      const row = {
        title,
        body,
        ...publication(text(form, "channel")),
        is_active: form.get("active") === "on",
        updated_by: local ? null : session.userId,
        updated_at: new Date().toISOString(),
      };
      if (local)
        await mutateSandbox((d) => {
          const old = d.academy_announcements.find((r) => r.id === id);
          if (old) Object.assign(old, row);
          else d.academy_announcements.push({ id: sandboxId(), ...row });
        });
      else {
        const { error } = await db!
          .from("academy_announcements")
          .upsert({ ...row, ...(id ? { id } : {}) });
        if (error) throw error;
      }
    } else if (task === "modality") {
      const name = text(form, "name");
      if (name.length < 2 || name.length > 80)
        throw new Error("Use a modality name between 2 and 80 characters.");
      const row = {
        name,
        updated_by: local ? null : session.userId,
        is_active: form.get("active") === "on",
      };
      if (local)
        await mutateSandbox((d) => {
          const old = d.academy_modalities.find((v) => v.name === name);
          if (old) Object.assign(old, row);
          else d.academy_modalities.push({ id: sandboxId(), ...row });
        });
      else {
        const { error } = await db!.from("academy_modalities").upsert(row);
        if (error) throw error;
      }
    } else if (task === "enrollment") {
      const mode = text(form, "mode"),
        discipline = mode === "single" ? text(form, "discipline") : null;
      if (
        !id ||
        !["single", "unlimited"].includes(mode) ||
        (mode === "single" && !discipline)
      )
        throw new Error("Select a member and enrollment.");
      const row = {
        member_id: id,
        mode,
        discipline,
        updated_by: local ? null : session.userId,
        is_active: form.get("active") === "on",
        updated_at: new Date().toISOString(),
      };
      if (local)
        await mutateSandbox((d) => {
          if (!d.gym_members.some((m) => m.id === id))
            throw new Error("Member not found.");
          if (
            discipline &&
            !d.academy_modalities.some(
              (m) => m.name === discipline && m.is_active,
            )
          )
            throw new Error("Select an active modality.");
          const old = d.member_enrollments.find((e) => e.member_id === id);
          if (old) Object.assign(old, row);
          else d.member_enrollments.push({ id: sandboxId(), ...row });
          d.audit_log.push({
            id: sandboxId(),
            action: "enrollment_updated",
            after_data: row,
            created_at: row.updated_at,
          });
        });
      else {
        if (discipline) {
          const { data } = await db!
            .from("academy_modalities")
            .select("name")
            .eq("name", discipline)
            .eq("is_active", true)
            .maybeSingle();
          if (!data) throw new Error("Select an active modality.");
        }
        const { error } = await db!.from("member_enrollments").upsert(row);
        if (error) throw error;
      }
    } else if (task === "publication") {
      const row = {
        ...publication(text(form, "channel")),
        updated_by: local ? null : session.userId,
        is_active: form.get("active") === "on",
        ...(form.has("title")
          ? {
              title: text(form, "title").slice(0, 160),
              description: text(form, "description").slice(0, 3000) || null,
              location: text(form, "location").slice(0, 300) || null,
            }
          : {}),
      };
      if (form.has("title") && !text(form, "title"))
        throw new Error("Title is required.");
      if (local)
        await mutateSandbox((d) => {
          const old = d.class_series.find((s) => s.id === id);
          if (!old) throw new Error("Calendar entry not found.");
          Object.assign(old, row);
          d.audit_log.push({
            id: sandboxId(),
            action: "publication_updated",
            entity_id: id,
            after_data: row,
          });
        });
      else {
        const { error } = await db!
          .from("class_series")
          .update(row)
          .eq("id", id);
        if (error) throw error;
      }
    } else throw new Error("Unknown action.");
    for (const route of [
      "/admin/app-management",
      "/admin/calendar",
      "/admin/members",
      "/member",
      "/schedule",
      "/",
    ])
      revalidatePath(route);
    if (task === "enrollment" && id) revalidatePath(`/admin/members/${encodeURIComponent(id)}`);
    return {
      error: "",
      success: local
        ? "Saved locally. Live CRM is not connected."
        : "Saved. Website and app use the updated CRM record.",
    };
  } catch (e) {
    return {
      error:
        e instanceof Error
          ? e.message
          : "Save failed. Apply the app-management migration before using these controls.",
    };
  }
}
