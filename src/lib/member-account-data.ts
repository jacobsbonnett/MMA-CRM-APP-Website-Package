import {getAnnouncements} from "@/lib/announcements";
import {getSandboxData} from "@/lib/admin/sandbox";
import "server-only";
import {fighterSession} from "@/lib/fighter-data";
import {demoMemberAccount,emptyMemberAccount,type MemberAccount} from "./member-account";
export async function getMemberAccount():Promise<MemberAccount>{
  const session=await fighterSession();const announcements=await getAnnouncements("app");if(!session.db){const local=await getSandboxData(),enrollment=local.member_enrollments.find(e=>e.member_id===session.memberId) as unknown as MemberAccount["enrollment"];const calendar=local.class_occurrences.filter(o=>!o.is_cancelled&&String(o.starts_at)>=new Date().toISOString()).flatMap(o=>{const r=local.class_series.find(r=>r.id===o.series_id&&r.is_app&&r.is_active);return r?[{title:String(o.title_override||r.title),startsAt:String(o.starts_at),location:String(o.location_override||r.location||""),discipline:String(r.discipline),kind:String(r.entry_kind||"class")}]:[];}).sort((a,b)=>a.startsAt.localeCompare(b.startsAt));return {...demoMemberAccount(),announcements,enrollment:enrollment||{mode:"unlimited",discipline:null,is_active:true},calendar,nextClass:calendar.find(c=>c.kind!=="event")||null};}
  const [membership,classes,enrollment]=await Promise.all([
    session.db.from("memberships").select("plan_name,status").eq("member_id",session.memberId).order("created_at",{ascending:false}).limit(1).maybeSingle(),
    session.db.from("class_occurrences").select("starts_at,title_override,location_override,class_series!inner(title,discipline,location,is_app,is_active,entry_kind)").gte("starts_at",new Date().toISOString()).eq("is_cancelled",false).eq("class_series.is_app",true).eq("class_series.is_active",true).order("starts_at").limit(100),
 session.db.from("member_enrollments").select("mode,discipline,is_active").eq("member_id",session.memberId).maybeSingle(),
  ]);
  const calendar=(classes.data||[]).map(row=>{const r=row.class_series as unknown as {title:string;discipline:string;location:string|null;entry_kind:string};return {title:row.title_override||r.title,startsAt:row.starts_at,location:row.location_override||r.location,discipline:r.discipline,kind:r.entry_kind};});
 const row=(classes.data||[]).find(c=>(c.class_series as unknown as {entry_kind:string}).entry_kind!=="event");const relation=row?.class_series as unknown as {title:string;discipline:string;location:string|null}|null;
  return {...emptyMemberAccount,announcements,enrollment:enrollment.data||null,calendar,planName:membership.data?.plan_name||null,membershipStatus:membership.data?.status||"No plan assigned",nextClass:row&&relation?{title:row.title_override||relation.title,startsAt:row.starts_at,location:row.location_override||relation.location,discipline:relation.discipline}:null};
}
