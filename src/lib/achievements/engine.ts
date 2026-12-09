export type Rarity = "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary" | "Mythic";
export type Rule = { metric: string; op: "gte" | "eq" | "lte"; value: number } | { all: Rule[] } | { any: Rule[] };
export type Achievement = { id: string; name: string; description: string; category: string; rarity: Rarity; points: number; secret: boolean; collection: string; rule: Rule; version: number; artwork: string; track: "universal" | "fight" | "health"; };
export type Award = { achievementId: string; at: string; points: number; version: number; evidence: Record<string, number>; revoked?: boolean };
export type MemberAchievement = Omit<Achievement, "rule"> & { current: number; target: number; percent: number; unlockedAt: string | null; pinned: boolean; showcased: boolean; };
export type AchievementCollection = { connected: boolean; demo: boolean; items: MemberAchievement[]; corePoints: number; limitedPoints: number; maxPoints: number; error?: string; };
export const rarityPoints: Record<Rarity, number> = { Common:25, Uncommon:50, Rare:100, Epic:200, Legendary:350, Mythic:500 };
export const hunterTitles = [[0,"The Initiate"],[500,"The Disciple"],[1000,"The Warrior"],[2000,"The Veteran"],[3500,"The Elite"],[5000,"The Gladiator"],[7500,"The Legend"],[9000,"The Immortal"],[10000,"Total Dominion"]] as const;
export function hunterTitle(points: number) { return [...hunterTitles].reverse().find(([threshold])=>points>=threshold)![1]; }
export function validRule(value: unknown, depth=0): value is Rule {
  if(depth>4 || !value || typeof value!=="object") return false;
  const r=value as Record<string,unknown>;
  if("all" in r || "any" in r) {const children=r.all||r.any;return Array.isArray(children)&&children.length>0&&children.length<=10&&children.every(c=>validRule(c,depth+1));}
  return typeof r.metric==="string" && /^[a-z][a-z0-9_.-]{0,99}$/.test(r.metric) && ["gte","eq","lte"].includes(String(r.op)) && typeof r.value==="number" && Number.isFinite(r.value) && r.value>=0;
}
export function evaluateRule(rule: Rule, facts: Record<string,number>): {complete:boolean;percent:number;current:number;target:number} {
  if("all" in rule || "any" in rule) {const all="all" in rule, rows=(all?rule.all:rule.any).map(r=>evaluateRule(r,facts));const chosen=rows.reduce((a,b)=>(all?a.percent<=b.percent:a.percent>=b.percent)?a:b);return {...chosen,complete:all?rows.every(r=>r.complete):rows.some(r=>r.complete)};}
  // Missing data never satisfies a rule, including <= and equals zero.
  const current=facts[rule.metric], known=Number.isFinite(current);
  const complete=known&&(rule.op==="gte"?current>=rule.value:rule.op==="lte"?current<=rule.value:current===rule.value);
  return {complete,current:known?current:0,target:rule.value,percent:complete?100:known&&rule.op==="gte"&&rule.value>0?Math.max(0,Math.min(99,Math.floor(current/rule.value*100))):0};
}
/** The member DTO deliberately excludes rules and all locked secret metadata. */
export function projectAchievement(a:Achievement, facts:Record<string,number>, award?:Award, pinned=false, showcased=false):MemberAchievement {
  const {rule,...publicFields}=a, unlocked=award&&!award.revoked;
  if(a.secret&&!unlocked) return {...publicFields,id:a.id,name:"Secret achievement",description:"Keep training. Discover your own story.",artwork:"",rarity:"Common",points:0,category:"Secret",track:"universal",current:0,target:1,percent:0,unlockedAt:null,pinned:false,showcased:false};
  const progress=evaluateRule(rule,facts);
  return {...publicFields,...progress,percent:unlocked?100:progress.percent,points:unlocked?award.points:a.points,unlockedAt:unlocked?award.at:null,pinned,showcased};
}
