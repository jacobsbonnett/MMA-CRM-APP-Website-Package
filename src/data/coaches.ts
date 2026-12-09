export type Coach = {
  id: string;
  name: string;
  role: string;
  disciplines: string[];
  photo: string | null;
  bio: string;
  credentials: string[];
  competitionBackground: string | null;
  competitionResults?: {
    place: 1 | 2 | 3;
    competition: string;
    competitionUrl: string;
    division: string;
    team: string;
    teamUrl: string;
  }[];
  recordUrl: string | null;
  instagram: string | null;
  profileReady: boolean;
};
export const coaches: Coach[] = [
  {
    id: "ryder-campo",
    name: "Ryder Campo",
    role: "Professional MMA Fighter & Striking Instructor",
    disciplines: ["MMA", "BJJ", "Muay Thai", "Kickboxing"],
    photo: "/images/ryder/competition.png",
    bio: "Ryder is an active professional featherweight, Brazilian Jiu-Jitsu brown belt, and striking instructor. He combines Muay Thai and MMA striking with submission-focused grappling, bringing live competition experience into practical, pressure-tested coaching. He teaches group classes and offers private coaching for aspiring fighters and students seeking individualized development.",
    credentials: [
      "Undefeated 1–0 professional MMA featherweight",
      "Seven-fight MMA win streak",
      "Brazilian Jiu-Jitsu brown belt",
      "10 IBJJF podium finishes — 2 gold, 5 silver, 3 bronze",
    ],
    competitionBackground:
      "Ryder holds a 1–0 professional MMA record and a seven-fight MMA win streak. He won his professional debut at Crown Fighting Championships on August 24, 2024, by first-round armbar at 1:38. His confirmed grappling record includes ten IBJJF podium finishes across gi and no-gi competition from blue through brown belt.",
    competitionResults: [
      {
        place: 1,
        competition: "Denver No-Gi 2025",
        competitionUrl: "https://bjjmetrics.com/tournament/denver-no-gi-2025",
        division: "Brown / Adult / Male / Light",
        team: "Zenith BJJ Las Vegas",
        teamUrl: "https://bjjmetrics.com/team/zenith-bjj-las-vegas",
      },
      {
        place: 3,
        competition: "Denver No-Gi 2025",
        competitionUrl: "https://bjjmetrics.com/tournament/denver-no-gi-2025",
        division: "Brown / Adult / Male / Open Class",
        team: "Zenith BJJ Las Vegas",
        teamUrl: "https://bjjmetrics.com/team/zenith-bjj-las-vegas",
      },
      {
        place: 1,
        competition: "Denver 2023",
        competitionUrl: "https://bjjmetrics.com/tournament/denver-2023",
        division: "Purple / Master 1 / Male / Light",
        team: "Zenith BJJ",
        teamUrl: "https://bjjmetrics.com/team/zenith-bjj",
      },
      {
        place: 2,
        competition: "Denver 2023",
        competitionUrl: "https://bjjmetrics.com/tournament/denver-2023",
        division: "Purple / Master 1 / Male / Open Class",
        team: "Zenith BJJ",
        teamUrl: "https://bjjmetrics.com/team/zenith-bjj",
      },
      {
        place: 2,
        competition: "Denver No-Gi 2023",
        competitionUrl: "https://bjjmetrics.com/tournament/denver-no-gi-2023",
        division: "Purple / Master 1 / Male / Light",
        team: "Zenith BJJ",
        teamUrl: "https://bjjmetrics.com/team/zenith-bjj",
      },
      {
        place: 2,
        competition: "Denver No-Gi 2023",
        competitionUrl: "https://bjjmetrics.com/tournament/denver-no-gi-2023",
        division: "Purple / Master 1 / Male / Open Class",
        team: "Zenith BJJ",
        teamUrl: "https://bjjmetrics.com/team/zenith-bjj",
      },
      {
        place: 3,
        competition: "Denver 2022",
        competitionUrl: "https://bjjmetrics.com/tournament/denver-2022",
        division: "Purple / Adult / Male / Light",
        team: "Zenith BJJ Las Vegas",
        teamUrl: "https://bjjmetrics.com/team/zenith-bjj-las-vegas",
      },
      {
        place: 3,
        competition: "Boise 2021",
        competitionUrl: "https://bjjmetrics.com/tournament/boise-2021",
        division: "Purple / Adult / Male / Light",
        team: "Zenith BJJ",
        teamUrl: "https://bjjmetrics.com/team/zenith-bjj",
      },
      {
        place: 2,
        competition: "Boise No-Gi 2021",
        competitionUrl: "https://bjjmetrics.com/tournament/boise-no-gi-2021",
        division: "Purple / Adult / Male / Light",
        team: "Zenith BJJ",
        teamUrl: "https://bjjmetrics.com/team/zenith-bjj",
      },
      {
        place: 2,
        competition: "American No-Gi 2020",
        competitionUrl: "https://bjjmetrics.com/tournament/american-no-gi-2020",
        division: "Blue / Adult / Male / Feather",
        team: "Training Center Zenith Drysdale Jiu Jitsu",
        teamUrl:
          "https://bjjmetrics.com/team/training-center-zenith-drysdale-jiu-jitsu",
      },
    ],
    recordUrl: null,
    instagram: null,
    profileReady: true,
  },
  // Confirmed by the owner. Do not infer this person's identity from people with the same name online.
  {
    id: "alex-johnson",
    name: "Alex Johnson",
    role: "Coach",
    disciplines: ["Brazilian Jiu-Jitsu", "MMA"],
    photo: "/images/alex/johnson.png",
    bio: "Alex is a Brazilian Jiu-Jitsu black belt and accomplished competitor with national and world-level podium finishes as a brown belt. His competitive background also includes two amateur middleweight championships.",
    credentials: [
      "Brazilian Jiu-Jitsu black belt",
      "Undefeated 5–0 amateur MMA record",
      "American Nationals gold medalist — brown belt",
      "IBJJF World Championship bronze medalist — brown belt",
      "Steel Fist amateur middleweight champion",
      "Fierce Fighting amateur middleweight champion",
    ],
    competitionBackground:
      "Alex earned gold at the American Nationals and placed third at the IBJJF World Championship while competing as a brown belt. His current amateur MMA record is 5–0 with a five-fight win streak, including multiple submission wins and a five-round unanimous-decision victory in the Fierce FC 30 middleweight title bout. His latest recorded fight was October 2, 2026, with SteelFist Fight Night.",
    recordUrl:
      "https://www.tapology.com/fightcenter/fighters/77722-alexander-johnson",
    instagram: null,
    profileReady: true,
  },
];
export const fighterRecord = {
  wins: 1,
  losses: 0,
  draws: 0,
  currentStreak: 7,
  division: "Featherweight",
  debutDate: "2024-08-24",
  debutMethod: "Armbar",
  debutRound: 1,
  debutTime: "1:38",
  verificationNote:
    "Record supplied for this website; reflects the August 2024 professional debut. Current record requires owner verification before launch.",
};
