import Link from "next/link";
import { ArrowRight, Bell, CalendarPlus, ContactRound, FilePlus2, UserPlus } from "lucide-react";
import { AdminPageHeader, EmptyState } from "@/components/admin/admin-shell";
import { getDashboardData } from "@/lib/admin/data";
import { requireStaff } from "@/lib/admin/auth";

const metricLabels = [
  ["activeMembers","Active members"],["newMembers","New members this month"],
  ["prospects","Prospective members"],["newLeads","New leads this week"],
  ["trials","Upcoming trials"],["conversion","Trial conversion", "%"],
  ["classes","Classes this week"],["expiring","Memberships expiring soon"],
  ["followUps","Leads requiring follow-up"],
] as const;

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{denied?:string}> }) {
  const session = await requireStaff();
  const data = await getDashboardData(session);
  const query = await searchParams;
  const renderedAt = new Date();
  return <>
    <AdminPageHeader eyebrow="Business overview" title={`Good ${new Date().getHours()<12?"morning":new Date().getHours()<18?"afternoon":"evening"}, ${session.displayName.split(" ")[0]}.`} description="What needs attention across Campo MMA right now." actions={<div className="admin-date-filter"><span>Live data</span><strong>{new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric"}).format(new Date())}</strong></div>}/>
    {query.denied && <div className="admin-alert">Your staff role does not allow access to that area.</div>}
    {!data?.ready && <div className="admin-alert"><strong>Admin database setup is incomplete.</strong><span>Apply the latest Supabase migration to activate live business data. No placeholder statistics are being shown.</span></div>}
    <section className="admin-metrics" aria-label="Business metrics">{metricLabels.map(([key,label,suffix])=><article key={key}><span>{label}</span><strong>{data?.metrics[key] ?? 0}{suffix}</strong><small>{key==="followUps"&&data?.metrics[key]?"Needs attention":"Live database total"}</small></article>)}</section>
    <section className="admin-quick"><p>Quick actions</p><div><Link href="/admin/crm?new=1"><ContactRound/>Add lead</Link><Link href="/admin/calendar?new=1"><CalendarPlus/>Add class</Link><Link href="/admin/members?new=1"><UserPlus/>Add member</Link>{session.role!=="coach"&&<Link href="/admin/content?new=1"><FilePlus2/>Write article</Link>}</div></section>
    <div className="admin-dashboard-grid">
      <section className="admin-panel admin-span-2"><header><div><p>Coming up</p><h2>Upcoming classes</h2></div><Link href="/admin/calendar">Calendar <ArrowRight size={15}/></Link></header>{data?.upcomingClasses.length?<div className="admin-list">{data.upcomingClasses.map((item: unknown) => { const row=item as {id:string;starts_at:string;title_override:string|null;class_series:{title:string;discipline:string;location:string|null}[]}; const series=row.class_series?.[0]; return <div key={row.id}><time>{new Intl.DateTimeFormat("en-US",{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(new Date(row.starts_at))}</time><div><strong>{row.title_override||series?.title||"Class"}</strong><span>{series?.discipline||"Training"} · {series?.location||"Location pending"}</span></div></div>;})}</div>:<EmptyState title="No upcoming class occurrences">Create a class series, then generate its dated occurrences.</EmptyState>}</section>
      <section className="admin-panel"><header><div><p>Work queue</p><h2>Follow-ups</h2></div></header>{data?.tasks.length?<div className="admin-list compact">{data.tasks.map((item: unknown)=>{const row=item as {id:string;title:string;due_at:string|null};return <div key={row.id}><span className="admin-list-dot"/><div><strong>{row.title}</strong><span>{row.due_at?`Due ${new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric"}).format(new Date(row.due_at))}`:"No due date"}</span></div></div>})}</div>:<EmptyState title="Queue is clear">Open follow-up tasks will appear here.</EmptyState>}</section>
      <section className="admin-panel admin-span-2"><header><div><p>CRM</p><h2>Recent activity</h2></div><Link href="/admin/crm">View CRM <ArrowRight size={15}/></Link></header>{data?.activities.length?<div className="admin-timeline">{data.activities.map((item: unknown)=>{const row=item as {id:string;summary:string;activity_type:string;created_at:string};return <div key={row.id}><span/><div><strong>{row.summary}</strong><small>{row.activity_type.replaceAll("_"," ")} · {new Intl.RelativeTimeFormat("en",{numeric:"auto"}).format(Math.round((new Date(row.created_at).getTime()-renderedAt.getTime())/86400000),"day")}</small></div></div>})}</div>:<EmptyState title="No CRM activity yet">Website inquiries and staff updates will build this history.</EmptyState>}</section>
      <section className="admin-panel"><header><div><p>Inbox</p><h2><Bell size={18}/> Notifications</h2></div></header>{data?.notifications.length?<div className="admin-list compact">{data.notifications.map((item: unknown)=>{const row=item as {id:string;title:string;body:string|null;href:string|null};return <Link href={row.href||"/admin"} key={row.id}><div><strong>{row.title}</strong><span>{row.body}</span></div></Link>})}</div>:<EmptyState title="You’re caught up">New leads and operational alerts will appear here.</EmptyState>}</section>
    </div>
  </>;
}
