"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin/auth";
import { adminSandboxMode } from "@/lib/admin/sandbox";
import { updateFighterSandbox } from "@/lib/fighter-data";
import { createSupabaseAdmin } from "@/lib/supabase/server";

export async function manageFighterCards(form: FormData) {
  const session = await requireStaff(["super_admin", "admin"]);
  const get = (key: string, max = 200) => String(form.get(key) || "").trim().slice(0,max);
  const operation = get("operation"), name = get("name",100), id = get("id"), note = get("note",1000), status = get("status");
  let failed = false;
  try {
    if (operation === "review" && !["verified","rejected"].includes(status)) throw new Error("Invalid review.");
    if (["discipline","edition"].includes(operation) && !name) throw new Error("Name required.");
    if (adminSandboxMode()) await updateFighterSandbox(d => {
      if (operation === "review") { const r = d.results.find(v => v.id === id); if (!r || r.status !== "pending") throw new Error("Result already reviewed."); r.status = status as "verified" | "rejected"; r.review_note = note; }
      else if (operation === "discipline") d.disciplines = [...new Set([...d.disciplines,name])];
      else if (operation === "edition") d.editions = [...new Set([...d.editions,name])];
      else throw new Error("Unknown operation.");
    });
    else {
      const db = createSupabaseAdmin(); if (!db) throw new Error("Database unavailable.");
      if (operation === "review") {
        const { data, error } = await db.from("fighter_results").update({ status, review_note: note, reviewed_by: session.userId, reviewed_at: new Date().toISOString() }).eq("id",id).eq("status","pending").select("id");
        if (error || !data?.length) throw new Error("Review failed.");
      } else if (operation === "discipline") { const { error } = await db.from("fighter_disciplines").insert({ name }); if(error) throw error; }
      else if (operation === "edition") { const { error } = await db.from("fighter_editions").insert({ name, unlock_requirement: get("requirement",1000) || "Staff approval" }); if(error) throw error; }
      else if (operation === "unlock") { const { error } = await db.from("fighter_unlocks").upsert({ member_id:get("member_id"), edition:get("edition"), granted_by:session.userId }); if(error) throw error; }
      else throw new Error("Unknown operation.");
      const { error: auditError } = await db.from("audit_log").insert({ actor_id: session.userId, action: `fighter_cards.${operation}`, entity_type:"fighter_cards", entity_id: operation === "review" ? id : null, after_data: { name,status,note } });
      if (auditError) console.error("Fighter card audit write failed", auditError.code);
    }
  } catch { failed = true; }
  revalidatePath("/member"); revalidatePath("/admin/fighter-cards");
  redirect(`/admin/fighter-cards?${failed ? "error=1" : "saved=1"}`);
}
