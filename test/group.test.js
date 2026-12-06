import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCommits } from "../lib/parse.js";
import { groupCommits } from "../lib/group.js";

function log(...subjects) {
  return subjects.map((s, i) => `h${i}\x00${s}\x00`).join("\x1e") + "\x1e";
}

test("maps feat->Added and fix->Fixed", () => {
  const g = groupCommits(parseCommits(log("feat: a", "fix: b")));
  const titles = g.sections.map((s) => s.title);
  assert.deepEqual(titles, ["Added", "Fixed"]);
});

test("perf and refactor land in Changed", () => {
  const g = groupCommits(parseCommits(log("perf: faster", "refactor: tidy")));
  const changed = g.sections.find((s) => s.title === "Changed");
  assert.equal(changed.entries.length, 2);
});

test("noise types (docs/test/chore/ci/style) are skipped by default", () => {
  const g = groupCommits(parseCommits(log("docs: readme", "chore: deps", "test: add")));
  assert.equal(g.sections.length, 0);
  assert.equal(g.counts.skipped, 3);
});

test("a breaking commit appears in the breaking list regardless of type", () => {
  const g = groupCommits(parseCommits(log("feat(api)!: drop v1")));
  assert.equal(g.breaking.length, 1);
  assert.equal(g.breaking[0].scope, "api");
});

test("non-conventional commits are skipped unless includeOther", () => {
  const skipped = groupCommits(parseCommits(log("random work")));
  assert.equal(skipped.sections.length, 0);
  const kept = groupCommits(parseCommits(log("random work")), { includeOther: true });
  assert.equal(kept.sections.find((s) => s.title === "Other").entries.length, 1);
});

test("sections come out in Keep a Changelog order", () => {
  const g = groupCommits(parseCommits(log("fix: b", "feat: a", "remove: c")));
  assert.deepEqual(g.sections.map((s) => s.title), ["Added", "Removed", "Fixed"]);
});

test("entries keep their scope and hash", () => {
  const g = groupCommits(parseCommits(log("feat(ui): button")));
  assert.equal(g.sections[0].entries[0].scope, "ui");
  assert.equal(g.sections[0].entries[0].hash, "h0");
});
