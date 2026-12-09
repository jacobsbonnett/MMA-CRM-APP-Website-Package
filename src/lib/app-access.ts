export const defaultModalities = [
  "MMA",
  "Brazilian Jiu-Jitsu",
  "Muay Thai",
  "Kickboxing",
  "Wrestling",
  "Conditioning",
  "Private Training",
  "Special Events",
];
export type Enrollment = {
  member_id: string;
  mode: "unlimited" | "single";
  discipline: string | null;
  is_active: boolean;
};
export function canStudy(
  enrollment: Enrollment | null,
  discipline: string,
  activeModalities: string[],
) {
  return (
    !!enrollment?.is_active &&
    activeModalities.includes(discipline) &&
    (enrollment.mode === "unlimited" || enrollment.discipline === discipline)
  );
}
export function filterCurriculum<T extends { discipline: string }>(
  skills: T[],
  enrollment: Enrollment | null,
  activeModalities: string[],
) {
  return skills.filter((s) =>
    canStudy(enrollment, s.discipline, activeModalities),
  );
}
export function publication(value: string) {
  if (!["website", "app", "both", "draft"].includes(value))
    throw new Error("Choose Website, App, Both, or Draft.");
  return {
    is_public: value === "website" || value === "both",
    is_app: value === "app" || value === "both",
  };
}
export function publicationLabel(row: {
  is_public?: boolean;
  is_app?: boolean;
}) {
  return row.is_public
    ? row.is_app
      ? "Both"
      : "Website"
    : row.is_app
      ? "App"
      : "Draft";
}
