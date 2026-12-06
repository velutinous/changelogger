// Parse commits and their Conventional Commit subjects.
// Pure — takes text, returns data.
//
//   parseCommits(logText) -> [ { hash, subject, body, type, scope, breaking, description } ]
//
// logText is `git log` output where each commit is:
//   <hash>\x00<subject>\x00<body>\x1e
// (NUL-separated fields, RecordSeparator between commits).

const SUBJECT_RE = /^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/;

export function parseConventional(subject) {
  const m = String(subject).match(SUBJECT_RE);
  if (!m) return { type: null, scope: null, breaking: false, description: String(subject).trim() };
  return {
    type: m[1].toLowerCase(),
    scope: m[2] || null,
    breaking: m[3] === "!",
    description: m[4].trim(),
  };
}

export function parseCommits(logText) {
  if (!logText || typeof logText !== "string") return [];
  const records = logText.split("\x1e").map((r) => r.trim()).filter(Boolean);
  const commits = [];
  for (const rec of records) {
    const [hash = "", subject = "", body = ""] = rec.split("\x00");
    const conv = parseConventional(subject.trim());
    // A "BREAKING CHANGE:" footer in the body also marks a breaking change.
    const bodyBreaking = /(^|\n)\s*BREAKING[ -]?CHANGE:/i.test(body);
    commits.push({
      hash: hash.trim(),
      subject: subject.trim(),
      body: body.trim(),
      ...conv,
      breaking: conv.breaking || bodyBreaking,
    });
  }
  return commits;
}

// Pull the text after a "BREAKING CHANGE:" footer, if any.
export function breakingNote(body) {
  const m = String(body).match(/BREAKING[ -]?CHANGE:\s*([\s\S]+?)(\n\n|$)/i);
  return m ? m[1].trim().replace(/\s+/g, " ") : null;
}
