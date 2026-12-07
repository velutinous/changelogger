---
name: changelogger
description: Use when writing a changelog entry or release notes. Turns the git commits since the last release into a grouped, Keep a Changelog-style section (Added / Changed / Fixed / Breaking), ready to drop into CHANGELOG.md.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/changelogger.mjs" *)
---

# changelogger

Produce a clean, grouped changelog section from the project's git history —
instead of hand-collecting commits.

## Steps

1. **Generate the grouped changes.** Run the helper over the commits since the
   last tag:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/changelogger.mjs" --json
   ```

   It returns `sections` (Added / Changed / Deprecated / Removed / Fixed /
   Security, from Conventional Commit types), a `breaking` list, and counts. Pass
   `--all` for the whole history, or `--range A..B` for a span. Add `--version
   1.2.0` to set the heading.

2. **Review and tidy.** The grouping is mechanical; you can see the diffs and the
   conversation, so:
   - Rewrite terse commit subjects into user-facing bullets (what changed for the
     reader, not the implementation detail).
   - Merge duplicates and drop noise the helper already filters (`docs`, `test`,
     `chore`, `ci`, `style` are excluded unless they're breaking).
   - Keep breaking changes prominent, each with its migration note.

3. **Write the section.** Use the Keep a Changelog shape:

   ```markdown
   ## [1.2.0] - 2026-12-06

   ### ⚠ BREAKING CHANGES
   - **api:** removed the v1 endpoints — use /v2

   ### Added
   - Password reset flow

   ### Fixed
   - Crash when the cart was empty
   ```

   (Running the helper without `--json` prints exactly this layout as a starting
   point.)

4. **Place it.** Insert the section at the top of `CHANGELOG.md`, under any
   `## [Unreleased]` heading, keeping existing entries. Show the user the result;
   don't commit or tag unless they ask.

## Release notes

For a GitHub release or announcement, start from the same grouped output but
write a short human intro (one or two sentences on the headline change) above the
sections, and lead with breaking changes and new features.

## Notes

- The helper reads git history only; it never edits files or tags.
- Commits that aren't Conventional Commits land in "Other" with `--include-other`,
  or are skipped by default.
