import Link from "next/link";
import { Search, ShieldCheck, UserRoundCheck, UserRoundX, Users } from "lucide-react";
import { requireStaff } from "@/lib/admin/auth";
import { getAdminList, getCoaches, getMemberRoster } from "@/lib/admin/data";
import { AdminPageHeader, EmptyState, StatusPill } from "@/components/admin/admin-shell";
import { ClassCreateForm, Drawer } from "@/components/admin/admin-forms";
import { ModalityForm, PublicationForm, AnnouncementForm } from "@/components/admin/app-management-forms";
import type { Enrollment } from "@/lib/app-access";
import styles from "./page.module.css";

type MemberRow = {id:string;first_name:string;last_name:string;email:string;status:string;enrollment:(Enrollment&{updated_at?:string})|null};

export default async function AppManagement({searchParams}:{searchParams:Promise<{q?:string;access?:string}>}) {
  await requireStaff(["super_admin", "admin"]);
  const query=await searchParams;
  const [memberRows, modalities, calendar, coaches, announcements] = await Promise.all([
    getMemberRoster(), getAdminList("academy_modalities", "name"), getAdminList("class_series", "starts_on"), getCoaches(), getAdminList("academy_announcements", "updated_at"),
  ]);
  const active = modalities.filter((m) => m.is_active).map((m) => String(m.name));
  const members=memberRows as unknown as MemberRow[];
  const q=(query.q||"").trim().toLowerCase(),access=query.access||"all";
  const filtered=members.filter(member=>{
    if(q&&!`${member.first_name} ${member.last_name} ${member.email}`.toLowerCase().includes(q))return false;
    if(access==="enrolled")return !!member.enrollment?.is_active;
    if(access==="not_enrolled")return !member.enrollment;
    if(access==="paused")return !!member.enrollment&&!member.enrollment.is_active;
    return true;
  });
  const enrolled=members.filter(member=>member.enrollment?.is_active).length,paused=members.filter(member=>member.enrollment&&!member.enrollment.is_active).length;
  return <>
    <AdminPageHeader eyebrow="Member app operations" title="App Management" description="Verify member access, manage shared app content, and keep website and app publishing aligned."/>
    <div className={styles.summaryGrid}>
      <article><Users/><div><strong>{members.length}</strong><span>Total members</span></div></article>
      <article><UserRoundCheck/><div><strong>{enrolled}</strong><span>App enrolled</span></div></article>
      <article><UserRoundX/><div><strong>{members.length-enrolled-paused}</strong><span>Not enrolled</span></div></article>
      <article><ShieldCheck/><div><strong>{paused}</strong><span>Access paused</span></div></article>
    </div>
    <nav className="admin-view-tabs" aria-label="App management sections"><a href="#enrollments">Enrollment roster</a><a href="#publishing">Classes &amp; events</a><a href="#announcements">Announcements</a><a href="#modalities">Modalities</a><Link href="/admin/training">Training content</Link><Link href="/admin/fighter-cards">Fighter cards</Link></nav>
    <section id="enrollments" className={styles.sectionCard}>
      <header><div><p>Member access</p><h2>Enrollment roster</h2><span>Search every member, verify their app access, then open the CRM profile to make changes.</span></div></header>
      <form className="admin-filters" method="get"><label><Search size={17} aria-hidden="true"/><span className="sr-only">Search members</span><input name="q" defaultValue={query.q||""} placeholder="Search name or email"/></label><label><span className="sr-only">App access</span><select name="access" defaultValue={access}><option value="all">All access statuses</option><option value="enrolled">App enrolled</option><option value="not_enrolled">Not enrolled</option><option value="paused">Access paused</option></select></label><button className="admin-button primary">Apply filters</button>{(q||access!=="all")&&<Link href="/admin/app-management#enrollments">Clear</Link>}</form>
      {filtered.length?<div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>Member</th><th>CRM status</th><th>App access</th><th>Package</th><th>Last updated</th><th><span className="sr-only">Action</span></th></tr></thead><tbody>{filtered.map(member=>{const enrollment=member.enrollment;return <tr key={member.id}><td><Link href={`/admin/members/${member.id}`}><strong>{member.first_name} {member.last_name}</strong><small>{member.email}</small></Link></td><td><StatusPill tone={member.status==="active"?"green":member.status==="paused"?"amber":"red"}>{member.status}</StatusPill></td><td>{enrollment?<StatusPill tone={enrollment.is_active?"green":"amber"}>{enrollment.is_active?"Enrolled":"Paused"}</StatusPill>:<StatusPill tone="neutral">Not enrolled</StatusPill>}</td><td>{enrollment?(enrollment.mode==="unlimited"?"Unlimited":enrollment.discipline||"Single modality"):"—"}</td><td>{enrollment?.updated_at?new Intl.DateTimeFormat("en-US",{dateStyle:"medium"}).format(new Date(enrollment.updated_at)):"—"}</td><td><Link className="admin-row-action" href={`/admin/members/${member.id}#app-access`}>Open profile</Link></td></tr>})}</tbody></table></div>:<EmptyState title="No members match these filters">Try a different name or access status.</EmptyState>}
    </section>
    <section id="publishing" className={styles.sectionCard}><header><div><p>Shared calendar</p><h2>Classes &amp; events</h2><span>Website and app visibility are controlled independently.</span></div><Drawer label="Create class or event" title="Shared calendar"><ClassCreateForm coaches={coaches.map(c=>({id:String(c.id),display_name:String(c.display_name)}))} modalities={active}/></Drawer></header><div className="admin-card-grid">{calendar.map(c=><article className="admin-class-card" key={String(c.id)}><p>{String(c.entry_kind||"class")} · {String(c.discipline)}</p><h3>{String(c.title)}</h3><PublicationForm id={String(c.id)} is_public={!!c.is_public} is_app={!!c.is_app} is_active={!!c.is_active} title={String(c.title)} description={String(c.description||"")} location={String(c.location||"")}/></article>)}</div>{!calendar.length&&<EmptyState title="No classes or events yet">Create a shared calendar entry when the schedule is confirmed.</EmptyState>}</section>
    <section id="announcements" className={styles.sectionCard}><header><div><p>Communication</p><h2>Announcements</h2><span>Choose whether each announcement appears on the website, in the member app, or both.</span></div></header><div className="admin-card-grid"><article className="admin-class-card"><AnnouncementForm/></article>{announcements.map(a=><article className="admin-class-card" key={String(a.id)}><AnnouncementForm row={{id:String(a.id),title:String(a.title),body:String(a.body),is_public:!!a.is_public,is_app:!!a.is_app,is_active:!!a.is_active}}/></article>)}</div></section>
    <section id="modalities" className={styles.sectionCard}><header><div><p>Curriculum access</p><h2>Academy modalities</h2><span>Active modalities can be assigned to single-discipline app enrollments.</span></div></header><div className="admin-card-grid"><article className="admin-class-card"><ModalityForm/></article>{modalities.map(m=><article className="admin-class-card" key={String(m.name)}><ModalityForm name={String(m.name)} active={!!m.is_active}/></article>)}</div></section>
  </>;
}
