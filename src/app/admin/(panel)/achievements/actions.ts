"use server";
import {requireStaff} from "@/lib/admin/auth";
import {createSupabaseAdmin} from "@/lib/supabase/server";
import {adminSandboxMode} from "@/lib/admin/sandbox";
import {validRule,type Achievement,type Rarity,rarityPoints,evaluateRule} from "@/lib/achievements/engine";
import {coreAchievements,limitedAchievements} from "@/lib/achievements/catalog";
import {revalidatePath} from "next/cache";
export async function previewAchievementRule(input:unknown) {
 await requireStaff(["super_admin","admin"]);
 if(!validRule(input))throw Error("Choose valid conditions. Groups support up to four levels and ten conditions.");
 if(adminSandboxMode())return {qualifying:0,evaluated:0,message:"Preview catalog only. No connected member facts."};
 const db=createSupabaseAdmin();if(!db)throw Error("Database unavailable");
 const {data,error}=await db.from("member_achievement_state").select("facts").limit(10001);
 if(error)throw Error("Apply achievement migrations first.");
 if(data.length>10000)throw Error("Use a paginated evaluation for an academy larger than 10,000 members.");
 return {qualifying:data.filter(r=>evaluateRule(input,r.facts).complete).length,evaluated:data.length,message:"Based on last reconciled member facts. Publishing re-evaluates all members."};
}
export async function publishAchievement(input:unknown) {
 const staff=await requireStaff(["super_admin","admin"]);
 if(adminSandboxMode())throw Error("Publication requires a connected database. Sandbox definitions are read-only.");
 if(!input||typeof input!=="object")throw Error("Invalid achievement");
 const a=input as Achievement;
 if(!/^[a-z0-9-]{1,100}$/.test(a.id)||!a.name?.trim()||a.name.length>100||!a.description?.trim()||a.description.length>1000||!validRule(a.rule))throw Error("Invalid definition");
 if(!Object.keys(rarityPoints).includes(a.rarity))throw Error("Invalid rarity");
 // Preserve the original 100-achievement collection and 10,000 AP. Additional rules belong to expansion collections.
 if(a.collection==="core-v1"||[...coreAchievements,...limitedAchievements].some(d=>d.id===a.id))throw Error("The launch collection is versioned and protected. Use a new expansion achievement ID.");
 if(!/^[a-z0-9-]{1,100}$/.test(a.collection)||!a.category?.trim()||a.category.length>80||!["universal","fight","health"].includes(a.track))throw Error("Invalid collection or eligibility");
 if(a.artwork){const url=new URL(a.artwork);if(url.protocol!=="https:"||url.username||url.password)throw Error("Artwork requires an HTTPS URL");}
 const definition:Achievement={id:a.id,name:a.name.trim(),description:a.description.trim(),category:a.category.trim(),rarity:a.rarity as Rarity,points:rarityPoints[a.rarity],secret:!!a.secret,collection:a.collection,rule:a.rule,version:1,artwork:a.artwork||"",track:a.track};
 const db=createSupabaseAdmin();if(!db)throw Error("Database unavailable");
 const {error}=await db.rpc("publish_achievement_definition",{input:definition,actor:staff.userId});if(error)throw Error("Could not publish. Check migration and concurrent edits.");
 revalidatePath("/admin/achievements");revalidatePath("/member");return "Published. Eligible members have been evaluated.";
}
