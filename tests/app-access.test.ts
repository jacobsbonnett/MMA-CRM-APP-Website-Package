import test from "node:test";
import assert from "node:assert/strict";
import {
  canStudy,
  filterCurriculum,
  publication,
  publicationLabel,
} from "../src/lib/app-access.ts";
import { academyTimestamp } from "../src/lib/academy-calendar.ts";
const member = {
  member_id: "member",
  mode: "single" as const,
  discipline: "Brazilian Jiu-Jitsu",
  is_active: true,
};
test("single enrollment exposes only its exact active discipline, never shared striking labels", () => {
  const skills = [
    { id: 1, discipline: "Brazilian Jiu-Jitsu" },
    { id: 2, discipline: "Muay Thai" },
    { id: 3, discipline: "Striking" },
  ];
  assert.deepEqual(
    filterCurriculum(skills, member, ["Brazilian Jiu-Jitsu", "Muay Thai"]),
    [skills[0]],
  );
  assert.equal(canStudy(member, "Brazilian Jiu-Jitsu", []), false);
  assert.equal(
    skills.length,
    3,
    "changing access must not delete stored progress",
  );
});
test("Unlimited covers newly added active modalities; inactive or missing enrollments deny curriculum", () => {
  const unlimited = { ...member, mode: "unlimited" as const, discipline: null };
  assert.equal(canStudy(unlimited, "Wrestling", ["Wrestling"]), true);
  assert.equal(
    canStudy({ ...unlimited, is_active: false }, "Wrestling", ["Wrestling"]),
    false,
  );
  assert.equal(canStudy(null, "Wrestling", ["Wrestling"]), false);
  assert.equal(canStudy(unlimited, "Archived", ["Wrestling"]), false);
});
test("publishing channels remain independent and invalid destinations fail closed", () => {
  assert.deepEqual(publication("app"), { is_public: false, is_app: true });
  assert.deepEqual(publication("website"), { is_public: true, is_app: false });
  assert.equal(publicationLabel(publication("both")), "Both");
  assert.deepEqual(publication("draft"), { is_public: false, is_app: false });
  assert.throws(() => publication("ALL"));
});
test("academy class dates use Mountain Time through winter and summer and reject missing DST times", () => {
  assert.equal(
    academyTimestamp("2026-12-03", "18:00"),
    "2026-12-04T01:00:00.000Z",
  );
  assert.equal(
    academyTimestamp("2026-07-03", "18:00"),
    "2026-07-04T00:00:00.000Z",
  );
  assert.throws(() => academyTimestamp("2026-03-08", "02:30"));
  assert.throws(() => academyTimestamp("2026-02-30", "18:00"));
});
