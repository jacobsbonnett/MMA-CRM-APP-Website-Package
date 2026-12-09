export type BodyCheckIn = { date: string; weight: number | null; body_fat: number | null; waist: number | null };
export type BodyMetric = "weight" | "body_fat" | "waist";
export const bodyMetrics = { weight: { label:"Weight", unit:"lb", max:2000 }, body_fat: { label:"Body fat", unit:"%", max:99.9 }, waist: { label:"Waist", unit:"in", max:200 } } as const;
export function validateBodyCheckIn(form:FormData, today:string):BodyCheckIn {
  const date=String(form.get("date")||"");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(`${date}T12:00:00Z`).toISOString().slice(0,10)!==date || date>today)throw new Error("Choose a valid check-in date on or before today.");
  const result:BodyCheckIn={date,weight:null,body_fat:null,waist:null};
  for(const key of Object.keys(bodyMetrics) as BodyMetric[]) {
    const raw=String(form.get(key)||"").trim();if(!raw)continue;
    const value=Number(raw);if(!Number.isFinite(value) || value<=0 || value>bodyMetrics[key].max)throw new Error(`Enter a valid ${bodyMetrics[key].label.toLowerCase()} measurement.`);
    result[key]=Math.round(value*10)/10;
  }
  if(result.weight===null && result.body_fat===null && result.waist===null)throw new Error("Enter at least one measurement.");
  return result;
}
export function metricSeries(checkIns:BodyCheckIn[],metric:BodyMetric) {
  return checkIns.filter(row=>row[metric]!==null).map(row=>({date:row.date,value:row[metric] as number})).sort((a,b)=>a.date.localeCompare(b.date));
}
export function demoBodyCheckIns(today:string):BodyCheckIn[] {
  return [0,1,2,3,4].map((v)=>({date:new Date(new Date(`${today}T12:00:00Z`).getTime()-(4-v)*7*86400000).toISOString().slice(0,10),weight:[258,255.5,252,249,246][v],body_fat:[31.2,30.8,30.1,29.7,29.1][v],waist:[42,41.7,41.3,40.9,40.5][v]}));
}
