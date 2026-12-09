import { test } from "node:test";
import assert from "node:assert/strict";
import { isAllowedOrigin } from "../src/lib/request-origin.ts";
test("accepts same-port loopback aliases only in development", () => {
  assert.equal(
    isAllowedOrigin(
      "http://127.0.0.1:3000",
      "http://localhost:3000/api/leads",
      undefined,
      true,
    ),
    true,
  );
  assert.equal(
    isAllowedOrigin(
      "http://127.0.0.1:4000",
      "http://localhost:3000/api/leads",
      undefined,
      true,
    ),
    false,
  );
  assert.equal(
    isAllowedOrigin("http://127.0.0.1:3000", "http://localhost:3000/api/leads"),
    false,
  );
});
test("uses configured production origin behind a proxy", () => {
  assert.equal(
    isAllowedOrigin(
      "https://example.com",
      "http://localhost:3000/api/leads",
      "https://example.com",
    ),
    true,
  );
  assert.equal(
    isAllowedOrigin(
      "https://attacker.example",
      "http://localhost:3000/api/leads",
      "https://example.com",
    ),
    false,
  );
  assert.equal(
    isAllowedOrigin(
      "http://localhost:3000",
      "http://localhost:3000/api/leads",
      "https://example.com",
    ),
    false,
  );
});
test("rejects absent and opaque origins", () => {
  for (const origin of [null, "null", "bad-url"])
    assert.equal(
      isAllowedOrigin(origin, "http://localhost:3000/api/leads"),
      false,
    );
});
