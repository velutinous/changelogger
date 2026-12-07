# changelogger

A Claude Code **skill** that turns your git commits since the last release into a grouped, **Keep a Changelog**-style section — Added / Changed / Fixed / Breaking — ready to drop into `CHANGELOG.md` or a release note.

```
$ changelogger --all --version 1.0.0
## [1.0.0] - 2026-12-06

### ⚠ BREAKING CHANGES
- **api:** drop v1 endpoints

### Added
- **auth:** Add login

### Fixed
- Handle empty cart
```

## Install

```
/plugin marketplace add velutinous/claude-plugins
/plugin install changelogger@velutinous
```

The first line adds [one marketplace](https://github.com/velutinous/claude-plugins) that holds all of my Claude Code plugins; you only need it once.

Then ask Claude to "write the changelog", or run `/changelogger:changelog`.

## How it works

The skill runs a zero-dependency helper that reads your git history (by default `<last tag>..HEAD`), parses each **Conventional Commit**, and groups them into [Keep a Changelog](https://keepachangelog.com) sections:

| Commit type | Section |
|-------------|---------|
| `feat` | Added |
| `fix` | Fixed |
| `perf`, `refactor`, `build`, `revert` | Changed |
| `deprecate` | Deprecated |
| `remove` | Removed |
| `security` | Security |
| `docs`, `test`, `chore`, `ci`, `style` | *excluded (noise)* |

Any commit marked breaking (`feat!:` or a `BREAKING CHANGE:` footer) is collected into a prominent **⚠ BREAKING CHANGES** block with its migration note. Claude then rewrites terse commit subjects into clear, user-facing bullets — because it sees the diffs, not just the subjects.

The helper **reads git history only** — it never edits files or creates tags.

## The `/changelogger:changelog` command and CLI

```
/changelogger:changelog                      # changes since the last tag
/changelogger:changelog --all --version 1.0.0
```

A plugin's command carries the plugin's name as a prefix; typing `/changelog` finds it in the menu.

The same helper runs from a shell, with nothing to install:

```
npx -y github:velutinous/changelogger --range v1.0.0..HEAD
npx -y github:velutinous/changelogger --json             # machine-readable
```

Options: `--all`, `--range A..B`, `--version V`, `--date YYYY-MM-DD`, `--hashes`, `--include-other`.

## What it is not

Not a release tool — it won't bump versions, tag, or publish. It drafts the changelog text; you (or Claude, when you ask) place it and cut the release. The grouping is only as good as your commit messages; pairs naturally with [commitcraft](https://github.com/velutinous/commitcraft).

## Development

```
node --test
```

Zero runtime dependencies. The commit parser, grouper, and renderer (`lib/`) are pure and fully unit-tested (19 tests).

## License

MIT
