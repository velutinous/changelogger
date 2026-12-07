---
description: Generate a changelog section from the commits since the last release
argument-hint: "[--all | --range A..B] [--version V]"
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/changelogger.mjs" *)
---

Generate a changelog section from git history.

!`node "${CLAUDE_PLUGIN_ROOT}/scripts/changelogger.mjs" --exit-zero $ARGUMENTS`

Review the grouped output above, rewrite terse commit subjects into clear
user-facing bullets, keep breaking changes prominent with migration notes, then
place the section at the top of CHANGELOG.md (under any `## [Unreleased]`
heading), preserving existing entries. Show the user; don't commit or tag unless
they ask.
