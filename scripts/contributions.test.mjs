import assert from "node:assert/strict";
import test from "node:test";
import { contributionCount } from "../src/data/contributionCount.ts";

test("read GitHub calendar totals across whitespace and comma separators", () => {
  assert.equal(contributionCount("<h2>1,234\n contributions\n in 2026</h2>", 2026), 1234);
  assert.equal(contributionCount("1 contribution in 2026", 2026), 1);
  assert.equal(contributionCount("0 contributions in 2026", 2026), 0);
});

test("ignore mismatched years, rolling totals and missing data", () => {
  for (const text of ["971 contributions in 2025", "974 contributions in the last year", ""]) {
    assert.equal(contributionCount(text, 2026), null);
  }
});
