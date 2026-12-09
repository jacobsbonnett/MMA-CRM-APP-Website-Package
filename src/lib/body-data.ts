import "server-only";
import { readFile,writeFile,mkdir } from "node:fs/promises";
import path from "node:path";
import { adminSandboxMode } from "@/lib/admin/sandbox";
import { academyDay } from "./training";
import { demoBodyCheckIns, type BodyCheckIn } from "./body-progress";
const file=()=>path.join(process.cwd(),".local","body-checkins-sandbox.json");
export async function readBodySandbox():Promise<BodyCheckIn[]> {
  if(!adminSandboxMode())throw new Error("Preview disabled.");
  try{return JSON.parse(await readFile(file(),"utf8"));}catch(e){if((e as NodeJS.ErrnoException).code!=="ENOENT")throw e;return demoBodyCheckIns(academyDay());}
}
let writes:Promise<unknown>=Promise.resolve();
export async function saveBodySandbox(entry:BodyCheckIn) {
  const job=writes.catch(()=>{}).then(async()=>{const rows=await readBodySandbox();const previous=rows.find(r=>r.date===entry.date);const merged={...entry};for(const k of ["weight","body_fat","waist"] as const)if(merged[k]===null && previous)merged[k]=previous[k];const updated=[...rows.filter(r=>r.date!==entry.date),merged].sort((a,b)=>a.date.localeCompare(b.date));await mkdir(path.dirname(file()),{recursive:true});await writeFile(file(),JSON.stringify(updated,null,2),"utf8");});writes=job;await job;
}
