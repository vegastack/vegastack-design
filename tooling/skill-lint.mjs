#!/usr/bin/env node
// skill-lint — fail-closed validation of repo skills against the Agent Skills standard
// (shared by Claude Code and Codex).
//
// Skills are grouped by AUDIENCE:
//   skills/internal/<name>/SKILL.md          maintainers of this repo. Never published.
//   packages/design/skills/<name>/SKILL.md   shipped inside @vegastack/design to consumers; authored
//                                            there, the one copy (no mirror since 12-12-2026).
//
// Discovery is verified against both vendors' primary docs:
//   Claude Code reads .claude/skills/<name>/SKILL.md and follows symlinked skill directories.
//   Codex reads .agents/skills (repo root, CWD, and $HOME) — explicitly NOT .claude/skills —
//   and likewise follows symlink targets. So one canonical skill + two symlinks serves both.
//
// Checks (frontmatter rules track the Agent Skills spec at agentskills.io/specification):
//   • frontmatter carries only spec-defined keys; name + description are required
//   • name === directory name (the spec requires it, and it is what both agents invoke),
//     1-64 chars, lowercase alphanumeric + single hyphens, no leading/trailing/double hyphen
//   • description long enough to trigger reliably, and within the spec's 1024-char cap
//   • public dirs are `vegastack-`-prefixed (no collision in a consumer's skills dir);
//     internal dirs are not (they stay short to type)
//   • public skill bodies reference NO repo-internal path — a consumer has no packages/,
//     tooling/, apps/ or docs/ directory, so such a reference is a bug by construction
//   • every relative link resolves to a real file inside the skill
//   • SKILL.md stays under 300 lines (the spec allows 500), and a reference over 300 lines has a
//     `## Contents` table of contents
//   • cross-tool discovery: .agents/skills/<name> AND .claude/skills/<name> exist as symlinks
//     resolving to the canonical skill, for EVERY skill — and neither surface carries a stale
//     or extra entry (a deleted skill leaving a dangling link is otherwise invisible)
//   • the ds-review skill's rule reference and tooling/design-lint.mjs agree on the rule id set,
//     in both directions — the reference calls itself a mirror, so prove it — and its "deleted"
//     table names no rule the script still runs
//   • every skill ships evals/evals.json: ≥4 cases, ≥2 held out (`"split": "holdout"`) and ≥2
//     near-miss trigger cases (`"kind": "near-miss"`, prompts that must NOT load the skill)
//   • no skill line restates a register row: a line whose words match a row's "What we do" text (or
//     one of its sentences) over 80% fails — skills cite the row's ID instead (one home per rule)
//   • a public skill's `shadcn@<version>` matches the repo's pinned shadcn CLI
//
// Fails closed on an empty inventory: finding zero skills means the layout moved, not that
// everything is valid. (A flat readdirSync was the source of truth before the audience split;
// afterwards it found only `internal`/`public`, neither of which has a SKILL.md, so every
// per-skill check silently passed over ZERO skills while still reporting success.)
import {
  readFileSync,
  readdirSync,
  existsSync,
  lstatSync,
  realpathSync,
} from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");
/** Each audience's one directory. */
const GROUP_DIRS = {
  internal: "skills/internal",
  public: "packages/design/skills",
};
const GROUPS = Object.keys(GROUP_DIRS);
const SURFACES = [".agents/skills", ".claude/skills"];
// The full Agent Skills frontmatter vocabulary. Anything outside it is a typo or an invented
// field: a client that does not recognise it silently ignores it, so it would never fail loudly
// on its own. We keep name + description required and leave the rest optional, rather than
// banning spec-legal keys we might legitimately need later (`allowed-tools` on a release skill,
// `compatibility` on one with tool prerequisites).
const ALLOWED_FRONTMATTER = new Set([
  "name",
  "description",
  "license",
  "compatibility",
  "metadata",
  "allowed-tools",
]);
const MAX_SKILL_LINES = 300; // ours (the spec allows 500) — past this, split into references/
const TOC_AFTER_LINES = 300; // a longer reference opens with a table of contents
const REGISTER = join(ROOT, "docs/plans/2026-09-18-shadcn-reset/decisions.md");
const RESTATE_THRESHOLD = 0.8; // word-set Dice similarity above which a line restates a row
const RESTATE_MIN_WORDS = 6; // content words; shorter lines are labels, not restatements
const EVALS_MIN = 4;
const EVALS_MIN_HOLDOUT = 2;
const EVALS_MIN_NEAR_MISS = 2;
const EVAL_SPLITS = new Set(["train", "holdout"]);
const EVAL_KINDS = new Set(["trigger", "near-miss"]);
const SHADCN_PIN = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"))
  .devDependencies?.shadcn;

// A public skill runs inside a consumer's repo, which has none of these directories.
// Anchored so npm specifiers (@vegastack/design-tokens/theme.css) and URLs
// (https://design.vegastack.com/docs/...) do not false-positive.
const REPO_INTERNAL_PATTERNS = [
  [/(?<![\w./@-])packages\//, "packages/"],
  [/(?<![\w./@-])tooling\//, "tooling/"],
  [/(?<![\w./@-])apps\//, "apps/"],
  [
    /(?<![\w./@-])docs\/(plans|ledger|requirements|gap-analysis|audits|research)/,
    "docs/<internal>",
  ],
  [/(?<![\w./@-])\.changeset/, ".changeset"],
  [/registry:build|design:derived|design:verify/, "a repo-only pnpm script"],
  [/component-contracts\.json/, "component-contracts.json"],
];

const problems = [];

/** name -> { dir, group } for every skills/<group>/<name>/SKILL.md */
function discoverSkills() {
  const found = new Map();
  for (const group of GROUPS) {
    const groupDir = join(ROOT, GROUP_DIRS[group]);
    if (!existsSync(groupDir)) {
      problems.push(
        `${GROUP_DIRS[group]}/ is missing — the audience split is part of the layout`,
      );
      continue;
    }
    for (const entry of readdirSync(groupDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = join(groupDir, entry.name);
      if (!existsSync(join(dir, "SKILL.md"))) {
        problems.push(
          `${GROUP_DIRS[group]}/${entry.name}/: directory has no SKILL.md`,
        );
        continue;
      }
      if (found.has(entry.name)) {
        problems.push(
          `${entry.name}: defined in more than one group — names must be unique across skills/`,
        );
        continue;
      }
      found.set(entry.name, { dir, group });
    }
  }
  return found;
}

/** Every markdown file that ships with a skill, so references/ is checked too. */
function skillFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, {
    withFileTypes: true,
    recursive: true,
  })) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
    out.push(join(entry.parentPath ?? entry.path, entry.name));
  }
  return out;
}

// ── register rows, for the restatement check ─────────────────────────────────
const STOP = new Set(
  "a an and are as at be by for from in into is it its of on or the this that to with not no never".split(
    " ",
  ),
);
function words(text) {
  return new Set(
    text
      .toLowerCase()
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // markdown links → their text
      .replace(/[`*_>#|]/g, " ")
      .split(/[^a-z0-9.%-]+/)
      .map((w) => w.replace(/^[.-]+|[.-]+$/g, ""))
      .filter((w) => w && !STOP.has(w)),
  );
}
function dice(a, b) {
  let shared = 0;
  for (const w of a) if (b.has(w)) shared++;
  return (2 * shared) / (a.size + b.size);
}
const splitCells = (line) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((c) => c.trim());

/** [{ id, set }] — each row's rule text and each of its sentences, as word sets. */
function registerTexts() {
  if (!existsSync(REGISTER)) {
    problems.push(
      `${relative(ROOT, REGISTER)} is missing — the restatement check is blind`,
    );
    return [];
  }
  const out = [];
  let column = -1;
  for (const line of readFileSync(REGISTER, "utf8").split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = splitCells(line);
    if (/^ID$/i.test(cells[0])) {
      column = cells.findIndex((c) => /^what we do$/i.test(c));
      continue;
    }
    if (!/^[A-Z][A-Z0-9]*-\d+$/.test(cells[0])) continue;
    const text =
      column > 0 && cells[column]
        ? cells[column]
        : cells.slice(1).reduce((a, b) => (b.length > a.length ? b : a), "");
    const pieces = [text, ...text.split(/(?<=[.;])\s+/)];
    for (const piece of pieces) {
      const set = words(piece);
      if (set.size >= RESTATE_MIN_WORDS) out.push({ id: cells[0], set });
    }
  }
  if (out.length === 0) {
    problems.push(
      `${relative(ROOT, REGISTER)}: no register rows parsed — the restatement check is blind`,
    );
  }
  return out;
}
const REGISTER_TEXTS = registerTexts();

/** The first register row a line restates, or null. */
function restatedRow(line) {
  const set = words(line);
  if (set.size < RESTATE_MIN_WORDS) return null;
  for (const row of REGISTER_TEXTS) {
    const small = Math.min(set.size, row.set.size);
    const large = Math.max(set.size, row.set.size);
    // Dice can only exceed the threshold when the sizes are close enough.
    if ((2 * small) / (small + large) <= RESTATE_THRESHOLD) continue;
    const score = dice(set, row.set);
    if (score > RESTATE_THRESHOLD) return { id: row.id, score };
  }
  return null;
}

/** Validate <skill>/evals/evals.json against the testability bar. */
function checkEvals(id, name, dir) {
  const file = join(dir, "evals", "evals.json");
  if (!existsSync(file)) {
    problems.push(
      `${id}: no evals/evals.json — every skill ships ≥${EVALS_MIN} cases (≥${EVALS_MIN_HOLDOUT} held out, ≥${EVALS_MIN_NEAR_MISS} near-miss)`,
    );
    return;
  }
  let data;
  try {
    data = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    problems.push(`${id}/evals/evals.json: not valid JSON (${error.message})`);
    return;
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    problems.push(
      `${id}/evals/evals.json: the root must be an object with "skill_name" and "evals"`,
    );
    return;
  }
  if (data.skill_name !== name) {
    problems.push(
      `${id}/evals/evals.json: skill_name "${data.skill_name}" !== directory "${name}"`,
    );
  }
  const cases = Array.isArray(data.evals) ? data.evals : [];
  if (cases.length < EVALS_MIN) {
    problems.push(
      `${id}/evals/evals.json: ${cases.length} case(s) — at least ${EVALS_MIN} are required`,
    );
  }
  let holdout = 0;
  let nearMiss = 0;
  cases.forEach((c, i) => {
    const at = `${id}/evals/evals.json case ${c?.id ?? i + 1}`;
    if (typeof c?.prompt !== "string" || !c.prompt.trim())
      problems.push(`${at}: missing prompt`);
    if (!Array.isArray(c?.expectations) || c.expectations.length === 0)
      problems.push(`${at}: no expectations to grade against`);
    if (c?.split !== undefined && !EVAL_SPLITS.has(c.split))
      problems.push(
        `${at}: split "${c.split}" is not one of ${[...EVAL_SPLITS].join(", ")}`,
      );
    if (c?.kind !== undefined && !EVAL_KINDS.has(c.kind))
      problems.push(
        `${at}: kind "${c.kind}" is not one of ${[...EVAL_KINDS].join(", ")}`,
      );
    if (c?.split === "holdout") holdout++;
    if (c?.kind === "near-miss") nearMiss++;
  });
  if (holdout < EVALS_MIN_HOLDOUT)
    problems.push(
      `${id}/evals/evals.json: ${holdout} held-out case(s) — at least ${EVALS_MIN_HOLDOUT} need "split": "holdout"`,
    );
  if (nearMiss < EVALS_MIN_NEAR_MISS)
    problems.push(
      `${id}/evals/evals.json: ${nearMiss} near-miss case(s) — at least ${EVALS_MIN_NEAR_MISS} need "kind": "near-miss"`,
    );
}

const skills = discoverSkills();
if (skills.size === 0) {
  problems.push(
    "no SKILL.md found under skills/ — the layout changed and this gate is blind",
  );
}

for (const [name, { dir, group }] of skills) {
  const id = `${GROUP_DIRS[group]}/${name}`;
  const src = readFileSync(join(dir, "SKILL.md"), "utf8");

  // ── frontmatter ────────────────────────────────────────────────────────────
  const fm = /^---\n([\s\S]*?)\n---/.exec(src);
  if (!fm) {
    problems.push(`${id}: SKILL.md missing YAML frontmatter`);
    continue;
  }
  const fields = new Map();
  for (const line of fm[1].split("\n")) {
    const m = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (m) fields.set(m[1], m[2].trim());
  }
  for (const key of fields.keys()) {
    if (!ALLOWED_FRONTMATTER.has(key)) {
      problems.push(
        `${id}: frontmatter key "${key}" is not in the Agent Skills vocabulary (${[...ALLOWED_FRONTMATTER].join(", ")}) — agents ignore unknown keys silently`,
      );
    }
  }

  const declared = fields.get("name");
  const desc = fields.get("description");
  if (!declared) problems.push(`${id}: frontmatter missing "name"`);
  else if (declared !== name) {
    problems.push(
      `${id}: frontmatter name "${declared}" !== directory "${name}" — the spec requires they match, and the directory name is what both agents invoke`,
    );
  } else if (declared.length > 64) {
    problems.push(
      `${id}: name is ${declared.length} chars — the spec caps it at 64`,
    );
  } else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(declared)) {
    problems.push(
      `${id}: name "${declared}" must be lowercase alphanumeric separated by single hyphens, with no leading, trailing, or consecutive hyphen`,
    );
  }

  if (!desc) problems.push(`${id}: frontmatter missing "description"`);
  else if (desc.length < 40)
    problems.push(
      `${id}: description too short (${desc.length}) to trigger reliably`,
    );
  else if (desc.length > 1024) {
    problems.push(
      `${id}: description ${desc.length} chars — the spec caps it at 1024`,
    );
  }

  const lineCount = src.split("\n").length;
  if (lineCount > MAX_SKILL_LINES) {
    problems.push(
      `${id}: SKILL.md is ${lineCount} lines — keep it under ${MAX_SKILL_LINES} and move detail into references/`,
    );
  }

  // ── naming by audience ─────────────────────────────────────────────────────
  const prefixed = name.startsWith("vegastack-");
  if (group === "public" && !prefixed) {
    problems.push(
      `${id}: public skills must be "vegastack-"-prefixed (it installs into a consumer's skills dir)`,
    );
  }
  if (group === "internal" && prefixed) {
    problems.push(
      `${id}: internal skills must NOT be "vegastack-"-prefixed (they stay short to type)`,
    );
  }

  checkEvals(id, name, dir);

  // ── body rules, across SKILL.md and every references/*.md ──────────────────
  for (const file of skillFiles(dir)) {
    const rel = relative(ROOT, file);
    const text = readFileSync(file, "utf8");
    const lines = text.split("\n");

    if (
      file !== join(dir, "SKILL.md") &&
      lines.length > TOC_AFTER_LINES &&
      !/^#{2,3} (Contents|Table of contents)\s*$/im.test(text)
    ) {
      problems.push(
        `${rel}: ${lines.length} lines with no "## Contents" — a long reference needs a table of contents`,
      );
    }

    // One home per rule: a skill cites a register row's ID and never restates its text.
    let fenced = false;
    for (let i = 0; i < lines.length; i++) {
      if (/^\s*(```|~~~)/.test(lines[i])) fenced = !fenced;
      if (fenced) continue;
      const hit = restatedRow(lines[i]);
      if (hit) {
        problems.push(
          `${rel}:${i + 1}: restates register row ${hit.id} (${Math.round(hit.score * 100)}% word match) — cite the ID instead`,
        );
      }
    }

    if (group === "public") {
      for (let i = 0; i < lines.length; i++) {
        // Any spelling: an exact version, `@latest`, a tag, or a range all count.
        for (const m of lines[i].matchAll(/\bshadcn@([^\s`'")\]]+)/g)) {
          if (m[1] !== SHADCN_PIN) {
            problems.push(
              `${rel}:${i + 1}: shadcn@${m[1]} — use shadcn@${SHADCN_PIN}, the version the registry is built with (no tags, ranges or @latest)`,
            );
          }
        }
      }
      for (const [re, label] of REPO_INTERNAL_PATTERNS) {
        for (let i = 0; i < lines.length; i++) {
          if (re.test(lines[i])) {
            problems.push(
              `${rel}:${i + 1}: public skill references repo-internal "${label}" — consumers have no such path`,
            );
            break; // one report per pattern per file is enough to act on
          }
        }
      }
    }

    for (const m of text.matchAll(
      /\]\((?!https?:|#|mailto:)([^)#]+)(?:#[^)]*)?\)/g,
    )) {
      const target = m[1].trim();
      if (target.startsWith("/")) {
        problems.push(
          `${rel}: absolute link "${target}" — use a path relative to the skill`,
        );
        continue;
      }
      const resolved = join(dirname(file), target);
      if (!existsSync(resolved)) {
        problems.push(`${rel}: broken relative link ${target}`);
      } else if (
        group === "public" &&
        !realpathSync(resolved).startsWith(realpathSync(dir) + sep)
      ) {
        problems.push(
          `${rel}: link "${target}" escapes the skill — it will not exist once installed`,
        );
      }
    }
  }
}

// ── cross-tool discovery symlinks ────────────────────────────────────────────
for (const surface of SURFACES) {
  const surfaceDir = join(ROOT, surface);
  if (!existsSync(surfaceDir)) {
    problems.push(
      `${surface}/ is missing — neither agent can discover any skill`,
    );
    continue;
  }

  for (const [name, { dir }] of skills) {
    const link = join(surfaceDir, name);
    try {
      if (!lstatSync(link).isSymbolicLink()) {
        problems.push(
          `${surface}/${name}: exists but is not a symlink (must point at ${relative(ROOT, dir)})`,
        );
      } else if (realpathSync(link) !== realpathSync(dir)) {
        problems.push(
          `${surface}/${name}: symlink resolves to ${relative(ROOT, realpathSync(link))}, expected ${relative(ROOT, dir)}`,
        );
      }
    } catch {
      problems.push(`${surface}/${name}: missing (agent discovery symlink)`);
    }
  }

  // Stale entries: a removed or renamed skill leaves a dangling link that nothing else notices.
  for (const entry of readdirSync(surfaceDir)) {
    if (skills.has(entry)) continue;
    problems.push(
      `${surface}/${entry}: stale entry — no matching skill under skills/`,
    );
  }
}

// ── the audit rule reference must mirror the linter exactly ──────────────────
const LINT = join(ROOT, "tooling/design-lint.mjs");
const RULE_DOC = join(SKILLS, "internal/ds-review/references/lint-rules.md");
if (existsSync(LINT) && existsSync(RULE_DOC)) {
  const lintSrc = readFileSync(LINT, "utf8");
  const actual = new Set();
  // RULES array entries…
  for (const m of lintSrc.matchAll(/\bid:\s*["']([a-z][a-z0-9-]*)["']/g))
    actual.add(m[1]);
  // …the dedicated passes, which report `${file}:N [rule-id] message`…
  for (const m of lintSrc.matchAll(
    /\$\{file\}[^`]*?\[([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\]/g,
  ))
    actual.add(m[1]);
  // …and the token-vocabulary block, which funnels every one of its rules through a single
  // `report(id, message)` helper rather than repeating the same template literal six times. The id
  // is that call's first argument, so it is invisible to the pattern above; without this the parity
  // gate would silently stop covering the newest rules, which is exactly the class of drift it
  // exists to catch.
  for (const m of lintSrc.matchAll(
    /\breport\(\s*["']([a-z][a-z0-9]*(?:-[a-z0-9]+)+)["']/g,
  ))
    actual.add(m[1]);

  const ruleDoc = readFileSync(RULE_DOC, "utf8");
  // The "deleted" table: its first column must name no rule the script still runs.
  const deletedSection =
    /### Deleted by the reset[^\n]*\n([\s\S]*?)(?=\n### |\n## |$)/.exec(
      ruleDoc,
    );
  if (!deletedSection) {
    problems.push(
      'skills/internal/ds-review/references/lint-rules.md: the "Deleted by the reset" section is missing',
    );
  } else {
    for (const line of deletedSection[1].split("\n")) {
      const m = /^\|\s*`([a-z][a-z0-9-]*)`\s*\|/.exec(line);
      if (m && actual.has(m[1])) {
        problems.push(
          `skills/internal/ds-review/references/lint-rules.md: lists "${m[1]}" as deleted, but design-lint.mjs still runs it`,
        );
      }
    }
  }

  const documented = new Set();
  for (const m of ruleDoc.matchAll(/\*\*`([a-z][a-z0-9-]*)`\*\*/g))
    documented.add(m[1]);

  for (const rule of actual) {
    if (!documented.has(rule)) {
      problems.push(
        `skills/internal/ds-review/references/lint-rules.md: rule "${rule}" is enforced but undocumented`,
      );
    }
  }
  for (const rule of documented) {
    if (!actual.has(rule)) {
      problems.push(
        `skills/internal/ds-review/references/lint-rules.md: documents "${rule}", which design-lint.mjs does not enforce`,
      );
    }
  }
} else {
  problems.push(
    "skill-lint: design-lint.mjs or the audit rule reference is missing — the parity gate is blind",
  );
}

// ── report ───────────────────────────────────────────────────────────────────
if (problems.length) {
  console.error(`✗ skill-lint: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}

const internal = [...skills.values()].filter(
  (s) => s.group === "internal",
).length;
console.log(
  `✓ skill-lint: ${skills.size} skills (${internal} internal, ${skills.size - internal} public) — ` +
    "frontmatter, links, audience boundary, discovery symlinks, evals, register restatements, and design-lint rule parity all valid",
);
