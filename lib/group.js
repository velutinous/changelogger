// Group parsed commits into Keep a Changelog sections.
// Pure. https://keepachangelog.com
//
//   groupCommits(commits, { includeOther }) -> { sections, breaking, counts }
//
// sections: ordered [{ title, entries: [{ description, scope, hash }] }]

import { breakingNote } from "./parse.js";

// Conventional Commit type -> Keep a Changelog section.
const TYPE_SECTION = {
  feat: "Added",
  fix: "Fixed",
  perf: "Changed",
  refactor: "Changed",
  revert: "Changed",
  build: "Changed",
  security: "Security",
  deprecate: "Deprecated",
  remove: "Removed",
};

// Section display order.
const ORDER = ["Added", "Changed", "Deprecated", "Removed", "Fixed", "Security", "Other"];

// Types we normally leave out of a user-facing changelog.
const NOISE = new Set(["docs", "test", "chore", "ci", "style"]);

export function groupCommits(commits, { includeOther = false } = {}) {
  const buckets = new Map(); // title -> entries[]
  const breaking = [];
  const counts = { included: 0, skipped: 0 };

  for (const c of commits) {
    if (c.breaking) {
      breaking.push({ description: c.description, scope: c.scope, hash: c.hash, note: breakingNote(c.body) });
    }
    let title = c.type ? TYPE_SECTION[c.type] : null;
    if (!title) {
      if (c.type && NOISE.has(c.type) && !c.breaking) {
        counts.skipped++;
        continue; // noise type, not breaking → leave out
      }
      if (!includeOther && !c.breaking) {
        counts.skipped++;
        continue;
      }
      title = "Other";
    }
    if (!buckets.has(title)) buckets.set(title, []);
    buckets.get(title).push({ description: c.description, scope: c.scope, hash: c.hash });
    counts.included++;
  }

  const sections = ORDER.filter((t) => buckets.has(t)).map((title) => ({ title, entries: buckets.get(title) }));
  return { sections, breaking, counts };
}
