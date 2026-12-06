import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCommits, parseConventional, breakingNote } from "../lib/parse.js";

test("parseConventional splits type, scope, breaking, description", () => {
  assert.deepEqual(parseConventional("feat(auth): add login"), {
    type: "feat", scope: "auth", breaking: false, description: "add login",
  });
  assert.deepEqual(parseConventional("fix: typo"), { type: "fix", scope: null, breaking: false, description: "typo" });
  assert.deepEqual(parseConventional("feat(api)!: drop v1"), {
    type: "feat", scope: "api", breaking: true, description: "drop v1",
  });
});

test("parseConventional handles a non-conventional subject", () => {
  const r = parseConventional("just did some stuff");
  assert.equal(r.type, null);
  assert.equal(r.description, "just did some stuff");
});

test("parseCommits splits NUL/RS records", () => {
  const log = ["h1\x00feat: a\x00body a", "h2\x00fix(core): b\x00"].join("\x1e") + "\x1e";
  const commits = parseCommits(log);
  assert.equal(commits.length, 2);
  assert.equal(commits[0].type, "feat");
  assert.equal(commits[0].hash, "h1");
  assert.equal(commits[1].scope, "core");
});

test("parseCommits detects a BREAKING CHANGE footer in the body", () => {
  const log = "h1\x00feat: new api\x00BREAKING CHANGE: removed old api\x1e";
  const commits = parseCommits(log);
  assert.equal(commits[0].breaking, true);
});

test("breakingNote extracts the footer text", () => {
  assert.equal(breakingNote("BREAKING CHANGE: the config format changed"), "the config format changed");
  assert.equal(breakingNote("no footer here"), null);
});

test("empty input yields no commits", () => {
  assert.deepEqual(parseCommits(""), []);
  assert.deepEqual(parseCommits(null), []);
});
