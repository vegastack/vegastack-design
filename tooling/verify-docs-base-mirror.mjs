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
 *   1. `global.css` imports `@vegastack/design/base.css`, after `theme.css`;
 *   2. `global.css` declares no reduced-motion block and no view-transition rule of its own — a
 *      second copy is how the drift happened.
 *
 *   node tooling/verify-docs-base-mirror.mjs             # verify
 *   node tooling/verify-docs-base-mirror.mjs --self-test # prove both failures are caught
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docsPath = "apps/docs/app/global.css";

const IMPORT_RE = /@import\s+["']@vegastack\/design\/base\.css["']/;
const THEME_RE = /@import\s+["']@vegastack\/design\/theme\.css["']/;
const COPIES = [
  [
    /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/,
    "a reduced-motion block",
  ],
  [/::view-transition-(?:old|new|group)\(/, "a view-transition rule"],
];

export function findProblems(docsCss) {
  const css = docsCss.replace(/\/\*[\s\S]*?\*\//g, "");
  const problems = [];
  const base = css.search(IMPORT_RE);
  if (base < 0) {
    problems.push(`${docsPath} does not import @vegastack/design/base.css`);
  } else {
    const theme = css.search(THEME_RE);
    if (theme < 0 || theme > base)
      problems.push(
        `${docsPath} must import @vegastack/design/theme.css before base.css`,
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

if (args.includes("--self-test")) {
  const cases = [
    [
      "a dropped base.css import",
      docsCss.replace(IMPORT_RE, '@import "./nothing.css"'),
    ],
    [
      "a stale reduced-motion copy",
      `${docsCss}\n@media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; } }\n`,
    ],
  ];
  for (const [name, css] of cases) {
    if (findProblems(css).length === 0) {
      console.error(
        `✗ verify-docs-base-mirror self-test: ${name} was NOT caught`,
      );
      process.exit(1);
    }
  }
  if (findProblems(docsCss).length > 0) {
    console.error(
      "✗ verify-docs-base-mirror self-test: the real global.css does not pass",
    );
    process.exit(1);
  }
  console.log(
    "✓ verify-docs-base-mirror self-test: a dropped import and a stale copy rejected; real file accepted",
  );
} else {
  const problems = findProblems(docsCss);
  if (problems.length > 0) {
    for (const item of problems) console.error(`  ✗ ${item}`);
    process.exit(1);
  }
  console.log(
    `✓ verify-docs-base-mirror: ${docsPath} loads base.css and keeps no copy of it`,
  );
}
