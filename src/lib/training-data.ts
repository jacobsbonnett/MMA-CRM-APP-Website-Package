import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { adminSandboxMode,getSandboxData } from "@/lib/admin/sandbox";
import {filterCurriculum,type Enrollment} from "./app-access";
import { fighterSession } from "@/lib/fighter-data";
import { demoTrainingPlan, starterTrainingPlan, type TrainingPlan, type TrainingData } from "./training";
import { readBodySandbox } from "./body-data";
import { bjjDraftName, proposedBjjSkills } from "@/data/bjj-curriculum";
function previewCurriculum(plan:TrainingPlan) {
  if(!plan.curriculumName) {
    const skills=proposedBjjSkills("Adult");
    skills[0].status="mastered";skills[1].status="mastered";skills[2].status="practicing";skills[3].status="introduced";
    skills.slice(4,12).forEach(s=>s.status="available");
    plan.skills=[...skills,...plan.skills.filter(s=>s.discipline!=="Brazilian Jiu-Jitsu")];plan.curriculumName=bjjDraftName;
  }
  const next=plan.checkpoints.fight.find(c=>c.id==="fight-proficiency");if(next && next.target===undefined){next.current=2;next.target=3;next.unit="Coach-observed rounds";}
  return plan;
}
const file = () => path.join(process.cwd(), ".local", "training-sandbox.json");
export async function readTrainingSandbox(): Promise<TrainingPlan> {
  if (!adminSandboxMode()) throw new Error("Preview disabled.");
  try { return previewCurriculum(JSON.parse(await readFile(file(),"utf8"))); } catch(e) { if((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; return previewCurriculum(demoTrainingPlan()); }
}
let writes: Promise<unknown> = Promise.resolve();
export async function updateTrainingSandbox(change: (plan: TrainingPlan) => void) {
  const job = writes.catch(() => {}).then(async () => { const plan = await readTrainingSandbox(); change(plan); await mkdir(path.dirname(file()),{recursive:true}); await writeFile(file(),JSON.stringify(plan,null,2),"utf8"); }); writes = job; await job;
}
export async function getTrainingData(): Promise<TrainingData> {
  const session = await fighterSession(); if (!session.db) {const plan=await readTrainingSandbox(),local=await getSandboxData(),enrollment=local.member_enrollments.find(e=>e.member_id===session.memberId) as Enrollment|undefined;if(enrollment)plan.skills=filterCurriculum(plan.skills,enrollment,local.academy_modalities.filter(m=>m.is_active).map(m=>String(m.name)));return {plan,connected:true,demo:true,bodyCheckIns:await readBodySandbox()};}
  const [{data,error},body]=await Promise.all([session.db.rpc("get_my_training"),session.db.from("member_body_checkins").select("date,weight,body_fat,waist").eq("member_id",session.memberId).order("date",{ascending:false}).limit(730)]);
  if(error) return {plan:{...starterTrainingPlan(),skills:[]},connected:false,demo:false,bodyCheckIns:body.data||[]};
  return {plan:data || {...starterTrainingPlan(),skills:[]},connected:!!data,demo:false,bodyCheckIns:body.data||[]};
}

