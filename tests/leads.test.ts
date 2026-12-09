import { test } from "node:test";
import assert from "node:assert/strict";
import { validateLead } from "../src/lib/leads.ts";
const valid = {
  firstName: "Test",
  lastName: "Visitor",
  email: "test@example.com",
  programInterest: "Not Sure",
  experienceLevel: "Never trained",
  preferredContactMethod: "Email",
  consent: true,
};
test("valid inquiry does not require phone or message", () =>
  assert.deepEqual(validateLead(valid).errors, {}));
test("last name, experience, and contact consent are required", () => {
  const { errors } = validateLead({
    ...valid,
    lastName: "",
    experienceLevel: "",
    consent: false,
  });
  assert.ok(errors.lastName && errors.experienceLevel && errors.consent);
});
test("phone is required for phone or text contact", () => {
  assert.ok(
    validateLead({ ...valid, preferredContactMethod: "Text" }).errors.phone,
  );
  assert.deepEqual(
    validateLead({
      ...valid,
      preferredContactMethod: "Text",
      phone: "+1 555 555 1234",
    }).errors,
    {},
  );
});
test("invalid options and oversized content rejected", () => {
  const { errors } = validateLead({
    ...valid,
    email: "invalid",
    programInterest: "fake",
    message: "a".repeat(3001),
  });
  assert.ok(errors.email && errors.programInterest && errors.message);
});
test("malformed input fails safely", () =>
  assert.ok(validateLead(null).errors.firstName));
