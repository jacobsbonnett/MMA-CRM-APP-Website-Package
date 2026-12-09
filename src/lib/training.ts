export type TrackId = "fight" | "health";
export type TrainingCheckpoint = { id: string; title: string; detail: string; complete: boolean; current?:number; target?:number; unit?:string };
export type SkillStatus = "locked" | "available" | "introduced" | "learning" | "practicing" | "proficient" | "mastered";
export type TrainingSkill = { id: string; name: string; discipline: string; status: SkillStatus; belt?:string; category?:string; detail?:string; archived?:boolean; stage?:string; stripe?:number; ageGroup?:"Adult"|"Junior"; variations?:string[]; difficulty?:string; prerequisites?:string[]; assessment?:string; masteryRequirement?:string; ruleset?:string; videoUrl?:string; imageUrl?:string; feedback?:string; verifiedBy?:string; verifiedAt?:string; xpReward?:number; creditReward?:number; relatedAchievements?:string[] };
export type TrainingQuest = { id: string; title: string; description: string; category: string; xp: number; points: number; status: "available" | "pending" | "completed"; evidence: string };
export type TrainingAchievement = { id: string; title: string; description: string; earned: boolean; date: string };
export type TrainingGoal = { id: string; title: string; track: TrackId; start: number; current: number; target: number; unit: string };
export type TrainingPlan = { curriculumName?:string; xp: number; points: number; activityDays: string[]; checkpoints: Record<TrackId, TrainingCheckpoint[]>; skills: TrainingSkill[]; quests: TrainingQuest[]; achievements: TrainingAchievement[]; goals: TrainingGoal[]; coachNote: string };
export type TrainingData = { plan: TrainingPlan; connected: boolean; demo: boolean; bodyCheckIns: import("./body-progress").BodyCheckIn[] };
export const academyDay = (date = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Denver", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
export function streakDays(days: string[], now = new Date()) {
  const seen = new Set(days), today = academyDay(now);
  let day = new Date(`${today}T12:00:00Z`), count = 0;
  if (!seen.has(today)) day = new Date(day.getTime() - 86400000);
  while (seen.has(day.toISOString().slice(0,10))) { count++; day = new Date(day.getTime() - 86400000); }
  return count;
}
export function goalPercent(goal: TrainingGoal) {
  if (goal.start === goal.target) return goal.current === goal.target ? 100 : 0;
  return Math.max(0, Math.min(100, Math.round((goal.current - goal.start) / (goal.target - goal.start) * 100)));
}
export function trackPercent(checkpoints: TrainingCheckpoint[]) { return checkpoints.length ? Math.round(checkpoints.filter(v => v.complete).length / checkpoints.length * 100) : 0; }
export function effectiveSkillStatus(skill:TrainingSkill,skills:TrainingSkill[]):SkillStatus {
  if(skill.status!=="mastered" && skill.prerequisites?.some(id=>!skills.some(s=>s.id===id && s.status==="mastered")))return "locked";
  return skill.status==="learning" ? "introduced" : skill.status;
}
export function validSkillPrerequisites(skills:TrainingSkill[],id:string,prerequisites:string[]) {
  if(prerequisites.some(p=>p===id || !skills.some(s=>s.id===p)))return false;
  const graph=new Map(skills.map(s=>[s.id,s.id===id ? prerequisites : s.prerequisites||[]]));
  const active=new Set<string>(),done=new Set<string>();
  const visit=(node:string):boolean=>{if(active.has(node))return false;if(done.has(node))return true;active.add(node);for(const p of graph.get(node)||[])if(!visit(p))return false;active.delete(node);done.add(node);return true;};
  return visit(id);
}
export function trainingSummary(plan: TrainingPlan) {
  const checkpoints = [...plan.checkpoints.fight, ...plan.checkpoints.health].filter(c => c.complete).length;
  const verified=plan.skills.filter(s=>!s.archived && s.status==="mastered" && s.verifiedAt);
  const xp = plan.xp + checkpoints * 50 + plan.quests.filter(q => q.status === "completed").reduce((n,q) => n+q.xp,0)+verified.reduce((n,s)=>n+(s.xpReward||0),0);
  const points = plan.points + checkpoints * 25 + plan.quests.filter(q => q.status === "completed").reduce((n,q) => n+q.points,0)+verified.reduce((n,s)=>n+(s.creditReward||0),0);
  return { xp, points, level: Math.floor(xp / 1000) + 1, levelXp: xp % 1000, streak: streakDays(plan.activityDays), activeGoals: plan.goals.filter(g => goalPercent(g) < 100).length };
}
export function starterTrainingPlan(): TrainingPlan {
  return { xp: 0, points: 0, activityDays: [], coachNote: "Your coach will confirm skill mastery and guide your next step. Track completion does not authorize competition.",
    checkpoints: {
      fight: [
        {id:"fight-assessment",title:"Set your foundation",detail:"Meet your coach, complete your assessment, and set a competition goal.",complete:false},
        {id:"fight-basics",title:"Build your core skills",detail:"Work through stance, movement, escapes, and safe training habits.",complete:false},
        {id:"fight-conditioning",title:"Develop your engine",detail:"Demonstrate the conditioning goals agreed with your coach.",complete:false},
        {id:"fight-proficiency",title:"Put it together",detail:"Coach assessment of technique and controlled partner work.",complete:false},
        {id:"fight-review",title:"Competition review",detail:"A coach reviews your preparation and discusses an appropriate event.",complete:false},
      ],
      health: [
        {id:"health-baseline",title:"Know your starting point",detail:"Choose a personal goal and record your starting measurements privately.",complete:false},
        {id:"health-habit",title:"Find your rhythm",detail:"Build the weekly training routine you agreed with your coach.",complete:false},
        {id:"health-recovery",title:"Support your recovery",detail:"Review sleep, mobility, and recovery habits with your coach.",complete:false},
        {id:"health-progress",title:"See the change",detail:"Review your measurements, strength, or conditioning milestones.",complete:false},
        {id:"health-sustain",title:"Make it sustainable",detail:"Set a maintenance routine and your next goal.",complete:false},
      ],
    },
    skills: [
      {id:"stance",name:"Stance & footwork",discipline:"Striking",status:"learning"},
      {id:"breakfall",name:"Safe breakfalls",discipline:"Brazilian Jiu-Jitsu",status:"learning"},
      {id:"escape",name:"Mount escape",discipline:"Brazilian Jiu-Jitsu",status:"learning"},
      {id:"guard",name:"Guard retention",discipline:"Brazilian Jiu-Jitsu",status:"learning"},
      {id:"jab",name:"Jab–cross combination",discipline:"Striking",status:"learning"},
      {id:"takedown",name:"Single-leg entry",discipline:"Wrestling",status:"learning"},
    ],
    quests: [
      {id:"training-intention",title:"Train with intention",description:"Before your next class, choose one technique to focus on. Share what you learned for coach review.",category:"Mindset",xp:75,points:30,status:"available",evidence:""},
      {id:"partner-work",title:"Be a better training partner",description:"Ask a partner for one piece of feedback and practice it together. Tell your coach what changed.",category:"Community",xp:100,points:50,status:"available",evidence:""},
      {id:"mobility",title:"Make time to recover",description:"Complete a coach-approved mobility session and describe the routine for review.",category:"Recovery",xp:50,points:25,status:"available",evidence:""},
    ],
    achievements: [
      {id:"first-step",title:"First step",description:"Complete your first academy assessment.",earned:false,date:""},
      {id:"consistent",title:"Keep showing up",description:"Coach confirms a consistent training routine.",earned:false,date:""},
      {id:"technician",title:"The technician",description:"Earn your first coach-verified skill mastery.",earned:false,date:""},
      {id:"teammate",title:"Good teammate",description:"Complete the training-partner side quest.",earned:false,date:""},
      {id:"goal-setter",title:"Goal getter",description:"Reach a personal goal and review it with your coach.",earned:false,date:""},
      {id:"next-chapter",title:"Next chapter",description:"Complete a track review with your coach.",earned:false,date:""},
    ], goals: [],
  };
}
export function demoTrainingPlan(): TrainingPlan {
  const plan = starterTrainingPlan(); plan.xp = 2900; plan.points = 8100;
  plan.checkpoints.fight.slice(0,3).forEach(c => c.complete = true);
  plan.checkpoints.health.slice(0,2).forEach(c => c.complete = true);
  plan.skills[0].status = "mastered"; plan.skills[1].status = "mastered"; plan.skills[2].status = "practicing"; plan.skills[4].status = "practicing";
  plan.achievements.slice(0,3).forEach(a => { a.earned = true; a.date = academyDay(); });
  plan.quests[1].status = "completed";
  plan.activityDays = Array.from({length:14},(_,i) => academyDay(new Date(Date.now()-i*86400000)));
  plan.goals = [{id:"fight-goal",title:"Build my competition foundation",track:"fight",start:0,current:3,target:5,unit:"checkpoints"},{id:"health-goal",title:"Build a consistent training routine",track:"health",start:0,current:8,target:12,unit:"sessions"}];
  plan.coachNote = "Next up: keep practicing your mount escape and bring it into controlled partner drills. Ask your coach for a technique review.";
  return plan;
}
export function submitQuest(plan: TrainingPlan, questId: string, evidence: string) {
  const quest = plan.quests.find(q => q.id === questId);
  if (!quest || quest.status !== "available") throw new Error("This quest has already been submitted or is unavailable.");
  const text = evidence.trim(); if (text.length < 10 || text.length > 2000) throw new Error("Describe what you did in 10–2,000 characters.");
  quest.evidence = text; quest.status = "pending";
}
