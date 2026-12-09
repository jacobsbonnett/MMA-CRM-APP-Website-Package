import { defaultDesign, disciplines, type CompetitionResult, type FighterData } from "./fighter-cards";

/** Fictional preview profile. Never used for connected member accounts. */
export function sampleFighter(): FighterData {
  const bouts = [
    ["mma-1", "Mixed Martial Arts", "Win", "Submission", "2026-05-16"],
    ["mma-2", "Mixed Martial Arts", "Win", "TKO", "2026-07-18"],
    ["mma-3", "Mixed Martial Arts", "Loss", "Decision", "2026-09-12"],
    ["mma-4", "Mixed Martial Arts", "Win", "Decision", "2026-11-14"],
    ["thai-1", "Muay Thai", "Win", "Decision", "2026-06-13"],
    ["thai-2", "Muay Thai", "Win", "TKO", "2026-10-10"],
    ["bjj-1", "Brazilian Jiu-Jitsu", "Win", "Submission", "2026-08-08"],
    ["bjj-2", "Brazilian Jiu-Jitsu", "Win", "Points", "2026-08-08"],
  ];
  const results = bouts.map(([id, discipline, outcome, method, date]): CompetitionResult => ({
    id: "sample-" + id, member_id: "demo-member", discipline, level: "Amateur",
    event: "Sample " + (discipline === "Brazilian Jiu-Jitsu" ? "Grappling Open" : "Fight Night"),
    date, organization: "Fictional preview promotion", belt: discipline === "Brazilian Jiu-Jitsu" ? "Blue belt" : "",
    weight: "Heavyweight", age: "Adult", format: discipline === "Brazilian Jiu-Jitsu" ? "No-Gi" : "Not applicable",
    absolute: false, outcome: outcome as CompetitionResult["outcome"], method,
    placement: id === "bjj-2" ? "1st place" : "", medal: id === "bjj-2" ? "Gold" : "",
    title: id === "mma-4" ? "Sample amateur heavyweight champion" : "",
    evidence: "Fictional sample result for demonstrating the card. No real competition claim.",
    status: "verified", review_note: "DEMO ONLY: fictional result, marked verified to illustrate card statistics.",
  }));
  return { memberId: "demo-member", memberName: "Alex Cutler", demo: true, results,
    designs: ["Mixed Martial Arts", "Muay Thai", "Brazilian Jiu-Jitsu"].map((discipline, index) => ({
      ...defaultDesign, id: "sample-alex-card-" + index, name: "Alex's " + discipline + " card",
      nickname: "The Scorpion", discipline, edition: "Founding Member", accent: index === 0 ? "gold" : "red",
      featured: results.filter(r => r.discipline === discipline && (r.title || r.medal)).map(r => r.id),
    })), snapshots: [], disciplines, editions: ["Rookie", "Founding Member"] };
}
