import "server-only";
import { fighterSession } from "@/lib/fighter-data";
import { coreAchievements, limitedAchievements } from "./catalog";
import { projectAchievement, type AchievementCollection } from "./engine";
export async function getAchievementCollection():Promise<AchievementCollection> {
 const session=await fighterSession();
 if(!session.db) return {connected:false,demo:true,items:[...coreAchievements,...limitedAchievements].map(a=>projectAchievement(a,{})),corePoints:0,limitedPoints:0,maxPoints:10000,error:"Achievement catalog preview. Automatic awards require the achievement database migrations. Sample training does not award AP."};
 const {data,error}=await session.db.rpc("get_my_achievements");
 if(error) return {connected:false,demo:false,items:[],corePoints:0,limitedPoints:0,maxPoints:10000,error:"Achievements are not connected. Academy staff need to apply the achievement migrations."};
 return data as AchievementCollection;
}
