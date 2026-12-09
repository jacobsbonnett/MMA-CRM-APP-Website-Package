import { getAchievementCollection } from "@/lib/achievements/data";
import { getFighterData } from "@/lib/fighter-data";
import { MemberExperience } from "@/components/member/member-experience";
import { getTrainingData } from "@/lib/training-data";
import { getMemberAccount } from "@/lib/member-account-data";
export default async function Member() {
  const [fighter, training, account, achievements] = await Promise.all([getFighterData(),getTrainingData(),getMemberAccount(),getAchievementCollection()]);
  return <MemberExperience fighter={fighter} initialTraining={training} account={account} achievements={achievements}/>;
}
