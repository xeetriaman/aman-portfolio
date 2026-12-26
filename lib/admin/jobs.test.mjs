import assert from "node:assert/strict";
import test from "node:test";
import { queryJobs, toCsv, wasApplied } from "./jobs.ts";
import { today } from "./format.ts";

const job = (changes) => ({ role: "Analyst", company: "Acme", location: "Sydney", source: "SEEK", notes: null, status: "queued", skills: [], chance: null, distance_km: null, found_on: today(), closes_on: null, applied_on: null, ...changes });
const names = (result) => result.jobs.map((j) => j.company);

test("search, board and skill narrow the list and its counts together", () => {
  const jobs = [job({ company: "A", skills: ["R"] }), job({ company: "B", source: "Jora", skills: ["React"] }), job({ company: "C", status: "applied" })];
  assert.deepEqual(names(queryJobs(jobs, { skill: "r" }, "data")), ["A"]);
  assert.deepEqual(names(queryJobs(jobs, { board: "Jora" }, "data")), ["B"]);
  const all = queryJobs(jobs, { q: "sydney analyst", status: "all" }, "data");
  assert.equal(all.jobs.length, 3);
  assert.equal(all.counts.applied, 1);
});

test("sorting keeps rows without a value last in both directions", () => {
  const jobs = [job({ company: "none" }), job({ company: "low", chance: 2 }), job({ company: "high", chance: 8 })];
  assert.deepEqual(names(queryJobs(jobs, { sort: "-chance" }, "data")), ["high", "low", "none"]);
  assert.deepEqual(names(queryJobs(jobs, { sort: "chance" }, "data")), ["low", "high", "none"]);
});

test("a job put back in the queue no longer counts as applied", () => {
  assert.equal(wasApplied(job({ status: "queued", applied_on: today() })), false);
  assert.equal(wasApplied(job({ status: "closed", applied_on: today() })), true);
  assert.equal(wasApplied(job({ status: "closed" })), false);
});

test("export escapes quotes and disarms formulas", () => {
  const line = toCsv([job({ role: '=HYPERLINK("x")' })]).split("\r\n")[1];
  assert.ok(line.startsWith(`"'=HYPERLINK(""x"")",`));
});
