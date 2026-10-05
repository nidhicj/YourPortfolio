// Run with: node --test "server/**/*.test.js"
import { test } from "node:test";
import assert from "node:assert/strict";
import { availabilityDate } from "./availability.js";

const cases = [
  // [instant (UTC ISO), expected label]
  ["2026-10-05T15:00:00Z", "December 1, 2026"], // the example from the brief
  ["2026-11-30T15:00:00Z", "January 1, 2027"],  // year rollover
  ["2026-12-01T15:00:00Z", "February 1, 2027"],
  ["2027-01-31T15:00:00Z", "March 1, 2027"],
  // Timezone edge: 9pm Oct 31 in Georgia = 01:00 Nov 1 UTC. Still October locally → Dec 1.
  ["2026-11-01T01:00:00Z", "December 1, 2026"],
  // And just after local midnight on Nov 1 (04:30 UTC, EDT is UTC-4) → Jan 1.
  ["2026-11-01T04:30:00Z", "January 1, 2027"],
];

for (const [iso, expected] of cases) {
  test(`${iso} → ${expected}`, () => {
    assert.equal(availabilityDate(new Date(iso)).label, expected);
  });
}
