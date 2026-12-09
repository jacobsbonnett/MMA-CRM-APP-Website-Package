import test from "node:test";
import assert from "node:assert/strict";
import { proposedBjjSkills, adultBelts, juniorBelts } from "../src/data/bjj-curriculum.ts";
import { effectiveSkillStatus, validSkillPrerequisites, starterTrainingPlan, trainingSummary } from "../src/lib/training.ts";
import { metricSeries, validateBodyCheckIn } from "../src/lib/body-progress.ts";
test("owner-provided adult curriculum has exactly 400 uniquely identified objectives in the five supplied belt totals",()=>{
  const skills=proposedBjjSkills("Adult");assert.equal(skills.length,400);assert.equal(new Set(skills.map(s=>s.id)).size,400);
  assert.deepEqual(adultBelts.map(b=>skills.filter(s=>s.belt===b).length),[50,75,100,100,75]);assert.ok(skills.every(s=>s.status==="locked"&&s.ageGroup==="Adult"));
});
test("junior path contains all thirteen supplied belt variations and no adult objective IDs",()=>{
  const adultIds=new Set(proposedBjjSkills("Adult").map(s=>s.id)),junior=proposedBjjSkills("Junior");assert.equal(new Set(junior.map(s=>s.belt)).size,13);
  assert.ok(juniorBelts.every(b=>junior.some(s=>s.belt===b)));assert.ok(junior.every(s=>s.ageGroup==="Junior"&&!adultIds.has(s.id)));assert.equal(junior.length,114);
});
test("prerequisite graphs reject cycles and unavailable dependencies lock progression",()=>{
  const skills=proposedBjjSkills("Adult").slice(0,3);skills[0].status="available";skills[1].status="available";skills[1].prerequisites=[skills[0].id];
  assert.equal(effectiveSkillStatus(skills[1],skills),"locked");skills[0].status="mastered";assert.equal(effectiveSkillStatus(skills[1],skills),"available");
  assert.equal(validSkillPrerequisites(skills,skills[0].id,[skills[1].id]),false);assert.equal(validSkillPrerequisites(skills,skills[2].id,[skills[1].id]),true);
});
test("skill rewards require staff-verified mastery and cannot be counted twice by recomputing",()=>{
  const plan=starterTrainingPlan();plan.skills[0].status="mastered";plan.skills[0].xpReward=100;assert.equal(trainingSummary(plan).xp,0);
  plan.skills[0].verifiedAt="2026-11-29";assert.equal(trainingSummary(plan).xp,100);assert.equal(trainingSummary(plan).xp,100);
});
test("body progress validates optional measurements, excludes absent values from trend, and rejects impossible dates",()=>{
  const form=new FormData();form.set("date","2026-11-28");form.set("weight","245.55");assert.deepEqual(validateBodyCheckIn(form,"2026-11-29"),{date:"2026-11-28",weight:245.6,body_fat:null,waist:null});
  form.set("date","2026-02-30");assert.throws(()=>validateBodyCheckIn(form,"2026-11-29"));form.set("date","2027-01-01");assert.throws(()=>validateBodyCheckIn(form,"2026-11-29"));form.set("date","2026-11-28");form.set("weight","NaN");assert.throws(()=>validateBodyCheckIn(form,"2026-11-29"));
  assert.deepEqual(metricSeries([{date:"2026-11-29",weight:null,body_fat:25,waist:null},{date:"2026-11-01",weight:250,body_fat:null,waist:null}],"weight"),[{date:"2026-11-01",value:250}]);
});
