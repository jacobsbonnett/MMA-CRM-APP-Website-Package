import { AdminPageHeader, EmptyState, StatusPill } from "@/components/admin/admin-shell";
import { AttendanceForm, Drawer } from "@/components/admin/admin-forms";
import { getAttendanceData } from "@/lib/admin/data";
import { requireStaff } from "@/lib/admin/auth";

export default async function AttendancePage(){
  const session=await requireStaff(); const data=await getAttendanceData(session);
  const occurrenceOptions=data.occurrences.map(item=>{const row=item as unknown as {id:string;starts_at:string;class_series:{title:string}[]};return{id:row.id,label:`${new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short"}).format(new Date(row.starts_at))} — ${row.class_series?.[0]?.title||"Class"}`}});
  const memberOptions=data.members.map(item=>{const row=item as {id:string;first_name:string;last_name:string;email:string};return{id:row.id,label:`${row.last_name}, ${row.first_name} — ${row.email}`}});
  return <><AdminPageHeader eyebrow="Class operations" title="Attendance" description="Coaches record attendance only for the classes assigned to them." actions={<Drawer label="Record attendance" title="Class check-in"><AttendanceForm occurrences={occurrenceOptions} members={memberOptions}/></Drawer>}/>
    <section className="admin-table-card">{data.attendance.length?<div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>Participant</th><th>Class occurrence</th><th>Status</th><th>Recorded</th></tr></thead><tbody>{data.attendance.map(item=>{const row=item as unknown as {id:string;occurrence_id:string;status:string;created_at:string;gym_members:{first_name:string;last_name:string}[];crm_leads:{first_name:string;last_name:string}[]};const member=row.gym_members?.[0],lead=row.crm_leads?.[0];return <tr key={row.id}><td><strong>{member?`${member.first_name} ${member.last_name}`:lead?`${lead.first_name} ${lead.last_name}`:"Participant"}</strong></td><td><small>{row.occurrence_id}</small></td><td><StatusPill tone={row.status==="present"?"green":row.status==="late"?"amber":row.status==="absent"?"red":"neutral"}>{row.status}</StatusPill></td><td>{new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short"}).format(new Date(row.created_at))}</td></tr>})}</tbody></table></div>:<EmptyState title="No attendance recorded">Use Record attendance after a class. Existing entries can be updated by submitting the member and class again.</EmptyState>}</section>
  </>;
}
