import { test } from "node:test";
import assert from "node:assert/strict";
import { filterClasses, academyDay } from "../src/lib/schedule.ts";
import { classes } from "../src/data/schedule.ts";
test("uses Utah time across UTC day boundary", () =>
  assert.equal(academyDay(new Date("2026-09-14T01:00:00Z")), 6));
test("combines discipline and level filters", () => {
  const result = filterClasses({ discipline: "mma", level: "Advanced" });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, "demo-fri-mma");
});
test("unknown coach assignment returns useful empty result", () =>
  assert.equal(filterClasses({ coach: "alex-johnson" }).length, 0));
test("never exposes private classes", () =>
  assert.equal(
    filterClasses({}, [{ ...classes[0], isPublic: false }]).length,
    0,
  ));
