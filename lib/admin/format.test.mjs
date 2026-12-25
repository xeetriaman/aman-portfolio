import assert from "node:assert/strict";
import test from "node:test";
import { closesWithin, isOutdated } from "./format.ts";

const day = (offset) => new Date(Date.now() + offset * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Australia/Sydney" });
const job = (changes) => ({ status: "queued", closes_on: null, found_on: day(0), ...changes });

test("a queued job drops out when its ad closes or gets old", () => {
  assert.equal(isOutdated(job({})), false);
  assert.equal(isOutdated(job({ closes_on: day(0) })), false);
  assert.equal(isOutdated(job({ closes_on: day(-1) })), true);
  assert.equal(isOutdated(job({ found_on: day(-31) })), true);
  assert.equal(isOutdated(job({ found_on: day(-40), closes_on: day(3) })), false);
  assert.equal(isOutdated(job({ status: "applied", found_on: day(-90) })), false);
});

test("closing soon covers today up to the limit", () => {
  assert.equal(closesWithin(job({ closes_on: day(0) }), 7), true);
  assert.equal(closesWithin(job({ closes_on: day(8) }), 7), false);
  assert.equal(closesWithin(job({ closes_on: day(-1) }), 7), false);
});
