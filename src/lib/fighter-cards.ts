export const disciplines = ["Mixed Martial Arts", "Muay Thai", "Brazilian Jiu-Jitsu", "Kickboxing", "Wrestling"];
export const editions = ["Rookie", "Contender", "Elite", "Champion", "Legendary", "Mythic", "Total Dominion", "Founding Member", "Annual Edition", "Championship Edition", "Special Event", "Thailand Training Camp"];
export type CompetitionResult = {
  id: string; member_id: string; discipline: string; level: "Amateur" | "Professional";
  event: string; date: string; organization: string; belt: string; weight: string; age: string;
  format: string; absolute: boolean; outcome: "Win" | "Loss" | "Draw" | "No contest";
  method: string; placement: string; medal: string; title: string; evidence: string;
  status: "pending" | "verified" | "rejected"; review_note: string;
};
export type CardDesign = { id: string; name: string; nickname: string; discipline: string; level: "Amateur" | "Professional"; edition: string; accent: string; frame: string; background: string; effect: string; badge: string; featured: string[] };
export type CardSnapshot = { id: string; label: string; created_at: string; design: CardDesign; results: CompetitionResult[]; memberName: string };
export type FighterData = { memberId: string; memberName: string; demo: boolean; results: CompetitionResult[]; designs: CardDesign[]; snapshots: CardSnapshot[]; disciplines: string[]; editions: string[] };
export const defaultDesign: CardDesign = { id: "", name: "My fight card", nickname: "", discipline: "Mixed Martial Arts", level: "Amateur", edition: "Rookie", accent: "red", frame: "Steel", background: "Arena", effect: "Shimmer", badge: "Top right", featured: [] };
export function careerRecord(results: CompetitionResult[], discipline: string, level: string) {
  const rows = results.filter(r => r.status === "verified" && r.discipline === discipline && r.level === level);
  return { wins: rows.filter(r => r.outcome === "Win").length, losses: rows.filter(r => r.outcome === "Loss").length, draws: rows.filter(r => r.outcome === "Draw").length, noContests: rows.filter(r => r.outcome === "No contest").length,
    knockouts: rows.filter(r => r.outcome === "Win" && r.method === "KO").length, technicalKnockouts: rows.filter(r => r.outcome === "Win" && r.method === "TKO").length, submissions: rows.filter(r => r.outcome === "Win" && r.method === "Submission").length, decisions: rows.filter(r => r.outcome === "Win" && r.method === "Decision").length, rows };
}
export function validateResult(form: FormData, allowed: string[]) {
  const get = (key: string, max = 200) => String(form.get(key) || "").trim().slice(0, max);
  const discipline = get("discipline"), level = get("level"), outcome = get("outcome"), date = get("date"), event = get("event");
  if (!allowed.includes(discipline) || !["Amateur", "Professional"].includes(level) || !["Win", "Loss", "Draw", "No contest"].includes(outcome)) throw new Error("Choose a valid discipline, level, and result.");
  if (!event || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date) > new Date()) throw new Error("Enter the event and a valid competition date in the past.");
  const method = get("method");
  if (!["KO", "TKO", "Submission", "Decision", "Points", "Disqualification", "Other"].includes(method)) throw new Error("Choose a valid result method.");
  return { discipline, level, outcome, date, event, method, organization: get("organization"), belt: get("belt"), weight: get("weight"), age: get("age"), format: get("format"), absolute: form.get("absolute") === "on", placement: get("placement"), medal: get("medal"), title: get("title"), evidence: get("evidence", 2000) } as Omit<CompetitionResult, "id" | "member_id" | "status" | "review_note">;
}
