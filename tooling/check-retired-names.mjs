#!/usr/bin/env node
// The retired-name guard (catch-up DS-9, R36): no name the plan retired stays in the registry
// sources, the docs content or design.md. The one input is `tooling/retired-names.json`, a JSON
// array sorted by `name`, in the web's entry format:
//
//   {
//     "name": "AskCard",          the exact string
//     "kind": "export",           export, file, tool or word
//     "package": "DS-9",          the package that retired it
//     "replacedBy": "…",          the new name, or null
//     "match": "token",           token: identifier boundaries, case-sensitive (code names);
//                                 word: whole words, any case, a space matching any run of spaces;
//                                 path: a file name after a `/` that ends the path segment
//     "allow": [{ "path", "why" }] path prefixes where the name may stay; an allow line with no hit
//                                 under it fails as stale.
//   }
//
// History is not walked: CHANGELOG.md, .changeset/ and docs/plans/ sit outside the roots, and the
// docs changelog page is generated from CHANGELOG.md. It runs inside `pnpm lint`.
//
//   node tooling/check-retired-names.mjs
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const LIST = "tooling/retired-names.json";
const ROOTS = ["packages/ui/registry", "apps/docs/content", "design.md"];
const HISTORY = new Set(["apps/docs/content/docs/changelog.mdx"]);
const TEXT = /\.(ts|tsx|mts|mjs|js|json|md|mdx|css)$/u;
const KINDS = new Set(["export", "file", "tool", "word"]);
const MATCHES = new Set(["token", "word", "path"]);

const problems = [];
const entries = JSON.parse(readFileSync(LIST, "utf8"));
if (!Array.isArray(entries)) {
  console.error(`✗ check-retired-names: ${LIST} is not a JSON array.`);
  process.exit(1);
}
const isText = (v) => typeof v === "string" && v.length > 0;
entries.forEach((e, i) => {
  const bad = (why) =>
    problems.push(
      `${LIST} entry ${i}${e?.name ? ` ("${e.name}")` : ""}: ${why}`,
    );
  if (!e || typeof e !== "object") return bad("not an object");
  if (
    Object.keys(e).sort().join(",") !==
    "allow,kind,match,name,package,replacedBy"
  )
    bad("needs exactly name, kind, package, replacedBy, match, allow");
  if (!isText(e.name)) bad("name must be a non-empty string");
  if (!KINDS.has(e.kind)) bad(`kind must be one of ${[...KINDS].join(", ")}`);
  if (!isText(e.package)) bad("package must name the package that retired it");
  if (e.replacedBy !== null && !isText(e.replacedBy))
    bad("replacedBy must be a string or null");
  if (!MATCHES.has(e.match)) bad("match must be token, word or path");
  if (
    !Array.isArray(e.allow) ||
    !e.allow.every((a) => a && isText(a.path) && isText(a.why))
  )
    bad('allow must be a list of { "path", "why" }');
  if (i > 0 && typeof e.name === "string" && entries[i - 1]?.name > e.name)
    bad("the list is sorted by name");
});

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
const pattern = (e) => {
  if (e.match === "token")
    return new RegExp(
      `(?<![A-Za-z0-9_$])${escape(e.name)}(?![A-Za-z0-9_$])`,
      "gu",
    );
  if (e.match === "path")
    return new RegExp(`(?<=/)${escape(e.name)}(?=$|[/?#"'\`).])`, "gmu");
  const words = escape(e.name).replace(/\s+/gu, "\\s+");
  return new RegExp(`(?<![\\p{L}\\p{N}_])${words}(?![\\p{L}\\p{N}_])`, "giu");
};
const patterns = new Map(entries.map((e) => [e, pattern(e)]));

const files = execFileSync(
  "git",
  ["ls-files", "-z", "--cached", "--others", "--exclude-standard", ...ROOTS],
  { encoding: "utf8" },
)
  .split("\0")
  .filter((file) => file && !HISTORY.has(file));

const used = new Set();
const findings = [];
const hit = (file, line, entry) => {
  const covering = entry.allow.filter((a) => file.startsWith(a.path));
  for (const a of covering) used.add(a);
  if (covering.length) return;
  findings.push(
    `${file}${line ? `:${line}` : ""}  ${entry.kind} "${entry.name}" was retired by ${
      entry.package
    }${entry.replacedBy ? ` (now ${entry.replacedBy})` : ""}`,
  );
};
for (const file of files) {
  if (!existsSync(file)) continue; // deleted in the working tree
  // A retired file name is a finding as a file, whatever it holds.
  for (const entry of entries) {
    if (entry.match !== "path") continue;
    const re = patterns.get(entry);
    re.lastIndex = 0;
    if (re.test(`/${file}`)) hit(file, 0, entry);
  }
  if (!TEXT.test(file)) continue;
  let source;
  try {
    source = readFileSync(file, "utf8");
  } catch {
    continue; // deleted in the working tree
  }
  // The whole file, so a phrase that wraps onto the next line is still one match.
  for (const entry of entries)
    for (const m of source.matchAll(patterns.get(entry)))
      hit(file, source.slice(0, m.index).split("\n").length, entry);
}
for (const entry of entries)
  for (const a of entry.allow)
    if (!used.has(a))
      findings.push(
        `${LIST}: "${entry.name}" allows ${a.path}, which no longer holds it (stale)`,
      );

const all = [...problems, ...findings];
if (all.length) {
  for (const line of all) console.error(line);
  console.error(`✗ check-retired-names: ${all.length} problem(s) (${LIST}).`);
  process.exit(1);
}
console.log(
  `✓ check-retired-names: ${entries.length} retired names, none in use.`,
);
