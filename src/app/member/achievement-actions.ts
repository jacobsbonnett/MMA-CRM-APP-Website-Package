"use server";
import {fighterSession} from "@/lib/fighter-data";
import {getAchievementCollection} from "@/lib/achievements/data";
import {revalidatePath} from "next/cache";
export async function setAchievementSelection(kind:"pins"|"showcase",ids:string[]){
 const session=await fighterSession();if(!session.db)throw Error("Pins and showcases require a connected member account.");
 if(!["pins","showcase"].includes(kind)||!Array.isArray(ids)||ids.length>5||ids.some(id=>typeof id!=="string"||id.length>100))throw Error("Select up to five achievements.");
 const {error}=await session.db.rpc("set_my_achievement_preferences",{input:{[kind]:ids}});if(error)throw Error("Could not save your selection. Select up to five eligible achievements.");
 revalidatePath("/member");return getAchievementCollection();
}
