import test from "node:test";
import assert from "node:assert/strict";
import { academyDay, goalPercent, starterTrainingPlan, streakDays, submitQuest, trackPercent, trainingSummary } from "../src/lib/training.ts";
test("quests do not award XP or points until staff confirmation, and duplicate submissions are refused",()=>{
  const plan=starterTrainingPlan(),before=trainingSummary(plan);
  submitQuest(plan,"training-intention","Practiced my stance and asked for feedback.");
  assert.equal(plan.quests[0].status,"pending");assert.equal(trainingSummary(plan).xp,before.xp);assert.equal(trainingSummary(plan).points,before.points);
  assert.throws(()=>submitQuest(plan,"training-intention","Submitting the same quest a second time."));
  plan.quests[0].status="completed";assert.equal(trainingSummary(plan).xp,75);assert.equal(trainingSummary(plan).points,30);
});
test("goal bars support decreasing targets and clamp out-of-range values",()=>{
  const goal={id:"1",title:"Goal",track:"health" as const,start:250,current:225,target:200,unit:"lb"};
  assert.equal(goalPercent(goal),50);assert.equal(goalPercent({...goal,current:180}),100);assert.equal(goalPercent({...goal,current:260}),0);
  assert.equal(goalPercent({...goal,start:200,current:200}),100);
});
test("streaks use the academy date, tolerate today being unfinished, and ignore duplicate training days",()=>{
  const now=new Date("2026-11-29T02:00:00Z");assert.equal(academyDay(now),"2026-11-28");
  assert.equal(streakDays(["2026-11-28","2026-11-27","2026-11-27","2026-11-26"],now),3);
  assert.equal(streakDays(["2026-11-27","2026-11-26"],now),2);
  assert.equal(streakDays(["2026-11-26"],now),0);
});
test("checkpoint progression and leveling derive from confirmed work",()=>{
  const plan=starterTrainingPlan();assert.equal(trackPercent(plan.checkpoints.fight),0);
  plan.checkpoints.fight[0].complete=true;assert.equal(trackPercent(plan.checkpoints.fight),20);assert.equal(trainingSummary(plan).xp,50);
  plan.xp=950;assert.equal(trainingSummary(plan).level,2);assert.equal(trainingSummary(plan).levelXp,0);
});
