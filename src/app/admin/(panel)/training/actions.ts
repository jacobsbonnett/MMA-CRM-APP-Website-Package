"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin/auth";
import { adminSandboxMode } from "@/lib/admin/sandbox";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { updateTrainingSandbox } from "@/lib/training-data";
import { academyDay, starterTrainingPlan, validSkillPrerequisites, type TrainingPlan } from "@/lib/training";
import { bjjDraftName, proposedBjjSkills } from "@/data/bjj-curriculum";
function changePlan(plan:TrainingPlan, form:FormData, actor:string) {
  const get=(key:string,max=1000)=>String(form.get(key)||"").trim().slice(0,max);
  const operation=get("operation"), id=get("id");
  if(operation==="checkpoint") { const checkpoint=[...plan.checkpoints.fight,...plan.checkpoints.health].find(v=>v.id===id); if(!checkpoint)throw new Error("Unknown checkpoint"); checkpoint.complete=get("complete")==="true"; }
  else if(operation==="milestone") {
    const checkpoint=[...plan.checkpoints.fight,...plan.checkpoints.health].find(v=>v.id===id);if(!checkpoint)throw new Error("Unknown milestone");
    const title=get("title",120),detail=get("detail"),unit=get("unit",50),current=Number(get("current")),target=Number(get("target"));
    if(!title || !detail || ![current,target].every(Number.isFinite) || current<0 || target<0 || (target>0 && current>target))throw new Error("Invalid milestone");
    checkpoint.title=title;checkpoint.detail=detail;checkpoint.current=current;checkpoint.target=target||undefined;checkpoint.unit=unit;
  }
  else if(operation==="skill" || operation==="add_skill") {
    const name=get("name",120),discipline=get("discipline",100),belt=get("belt",60),category=get("category",80),detail=get("detail"),status=get("status")||"learning";
    if(!name || !discipline || !["locked","available","introduced","learning","practicing","proficient","mastered"].includes(status))throw new Error("Invalid skill");
    if(operation==="add_skill") {if(plan.skills.length>=3000)throw new Error("Curriculum limit");plan.skills.push({id:crypto.randomUUID(),name,discipline,belt,category,detail,status:"learning"});}
    else {const skill=plan.skills.find(s=>s.id===id);if(!skill)throw new Error("Unknown skill");
      const prerequisites=get("prerequisites",5000).split(",").map(v=>v.trim()).filter(Boolean);
      if(!validSkillPrerequisites(plan.skills,id,prerequisites))throw new Error("Invalid or cyclic prerequisites");
      if(status==="mastered" && prerequisites.some(p=>!plan.skills.some(s=>s.id===p && s.status==="mastered")))throw new Error("Prerequisites incomplete");
      const xpReward=Number(get("xpReward")),creditReward=Number(get("creditReward"));if(![xpReward,creditReward].every(v=>Number.isInteger(v) && v>=0 && v<=10000))throw new Error("Invalid rewards");
      const url=(key:string)=>{const value=get(key,1000);if(!value)return "";const parsed=new URL(value);if(parsed.protocol!=="https:")throw new Error("HTTPS instructional links required");return parsed.toString();};
      Object.assign(skill,{name,discipline,belt,category,detail,status,archived:form.get("archived")==="on",stage:get("stage",120),difficulty:get("difficulty",50),assessment:get("assessment"),masteryRequirement:get("masteryRequirement"),ruleset:get("ruleset"),feedback:get("feedback"),videoUrl:url("videoUrl"),imageUrl:url("imageUrl"),prerequisites,xpReward,creditReward});
      skill.variations=form.getAll("variations").map(String).filter(v=>["Shared","Gi","No-Gi","MMA Application"].includes(v));
      if(status==="mastered"){if(!skill.assessment || !skill.masteryRequirement || !skill.feedback)throw new Error("Assessment, mastery requirements, and feedback required");skill.verifiedBy=actor;skill.verifiedAt=new Date().toISOString();}else{skill.verifiedBy="";skill.verifiedAt="";}
    }
  }
  else if(operation==="import_bjj") {
    const ageGroup=get("ageGroup");if(!["Adult","Junior"].includes(ageGroup))throw new Error("Choose an age group");
    const proposed=proposedBjjSkills(ageGroup as "Adult"|"Junior");
    const prior=new Map(plan.skills.map(s=>[s.id,s]));
    // Stable objective IDs preserve previous assessments when the same draft is reloaded.
    const incoming=proposed.map(s=>prior.has(s.id) ? {...prior.get(s.id)!,archived:false} : s);
    const ids=new Set(incoming.map(s=>s.id));
    plan.skills=[...incoming,...plan.skills.filter(s=>!ids.has(s.id)).map(s=>s.discipline==="Brazilian Jiu-Jitsu" ? {...s,archived:true} : s)];
    plan.curriculumName=`${bjjDraftName} · ${ageGroup}`;
  }
  else if(operation==="curriculum_name") { const name=get("name",160);if(!name)throw new Error("Name required");plan.curriculumName=name; }
  else if(operation==="quest") { const quest=plan.quests.find(q=>q.id===id), status=get("status"); if(!quest || quest.status!=="pending" || !["completed","available"].includes(status))throw new Error("Invalid quest review");quest.status=status as typeof quest.status; }
  else if(operation==="achievement") { const achievement=plan.achievements.find(a=>a.id===id);if(!achievement)throw new Error("Unknown achievement");achievement.earned=get("earned")==="true";achievement.date=achievement.earned ? academyDay() : ""; }
  else if(operation==="note") { const note=get("note");if(!note)throw new Error("Note required");plan.coachNote=note; }
  else if(operation==="day") { const date=get("date");if(!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || date>academyDay())throw new Error("Invalid activity day");plan.activityDays=[...new Set([...plan.activityDays,date])].sort().slice(-730); }
  else if(operation==="goal") {
    const title=get("title",120), start=Number(get("start")),current=Number(get("current")),target=Number(get("target")),track=get("track"),unit=get("unit",30);
    if(!title || !unit || ![start,current,target].every(Number.isFinite) || start===target || !["fight","health"].includes(track))throw new Error("Invalid goal");
    const existing=plan.goals.find(g=>g.id===id);if(!existing && plan.goals.length>=10)throw new Error("Goal limit");
    plan.goals=[...plan.goals.filter(g=>g.id!==id),{id:existing?.id || crypto.randomUUID(),title,start,current,target,track:track as "fight"|"health",unit}];
  } else if(operation!=="initialize") throw new Error("Invalid operation");
}
export async function manageTraining(form:FormData) {
  const session=await requireStaff(["super_admin","admin"]);
  const memberId=String(form.get("member_id")||"").slice(0,100);let failed=false;
  try {
    if(adminSandboxMode()) await updateTrainingSandbox(p=>changePlan(p,form,session.displayName));
    else {
      const db=createSupabaseAdmin();if(!db)throw new Error("Database unavailable");
      const {data:member,error:memberError}=await db.from("gym_members").select("id").eq("id",memberId).eq("status","active").maybeSingle();if(memberError || !member)throw new Error("Invalid member");
      const {data:existing,error:readError}=await db.from("member_training").select("plan,revision").eq("member_id",memberId).maybeSingle();if(readError)throw readError;
      const plan:TrainingPlan=existing?.plan || starterTrainingPlan();changePlan(plan,form,session.displayName);
      const write=existing ? db.from("member_training").update({plan,revision:existing.revision+1,updated_by:session.userId,updated_at:new Date().toISOString()}).eq("member_id",memberId).eq("revision",existing.revision).select("member_id") : db.from("member_training").insert({member_id:memberId,plan,updated_by:session.userId}).select("member_id");
      const {data:written,error}=await write;if(error || !written?.length)throw new Error("Update conflict");
    }
  } catch {failed=true;}
  revalidatePath("/member");revalidatePath("/admin/training");
  const query=new URLSearchParams({member:memberId,belt:String(form.get("return_belt")||""),[failed ? "error" : "saved"]:"1"});redirect(`/admin/training?${query}`);
}

