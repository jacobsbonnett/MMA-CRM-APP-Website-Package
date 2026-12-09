import "server-only";
import { sampleFighter } from "./sample-fighter";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { adminSandboxMode } from "@/lib/admin/sandbox";
import { type FighterData } from "./fighter-cards";

const file = () => path.join(process.cwd(), ".local", "fighter-sandbox.json");
export async function readFighterSandbox(): Promise<FighterData> {
  if (!adminSandboxMode()) throw new Error("Sandbox disabled.");
  try { return JSON.parse(await readFile(file(), "utf8")); } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return sampleFighter();
  }
}
let sandboxWrite: Promise<unknown> = Promise.resolve();
export async function updateFighterSandbox(change: (data: FighterData) => void) {
  const job = sandboxWrite.catch(() => {}).then(async () => { const data = await readFighterSandbox(); change(data); await mkdir(path.dirname(file()), { recursive: true }); await writeFile(file(), JSON.stringify(data, null, 2), "utf8"); });
  sandboxWrite = job; await job;
}
export async function fighterSession() {
  if (adminSandboxMode()) return { memberId: "demo-member", memberName: "Alex Cutler", db: null, demo: true };
  const db = await createSupabaseServer();
  if (!db) redirect("/login");
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const { data: member } = await db.from("gym_members").select("id,first_name,last_name").eq("auth_user_id", user.id).eq("status", "active").maybeSingle();
  if (!member) throw new Error("Your account must be linked to an active CRM member by academy staff.");
  return { memberId: member.id as string, memberName: `${member.first_name} ${member.last_name}`, db, demo: false };
}
export async function getFighterData(): Promise<FighterData> {
  const session = await fighterSession();
  if (!session.db) return readFighterSandbox();
  const db = session.db;
  const [results, designs, snapshots, sports, unlocked] = await Promise.all([
    db.from("fighter_results").select("*").eq("member_id", session.memberId).order("date", { ascending: false }),
    db.from("fighter_designs").select("design").eq("member_id", session.memberId),
    db.from("fighter_snapshots").select("snapshot").eq("member_id", session.memberId),
    db.from("fighter_disciplines").select("name").order("name"),
    db.from("fighter_unlocks").select("edition").eq("member_id", session.memberId),
  ]);
  if ([results, designs, snapshots, sports, unlocked].some(r => r.error)) throw new Error("Fighter cards are not connected. Staff must apply the fighter-card migration.");
  return { memberId: session.memberId, memberName: session.memberName, demo: false, results: results.data || [], designs: (designs.data || []).map(v => v.design), snapshots: (snapshots.data || []).map(v => v.snapshot), disciplines: (sports.data || []).map(v => v.name), editions: ["Rookie", ...(unlocked.data || []).map(v => v.edition)] };
}
