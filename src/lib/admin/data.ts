import "server-only";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { StaffSession } from "./auth";
import { adminSandboxMode, getSandboxData } from "./sandbox";

const iso = (date: Date) => date.toISOString();
const startOfMonth = () => {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCHours(0, 0, 0, 0);
  return iso(d);
};

export async function getDashboardData(session: StaffSession) {
  if (adminSandboxMode()) {
    const data=await getSandboxData(); const nowDate=new Date(); const weekAhead=new Date(nowDate);weekAhead.setDate(weekAhead.getDate()+7); const monthStart=new Date(nowDate.getFullYear(),nowDate.getMonth(),1); const monthAhead=new Date(nowDate);monthAhead.setDate(monthAhead.getDate()+30);
    const leads=session.role==="coach"?data.crm_leads.filter(v=>v.assigned_coach_id===session.coachProfileId):data.crm_leads;
    const trialIds=new Set(data.trial_bookings.filter(v=>v.status==="scheduled").map(v=>v.occurrence_id));
    const attended=data.trial_bookings.filter(v=>v.status==="attended").length; const enrolled=leads.filter(v=>v.stage==="enrolled").length;
    return {ready:true,errors:[],metrics:{
      activeMembers:data.gym_members.filter(v=>v.status==="active").length,
      newMembers:data.gym_members.filter(v=>new Date(String(v.joined_at))>=monthStart).length,
      prospects:leads.filter(v=>!["enrolled","lost"].includes(String(v.stage))).length,
      newLeads:leads.filter(v=>new Date(String(v.created_at)).getTime()>=nowDate.getTime()-604800000).length,
      trials:data.class_occurrences.filter(v=>trialIds.has(v.id)&&new Date(String(v.starts_at))>=nowDate).length,
      conversion:attended?Math.round(enrolled/attended*100):0,
      classes:data.class_occurrences.filter(v=>new Date(String(v.starts_at))>=nowDate&&new Date(String(v.starts_at))<weekAhead&&!v.is_cancelled).length,
      expiring:data.memberships.filter(v=>v.status==="active"&&v.ends_on&&new Date(String(v.ends_on))>=nowDate&&new Date(String(v.ends_on))<=monthAhead).length,
      followUps:leads.filter(v=>!["enrolled","lost"].includes(String(v.stage))&&v.next_follow_up_at&&new Date(String(v.next_follow_up_at))<=nowDate).length,
    },tasks:data.staff_tasks.filter(v=>!v.completed_at).slice(0,6),activities:data.crm_activities.slice(-6).reverse(),
    upcomingClasses:data.class_occurrences.filter(v=>new Date(String(v.starts_at))>=nowDate&&!v.is_cancelled).sort((a,b)=>String(a.starts_at).localeCompare(String(b.starts_at))).slice(0,5).map(v=>({...v,class_series:data.class_series.filter(s=>s.id===v.series_id)})),
    notifications:data.notifications.filter(v=>!v.read_at&&(v.recipient_id==="sandbox-owner"||!v.recipient_id)).slice(-5).reverse()};
  }
  const db = await createSupabaseServer();
  if (!db) return null;
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setUTCDate(weekAgo.getUTCDate() - 7);
  const weekAhead = new Date(now);
  weekAhead.setUTCDate(weekAhead.getUTCDate() + 7);
  const monthAhead = new Date(now);
  monthAhead.setUTCDate(monthAhead.getUTCDate() + 30);
  let prospectsQuery = db.from("crm_leads").select("id", { count: "exact", head: true }).not("stage", "in", '(enrolled,lost)');
  let newLeadsQuery = db.from("crm_leads").select("id", { count: "exact", head: true }).gte("created_at", iso(weekAgo));
  let followUpsQuery = db.from("crm_leads").select("id", { count: "exact", head: true }).not("stage", "in", '(enrolled,lost)').lte("next_follow_up_at", iso(now));
  let enrolledQuery = db.from("crm_leads").select("id", { count: "exact", head: true }).eq("stage", "enrolled");
  if (session.role === "coach" && session.coachProfileId) {
    prospectsQuery = prospectsQuery.eq("assigned_coach_id", session.coachProfileId);
    newLeadsQuery = newLeadsQuery.eq("assigned_coach_id", session.coachProfileId);
    followUpsQuery = followUpsQuery.eq("assigned_coach_id", session.coachProfileId);
    enrolledQuery = enrolledQuery.eq("assigned_coach_id", session.coachProfileId);
  }
  const [
    activeMembers,
    newMembers,
    prospects,
    newLeads,
    trials,
    classes,
    expiring,
    followUps,
    enrolled,
    completedTrials,
    tasks,
    activities,
    upcomingClasses,
    notifications,
  ] = await Promise.all([
    db.from("gym_members").select("id", { count: "exact", head: true }).eq("status", "active"),
    db.from("gym_members").select("id", { count: "exact", head: true }).gte("joined_at", startOfMonth()),
    prospectsQuery,
    newLeadsQuery,
    db.from("trial_bookings").select("id,class_occurrences!inner(starts_at)", { count: "exact", head: true }).eq("status", "scheduled").gte("class_occurrences.starts_at", iso(now)),
    db.from("class_occurrences").select("id", { count: "exact", head: true }).gte("starts_at", iso(now)).lt("starts_at", iso(weekAhead)).eq("is_cancelled", false),
    db.from("memberships").select("id", { count: "exact", head: true }).eq("status", "active").gte("ends_on", now.toISOString().slice(0,10)).lte("ends_on", monthAhead.toISOString().slice(0,10)),
    followUpsQuery,
    enrolledQuery,
    db.from("trial_bookings").select("id", { count: "exact", head: true }).eq("status", "attended"),
    db.from("staff_tasks").select("id,title,due_at,lead_id").is("completed_at", null).order("due_at", { ascending: true }).limit(6),
    db.from("crm_activities").select("id,summary,activity_type,created_at").order("created_at", { ascending: false }).limit(6),
    db.from("class_occurrences").select("id,starts_at,ends_at,title_override,class_series(title,discipline,location)").gte("starts_at", iso(now)).eq("is_cancelled", false).order("starts_at").limit(5),
    db.from("notifications").select("id,title,body,href,created_at").is("read_at", null).order("created_at", { ascending: false }).limit(5),
  ]);
  const errors = [activeMembers,newMembers,prospects,newLeads,trials,classes,expiring,followUps,enrolled,completedTrials,tasks,activities,upcomingClasses,notifications].filter((r) => r.error).map((r) => r.error!.message);
  const attended = completedTrials.count || 0;
  const won = enrolled.count || 0;
  return {
    ready: errors.length === 0,
    errors: [...new Set(errors)],
    metrics: {
      activeMembers: activeMembers.count || 0,
      newMembers: newMembers.count || 0,
      prospects: prospects.count || 0,
      newLeads: newLeads.count || 0,
      trials: trials.count || 0,
      conversion: attended ? Math.round((won / attended) * 100) : 0,
      classes: classes.count || 0,
      expiring: expiring.count || 0,
      followUps: followUps.count || 0,
    },
    tasks: tasks.data || [],
    activities: activities.data || [],
    upcomingClasses: upcomingClasses.data || [],
    notifications: notifications.data || [],
  };
}

export async function getLeads(session: StaffSession, filters: Record<string, string | undefined>) {
  if (adminSandboxMode()) {
    const data=await getSandboxData(); let rows=data.crm_leads;
    if(session.role==="coach"&&session.coachProfileId)rows=rows.filter(v=>v.assigned_coach_id===session.coachProfileId);
    if(filters.stage)rows=rows.filter(v=>v.stage===filters.stage); if(filters.program)rows=rows.filter(v=>v.program_interest===filters.program); if(filters.coach)rows=rows.filter(v=>v.assigned_coach_id===filters.coach); if(filters.source)rows=rows.filter(v=>v.source===filters.source);
    if(filters.q){const q=filters.q.toLowerCase();rows=rows.filter(v=>`${v.first_name} ${v.last_name} ${v.email}`.toLowerCase().includes(q));}
    return rows.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).map(v=>({...v,coach_profiles:data.coach_profiles.filter(c=>c.id===v.assigned_coach_id).map(c=>({display_name:c.display_name}))}));
  }
  const db = await createSupabaseServer();
  if (!db) return [];
  let query = db.from("crm_leads").select("id,first_name,last_name,email,phone,program_interest,source,stage,created_at,last_contact_at,next_follow_up_at,assigned_coach_id,coach_profiles(display_name)").order("created_at", { ascending: false }).limit(250);
  if (session.role === "coach" && session.coachProfileId) query = query.eq("assigned_coach_id", session.coachProfileId);
  if (filters.stage) query = query.eq("stage", filters.stage);
  if (filters.program) query = query.eq("program_interest", filters.program);
  if (filters.coach) query = query.eq("assigned_coach_id", filters.coach);
  if (filters.source) query = query.eq("source", filters.source);
  if (filters.q) query = query.or(`first_name.ilike.%${filters.q}%,last_name.ilike.%${filters.q}%,email.ilike.%${filters.q}%`);
  const { data } = await query;
  return data || [];
}

export async function getLead(session: StaffSession, id: string) {
  if (adminSandboxMode()) {
    const data=await getSandboxData(); const found=data.crm_leads.find(v=>v.id===id); if(!found)return null;
    if(session.role==="coach"&&found.assigned_coach_id!==session.coachProfileId)return null;
    const lead={...found,coach_profiles:data.coach_profiles.filter(c=>c.id===found.assigned_coach_id).map(c=>({display_name:c.display_name}))};
    const notes=data.lead_notes.filter(v=>v.lead_id===id).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).map(v=>({...v,admin_profiles:data.admin_profiles.filter(p=>p.id===v.author_id).map(p=>({display_name:p.display_name}))}));
    const activity=data.crm_activities.filter(v=>v.lead_id===id).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
    const trials=data.trial_bookings.filter(v=>v.lead_id===id).map(v=>({...v,class_occurrences:data.class_occurrences.filter(o=>o.id===v.occurrence_id).map(o=>({...o,class_series:data.class_series.filter(s=>s.id===o.series_id).map(s=>({title:s.title}))}))}));
    const trialClasses=data.class_occurrences.filter(v=>new Date(String(v.starts_at))>new Date()&&!v.is_cancelled).filter(v=>data.class_series.some(s=>s.id===v.series_id&&s.is_trial_eligible&&s.is_active)).map(v=>({...v,class_series:data.class_series.filter(s=>s.id===v.series_id).map(s=>({title:s.title}))}));
    return{lead,notes,activity,trials,trialClasses};
  }
  const db = await createSupabaseServer();
  if (!db) return null;
  let query = db.from("crm_leads").select("*,coach_profiles(display_name)").eq("id", id);
  if (session.role === "coach" && session.coachProfileId) query = query.eq("assigned_coach_id", session.coachProfileId);
  const { data: lead } = await query.maybeSingle();
  if (!lead) return null;
  const [{ data: notes }, { data: activity }, { data: trials }, { data: trialClasses }] = await Promise.all([
    db.from("lead_notes").select("id,body,created_at,admin_profiles(display_name)").eq("lead_id", id).order("created_at", { ascending: false }),
    db.from("crm_activities").select("id,summary,activity_type,created_at").eq("lead_id", id).order("created_at", { ascending: false }),
    db.from("trial_bookings").select("id,status,class_occurrences(starts_at,class_series(title))").eq("lead_id", id).order("created_at", { ascending: false }),
    db.from("class_occurrences").select("id,starts_at,class_series!inner(title,is_trial_eligible,is_active)").gte("starts_at",new Date().toISOString()).eq("is_cancelled",false).eq("class_series.is_trial_eligible",true).eq("class_series.is_active",true).order("starts_at").limit(50),
  ]);
  return { lead, notes: notes || [], activity: activity || [], trials: trials || [], trialClasses: trialClasses || [] };
}

export async function getCoaches() {
  if(adminSandboxMode())return(await getSandboxData()).coach_profiles.slice().sort((a,b)=>Number(a.sort_order)-Number(b.sort_order));
  const db = await createSupabaseServer();
  if (!db) return [];
  const { data } = await db.from("coach_profiles").select("*").order("sort_order");
  return data || [];
}

export async function getAdminList(table: string, order = "created_at") {
  if(adminSandboxMode()){
    const data=await getSandboxData(); const rows=(data[table as keyof typeof data]||[]) as Array<Record<string,unknown>>;
    return rows.slice().sort((a,b)=>String(b[order]||"").localeCompare(String(a[order]||""))).slice(0,250);
  }
  const db = await createSupabaseServer();
  if (!db) return [];
  const { data } = await db.from(table).select("*").order(order, { ascending: false }).limit(250);
  return data || [];
}

export async function getMemberRoster() {
  if (adminSandboxMode()) {
    const data = await getSandboxData();
    return data.gym_members
      .slice()
      .sort((a,b) => `${a.last_name} ${a.first_name}`.localeCompare(`${b.last_name} ${b.first_name}`))
      .map((member) => {
        const enrollment = data.member_enrollments.find((row) => row.member_id === member.id) || null;
        const hasActiveMembership = data.memberships.some((row) => row.member_id === member.id && row.status === "active");
        const hasTrial = data.trial_bookings.some((row) => row.member_id === member.id && ["scheduled","attended"].includes(String(row.status)));
        return {...member,enrollment,has_active_membership:hasActiveMembership,is_free_trial:hasTrial&&!hasActiveMembership};
      });
  }
  const db = await createSupabaseServer();
  if (!db) return [];
  const [membersResult,enrollmentsResult,membershipsResult,trialsResult] = await Promise.all([
    db.from("gym_members").select("*").order("last_name").limit(500),
    db.from("member_enrollments").select("member_id,mode,discipline,is_active,updated_at").limit(500),
    db.from("memberships").select("member_id,status").eq("status","active").limit(500),
    db.from("trial_bookings").select("member_id,status").in("status",["scheduled","attended"]).not("member_id","is",null).limit(500),
  ]);
  const members = membersResult.data || [], enrollments = enrollmentsResult.data || [], memberships = membershipsResult.data || [], trials = trialsResult.data || [];
  return members.map((member) => {
    const enrollment = enrollments.find((row) => row.member_id === member.id) || null;
    const hasActiveMembership = memberships.some((row) => row.member_id === member.id);
    const hasTrial = trials.some((row) => row.member_id === member.id);
    return {...member,enrollment,has_active_membership:hasActiveMembership,is_free_trial:hasTrial&&!hasActiveMembership};
  });
}

export async function getMemberProfileData(id: string) {
  if (adminSandboxMode()) {
    const data = await getSandboxData();
    const member = data.gym_members.find((row) => row.id === id);
    if (!member) return null;
    const notes = data.member_notes
      .filter((row) => row.member_id === id)
      .sort((a,b) => String(b.created_at).localeCompare(String(a.created_at)))
      .map((row) => ({...row, admin_profiles: data.admin_profiles.filter((profile) => profile.id === row.author_id).map((profile) => ({display_name: profile.display_name}))}));
    const trials = data.trial_bookings
      .filter((row) => row.member_id === id)
      .sort((a,b) => String(b.created_at).localeCompare(String(a.created_at)))
      .map((row) => ({...row, class_occurrences: data.class_occurrences.filter((occurrence) => occurrence.id === row.occurrence_id).map((occurrence) => ({...occurrence, class_series: data.class_series.filter((series) => series.id === occurrence.series_id).map((series) => ({title:series.title,discipline:series.discipline}))}))}));
    const now = new Date();
    const trialClasses = data.class_occurrences
      .filter((occurrence) => new Date(String(occurrence.starts_at)) > now && !occurrence.is_cancelled)
      .filter((occurrence) => data.class_series.some((series) => series.id === occurrence.series_id && series.is_trial_eligible && series.is_active))
      .sort((a,b) => String(a.starts_at).localeCompare(String(b.starts_at)))
      .slice(0,50)
      .map((occurrence) => ({...occurrence, class_series: data.class_series.filter((series) => series.id === occurrence.series_id).map((series) => ({title:series.title,discipline:series.discipline}))}));
    const enrollment = data.member_enrollments.find((row) => row.member_id === id) || null;
    const modalities = data.academy_modalities.filter((row) => row.is_active).map((row) => String(row.name));
    return {member, notes, trials, trialClasses, enrollment, modalities};
  }
  const db = await createSupabaseServer();
  if (!db) return null;
  const [{data:member},{data:notes},{data:trials},{data:trialClasses},{data:enrollment},{data:modalities}] = await Promise.all([
    db.from("gym_members").select("*").eq("id",id).maybeSingle(),
    db.from("member_notes").select("id,body,created_at,admin_profiles(display_name)").eq("member_id",id).order("created_at",{ascending:false}),
    db.from("trial_bookings").select("id,status,created_at,class_occurrences(id,starts_at,title_override,class_series(title,discipline))").eq("member_id",id).order("created_at",{ascending:false}),
    db.from("class_occurrences").select("id,starts_at,title_override,class_series!inner(title,discipline,is_trial_eligible,is_active)").gte("starts_at",new Date().toISOString()).eq("is_cancelled",false).eq("class_series.is_trial_eligible",true).eq("class_series.is_active",true).order("starts_at").limit(50),
    db.from("member_enrollments").select("member_id,mode,discipline,is_active,updated_at").eq("member_id",id).maybeSingle(),
    db.from("academy_modalities").select("name").eq("is_active",true).order("name"),
  ]);
  if (!member) return null;
  return {member,notes:notes||[],trials:trials||[],trialClasses:trialClasses||[],enrollment:enrollment||null,modalities:(modalities||[]).map((row)=>String(row.name))};
}

export async function getAttendanceData(session: StaffSession) {
  if(adminSandboxMode()){
    const data=await getSandboxData(); let occurrences=data.class_occurrences.map(v=>({...v,class_series:data.class_series.filter(s=>s.id===v.series_id).map(s=>({title:s.title,discipline:s.discipline,coach_id:s.coach_id}))}));
    if(session.role==="coach")occurrences=occurrences.filter(v=>{const row=v as typeof v&{coach_id?:unknown};return row.coach_id===session.coachProfileId||row.class_series[0]?.coach_id===session.coachProfileId;});
    const attendance=data.class_attendance.slice().reverse().map(v=>({...v,gym_members:data.gym_members.filter(m=>m.id===v.member_id).map(m=>({first_name:m.first_name,last_name:m.last_name})),crm_leads:data.crm_leads.filter(l=>l.id===v.lead_id).map(l=>({first_name:l.first_name,last_name:l.last_name}))}));
    return{occurrences,members:data.gym_members.filter(v=>v.status==="active"),attendance};
  }
  const db = await createSupabaseServer();
  if (!db) return { occurrences: [], members: [], attendance: [] };
  const from = new Date(); from.setDate(from.getDate()-30);
  const to = new Date(); to.setDate(to.getDate()+45);
  const [{data: rawOccurrences},{data: members},{data: attendance}] = await Promise.all([
    db.from("class_occurrences").select("id,starts_at,ends_at,coach_id,class_series(title,discipline,coach_id)").gte("starts_at",from.toISOString()).lte("starts_at",to.toISOString()).eq("is_cancelled",false).order("starts_at"),
    db.from("gym_members").select("id,first_name,last_name,email,status").eq("status","active").order("last_name"),
    db.from("class_attendance").select("id,occurrence_id,member_id,lead_id,status,created_at,gym_members(first_name,last_name),crm_leads(first_name,last_name)").gte("created_at",from.toISOString()).order("created_at",{ascending:false}).limit(250),
  ]);
  const occurrences = session.role === "coach" ? (rawOccurrences||[]).filter((item) => {
    const row=item as unknown as {coach_id:string|null;class_series:{coach_id:string|null}[]};
    return row.coach_id===session.coachProfileId || row.class_series?.[0]?.coach_id===session.coachProfileId;
  }) : (rawOccurrences||[]);
  return { occurrences, members: members||[], attendance: attendance||[] };
}
