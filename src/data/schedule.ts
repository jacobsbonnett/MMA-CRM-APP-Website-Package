export const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export const scheduleSettings = { isSample: true, timeZone: "America/Denver" };
export type ClassSession = {
  id: string;
  title: string;
  discipline: string;
  coach: string | null;
  day: number;
  startTime: string;
  endTime: string;
  level: "Beginner" | "All levels" | "Advanced";
  description: string;
  location: string | null;
  bookingUrl: string | null;
  capacity: number | null;
  isPublic: boolean;
};
// DEMO SCHEDULE: no actual class times or coach assignments have been supplied.
export const classes: ClassSession[] = [
  {
    id: "demo-mon-bjj",
    title: "BJJ Fundamentals",
    discipline: "bjj",
    coach: null,
    day: 0,
    startTime: "18:00",
    endTime: "19:00",
    level: "Beginner",
    description:
      "Sample session illustrating positional control, escapes, and fundamental grappling.",
    location: null,
    bookingUrl: null,
    capacity: null,
    isPublic: true,
  },
  {
    id: "demo-mon-mma",
    title: "Mixed Martial Arts",
    discipline: "mma",
    coach: null,
    day: 0,
    startTime: "19:00",
    endTime: "20:00",
    level: "All levels",
    description:
      "Sample session connecting striking, takedowns, and grappling.",
    location: null,
    bookingUrl: null,
    capacity: null,
    isPublic: true,
  },
  {
    id: "demo-tue-mt",
    title: "Muay Thai",
    discipline: "muay-thai",
    coach: null,
    day: 1,
    startTime: "18:00",
    endTime: "19:00",
    level: "All levels",
    description:
      "Sample session focused on movement, combinations, and defensive skills.",
    location: null,
    bookingUrl: null,
    capacity: null,
    isPublic: true,
  },
  {
    id: "demo-wed-bjj",
    title: "Brazilian Jiu-Jitsu",
    discipline: "bjj",
    coach: null,
    day: 2,
    startTime: "18:00",
    endTime: "19:00",
    level: "All levels",
    description: "Sample session for technical grappling practice.",
    location: null,
    bookingUrl: null,
    capacity: null,
    isPublic: true,
  },
  {
    id: "demo-thu-kb",
    title: "Kickboxing Fundamentals",
    discipline: "kickboxing",
    coach: null,
    day: 3,
    startTime: "18:00",
    endTime: "19:00",
    level: "Beginner",
    description: "Sample session focused on punches, kicks, and distance.",
    location: null,
    bookingUrl: null,
    capacity: null,
    isPublic: true,
  },
  {
    id: "demo-fri-mma",
    title: "MMA Competition Practice",
    discipline: "mma",
    coach: null,
    day: 4,
    startTime: "18:00",
    endTime: "19:00",
    level: "Advanced",
    description:
      "Sample advanced session illustrating competition-focused training.",
    location: null,
    bookingUrl: null,
    capacity: null,
    isPublic: true,
  },
];
export type GymEvent = {
  id: string;
  slug: string;
  title: string;
  type:
    | "Fight event"
    | "Seminar"
    | "Open mat"
    | "Guest coach"
    | "Competition"
    | "Gym event"
    | "Retreat";
  startAt: string;
  endAt: string;
  location: string | null;
  description: string;
  registrationUrl: string | null;
  isPublic: boolean;
  isSample: boolean;
};
export const events: GymEvent[] = [];
export const scheduleCategories = [
  { id: "mma", name: "MMA" },
  { id: "bjj", name: "BJJ" },
  { id: "muay-thai", name: "Muay Thai" },
  { id: "kickboxing", name: "Kickboxing" },
  { id: "open-mat", name: "Open Mat" },
  { id: "fight-team", name: "Fight Team" },
  { id: "private", name: "Private Training" },
  { id: "seminar", name: "Seminars" },
  { id: "event", name: "Events" },
];
