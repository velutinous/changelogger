import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCommits } from "../lib/parse.js";
import { groupCommits } from "../lib/group.js";
import { renderChangelog } from "../lib/render.js";

function log(...subjects) {
  return subjects.map((s, i) => `hash${i}abcdef\x00${s}\x00`).join("\x1e") + "\x1e";
}

test("renders a heading with version and date", () => {
  const g = groupCommits(parseCommits(log("feat: a")));
  const md = renderChangelog(g, { version: "1.2.0", date: "2026-12-06" });
  assert.match(md, /## \[1\.2\.0\] - 2026-12-06/);
  assert.match(md, /### Added\n\n- A/);
});

test("renders a breaking-changes section first", () => {
  const g = groupCommits(parseCommits(log("feat(api)!: drop v1")));
  const md = renderChangelog(g, { version: "2.0.0" });
  const bIdx = md.indexOf("BREAKING");
  const aIdx = md.indexOf("### Added");
  assert.ok(bIdx !== -1);
  assert.ok(bIdx < aIdx || aIdx === -1);
});

test("scoped entries render in bold scope prefix", () => {
  const g = groupCommits(parseCommits(log("fix(cart): empty crash")));
  const md = renderChangelog(g);
  assert.match(md, /- \*\*cart:\*\* Empty crash/);
});

test("--hashes appends short hashes", () => {
  const g = groupCommits(parseCommits(log("feat: a")));
  const md = renderChangelog(g, { shortHashes: true });
  assert.match(md, /\(hash0ab\)/);
});

test("no user-facing changes renders a placeholder", () => {
  const g = groupCommits(parseCommits(log("chore: deps")));
  const md = renderChangelog(g, { version: "1.0.1" });
  assert.match(md, /No user-facing changes/);
});

test("capitalizes the first letter of a bullet", () => {
  const g = groupCommits(parseCommits(log("feat: add thing")));
  assert.match(renderChangelog(g), /- Add thing/);
});
