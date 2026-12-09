import test from "node:test";
import assert from "node:assert/strict";
import { careerRecord, validateResult, type CompetitionResult } from "../src/lib/fighter-cards.ts";
const result = (change: Partial<CompetitionResult> = {}): CompetitionResult => ({ id:"1", member_id:"m", discipline:"Muay Thai", level:"Professional",event:"Event",date:"2026-01-01",organization:"",belt:"",weight:"",age:"",format:"",absolute:false,outcome:"Win",method:"KO",placement:"",medal:"",title:"",evidence:"",status:"verified",review_note:"",...change });
test("career records isolate disciplines, levels, and unverified results", () => {
  const record = careerRecord([result(),result({discipline:"Mixed Martial Arts"}),result({level:"Amateur"}),result({status:"pending"}),result({status:"rejected"}),result({outcome:"Loss",method:"Submission"}),result({outcome:"No contest"})],"Muay Thai","Professional");
  assert.equal(record.wins,1); assert.equal(record.losses,1); assert.equal(record.noContests,1); assert.equal(record.knockouts,1); assert.equal(record.submissions,0);
});
test("submission validation rejects future dates and unauthorized disciplines", () => {
  const form = new FormData(); for(const [key,value] of Object.entries({discipline:"Muay Thai",level:"Amateur",outcome:"Win",event:"Tournament",date:"2999-01-01",method:"Points"})) form.set(key,value);
  assert.throws(() => validateResult(form,["Muay Thai"])); form.set("date","2026-01-01"); assert.throws(() => validateResult(form,["Wrestling"]));
  const submitted = validateResult(form,["Muay Thai"]); assert.equal(submitted.outcome,"Win"); assert.equal("status" in submitted,false);
});
