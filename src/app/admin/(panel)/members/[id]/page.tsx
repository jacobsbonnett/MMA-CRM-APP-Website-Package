import Link from "next/link";
import { notFound } from "next/navigation";
import { Activity, ArrowLeft, BadgeCheck, CalendarCheck2, Mail, NotebookPen, Phone, Settings } from "lucide-react";
import { AdminPageHeader, StatusPill } from "@/components/admin/admin-shell";
import { getMemberProfileData } from "@/lib/admin/data";
import { isManager, requireStaff } from "@/lib/admin/auth";
import { addMemberNote, scheduleMemberTrial, updateMemberPhoto, updateMemberTrialStatus } from "./actions";
import { ActionForm, ProfilePhotoPicker } from "@/components/admin/admin-forms";
import { EnrollmentForm } from "@/components/admin/app-management-forms";
import type { Enrollment } from "@/lib/app-access";
import styles from "./page.module.css";

type Member = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  status: string;
  joined_at: string;
  emergency_contact: string | null;
  age?: number;
  weight_lbs?: number;
  is_sample?: boolean;
  photo_url?: string | null;
};

export default async function MemberProfile({ params, searchParams }: { params: Promise<{ id: string }>; searchParams:Promise<{note_saved?:string;trial_saved?:string;error?:string}> }) {
  const session=await requireStaff();
  const [{ id },query] = await Promise.all([params,searchParams]);
  const record=await getMemberProfileData(id);if(!record)notFound();const member=record.member as Member;

  const name = `${member.first_name} ${member.last_name}`;
  const encodedId = encodeURIComponent(member.id);
  const trials=record.trials as Array<{id:string;status:string;created_at:string;class_occurrences:Array<{starts_at:string;title_override?:string|null;class_series:Array<{title:string;discipline:string}>}>}>;
  const notes=record.notes as Array<{id:string;body:string;created_at:string;admin_profiles:Array<{display_name:string}>}>;
  const trialClasses=(record.trialClasses as Array<{id:string;starts_at:string;title_override?:string|null;class_series:Array<{title:string;discipline:string}>}>).map(row=>({id:row.id,label:`${new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short"}).format(new Date(row.starts_at))} — ${row.title_override||row.class_series?.[0]?.title||"Free trial class"}`}));
  const attended=trials.some(trial=>trial.status==="attended"),scheduled=trials.some(trial=>trial.status==="scheduled"),trialState=attended?"Used":scheduled?"Scheduled":"Eligible";

  return <>
    <nav className={styles.profileToolbar} aria-label="Member profile navigation">
      <Link className={styles.backLink} href="/admin/members"><ArrowLeft size={16} aria-hidden="true"/>Back to members</Link>
      <div className={styles.profileActions}>
        <Link href={`/admin/training?member=${encodedId}`} className={styles.profileAction}><Activity aria-hidden="true"/><span>Training &amp; progress</span></Link>
        <Link href={`/admin/fighter-cards?member=${encodedId}`} className={styles.profileAction}><BadgeCheck aria-hidden="true"/><span>Official record</span></Link>
        <Link href="#app-access" className={styles.profileAction}><Settings aria-hidden="true"/><span>Access</span></Link>
      </div>
    </nav>
    <AdminPageHeader eyebrow={member.is_sample ? "Sample member profile" : "Member profile"} title={name} description="Membership, training development, and official competition records for this member." actions={<StatusPill tone={member.status === "active" ? "green" : member.status === "paused" ? "amber" : "red"}>{member.is_sample ? "Sample profile" : member.status}</StatusPill>}/>
    {query.note_saved && <p role="status" className={styles.successMessage}>Staff note saved.</p>}{query.trial_saved && <p role="status" className={styles.successMessage}>Free-class record updated.</p>}{query.error && <p role="alert" className={styles.errorMessage}>The update could not be saved. Check the selection or the member’s free-class eligibility.</p>}
    <section className={styles.identityCard}>
      <div className={styles.avatar}>{member.photo_url?<img src={member.photo_url} alt={`${name} profile`}/>:<>{member.first_name[0]}{member.last_name[0]}</>}</div>
      <div><p>{member.is_sample ? "Sandbox sample member" : "Selected member"}</p><h2>{name}</h2><span>{member.is_sample ? "Use this profile to preview member-specific controls. Nothing here belongs to a real person." : "All actions opened below stay connected to this profile."}</span></div>
      <ActionForm action={updateMemberPhoto} submit={member.photo_url ? "Replace photo" : "Upload photo"} className={styles.photoForm}>
        <input type="hidden" name="member_id" value={member.id}/>
        <ProfilePhotoPicker required />
      </ActionForm>
    </section>
    <section className={`admin-panel ${styles.detailsCard}`}><header><div><p>Member information</p><h2>Profile details</h2></div></header><dl><div><dt>Email</dt><dd>{member.is_sample ? member.email : <a href={`mailto:${member.email}`}><Mail size={15}/>{member.email}</a>}</dd></div><div><dt>Phone</dt><dd>{member.phone?<a href={`tel:${member.phone}`}><Phone size={15}/>{member.phone}</a>:"Not provided"}</dd></div>{member.age && <div><dt>Age</dt><dd>{member.age} years old</dd></div>}{member.weight_lbs && <div><dt>Weight</dt><dd>{member.weight_lbs} lb</dd></div>}<div><dt>Joined</dt><dd>{new Intl.DateTimeFormat("en-US",{dateStyle:"long"}).format(new Date(`${member.joined_at}T12:00:00`))}</dd></div><div><dt>Emergency contact</dt><dd>{member.emergency_contact || "Not recorded"}</dd></div></dl></section>
    <section id="app-access" className={`admin-panel ${styles.accessCard}`}>
      <div className={styles.accessIntro}><p>Member app</p><h2>Access &amp; enrollment</h2><span>Manage this member’s curriculum access here. App Management provides the gym-wide roster and links back to this profile.</span></div>
      {isManager(session.role)?<EnrollmentForm memberId={member.id} enrollment={record.enrollment as Enrollment | null} modalities={record.modalities as string[]}/>:<p className={styles.readOnlyAccess}>App enrollment changes require an administrator. Current status: {(record.enrollment as Enrollment | null)?.is_active?"Enrolled":"Not enrolled"}.</p>}
    </section>
    <div className={styles.operationsGrid}>
      <section className={`admin-panel ${styles.operationCard}`}>
        <header><div><p>First class free</p><h2>Free-class enrollment</h2></div><StatusPill tone={attended?"red":scheduled?"amber":"green"}>{trialState}</StatusPill></header>
        <div className={styles.operationIntro}><CalendarCheck2 aria-hidden="true"/><p>{attended?`${member.first_name} has already attended their free class.`:scheduled?`${member.first_name} has a free class scheduled. Update the result after class.`:`${member.first_name} has not used their free class yet.`}</p></div>
        {!attended && !scheduled && (trialClasses.length?<form action={scheduleMemberTrial} className={styles.profileForm}><input type="hidden" name="member_id" value={member.id}/><label>Trial-eligible class<select required name="occurrence_id" defaultValue=""><option value="" disabled>Choose a class</option>{trialClasses.map(item=><option value={item.id} key={item.id}>{item.label}</option>)}</select></label><button className="button">Enroll in free class</button></form>:<p className={styles.emptyMessage}>No future trial-eligible classes are available. Mark a class as trial eligible in the calendar, then return here.</p>)}
        <div className={styles.history}><h3>Free-class history</h3>{trials.length?trials.map(trial=>{const occurrence=trial.class_occurrences?.[0],series=occurrence?.class_series?.[0];return <article key={trial.id}><div><strong>{occurrence?.title_override||series?.title||"Free trial class"}</strong><span>{occurrence?new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short"}).format(new Date(occurrence.starts_at)):"Date unavailable"}</span></div><StatusPill tone={trial.status==="attended"?"green":trial.status==="scheduled"?"amber":trial.status==="missed"?"red":"neutral"}>{trial.status}</StatusPill>{trial.status==="scheduled"&&<form action={updateMemberTrialStatus} className={styles.statusActions}><input type="hidden" name="member_id" value={member.id}/><input type="hidden" name="booking_id" value={trial.id}/><button name="status" value="attended">Mark attended</button><button name="status" value="missed">Mark missed</button><button name="status" value="cancelled">Cancel</button></form>}</article>}):<p className={styles.emptyMessage}>No free class has been scheduled or completed.</p>}</div>
      </section>
      <section className={`admin-panel ${styles.operationCard}`}>
        <header><div><p>Permanent staff history</p><h2>Member notes</h2></div><NotebookPen aria-hidden="true"/></header>
        <form action={addMemberNote} className={styles.profileForm}><input type="hidden" name="member_id" value={member.id}/><label>Add a staff note<textarea required name="body" minLength={2} maxLength={5000} placeholder="Record an important conversation, preference, concern, or follow-up…"/></label><button className="button">Save note</button></form>
        <div className={styles.notesTimeline}><h3>Previous notes</h3>{notes.length?notes.map(note=><article key={note.id}><p>{note.body}</p><footer>{note.admin_profiles?.[0]?.display_name||"Staff"} · <time>{new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short"}).format(new Date(note.created_at))}</time></footer></article>):<p className={styles.emptyMessage}>No staff notes yet. Add the first note above.</p>}</div>
      </section>
    </div>
  </>;
}
