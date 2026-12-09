"use server";
import { revalidatePath } from "next/cache";
import { fighterSession } from "@/lib/fighter-data";
import { getTrainingData, updateTrainingSandbox } from "@/lib/training-data";
import { submitQuest } from "@/lib/training";
import { academyDay } from "@/lib/training";
import { validateBodyCheckIn } from "@/lib/body-progress";
import { saveBodySandbox } from "@/lib/body-data";
export async function submitTrainingQuest(questId: string, evidence: string) {
  const session = await fighterSession();
  if (!session.db) await updateTrainingSandbox(p => submitQuest(p,questId,evidence));
  else { const {error} = await session.db.rpc("submit_training_quest", {quest_id:questId,reflection:evidence}); if(error) throw new Error("Quest could not be submitted. Check your reflection and try again."); }
  revalidatePath("/member"); revalidatePath("/admin/training"); return getTrainingData();
}
export async function logBodyCheckIn(form:FormData) {
  const session=await fighterSession();const entry=validateBodyCheckIn(form,academyDay());
  if(!session.db)await saveBodySandbox(entry);
  else {const {error}=await session.db.rpc("log_member_body_checkin",{checkin_date:entry.date,weight_value:entry.weight,fat_value:entry.body_fat,waist_value:entry.waist});if(error)throw new Error("Could not save the check-in. Please retry or ask staff to activate body progress tracking.");}
  revalidatePath("/member");revalidatePath("/admin/training");return getTrainingData();
}
