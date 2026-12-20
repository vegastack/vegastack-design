#!/usr/bin/env node
/**
 * verify-docs-base-mirror — DC-17, rewritten for DS-2.15 (R1 motion gate, finding A).
 *
 * The docs used to load `theme.css` only and hand-copy six rule blocks of
 * `packages/design-tokens/src/base.css` into `apps/docs/app/global.css`; this gate diffed them. The
 * copies drifted anyway: the reduced-motion reset stayed the pre-DS-2.11 block, so `.vs-page` and
 * "reduced motion keeps the fades" (MOT-5) never reached the docs. The docs now load `base.css`
 * exactly as a consumer does, so there is nothing to mirror. This gate keeps it that way:
 *
 *   1. `global.css` imports `@vegastack/design/base.css`, after `theme.css`, unconditionally: no
 *      media query or `supports()` on it (a `print` import would leave screens without it), and
 *      ahead of any other rule (an `@import` after a rule is dropped);
 *   2. `global.css` declares no reduced-motion block and no view-transition rule of its own — a
 *      second copy is how the drift happened;
 *   3. `base.css` itself still carries the accessibility rules the docs used to mirror: the focus
 *      tint and its forced-colours ring, the text-entry and field-group forced-colours pair, the
 *      surface edge and its forced-colours edge, and the reduced-motion reset with its
 *      `::view-transition-*(*)` companion. Loading base.css only guards them while base.css has them.
 *
 *   node tooling/verify-docs-base-mirror.mjs             # verify
 *   node tooling/verify-docs-base-mirror.mjs --self-test # prove each failure is caught
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docsPath = "apps/docs/app/global.css";

const basePath = "packages/design-tokens/src/base.css";

// `@import "…/base.css" <qualifiers>;` (quoted or url()); group 1 is what follows the URL.
const IMPORT_RE =
  /@import\s+(?:url\(\s*)?["']@vegastack\/design\/base\.css["']\s*\)?([^;]*);/;
const THEME_RE =
  /@import\s+(?:url\(\s*)?["']@vegastack\/design\/theme\.css["']/;
const COPIES = [
  [
    /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/,
    "a reduced-motion block",
  ],
  [/::view-transition-(?:old|new|group)\(/, "a view-transition rule"],
];

/**
 * The accessibility rules base.css must keep: a selector (nesting joined with `>`, as parseRules
 * keys it; a trailing `*` matches by prefix) and the declarations that make it work.
 */
const CANONICAL = [
  [
    'button,[role="button"],[role="tab"],[role="switch"],[role="checkbox"],[role="radio"],[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"],[role="option"],summary',
    ["cursor:pointer"],
    "the pointer cursor",
  ],
  [":focus-visible", ["outline:none"], "the focus reset"],
  [
    ":focus-visible:not(*",
    [
      "background-image:linear-gradient(var(--state-focus), var(--state-focus))",
    ],
    "the focus tint",
  ],
  [
    "@media (forced-colors: active)>:focus-visible",
    ["outline:2px solid Highlight", "outline-offset:1px"],
    "the forced-colours focus ring",
  ],
  [
    '@media (forced-colors: active)>input:focus,textarea:focus,[contenteditable="true"]:focus,[data-slot="text-edit"]:focus-within,[data-field-group]:focus-within',
    ["outline:2px solid Highlight", "outline-offset:1px"],
    "the forced-colours text-entry ring",
  ],
  [
    "@media (forced-colors: active)>[data-field-group] input:focus,[data-field-group] textarea:focus",
    ["outline:none"],
    "the forced-colours field-group stand-down",
  ],
  [
    '[data-surface=""],[data-surface="nested"]',
    ["outline:1px solid var(--surface-edge)", "outline-offset:-1px"],
    "the surface edge",
  ],
  [
    "@media (forced-colors: active)>[data-surface]",
    ["outline:1px solid CanvasText", "outline-offset:-1px"],
    "the forced-colours surface edge",
  ],
  [
    "@media (prefers-reduced-motion: reduce)>*,::before,::after",
    [
      "animation-duration:0.01ms !important",
      "animation-iteration-count:1 !important",
      "transition-duration:0.01ms !important",
      "scroll-behavior:auto !important",
    ],
    "the reduced-motion reset",
  ],
  // The `*` reset does not reach the ::view-transition-* tree: a route change needs its own kill
  // switch (LOW-13), with all three pseudo-elements, group(*) included.
  [
    "@media (prefers-reduced-motion: reduce)>::view-transition-group(*),::view-transition-old(*),::view-transition-new(*)",
    ["animation:none !important"],
    "the reduced-motion view-transition reset",
  ],
];

/** Flatten CSS into `selector → declarations` (declarations normalised, nesting joined with `>`). */
export function parseRules(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = new Map();
  const stack = [];
  let buffer = "";
  for (const ch of clean) {
    if (ch === "{") {
      stack.push(normaliseSelector(buffer));
      buffer = "";
    } else if (ch === "}") {
      const declarations = normaliseDeclarations(buffer);
      if (declarations.length > 0) {
        const key = stack.filter((s) => !s.startsWith("@layer")).join(">");
        rules.set(key, [...(rules.get(key) ?? []), ...declarations]);
      }
      stack.pop();
      buffer = "";
    } else {
      buffer += ch;
    }
  }
  return rules;
}

function normaliseSelector(text) {
  const last = text.split(";").pop() ?? "";
  return last
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\s*,\s*/g, ",")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")");
}

function normaliseDeclarations(text) {
  return text
    .split(";")
    .map((d) => d.replace(/\s+/g, " ").trim())
    .filter((d) => d && (!d.startsWith("@") || d.startsWith("@apply ")))
    .map((d) => (d.startsWith("@apply ") ? d : d.replace(/\s*:\s*/, ":")));
}

/** base.css's own accessibility rules, checked on their own (not against a copy). */
export function findBaseProblems(baseCss) {
  const rules = parseRules(baseCss);
  const problems = [];
  for (const [selector, needs, what] of CANONICAL) {
    const keys = selector.endsWith("*")
      ? [...rules.keys()].filter((k) => k.startsWith(selector.slice(0, -1)))
      : rules.has(selector)
        ? [selector]
        : [];
    if (keys.length === 0) {
      problems.push(`${basePath} lost ${what} ("${selector}")`);
      continue;
    }
    const have = keys.flatMap((k) => rules.get(k));
    for (const d of needs)
      if (!have.includes(d))
        problems.push(`${basePath}: ${what} ("${selector}") lost \`${d}\``);
  }
  return problems;
}

export function findProblems(docsCss) {
  const css = docsCss.replace(/\/\*[\s\S]*?\*\//g, "");
  const problems = [];
  const hit = IMPORT_RE.exec(css);
  if (!hit) {
    problems.push(`${docsPath} does not import @vegastack/design/base.css`);
  } else {
    const base = hit.index;
    // Only a cascade layer may follow the URL: a media query or supports() makes it conditional.
    const rest = hit[1]
      .trim()
      .replace(/^layer(?:\([^)]*\))?/u, "")
      .trim();
    if (rest)
      problems.push(
        `${docsPath} imports base.css conditionally ("${rest}"); every screen must load it: drop the condition`,
      );
    const theme = css.search(THEME_RE);
    if (theme < 0 || theme > base)
      problems.push(
        `${docsPath} must import @vegastack/design/theme.css before base.css`,
      );
    // An @import after any other rule is ignored: only @import, @charset and @layer may precede it.
    const before = css
      .slice(0, base)
      .replace(/@(?:import|charset|layer)\b[^;{]*;/g, "")
      .trim();
    if (before)
      problems.push(
        `${docsPath} imports base.css after another rule, where an @import is ignored: move it up`,
      );
  }
  for (const [re, what] of COPIES) {
    if (re.test(css))
      problems.push(
        `${docsPath} declares ${what} of its own; base.css owns it (delete the copy)`,
      );
  }
  return problems;
}

const args = process.argv.slice(2);
const docsCss = readFileSync(join(root, docsPath), "utf8");
const baseCss = readFileSync(join(root, basePath), "utf8");
const all = (docs, base) => [...findProblems(docs), ...findBaseProblems(base)];

if (args.includes("--self-test")) {
  const VT = "::view-transition-group(*),";
  if (!baseCss.includes(VT)) {
    console.error(
      `✗ verify-docs-base-mirror self-test: base.css has no "${VT}" to plant against`,
    );
    process.exit(1);
  }
  const cases = [
    [
      "a dropped base.css import",
      docsCss.replace(IMPORT_RE, '@import "./nothing.css";'),
      baseCss,
    ],
    [
      "a print-only base.css import",
      docsCss.replace(IMPORT_RE, '@import "@vegastack/design/base.css" print;'),
      baseCss,
    ],
    [
      "a base.css import inside supports()",
      docsCss.replace(
        IMPORT_RE,
        '@import url("@vegastack/design/base.css") supports(display: grid);',
      ),
      baseCss,
    ],
    [
      "a stale reduced-motion copy",
      `${docsCss}\n@media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; } }\n`,
      baseCss,
    ],
    [
      "::view-transition-group(*) dropped from base.css's reduced-motion rule",
      docsCss,
      baseCss.replace(VT, ""),
    ],
    [
      "base.css's forced-colours focus ring retinted",
      docsCss,
      baseCss.replace(
        "outline: 2px solid Highlight;",
        "outline: 2px solid red;",
      ),
    ],
    [
      "base.css's surface edge dropped",
      docsCss,
      baseCss.replace("var(--surface-edge)", "transparent"),
    ],
  ];
  for (const [name, docs, base] of cases) {
    if (all(docs, base).length === 0) {
      console.error(
        `✗ verify-docs-base-mirror self-test: ${name} was NOT caught`,
      );
      process.exit(1);
    }
  }
  const real = all(docsCss, baseCss);
  if (real.length > 0) {
    console.error(
      "✗ verify-docs-base-mirror self-test: the real files do not pass",
    );
    for (const item of real) console.error(`  ✗ ${item}`);
    process.exit(1);
  }
  console.log(
    `✓ verify-docs-base-mirror self-test: ${cases.length} planted violations rejected; real files accepted`,
  );
} else {
  const problems = all(docsCss, baseCss);
  if (problems.length > 0) {
    for (const item of problems) console.error(`  ✗ ${item}`);
    process.exit(1);
  }
  console.log(
    `✓ verify-docs-base-mirror: ${docsPath} loads base.css unconditionally, keeps no copy, and base.css keeps its ${CANONICAL.length} accessibility rules`,
  );
}
