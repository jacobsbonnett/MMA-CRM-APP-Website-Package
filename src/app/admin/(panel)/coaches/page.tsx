import { AdminPageHeader, EmptyState, StatusPill } from "@/components/admin/admin-shell";
import { CoachEditForm, Drawer } from "@/components/admin/admin-forms";
import { getCoaches } from "@/lib/admin/data";
import { requireStaff } from "@/lib/admin/auth";

export default async function CoachesPage() {
  const session=await requireStaff(); const all=await getCoaches(); const coaches=session.role==="coach"?all.filter(item=>String(item.id)===session.coachProfileId):all;
  return <><AdminPageHeader eyebrow="Coaching team" title="Coach profiles" description="Control staff biographies and the verified information displayed publicly."/>
    {coaches.length?<div className="admin-card-grid two">{coaches.map(item=>{const row=item as Record<string,unknown>;const name=String(row.display_name),photo=String(row.photo_url||"");return <article className="admin-profile-card" key={String(row.id)}><div className="admin-avatar">{photo?<img src={photo} alt={`${name} profile`}/>:name.split(" ").map(v=>v[0]).join("").slice(0,2)}</div><div><p>{String(row.title)}</p><h2>{name}</h2><div>{Array.isArray(row.disciplines)&&row.disciplines.length?row.disciplines.map(v=><StatusPill key={String(v)}>{String(v)}</StatusPill>):<span className="admin-muted">Disciplines not confirmed</span>}</div><p>{String(row.bio||"Biography not added yet. Do not infer credentials or experience.")}</p><Drawer label="Edit profile" title={`Edit ${name}`}><CoachEditForm coach={row}/></Drawer></div></article>})}</div>:<EmptyState title="No coach profile available">Link this staff account to a coach profile or add one through the database.</EmptyState>}
  </>;
}
