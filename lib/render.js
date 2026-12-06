// Render grouped commits as a Keep a Changelog markdown section.
// Pure.
//
//   renderChangelog(grouped, { version, date, shortHashes }) -> markdown string

function entryLine(e, shortHashes) {
  const scope = e.scope ? `**${e.scope}:** ` : "";
  const hash = shortHashes && e.hash ? ` (${e.hash.slice(0, 7)})` : "";
  // Capitalize the first letter for a changelog bullet.
  const desc = e.description ? e.description[0].toUpperCase() + e.description.slice(1) : e.description;
  return `- ${scope}${desc}${hash}`;
}

export function renderChangelog(grouped, { version = "Unreleased", date, shortHashes = false } = {}) {
  const head = date ? `## [${version}] - ${date}` : `## [${version}]`;
  const out = [head, ""];

  if (grouped.breaking.length) {
    out.push("### ⚠ BREAKING CHANGES", "");
    for (const b of grouped.breaking) {
      const scope = b.scope ? `**${b.scope}:** ` : "";
      const note = b.note ? ` — ${b.note}` : "";
      out.push(`- ${scope}${b.description}${note}`);
    }
    out.push("");
  }

  for (const section of grouped.sections) {
    out.push(`### ${section.title}`, "");
    for (const e of section.entries) out.push(entryLine(e, shortHashes));
    out.push("");
  }

  if (!grouped.sections.length && !grouped.breaking.length) {
    out.push("_No user-facing changes._", "");
  }
  return out.join("\n").trimEnd() + "\n";
}
