#!/usr/bin/env node
// agent-docs (lean agent setup, operator 12-12-2026): the rules AGENTS.md states in one line are
// held here instead of in prose.
//   • AGENTS.md within its byte budget (every session loads it; Codex reads only its first 32 KiB);
//   • CLAUDE.md only imports AGENTS.md;
//   • the operator's Codex-review policy (marker and sentence) is in place;
//   • every repo path AGENTS.md cites in backticks exists;
//   • the burned decision IDs A11Y-14 and A11Y-15 (two subagents invented them) never come back as
//     a decision or an exception assignment.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const BUDGET = 6144;
const BURNED = ["A11Y-14", "A11Y-15"];
const problems = [];

const agents = read("AGENTS.md");
const size = Buffer.byteLength(agents);
if (size > BUDGET)
  problems.push(
    `AGENTS.md is ${size} B, over its ${BUDGET} B budget: move detail to docs/RUNBOOK.md or docs/decisions.md`,
  );
if (read("CLAUDE.md").trim() !== "@AGENTS.md")
  problems.push("CLAUDE.md must be only @AGENTS.md");
if (
  !agents.includes("<!-- operator-review-policy: codex-reviews -->") ||
  !agents.includes(
    "Independent reviews use Codex (cross-agent) in this project",
  )
)
  problems.push(
    "AGENTS.md must keep the operator's Codex-review policy (marker and sentence)",
  );
// Every local path: a known top-level directory, a dot-directory, or a file name. A bare name
// (shorthand inside a sentence that names its folder) must name a tracked file somewhere; link text
// pointing at another repository is not checked.
const tracked = execFileSync("git", ["ls-files"], {
  cwd: ROOT,
  encoding: "utf8",
}).split("\n");
const local = agents.replace(/\[[^\]]*\]\(https?:[^)]*\)/g, "");
for (const [, raw] of local.matchAll(
  /`((?:(?:docs|tooling|packages|skills|vendor|apps|\.[\w-]+)\/[^`\s]*|[\w-]+\.(?:md|mjs|json|ya?ml)))`/g,
)) {
  const path = raw.replace(/[),.;]+$/, "");
  if (/[<>*{}]/.test(path)) continue;
  const found = path.includes("/")
    ? existsSync(join(ROOT, path))
    : tracked.some((f) => f === path || f.endsWith(`/${path}`));
  if (!found)
    problems.push(`AGENTS.md cites \`${path}\`, which does not exist`);
}

const decisions =
  JSON.parse(read("packages/ui/upstream/decisions.json")).decisions ?? {};
// Assignments only: the "_note" prose itself records that the two IDs are unused.
const exceptions = JSON.stringify(
  Object.fromEntries(
    Object.entries(
      JSON.parse(read("packages/ui/upstream/exception-map.json")),
    ).filter(([k]) => !k.startsWith("_")),
  ),
);
for (const id of BURNED) {
  if (id in decisions)
    problems.push(
      `decisions.json has ${id}: that ID is burned, never reuse it`,
    );
  if (new RegExp(`\\b${id}\\b`).test(exceptions))
    problems.push(`exception-map.json names ${id}: that ID is burned`);
}

if (problems.length) {
  console.error(problems.map((p) => `✗ agent-docs: ${p}`).join("\n"));
  process.exit(1);
}
console.log(
  `✓ agent-docs: AGENTS.md ${size} B of ${BUDGET}; CLAUDE.md import, review policy, cited paths, burned IDs`,
);
