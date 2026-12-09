import {requireStaff} from "@/lib/admin/auth";
import {adminSandboxMode} from "@/lib/admin/sandbox";
import {createSupabaseAdmin} from "@/lib/supabase/server";
import {coreAchievements,limitedAchievements} from "@/lib/achievements/catalog";
import {AchievementEditor} from "@/components/admin/achievement-editor";
import type {Achievement} from "@/lib/achievements/engine";
export default async function AchievementAdmin(){
 await requireStaff(["super_admin","admin"]);let definitions:Achievement[]=[...coreAchievements,...limitedAchievements],message="Catalog preview. Publication requires the achievement migrations and a connected database.";
 if(!adminSandboxMode()){const db=createSupabaseAdmin();if(db){const {data,error}=await db.from("achievement_definitions").select("definition");if(!error){definitions=data.map(d=>d.definition as Achievement);message="Connected achievement definitions. Awards run from verified source records.";}}}
 const metrics=[...new Set([...coreAchievements,...limitedAchievements].flatMap(a=>"metric" in a.rule?[a.rule.metric]:[]))].sort();
 return <><header className="admin-page-header"><small>MEMBER PROGRESSION</small><h1>Achievement management</h1><p>{message}</p></header><section className="admin-table-card"><h2>Launch collection</h2><p>{definitions.filter(a=>a.collection==="core-v1").length} core achievements · {definitions.filter(a=>a.collection==="core-v1").reduce((n,a)=>n+a.points,0).toLocaleString()} AP</p><details><summary>Browse definitions and rules</summary>{definitions.map(a=><article key={a.id}><h3>{a.name} · {a.points} AP</h3><p>{a.category} · {a.rarity} · {a.collection}{a.secret?" · Secret":""}</p><p>{a.description}</p><code>{JSON.stringify(a.rule)}</code></article>)}</details></section><AchievementEditor metrics={metrics}/></>;
}
