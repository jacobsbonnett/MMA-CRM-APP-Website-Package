// Rebuild the immutable launch seed after reviewing catalog changes. Run from repository root.
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
function load(file){const mod={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(p=>load(path.resolve(path.dirname(file),p.endsWith('.ts')?p:p+'.ts')),mod,mod.exports);return mod.exports;}
const {coreAchievements,limitedAchievements}=load('src/lib/achievements/catalog.ts');
if(coreAchievements.length!==100||coreAchievements.reduce((n,a)=>n+a.points,0)!==10000)throw Error('Invalid core catalog');
const rows=[...coreAchievements,...limitedAchievements].map(a=>`('${a.id}', '${JSON.stringify(a).replaceAll("'","''")}'::jsonb)`);
fs.writeFileSync('supabase/migrations/202612070002_achievement_catalog.sql',`begin;\ninsert into public.achievement_definitions(id,definition) values\n${rows.join(',\n')};\ninsert into public.achievement_definition_history select id,(definition->>'version')::integer,definition,now() from public.achievement_definitions;\nselect public.reconcile_achievements();\n-- pg_cron must be installed before scheduling the reconciliation function; see ACHIEVEMENTS.md.\ncommit;\n`);
console.log('100 core achievements / 10,000 AP; 8 limited editions');
