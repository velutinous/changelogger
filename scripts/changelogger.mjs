#!/usr/bin/env node
// changelogger — build a Keep a Changelog section from your git history.
//
//   changelogger                 commits since the last tag
//   changelogger --range A..B     a specific range
//   changelogger --all            every commit
//   changelogger --version 1.2.0  set the heading version
//   changelogger --hashes         append short commit hashes
//   changelogger --include-other  include uncategorized commits
//   changelogger --json
//
// It prints a changelog section to stdout. It does NOT edit CHANGELOG.md.

import { spawnSync } from "node:child_process";
import { parseCommits } from "../lib/parse.js";
import { groupCommits } from "../lib/group.js";
import { renderChangelog } from "../lib/render.js";

// --exit-zero: print the same report but always exit 0. The slash command
// passes it, because Claude Code throws away the output of a command that
// exits non-zero, and a report of problems is exactly what Claude should see.
const EXIT_ZERO = process.argv.includes("--exit-zero");
if (EXIT_ZERO) {
  process.argv = process.argv.filter((arg) => arg !== "--exit-zero");
  // Keep the whole report, error messages included, on stdout.
  process.stderr.write = process.stdout.write.bind(process.stdout);
}
const exit = (code) => process.exit(EXIT_ZERO ? 0 : code);

function git(args) {
  const res = spawnSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (res.status !== 0) throw new Error((res.stderr || res.stdout || "git failed").trim());
  return res.stdout;
}

function lastTag() {
  const res = spawnSync("git", ["describe", "--tags", "--abbrev=0"], { encoding: "utf8" });
  return res.status === 0 ? res.stdout.trim() : null;
}

function usage() {
  process.stdout.write(
    [
      "changelogger — a changelog section from your git history",
      "",
      "Usage:",
      "  changelogger [--range A..B | --all] [--version V] [--date YYYY-MM-DD]",
      "               [--hashes] [--include-other] [--json] [--exit-zero]",
      "",
      "Default range is <last tag>..HEAD. Groups Conventional Commits into",
      "Added / Changed / Deprecated / Removed / Fixed / Security sections.",
      "",
    ].join("\n"),
  );
}

function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--range") o.range = argv[++i];
    else if (a === "--version") o.version = argv[++i];
    else if (a === "--date") o.date = argv[++i];
    else if (a === "--all") o.all = true;
    else if (a === "--hashes") o.hashes = true;
    else if (a === "--include-other") o.includeOther = true;
    else if (a === "--json") o.json = true;
    else if (a === "--help" || a === "-h") o.help = true;
  }
  return o;
}

const o = parseArgs(process.argv.slice(2));
if (o.help) {
  usage();
  exit(0);
}

let range;
if (o.range) range = o.range;
else if (o.all) range = null;
else {
  const tag = lastTag();
  range = tag ? `${tag}..HEAD` : null;
}

const FMT = "%H%x00%s%x00%b%x1e";
let logText;
try {
  logText = git(["log", `--format=${FMT}`, ...(range ? [range] : [])]);
} catch (e) {
  process.stderr.write(`changelogger: ${e.message}\n`);
  exit(1);
}

const commits = parseCommits(logText);
const grouped = groupCommits(commits, { includeOther: o.includeOther });
const date = o.date || new Date().toISOString().slice(0, 10);
const version = o.version || "Unreleased";

if (o.json) {
  process.stdout.write(JSON.stringify({ version, date, range, ...grouped, totalCommits: commits.length }, null, 2) + "\n");
  exit(0);
}

process.stdout.write(renderChangelog(grouped, { version, date, shortHashes: o.hashes }));
