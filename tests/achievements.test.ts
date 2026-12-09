import test from "node:test";
import assert from "node:assert/strict";
import {coreAchievements,limitedAchievements} from "../src/lib/achievements/catalog.ts";
import {evaluateRule,projectAchievement,validRule,hunterTitle,type Award} from "../src/lib/achievements/engine.ts";
test("launch catalog is exactly 100 unique achievements and 10,000 AP with required rarity counts",()=>{
 assert.equal(coreAchievements.length,100);assert.equal(new Set(coreAchievements.map(a=>a.id)).size,100);assert.equal(coreAchievements.reduce((n,a)=>n+a.points,0),10000);
 for(const [rarity,count] of Object.entries({Common:30,Uncommon:25,Rare:25,Epic:12,Legendary:6,Mythic:2}))assert.equal(coreAchievements.filter(a=>a.rarity===rarity).length,count);
 assert.equal(limitedAchievements.length,8);assert.equal(coreAchievements.filter(a=>a.secret).length,5);
});
test("one trusted fact can satisfy several thresholds without claiming unverified progress",()=>{
 const eligible=coreAchievements.filter(a=>evaluateRule(a.rule,{"attendance.total":100}).complete);
 assert.deepEqual(eligible.map(a=>a.name),["First Blood","The Journey Begins","Getting Serious","No Turning Back","Battle Tested","Centurion"]);
 assert.equal(evaluateRule({metric:"missing",op:"lte",value:10},{}).complete,false);
 assert.equal(evaluateRule({metric:"missing",op:"eq",value:0},{}).complete,false);
 assert.equal(evaluateRule({metric:"attendance.total",op:"gte",value:100},{"attendance.total":87}).percent,87);
});
test("AND and OR rules, invalid rules, and deep rule rejection",()=>{
 const a={metric:"x",op:"gte" as const,value:5},b={metric:"y",op:"eq" as const,value:2};
 assert.equal(evaluateRule({all:[a,b]},{x:5,y:1}).complete,false);assert.equal(evaluateRule({any:[a,b]},{x:5}).complete,true);
 assert.equal(validRule({all:[]}),false);assert.equal(validRule({metric:"execute(code)",op:"gte",value:1}),false);assert.equal(validRule({metric:"x",op:"gte",value:Infinity}),false);
 let rule:unknown=a;for(let i=0;i<6;i++)rule={all:[rule]};assert.equal(validRule(rule),false);
});
test("locked secret DTOs omit requirements, names, artwork, points, and category clues",()=>{
 const secret=coreAchievements.find(a=>a.secret)!;
 const dto=projectAchievement({...secret,artwork:"secret.png"},{"secret.scorpion":1});
 assert.equal(dto.name,"Secret achievement");assert.equal(dto.points,0);assert.equal(dto.artwork,"");assert.equal(dto.percent,0);assert.equal("rule" in dto,false);
 const award:Award={achievementId:secret.id,at:"2026-12-07T12:00:00Z",points:123,version:1,evidence:{}};
 const unlocked=projectAchievement(secret,{},award);assert.equal(unlocked.name,secret.name);assert.equal(unlocked.points,123);assert.equal(unlocked.percent,100);
 const revoked=projectAchievement(secret,{}, {...award,revoked:true});assert.equal(revoked.name,"Secret achievement");
});
test("hunter titles use lifetime AP and exact thresholds",()=>{
 assert.equal(hunterTitle(0),"The Initiate");assert.equal(hunterTitle(499),"The Initiate");assert.equal(hunterTitle(500),"The Disciple");assert.equal(hunterTitle(10000),"Total Dominion");
});
