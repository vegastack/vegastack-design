#!/usr/bin/env node
// Content lint for skills + docs prose: rejects stale shadcn CLI snippets in
// consumer-facing commands. VegaStack consumes current shadcn Base UI support via
// `pnpm dlx shadcn@latest`; old pinned `shadcn@4.7.0` snippets silently drift back
// toward the pre-Base workflow.
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

import { fatal, ROOT, walk as walkTree } from "./lib/fs.mjs";

const STALE_SHADCN_RE = /\b(?:npx\s+)?shadcn@4\.7\.0\b/g;

// Claims the source has since made false, each paired with the source that disproves it. A page
// that still states one teaches a consumer the opposite of what the component does. OVL-15 (ui
// 0.12.0) moved the Toast viewport to `z-60`, so "a toast renders behind the scrim" and "there is no
// `z-60` band" are no longer true anywhere — `foundations/elevation.mdx` kept saying both until the
// 2026-09-23 review found it. A symptom row ("a toast … is behind the scrim" → re-pull a stale copy)
// is not a claim about current behaviour and is deliberately not matched.
export const STALE_CLAIMS = [
  {
    re: /\brenders behind the scrim\b/g,
    truth:
      "`toast.tsx` puts the viewport at `z-60` (OVL-15, since 0.12.0), above every `z-50` overlay",
  },
  {
    re: /\bno(?:\s+longer\s+(?:has|buys)|t\s+have)?\s+(?:a\s+)?`?z-60`?\s+(?:toast\s+)?band\b|`z-60`\s+toast\s+band;\s+it\s+no\s+longer/g,
    truth: "the Toast viewport has its own `z-60` band (OVL-15, since 0.12.0)",
  },
];

// Only the CONSUMER-FACING surfaces — the agent skills and the published docs content (commands a
// consumer actually runs). Internal planning/ledger/research notes under docs/ are out of scope.
// The public skills live in packages/design/skills (their one copy since 12-12-2026).
const SKILL_DIRS = [join(ROOT, "skills"), join(ROOT, "packages/design/skills")];
const SCAN_DIRS = [...SKILL_DIRS, join(ROOT, "apps/docs/content")];
const PUBLIC_DOCS_DIR = join(ROOT, "apps/docs/content/docs");
const INTERNAL_DOCS_DIR = join(ROOT, "apps/docs/content/internal");
const DOCS_GLOBAL_CSS = join(ROOT, "apps/docs/app/global.css");
const COMPONENT_PAGES_DIR = join(ROOT, "apps/docs/content/docs/components");
const CONTRACTS = join(ROOT, "packages/ui/component-contracts.json");

// Deferred-visual-coverage rot (Codex R14). The geometry contracts in
// `packages/ui/test/geometry.browser.test.tsx` are the blocking visual-surface gate and derive their
// fixtures from the preview barrel, so a skipped visual `describe` — in a test, or in an authoring
// skill that teaches the workflow — leaves a component with NO active behaviour coverage while
// reading as covered. Reject it, scoped to the browser tests plus the skill markdown.
const VISUAL_SCAN_DIRS = [join(ROOT, "packages/ui/test"), ...SKILL_DIRS];
const VISUAL_EXT = /\.(md|mdx|ts|tsx|mts|cts|js|mjs|cjs|jsx)$/;
// A SKIPPED visual describe — `describe.skip(`, `test.describe.skip(`, `it.skip(` style calls.
const SKIPPED_DESCRIBE_RE = /\b(?:test\.|it\.)?describe\.skip\s*\(/g;
// Committed screenshots were removed on 2026-07-25: captures are local, before/after, and never
// stored. Guidance that still tells an author to commit or regenerate a baseline sends them to a
// workflow that no longer exists — and `tooling/verify-workflows.mjs` will reject it.
// `--update-snapshots` is deliberately NOT matched: no lane in this repository writes a persistent
// baseline any more, so there is nothing for it to silently overwrite.
const COMMITTED_BASELINE_RE =
  /commit\s+(?:the\s+)?(?:VRT\s+)?baselines?|update_baselines|verify:vrt-baselines/g;

/**
 * FAILS CLOSED on an unreadable root. The previous walker returned `[]` when `readdirSync` threw,
 * so a moved `skills/` or `apps/docs/content` tree read as clean — the exact fail-open
 * design-lint.mjs had already fixed for its own roots (audit TG-07). Exit 2 is "could not run",
 * which is the truthful answer when the thing to lint is not there.
 */
function walk(dir, ext = /\.(md|mdx)$/) {
  try {
    return walkTree(dir, { include: (relative) => ext.test(relative) });
  } catch (error) {
    return fatal(
      "content-lint",
      `cannot read root '${dir.replace(ROOT + "/", "")}': ${error.message} — an unreadable root is not a clean one`,
    );
  }
}

// ---------------------------------------------------------------------------------------------
// The page canon (`design.md` § Docs canon), enforced. Do1-b migrated every component page to
// this shape; without a gate the shape rots back one page at a time, which is exactly how the
// three reference pages ended up being the only conforming ones for a whole release.
//
// What is NOT here: the DD-3 Explorer policy ("never both a curated playground and the Story
// explorer, and an Explorer always wrapped"). `tooling/verify-docs-export.mjs` owns it, with its
// own self-test; duplicating it would give two rules that can disagree.

/**
 * Canon section order (rows 1–10). Row 0 is frontmatter.
 *
 * Row 10, `Deviations`, is the shadcn reset's addition (Batch 2, 2026-09-18). A page for a
 * component that is UPSTREAM'S FILE PLUS AN APPROVED PATCH has to say, on the page, which decision
 * IDs that patch implements — `implementation.md` § 5.5 requires it as the page's FINAL section,
 * and the mandate's third success sentence ("every difference traces to a decision ID") is only
 * checkable by a reader if the page carries the list. It follows Do / Don't and nothing follows it.
 */
export const CANON_SECTIONS = [
  "Install",
  "Usage",
  "Scope",
  "Anatomy",
  "Examples",
  "Playground",
  "API Reference",
  "Accessibility",
  "Do / Don't",
  "Deviations",
];

/** The one section allowed to follow Do / Don't, and the last section on any page. */
const FINAL_SECTION = "Deviations";

/** Row -> the generated component that owns its machine-readable half. */
const GENERATED_SECTIONS = {
  Install: "InstallSteps",
  Anatomy: "Anatomy",
  Accessibility: "StatesTested",
};
/** Sections every component page must carry. Scope/Anatomy/Playground are conditional. */
const REQUIRED_SECTIONS = [
  "Install",
  "Usage",
  "Examples",
  "API Reference",
  "Accessibility",
  "Do / Don't",
];

function frontmatterOf(source) {
  const match = /^---\n([\s\S]*?)\n---/.exec(source);
  return match ? match[1] : undefined;
}

/** Top-level `##` headings, in order, ignoring fenced code. */
function sectionsOf(body) {
  const found = [];
  let fenced = false;
  for (const [index, line] of body.split("\n").entries()) {
    if (/^(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const heading = /^## (.+?)\s*$/.exec(line);
    if (heading) found.push({ title: heading[1], line: index + 1 });
  }
  return found;
}

/** The body of one `##` section, by title. */
function sectionBody(source, title) {
  const pattern = new RegExp(
    `^## ${title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$([\\s\\S]*?)(?=^## |\\s*$(?![\\s\\S]))`,
    "m",
  );
  return pattern.exec(source)?.[1] ?? "";
}

/**
 * Every canon violation on ONE component page. Pure: the caller supplies the page source, the
 * number of exported component parts the contract records, and the contract's own `status`/`since`
 * for the item, so the self-test can drive it with fixtures instead of files.
 */
export function canonProblems(relative, source, componentParts, contract) {
  const problems = [];
  const name = basename(relative, ".mdx");
  const say = (rule, message) =>
    problems.push(`${relative} [${rule}] ${message}`);

  // Row 0 — frontmatter. `registry` is REQUIRED and names the item: inferring it from the slug
  // (which `app/docs/[[...slug]]/page.tsx` used to do) lets a wrong or missing value pass silently.
  const frontmatter = frontmatterOf(source) ?? "";
  const field = (key) =>
    new RegExp(`^${key}:\\s*(.+)$`, "m")
      .exec(frontmatter)?.[1]
      .trim()
      .replace(/^["']|["']$/g, "");
  const registry = field("registry");
  if (!registry) {
    say(
      "docs-canon-frontmatter",
      "canon row 0: a component page must declare `registry:` — the `shadcn add @vegastack/<name>` target is never inferred from the slug.",
    );
  } else if (registry !== name) {
    say(
      "docs-canon-frontmatter",
      `canon row 0: registry "${registry}" does not match the page slug "${name}".`,
    );
  }
  for (const key of ["status", "since", "a11y"]) {
    if (!field(key))
      say(
        "docs-canon-frontmatter",
        `canon row 0: missing \`${key}:\` frontmatter.`,
      );
  }

  // `status` and `since` are CONTRACT-owned: `packages/ui/component-contracts.json` records them,
  // `tooling/sync-component-derived.mjs` writes them onto the page, and this rejects a page that
  // says something else. Before Do1-c they were 116 hand-typed `status: stable` strings and a
  // `git log --follow` derivation — a value an agent would quote back as fact, with nothing to stop
  // it going stale or being wrong (`media-player-controls` was: `--follow` walked into the
  // audio-player source the file was extracted from and reported the wrong release).
  // FAILS CLOSED on a page with no contract record: an unrecorded component is exactly the case
  // where a hand-typed status would go unchecked.
  for (const key of ["status", "since"]) {
    const declared = field(key);
    if (!declared) continue; // already reported as missing above
    const expected = contract?.[key];
    if (!expected)
      say(
        "docs-canon-frontmatter",
        `canon row 0: no \`${key}\` in component-contracts.json for "${name}" — the page's \`${key}: ${declared}\` has no authority behind it.`,
      );
    else if (declared !== expected)
      say(
        "docs-canon-frontmatter",
        `canon row 0: \`${key}: ${declared}\` disagrees with component-contracts.json ("${expected}") — the contract is the authority; run \`pnpm design:derived\`.`,
      );
  }

  // Rows 1–9 — the sections, their vocabulary, and their order.
  const found = sectionsOf(source);
  const titles = found.map((section) => section.title);
  for (const section of found) {
    if (!CANON_SECTIONS.includes(section.title))
      say(
        "docs-canon-sections",
        `line ${section.line}: "## ${section.title}" is not a canon section — fold it into Usage or Scope, or make it a \`###\` under Examples.`,
      );
  }
  for (const title of REQUIRED_SECTIONS) {
    if (!titles.includes(title))
      say("docs-canon-sections", `canon requires a "## ${title}" section.`);
  }
  const duplicate = titles.find(
    (title, index) => titles.indexOf(title) !== index,
  );
  if (duplicate)
    say("docs-canon-sections", `"## ${duplicate}" appears more than once.`);
  const ranks = titles
    .filter((title) => CANON_SECTIONS.includes(title))
    .map((title) => CANON_SECTIONS.indexOf(title));
  for (let index = 1; index < ranks.length; index++) {
    if (ranks[index] < ranks[index - 1]) {
      say(
        "docs-canon-order",
        `"## ${CANON_SECTIONS[ranks[index]]}" precedes "## ${CANON_SECTIONS[ranks[index - 1]]}" — sections appear in the canon's order.`,
      );
      break;
    }
  }

  // Do / Don't closes the page, except for the reset's Deviations row, which closes it instead.
  // Release history belongs to the canonical changelog either way.
  if (titles.includes("Do / Don't")) {
    for (const title of titles.slice(titles.indexOf("Do / Don't") + 1)) {
      if (title === FINAL_SECTION) continue;
      say(
        "docs-canon-tail",
        `"## ${title}" follows Do / Don't — only "## ${FINAL_SECTION}" may, and it is the final component-page section.`,
      );
    }
  }
  if (titles.includes(FINAL_SECTION)) {
    for (const title of titles.slice(titles.indexOf(FINAL_SECTION) + 1)) {
      say(
        "docs-canon-tail",
        `"## ${title}" follows Do / Don't and "## ${FINAL_SECTION}" — nothing may.`,
      );
    }
  }

  // The machine-readable half of a section is GENERATED, never typed.
  for (const [title, component] of Object.entries(GENERATED_SECTIONS)) {
    if (!titles.includes(title)) continue;
    const body = sectionBody(source, title);
    const element = new RegExp(`<${component}\\s+name="([^"]+)"\\s*/>`).exec(
      body,
    );
    if (!element) {
      say(
        "docs-canon-generated",
        `"## ${title}" must render <${component} name="${registry ?? name}" /> — the machine-readable half of a section is generated, never typed.`,
      );
    } else if (registry && element[1] !== registry) {
      say(
        "docs-canon-generated",
        `<${component} name="${element[1]}" /> does not name this page's registry item ("${registry}").`,
      );
    }
  }
  if (
    titles.includes("Install") &&
    /```[\s\S]*?shadcn[\s\S]*?add[\s\S]*?```/.test(
      sectionBody(source, "Install"),
    )
  )
    say(
      "docs-canon-generated",
      "canon row 1: the install command is generated from registry.json by <InstallSteps>, never a hand-typed `shadcn add` fence.",
    );
  if (componentParts > 1 && !titles.includes("Anatomy"))
    say(
      "docs-canon-sections",
      `canon row 4: a compound (${componentParts} exported parts) must carry a "## Anatomy" section.`,
    );

  return problems;
}

/**
 * What the machine authority says about each registry item: how many exported component parts it
 * has (canon row 4), and the `status`/`since` its page must declare (canon row 0).
 */
function contractRecords() {
  const inventory = JSON.parse(readFileSync(CONTRACTS, "utf8"));
  const records = new Map();
  for (const record of inventory.components)
    records.set(record.name, {
      parts: record.publicSymbols.filter(
        (symbol) => symbol.kind === "component",
      ).length,
      status: record.status,
      since: record.since,
    });
  return records;
}

/**
 * Every rule above, driven by a fixture that violates it. A rule never observed failing is an
 * assumption, not a gate; `apps/docs` runs this alongside `verify-docs-export --self-test`.
 */
function selfTest() {
  const good = [
    "---",
    "title: Widget",
    "registry: widget",
    "status: stable",
    "since: 0.1.0",
    "a11y: native button",
    "---",
    "",
    "## Install",
    "",
    '<InstallSteps name="widget" />',
    "",
    "## Usage",
    "",
    "text",
    "",
    "## Anatomy",
    "",
    '<Anatomy name="widget" />',
    "",
    "## Examples",
    "",
    "text",
    "",
    "## API Reference",
    "",
    "text",
    "",
    "## Accessibility",
    "",
    '<StatesTested name="widget" />',
    "",
    "## Do / Don't",
    "",
    '<DoDont do="a" dont="b" />',
    "",
  ].join("\n");

  const cases = [
    [
      "missing registry frontmatter",
      good.replace("registry: widget\n", ""),
      "docs-canon-frontmatter",
    ],
    [
      "registry disagreeing with the slug",
      good.replace("registry: widget", "registry: gadget"),
      "docs-canon-frontmatter",
    ],
    [
      "missing since frontmatter",
      good.replace("since: 0.1.0\n", ""),
      "docs-canon-frontmatter",
    ],
    [
      "a status the contract does not hold",
      good.replace("status: stable", "status: preview"),
      "docs-canon-frontmatter",
    ],
    [
      "a since the contract does not hold",
      good.replace("since: 0.1.0", "since: 0.4.0"),
      "docs-canon-frontmatter",
    ],
    [
      "a non-canon section",
      good.replace("## Usage", "## How it works"),
      "docs-canon-sections",
    ],
    [
      "a missing required section",
      good.replace(/## Examples\n\ntext\n\n/, ""),
      "docs-canon-sections",
    ],
    [
      "sections out of canon order",
      good.replace(
        /## Usage\n\ntext\n\n## Anatomy\n\n<Anatomy name="widget" \/>\n\n/,
        '## Anatomy\n\n<Anatomy name="widget" />\n\n## Usage\n\ntext\n\n',
      ),
      "docs-canon-order",
    ],
    [
      "a section after Do / Don't",
      good + "\n## Usage\n\nstray\n",
      "docs-canon-tail",
    ],
    [
      "a section after Deviations, the final row",
      `${good}\n## Deviations\n\n- FOC-1\n\n## Accessibility\n\nstray\n`,
      "docs-canon-tail",
    ],
    [
      "a hand-typed install fence",
      good.replace(
        '<InstallSteps name="widget" />',
        "```bash\nnpx shadcn@latest add @vegastack/widget\n```",
      ),
      "docs-canon-generated",
    ],
    [
      "a missing StatesTested",
      good.replace('<StatesTested name="widget" />', "- keyboard notes"),
      "docs-canon-generated",
    ],
    [
      "a generated section naming another item",
      good.replace('<Anatomy name="widget" />', '<Anatomy name="gadget" />'),
      "docs-canon-generated",
    ],
    [
      "the retired Changelog section after Do / Don't",
      `${good}\n## Changelog\n\n<ComponentChangelog name="widget" />\n`,
      "docs-canon-tail",
    ],
    [
      "a compound with no Anatomy section",
      good.replace(/## Anatomy\n\n<Anatomy name="widget" \/>\n\n/, ""),
      "docs-canon-sections",
    ],
    [
      "a page with no contract record at all",
      good,
      "docs-canon-frontmatter",
      null,
    ],
  ];

  // What the contract says about `widget`, matching the conforming fixture.
  const record = { status: "stable", since: "0.1.0" };
  let failures = 0;
  const clean = canonProblems("widget.mdx", good, 4, record);
  if (clean.length > 0) {
    failures++;
    console.log(
      `✗ content-lint --self-test: the conforming fixture reported ${clean.join("; ")}`,
    );
  }
  // A case may pass `null` for the contract to drive the "no record at all" path; every other case
  // gets `record`. `undefined` is deliberately NOT the sentinel — a destructuring default would
  // silently substitute `record` and the fail-closed case would never be observed failing.
  for (const [label, fixture, rule, ...rest] of cases) {
    const contract = rest.length > 0 ? rest[0] : record;
    const reported = canonProblems("widget.mdx", fixture, 4, contract);
    if (!reported.some((problem) => problem.includes(`[${rule}]`))) {
      failures++;
      console.log(
        `✗ content-lint --self-test: ${label} was NOT rejected by [${rule}] (reported: ${reported.join("; ") || "nothing"})`,
      );
    }
  }
  // The stale-claim table: the retired elevation.mdx wording must be caught, a symptom row must not.
  const staleFixture =
    "A toast fired from inside an open dialog renders behind the scrim. The system used to buy its way out with a `z-60` toast band; it no longer does.";
  const symptomRow =
    "| A toast fired from a dialog is behind the scrim | A stale copy of `toast`. Since 0.12.0 its viewport sits at `z-60`. |";
  for (const [index, { re }] of STALE_CLAIMS.entries()) {
    re.lastIndex = 0;
    if (!re.test(staleFixture)) {
      failures++;
      console.log(
        `✗ content-lint --self-test: stale claim #${index + 1} did not match its fixture`,
      );
    }
    re.lastIndex = 0;
    if (re.test(symptomRow)) {
      failures++;
      console.log(
        `✗ content-lint --self-test: stale claim #${index + 1} matched a symptom row`,
      );
    }
  }
  if (failures) {
    console.error(
      `\n✗ content-lint --self-test: ${failures} rule(s) fail open`,
    );
    process.exit(1);
  }
  console.log(
    `✓ content-lint --self-test: ${cases.length} canon violations each observed failing, and the conforming page passes`,
  );
  process.exit(0);
}

if (process.argv.includes("--self-test")) selfTest();

let violations = 0;

function frontmatterValue(frontmatter, key) {
  const match = frontmatter.match(new RegExp(`^${key}:\\s*(.+)$`, "m"));
  if (!match) return undefined;
  const value = match[1].trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

const titleOwners = new Map();
for (const [dir, expectedAudience] of [
  [PUBLIC_DOCS_DIR, "public"],
  [INTERNAL_DOCS_DIR, "internal"],
]) {
  for (const file of walk(dir, /\.mdx$/)) {
    const contents = readFileSync(file, "utf8");
    const frontmatterMatch = contents.match(/^---\n([\s\S]*?)\n---/);
    const relative = file.replace(ROOT + "/", "");
    if (!frontmatterMatch) {
      violations++;
      console.log(
        `${relative}:1 [docs-frontmatter] MDX docs must start with YAML frontmatter.`,
      );
      continue;
    }

    const frontmatter = frontmatterMatch[1];
    const audience = frontmatterValue(frontmatter, "audience");
    const title = frontmatterValue(frontmatter, "title");
    const description = frontmatterValue(frontmatter, "description");

    if (audience !== expectedAudience) {
      violations++;
      console.log(
        `${relative}:1 [docs-audience] expected audience: ${expectedAudience}, found ${audience ?? "missing"} — public and internal collections must fail closed at the source boundary.`,
      );
    }
    if (!title || title.length > 70) {
      violations++;
      console.log(
        `${relative}:1 [docs-title] title must be non-empty and at most 70 characters (found ${title?.length ?? 0}).`,
      );
    } else if (titleOwners.has(title)) {
      violations++;
      console.log(
        `${relative}:1 [docs-title] duplicate title "${title}"; first used by ${titleOwners.get(title)}.`,
      );
    } else {
      titleOwners.set(title, relative);
    }
    if (!description || description.length < 60 || description.length > 160) {
      violations++;
      console.log(
        `${relative}:1 [docs-description] description must be 60–160 characters (found ${description?.length ?? 0}).`,
      );
    } else if (/<[^>]+>|&(?:[a-z]+|#\d+);/i.test(description)) {
      violations++;
      console.log(
        `${relative}:1 [docs-description] description must be plain text without HTML or unresolved entities.`,
      );
    }
  }
}

const cssWithoutComments = readFileSync(DOCS_GLOBAL_CSS, "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  "",
);
let sawNonImportRule = false;
for (const [index, line] of cssWithoutComments.split("\n").entries()) {
  const value = line.trim();
  if (!value) continue;
  if (value.startsWith("@import ")) {
    if (sawNonImportRule) {
      violations++;
      console.log(
        `apps/docs/app/global.css:${index + 1} [css-import-order] every @import must precede Tailwind directives and normal CSS rules.`,
      );
    }
  } else {
    sawNonImportRule = true;
  }
}

for (const dir of SCAN_DIRS) {
  for (const file of walk(dir)) {
    const lines = readFileSync(file, "utf8").split("\n");
    // Prose wraps, so a claim is matched over whitespace-collapsed text rather than line by line.
    const text = lines.join("\n").replace(/\s+/g, " ");
    for (const { re, truth } of STALE_CLAIMS) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(text))) {
        violations++;
        console.log(
          `${file.replace(ROOT + "/", "")} [stale-claim] "${m[0]}" — no longer true: ${truth}.`,
        );
      }
    }
    lines.forEach((line, i) => {
      STALE_SHADCN_RE.lastIndex = 0;
      let m;
      while ((m = STALE_SHADCN_RE.exec(line))) {
        violations++;
        console.log(
          `${file.replace(ROOT + "/", "")}:${i + 1} [stale-shadcn-cli] "${m[0]}" — use the current Base UI CLI form, for example "pnpm dlx shadcn@latest ...".\n    ${line.trim()}`,
        );
      }
    });
  }
}

// Reject stale visual-coverage guidance: skipped visual describes + committed-baseline instructions.
const seenVisualFiles = new Set();
for (const dir of VISUAL_SCAN_DIRS) {
  for (const file of walk(dir, VISUAL_EXT)) {
    if (seenVisualFiles.has(file)) continue;
    seenVisualFiles.add(file);
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const { re, label, msg } of [
        {
          re: SKIPPED_DESCRIBE_RE,
          label: "visual-skip",
          msg: "a skipped visual `describe.skip(` leaves a component with no active behaviour coverage — the geometry contracts derive their fixtures from the preview barrel, so add the preview and the component contract instead of skipping.",
        },
        {
          re: COMMITTED_BASELINE_RE,
          label: "committed-baseline",
          msg: "committed screenshot baselines were removed on 2026-07-25 and no capture lane replaced them — the blocking visual-surface gate is the geometry contract suite, which takes no screenshots. Rewrite this guidance.",
        },
      ]) {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(line))) {
          violations++;
          console.log(
            `${file.replace(ROOT + "/", "")}:${i + 1} [${label}] "${m[0]}" — ${msg}\n    ${line.trim()}`,
          );
        }
      }
    });
  }
}

// The page canon, over every component page.
const records = contractRecords();
for (const file of readdirSync(COMPONENT_PAGES_DIR).sort()) {
  if (!file.endsWith(".mdx")) continue;
  const relative = `apps/docs/content/docs/components/${file}`;
  const record = records.get(basename(file, ".mdx"));
  const problems = canonProblems(
    relative,
    readFileSync(join(COMPONENT_PAGES_DIR, file), "utf8"),
    record?.parts ?? 0,
    record,
  );
  violations += problems.length;
  for (const problem of problems) console.log(problem);
}

if (violations) {
  console.error(`\n✗ content-lint: ${violations} violation(s)`);
  process.exit(1);
}
console.log(
  "✓ content-lint: clean (docs audience/metadata, the page canon, shadcn CLI, and visual-coverage guidance)",
);
