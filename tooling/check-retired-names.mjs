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
// It also holds the registry's file-name rules (API-64): no banned word in a registry file name,
// and a component file named after its main export, each with a shrink-only allowlist below.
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

// ── Registry file names (API-64, DS-5.2) ─────────────────────────────────────────────────────
// 1. A registry file name uses the glossary word: no path segment under packages/ui/registry may
//    start with a banned word (an implementation word or a word the glossary replaced).
// 2. A component file's main export is its name: some export of `registry/ui/<name>.tsx`, lower-
//    cased with the hyphens dropped, starts with `<name>`.
// Each allowlist names the task that removes the file. Both lists only shrink: an entry whose file
// is gone, or now passes, fails as stale. DS-4.2 asserts the banned-word list empty.
const REGISTRY = "packages/ui/registry/";
const BANNED_WORDS = [
  "chat",
  "subagent",
  "routine",
  "meeting",
  "touchpoint",
  "lazy",
  "managed",
];
const BANNED_FILE_ALLOW = new Map([
  [
    "agent-name-lazy",
    "renamed to person-name in DS-2.9; retires in R2 (DS-3.11)",
  ],
  ["chat-card", "DS-2.40 retires it"],
  ["chat-chip", "renamed to work-chip in DS-2.9; retires in R2 (DS-3.11)"],
  ["chat-composer", "renamed to composer in DS-2.9; retires in R2 (DS-3.11)"],
  ["chat-menu", "DS-2.29 merges it into DropdownMenu"],
  [
    "chat-message-parts",
    "renamed to message-parts in DS-2.9; retires in R2 (DS-3.11)",
  ],
  ["chat-plan-card", "DS-2.40 retires it"],
  ["chat-question-card", "DS-2.40 retires it"],
  ["chat-request-card", "DS-2.40 retires it"],
  [
    "chat-skeleton",
    "renamed to thread-skeleton in DS-2.9; retires in R2 (DS-3.11)",
  ],
  ["chat-subagents", "renamed to helpers in DS-2.9; retires in R2 (DS-3.11)"],
  [
    "chat-task-list",
    "renamed to thread-task-list in DS-2.9; retires in R2 (DS-3.11)",
  ],
  ["chat-user-bubble", "DS-2.30 retires it"],
  ["chat-work-log", "renamed to work-log in DS-2.9; retires in R2 (DS-3.11)"],
  [
    "filter-bar-managed",
    "renamed to filter-builder in DS-2.9; retires in R2 (DS-3.11)",
  ],
  [
    "meeting-icon",
    "renamed to recording-icon in DS-2.9; retires in R2 (DS-3.11)",
  ],
  ["routine-row", "DS-2.29 retires it"],
  ["side-chat", "retired in R3 after BE-6.18 removes the app copy"],
  [
    "touchpoint-item",
    "renamed to activity-item in DS-2.9; retires in R2 (DS-3.11)",
  ],
]);
const EXPORT_NAME_ALLOW = new Map([
  [
    "agent-name-lazy",
    "renamed to person-name in DS-2.9; retires in R2 (DS-3.11)",
  ],
  ["audio-player-global", "family module of audio-player"],
  [
    "brand-logo-client",
    "client half of brand-logo; DS-2.22 replaces it with Logo",
  ],
  ["breadcrumb-cascade", "family module of breadcrumb"],
  ["breadcrumb-drop-target", "family module of breadcrumb"],
  ["chart-view", "family module of chart"],
  [
    "chat-message-parts",
    "renamed to message-parts in DS-2.9; retires in R2 (DS-3.11)",
  ],
  ["chat-question-card", "DS-2.40 retires it"],
  ["chat-subagents", "renamed to helpers in DS-2.9; retires in R2 (DS-3.11)"],
  ["chat-user-bubble", "DS-2.30 retires it"],
  ["chat-work-log", "renamed to work-log in DS-2.9; retires in R2 (DS-3.11)"],
  ["comments", "family module"],
  ["data-cells", "renamed to number-cells in DS-2.9; retires in R2 (DS-3.11)"],
  ["data-table-parts", "family module (DS-2.9 keeps it)"],
  ["document-layout-tools", "family module of document-layout"],
  ["dropdown-menu-form", "family module of dropdown-menu"],
  ["field-cell-contact", "family module of field-cell"],
  ["file-viewer-office", "family module of file-viewer"],
  [
    "filter-bar-managed",
    "renamed to filter-builder in DS-2.9; retires in R2 (DS-3.11)",
  ],
  [
    "global-bar-client",
    "client half of global-bar; renamed to top-bar-client in DS-2.9; retires in R2 (DS-3.11)",
  ],
  ["markdown-view-client", "client half of markdown-view"],
  ["number-cells", "family module (InlineBar, DeltaText)"],
  ["provider", "family module"],
  ["rail-client", "client half of rail"],
  ["reactions-feedback", "family module of reactions"],
  [
    "record-layout-side",
    "renamed to record-panel in DS-2.9; retires in R2 (DS-3.11)",
  ],
  ["row-actions", "family module"],
  [
    "shell-assistant",
    "renamed to assistant-panel in DS-2.9; retires in R2 (DS-3.11)",
  ],
  ["shell-client", "client half of shell"],
  ["shell-scripts", "family module of shell"],
  ["shortcuts", "family module"],
  [
    "thread-block-rows",
    "family module (ThreadBlockRow, ThreadBlockGroup, ThreadLine)",
  ],
  ["top-bar-client", "client half of top-bar"],
  ["use-mobile", "DS-2.29 merges it into use-media-query"],
  ["video-player-hls", "family module of video-player"],
]);
const bannedSegment = new RegExp(`(?:^|-)(${BANNED_WORDS.join("|")})`, "u");
const stemOf = (segment) => segment.split(".")[0];
const registryFiles = files.filter((f) => f.startsWith(REGISTRY));
const bannedSeen = new Set();
for (const file of registryFiles) {
  for (const segment of file.slice(REGISTRY.length).split("/")) {
    const stem = stemOf(segment);
    const word = bannedSegment.exec(stem)?.[1];
    if (!word) continue;
    if (BANNED_FILE_ALLOW.has(stem)) {
      bannedSeen.add(stem);
      continue;
    }
    findings.push(
      `${file}  file name "${stem}" uses "${word}", a word registry file names may not use (API-64); use the glossary word`,
    );
  }
}
for (const stem of BANNED_FILE_ALLOW.keys())
  if (!bannedSeen.has(stem))
    findings.push(
      `tooling/check-retired-names.mjs: BANNED_FILE_ALLOW lists "${stem}", which no registry file carries (stale)`,
    );

const EXPORTED =
  /export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)|export\s+\{([^}]*)\}/gu;
const exportSeen = new Set();
for (const file of registryFiles) {
  const m = /^packages\/ui\/registry\/ui\/([^/]+)\.tsx?$/u.exec(file);
  if (!m || m[1].includes(".") || !existsSync(file)) continue;
  const stem = m[1];
  const names = [];
  for (const e of readFileSync(file, "utf8").matchAll(EXPORTED)) {
    if (e[1]) names.push(e[1]);
    else
      for (const part of e[2].split(","))
        if (part.trim() && !part.trim().startsWith("type "))
          names.push(
            part
              .split(/\s+as\s+/u)
              .at(-1)
              .trim(),
          );
  }
  const flat = stem.replaceAll("-", "");
  const matches = names.some((n) => n.toLowerCase().startsWith(flat));
  if (EXPORT_NAME_ALLOW.has(stem)) {
    if (!matches) exportSeen.add(stem);
    continue;
  }
  if (!matches)
    findings.push(
      `${file}  no export is named after the file (API-64): rename the file to its main export, in kebab case`,
    );
}
for (const stem of EXPORT_NAME_ALLOW.keys())
  if (!exportSeen.has(stem))
    findings.push(
      `tooling/check-retired-names.mjs: EXPORT_NAME_ALLOW lists "${stem}", which is gone or now named after its export (stale)`,
    );

const all = [...problems, ...findings];
if (all.length) {
  for (const line of all) console.error(line);
  console.error(`✗ check-retired-names: ${all.length} problem(s) (${LIST}).`);
  process.exit(1);
}
console.log(
  `✓ check-retired-names: ${entries.length} retired names, none in use; registry file names clean (${BANNED_FILE_ALLOW.size} banned-word and ${EXPORT_NAME_ALLOW.size} export-name files allowed).`,
);
