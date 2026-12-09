"use server";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { fighterSession, getFighterData, updateFighterSandbox } from "@/lib/fighter-data";
import { validateResult, type CardDesign, type CardSnapshot } from "@/lib/fighter-cards";

export async function submitFighterResult(form: FormData) {
  const session = await fighterSession(); const data = await getFighterData();
  const result = { ...validateResult(form, data.disciplines), id: randomUUID(), member_id: session.memberId, status: "pending" as const, review_note: "" };
  if (!session.db) await updateFighterSandbox(d => { d.results.unshift(result); });
  else { const { error } = await session.db.from("fighter_results").insert(result); if (error) throw new Error("Could not submit the result. Please retry."); }
  revalidatePath("/member"); revalidatePath("/admin/fighter-cards"); return result;
}
export async function saveFighterDesign(input: CardDesign, milestone?: string) {
  const session = await fighterSession(); const data = await getFighterData();
  if (!data.disciplines.includes(input.discipline) || !data.editions.includes(input.edition) || !["Amateur", "Professional"].includes(input.level)) throw new Error("That discipline or edition is not available.");
  if (!["red", "gold", "violet", "ice"].includes(input.accent) || !["Steel", "Obsidian", "Gilded"].includes(input.frame) || !["Arena", "Carbon", "Scorpion"].includes(input.background) || !["Shimmer", "None"].includes(input.effect) || !["Top right", "Top left"].includes(input.badge)) throw new Error("Choose an available cosmetic.");
  const known = data.designs.find(v => v.id === input.id);
  if (!known && data.designs.length >= 30) throw new Error("You can save up to 30 card designs.");
  const design: CardDesign = { id: known?.id || randomUUID(), name: String(input.name).trim().slice(0,60) || "My fight card", nickname: String(input.nickname).trim().slice(0,40), discipline: input.discipline, level: input.level, edition: input.edition, accent: input.accent, frame: input.frame, background: input.background, effect: input.effect, badge: input.badge, featured: (input.featured || []).filter(id => data.results.some(r => r.id === id && r.status === "verified")).slice(0,3) };
  const snapshot: CardSnapshot | null = milestone ? { id: randomUUID(), label: milestone.trim().slice(0,80), created_at: new Date().toISOString(), design, results: data.results.filter(r => r.status === "verified"), memberName: data.memberName } : null;
  if (snapshot && data.snapshots.length >= 100) throw new Error("Your collection has reached 100 milestone cards.");
  if (!session.db) await updateFighterSandbox(d => { d.designs = [...d.designs.filter(v => v.id !== design.id), design]; if (snapshot) d.snapshots.unshift(snapshot); });
  else {
    const { error } = await session.db.from("fighter_designs").upsert({ id: design.id, member_id: session.memberId, design });
    if (error) throw new Error("Could not save your card.");
    if (snapshot) { const { error: snapshotError } = await session.db.rpc("capture_fighter_snapshot", { design_uuid: design.id, milestone_label: snapshot.label, snapshot_uuid: snapshot.id }); if (snapshotError) throw new Error("Design saved, but the milestone could not be captured."); }
  }
  revalidatePath("/member"); return { design, snapshot };
}
