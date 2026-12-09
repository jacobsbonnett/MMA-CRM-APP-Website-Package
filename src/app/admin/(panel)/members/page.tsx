import Link from "next/link";
import { Search } from "lucide-react";
import { AdminPageHeader, EmptyState, StatusPill } from "@/components/admin/admin-shell";
import { Drawer, MemberCreateForm } from "@/components/admin/admin-forms";
import { getMemberRoster } from "@/lib/admin/data";
import { isManager, requireStaff } from "@/lib/admin/auth";

type MemberRow={id:string;first_name:string;last_name:string;email:string;phone:string|null;status:string;joined_at:string;emergency_contact:string|null;is_free_trial:boolean};

export default async function MembersPage({searchParams}:{searchParams:Promise<{q?:string;status?:string}>}) {
  const session=await requireStaff(),query=await searchParams;const rows=await getMemberRoster() as unknown as MemberRow[];
  const q=(query.q||"").trim().toLowerCase(),status=query.status||"all";
  const members=rows.filter(row=>{if(q&&!`${row.first_name} ${row.last_name} ${row.email}`.toLowerCase().includes(q))return false;if(status==="free_trial")return row.is_free_trial;if(status==="active")return row.status==="active"&&!row.is_free_trial;if(status==="inactive")return row.status!=="active";return true;});
  return <><AdminPageHeader eyebrow="Member management" title="Academy members" description="Find a member and open their profile to manage app access, trials, notes, training progression, and official records." actions={isManager(session.role)?<Drawer label="Add member" title="Create member"><MemberCreateForm/></Drawer>:undefined}/>
    <form className="admin-filters" method="get"><label><Search size={17} aria-hidden="true"/><span className="sr-only">Search members</span><input name="q" defaultValue={query.q||""} placeholder="Search name or email"/></label><label><span className="sr-only">Member status</span><select name="status" defaultValue={status}><option value="all">All member statuses</option><option value="active">Active members</option><option value="inactive">Inactive members</option><option value="free_trial">Free trial accounts</option></select></label><button className="admin-button primary">Apply filters</button>{(q||status!=="all")&&<Link href="/admin/members">Clear</Link>}</form>
    <section className="admin-table-card">{members.length?<div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>Member</th><th>Account status</th><th>Phone</th><th>Joined</th><th>Emergency contact</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{members.map(row=>{const label=row.is_free_trial?"Free trial":row.status;return <tr key={row.id}><td><Link href={`/admin/members/${row.id}`}><strong>{row.first_name} {row.last_name}</strong><small>{row.email}</small></Link></td><td><StatusPill tone={row.is_free_trial?"amber":row.status==="active"?"green":row.status==="paused"?"amber":"red"}>{label}</StatusPill></td><td>{row.phone||"—"}</td><td>{new Intl.DateTimeFormat("en-US",{dateStyle:"medium"}).format(new Date(row.joined_at+"T12:00:00"))}</td><td>{row.emergency_contact||"Not recorded"}</td><td><Link className="admin-row-action" href={`/admin/members/${row.id}`}>Open profile</Link></td></tr>})}</tbody></table></div>:<EmptyState title="No members match these filters">Try a different name or account status.</EmptyState>}</section>
  </>;
}
