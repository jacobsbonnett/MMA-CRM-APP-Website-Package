import {
  classes,
  scheduleSettings,
  type ClassSession,
} from "../data/schedule.ts";
export function academyDay(date = new Date()) {
  const day = new Intl.DateTimeFormat("en-US", {
    timeZone: scheduleSettings.timeZone,
    weekday: "long",
  }).format(date);
  return [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ].indexOf(day);
}
export function displayTime(value: string) {
  const [h, m] = value.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}
export function filterClasses(
  filters: {
    discipline?: string;
    coach?: string;
    level?: string;
    day?: number;
  },
  source: ClassSession[] = classes,
) {
  return source
    .filter(
      (c) =>
        c.isPublic &&
        (!filters.discipline || c.discipline === filters.discipline) &&
        (!filters.coach || c.coach === filters.coach) &&
        (!filters.level || c.level === filters.level) &&
        (filters.day === undefined || c.day === filters.day),
    )
    .sort((a, b) => a.day - b.day || a.startTime.localeCompare(b.startTime));
}
