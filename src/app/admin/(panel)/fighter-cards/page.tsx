import Link from "next/link";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin/auth";
import { adminSandboxMode } from "@/lib/admin/sandbox";
import { readFighterSandbox } from "@/lib/fighter-data";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { AdminPageHeader, EmptyState, StatusPill } from "@/components/admin/admin-shell";
import type { CompetitionResult } from "@/lib/fighter-cards";
import { manageFighterCards } from "./actions";
import { getAdminList } from "@/lib/admin/data";
import styles from "./page.module.css";

export default async function FighterCardsAdmin({ searchParams }: { searchParams: Promise<{ member?:string; saved?:string; error?:string }> }) {
  await requireStaff(["super_admin","admin"]); const query = await searchParams; if(!query.member)redirect("/admin/members");
  const sandbox = adminSandboxMode();
  let results: (CompetitionResult & { gym_members?: { first_name:string; last_name:string } | null })[] = [];
  let sports: {name:string}[] = [], editions: {name:string;unlock_requirement?:string}[] = [], members: {id:string;first_name:string;last_name:string}[] = []; let ready = true;
  if (sandbox) { const data = await readFighterSandbox(); const rows=await getAdminList("gym_members"); members=rows.map(row=>({id:String(row.id),first_name:String(row.first_name),last_name:String(row.last_name)})); results = data.results; sports = data.disciplines.map(name => ({name})); editions = data.editions.map(name => ({name})); }
  else { const db = createSupabaseAdmin(); if(db) {
    const [r,s,e,m] = await Promise.all([db.from("fighter_results").select("*,gym_members(first_name,last_name)").eq("member_id",query.member).order("created_at",{ascending:false}).limit(200), db.from("fighter_disciplines").select("name"), db.from("fighter_editions").select("*"), db.from("gym_members").select("id,first_name,last_name").eq("status","active")]);
    ready = ![r,s,e,m].some(v => v.error); results = r.data || []; sports = s.data || []; editions = e.data || []; members = m.data || [];
  } else ready = false; }
  const selectedMember=members.find(member=>member.id===query.member);if(!selectedMember)redirect("/admin/members");const memberName=`${selectedMember.first_name} ${selectedMember.last_name}`;
  return <><AdminPageHeader eyebrow="Member profile / Official career records" title={`${selectedMember.first_name}’s fight record & card`} description="Review this member’s official competition record and manage the card options available to them." actions={<Link className="button secondary" href={`/admin/members/${selectedMember.id}`}>Back to profile</Link>}/>
    {query.saved && <p role="status">Fighter card changes saved.</p>}{query.error && <p role="alert">Could not save. Check the record, required fields, or database connection.</p>}
    {!ready && <p role="alert">Apply the fighter-card database migration before using these controls.</p>}
    <section className={styles.memberContext}><div><p>{sandbox ? "Sandbox sample member" : "Selected member"}</p><h2>{memberName}</h2><span>Every result review and edition grant on this page applies to this profile.</span></div><StatusPill tone="green">Profile selected</StatusPill></section>
    <section className={styles.controlGuide} aria-labelledby="fighter-card-controls">
      <header className={styles.guideHeader}>
        <span>Control guide</span>
        <div>
          <h2 id="fighter-card-controls">Who controls what?</h2>
          <p>Staff protects the official record. Members personalize how their unlocked card looks.</p>
        </div>
      </header>
      <div className={styles.guideColumns}>
        <article>
          <p className={styles.controlLabel}>Staff controlled</p>
          <h3>Official data and unlocks</h3>
          <ul>
            <li>Verified results and the official win, loss, and draw record</li>
            <li>Available disciplines and special card editions</li>
            <li>Edition requirements and grants to eligible members</li>
          </ul>
        </article>
        <article>
          <p className={styles.controlLabel}>Member customizable</p>
          <h3>Card appearance</h3>
          <ul>
            <li>Card name, nickname, discipline, and amateur or professional label</li>
            <li>Frame, background, accent color, effect, and badge position</li>
            <li>Any card edition they have already unlocked</li>
          </ul>
        </article>
      </div>
      <p className={styles.recordNote}><strong>Protected record:</strong> Members cannot type in or alter official fight totals. Only staff-verified results update them.</p>
    </section>
    <section className={`admin-table-card ${styles.reviewCard}`}><h2>{memberName}’s competition results</h2><p>Only verified matches contribute to this member’s official record. Review each submitted match independently.</p>{results.length ? results.map(r => <article key={r.id} className={styles.result}><h3>{memberName} · {r.event}</h3><p>{r.discipline} / {r.level} · {r.date} · {r.outcome} via {r.method}</p><p>{[r.organization,r.belt,r.weight,r.age,r.format,r.absolute ? "Absolute" : "",r.placement,r.medal,r.title].filter(Boolean).join(" · ")}</p><p><strong>Evidence:</strong> {r.evidence || "None supplied"}</p><StatusPill tone={r.status === "verified" ? "green" : r.status === "pending" ? "amber" : "red"}>{r.status}</StatusPill>{r.status === "pending" ? <form action={manageFighterCards} className="admin-form"><input type="hidden" name="operation" value="review"/><input type="hidden" name="id" value={r.id}/><label>Review note<textarea name="note" required maxLength={1000}/></label><div className={styles.reviewActions}><button className="button" name="status" value="verified">Verify result</button><button className="button secondary" name="status" value="rejected">Reject result</button></div></form> : <p>{r.review_note}</p>}</article>) : <EmptyState title="No submitted matches">When {selectedMember.first_name} submits a result, it will appear here for verification.</EmptyState>}</section>
    <div className={styles.managementGrid}><section className={`admin-table-card ${styles.managementCard}`}><p className={styles.sectionEyebrow}>Gym-wide setting</p><h2>Disciplines</h2><p>Choose which sports every member can display on their fighter cards.</p><p className={styles.currentValues}><strong>Available now:</strong> {sports.map(s => s.name).join(" · ")}</p><form action={manageFighterCards} className="admin-form"><input type="hidden" name="operation" value="discipline"/><label>New discipline<input required name="name" maxLength={100}/></label><button className="button">Add discipline</button></form></section><section className={`admin-table-card ${styles.managementCard}`}><p className={styles.sectionEyebrow}>Gym-wide setting</p><h2>Card editions</h2><p>Create collectible looks and define how members earn them. Editions are cosmetic and never determine rank or fight readiness.</p><details className={styles.editionList}><summary>View editions and requirements</summary>{editions.map(e => <p key={e.name}><strong>{e.name}</strong> · {e.unlock_requirement || "Staff approval"}</p>)}</details><form action={manageFighterCards} className="admin-form"><input type="hidden" name="operation" value="edition"/><label>Edition name<input required name="name" maxLength={100}/></label><label>Unlock requirement<textarea required name="requirement" maxLength={1000}/></label><button className="button">Create edition</button></form>{sandbox && <p className="fine-print">Preview editions unlock for {selectedMember.first_name} immediately.</p>}</section>
    {!sandbox && <section className={`admin-table-card ${styles.managementCard} ${styles.grantCard}`}><p className={styles.sectionEyebrow}>Member unlock</p><h2>Grant an edition to {selectedMember.first_name}</h2><p>Confirm the unlock requirement before granting this member access.</p><form action={manageFighterCards} className="admin-form"><input type="hidden" name="operation" value="unlock"/><input type="hidden" name="member_id" value={selectedMember.id}/><label>Edition<select required name="edition">{editions.map(e => <option key={e.name}>{e.name}</option>)}</select></label><button className="button">Grant unlock</button></form></section>}</div>
  </>;
}
