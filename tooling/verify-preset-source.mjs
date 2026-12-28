#!/usr/bin/env node
// verify-preset-source: prove the published Tailwind preset self-contains the `@source`
// declarations a REAL npm consumer needs.
//
// Round-5 HIGH (Codex): `@vegastack/design/preset.css` imports Tailwind + tokens
// but, before this gate, never told Tailwind to scan the classes shipped INSIDE our own
// packages — the compiled `Toaster` in `@vegastack/ui/dist` (the toast surface and stacking
// classes) and `BrandIcon` in this package's own dist
// (`inline-flex shrink-0 [&>svg]:size-full`). The docs app papered over this with its own
// manual workspace `@source` entries, so the showcase looked correct while a real consumer
// importing ONLY the preset would get partially-unstyled provider/icon UI.
//
// What this script does (NO docs-app `@source` hacks, NO showcase paths):
//   1. Builds a throwaway CSS entry that imports ONLY `@vegastack/design/preset.css`.
//   2. Compiles it with the real Tailwind v4 pipeline (`@tailwindcss/node` `compile` +
//      `@tailwindcss/oxide` `Scanner` — exactly what the Tailwind CLI runs internally),
//      with the compile `base` set to the preset package dir so the preset's own
//      `@source "./dist"` / `"../ui/dist"` resolve relative to the preset's realpath
//      (the icon runtime is inside this package; ui — when present — is a sibling).
//   3. Asserts the Toaster + BrandIcon classes appear in the compiled output.
//   4. Proves the claim preset.css rests its relative path on: a bare package-name
//      `@source "@vegastack/ui"` scans nothing under the installed Tailwind, against a control
//      that reaches the same dist by a relative path.
//
// If they appear, the preset alone is enough — consumers do nothing extra. If they don't,
// the distribution contract is broken and this gate fails the build.
//
// Wired into `pnpm --filter @vegastack/design run verify` (and its `lint`).

import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const presetDir = join(here, "..", "packages", "design");

// Resolve the Tailwind compile pipeline from the preset's own dependency graph (devDeps),
// so this gate is self-contained and independent of hoisting.
const req = createRequire(join(presetDir, "package.json"));
const { compile } = await import(req.resolve("@tailwindcss/node"));
const { Scanner } = await import(req.resolve("@tailwindcss/oxide"));

// The ENTIRE consumer stylesheet: a single import of the preset. Nothing else — no docs
// `@source`, no showcase paths.
const ENTRY = '@import "@vegastack/design/preset.css";\n';

// Classes that ONLY exist because the preset's `@source` scanned our published package dist.
// (Escaped form is how Tailwind emits the selector in the compiled stylesheet.)
const ASSERTIONS = [
  // Two classes the toast surface is the ONLY thing in `@vegastack/ui/dist` to ship, so they prove
  // the preset scanned that dist rather than picking the class up from somewhere else in the
  // bundle. Retargeted in Batch 4 of the shadcn reset (2026-09-18): the previous pair,
  // `bg-success/10` and `bg-destructive/10`, described the pre-reset tinted toast. Upstream's
  // toast paints `bg-popover` and tints nothing — and `bg-destructive/10` kept passing anyway,
  // because Button's own destructive variant is in the same bundle, so half the probe had
  // silently stopped testing the Toaster at all. `text-warning-text` is the COL-12 icon ink of a
  // warning toast and `shadow-toast` the toast root's shadow; neither is spelled anywhere else in
  // this dist. (Retargeted 2026-11-13 from `text-success-text`: COL-25 draws the success toast's
  // check in the blue accent, and `text-info-text` is in this bundle elsewhere. The shadow probe was
  // `shadow-lg` until the toast got its own `shadow-toast`.)
  {
    label: "Toaster (@vegastack/ui dist) — text-warning-text",
    test: (css) => /\.text-warning-text\s*\{/.test(css),
  },
  {
    label: "Toaster (@vegastack/ui dist) — shadow-toast",
    test: (css) => /\.shadow-toast\s*\{/.test(css),
  },
  {
    label: "BrandIcon (@vegastack/design/icons dist) — .shrink-0",
    test: (css) => /\.shrink-0\s*\{/.test(css),
  },
  {
    label: "BrandIcon (@vegastack/design/icons dist) — [&>svg]:size-full",
    test: (css) => css.includes("size-full"),
  },
];

function fail(msg) {
  console.error(`\n  ✗ verify-preset-source FAILED\n    ${msg}\n`);
  process.exit(1);
}

let css;
try {
  // base = the preset dir: the preset's own relative @source ("./dist", "../ui/dist")
  // is resolved relative to the imported preset.css's realpath, mirroring a real consumer build.
  const compiler = await compile(ENTRY, { base: presetDir, onDependency() {} });
  const scanner = new Scanner({ sources: compiler.sources });
  css = compiler.build(scanner.scan());
} catch (err) {
  fail(
    `Tailwind compile of the preset alone errored: ${err.message.split("\n")[0]}`,
  );
}

const missing = ASSERTIONS.filter((a) => !a.test(css)).map((a) => a.label);

if (missing.length > 0) {
  fail(
    `The preset compiled, but these package-shipped classes were NOT generated from ` +
      `the preset's own @source (a real consumer would get unstyled provider/icon UI):\n` +
      missing.map((m) => `      - ${m}`).join("\n") +
      `\n    Fix: ensure packages/design/preset.css declares @source "./dist" (this package's ` +
      `own icon runtime) and @source "../ui/dist" (@vegastack/ui sits as a sibling under the ` +
      `@vegastack scope when installed — graceful skip when absent).`,
  );
}

// ---------------------------------------------------------------------------------------------
// The claim preset.css makes about the form it does NOT use: a bare package-name `@source
// "@vegastack/ui"` is not resolved through node_modules — Tailwind reads it as a literal glob and
// scans nothing. Re-verified here against the installed Tailwind, from a consumer that really has
// `@vegastack/ui` in its node_modules (the docs app), with a control: the SAME package reached by
// a relative path does generate the toast root's `pointer-events-auto` (a class of plain Tailwind,
// which is all this probe loads), so an absent class means the bare form scanned nothing, not that the probe could never have seen it. If a Tailwind upgrade starts
// resolving package names, this fails — and the preset's relative-path workaround and its comment
// can be revisited rather than silently outliving their reason.
const consumerDir = join(here, "..", "apps", "docs");
const PROBE_CLASS = /\.pointer-events-auto\s*\{/;
async function compileFrom(entry) {
  const compiler = await compile(entry, {
    base: consumerDir,
    onDependency() {},
  });
  const scanner = new Scanner({ sources: compiler.sources });
  return compiler.build(scanner.scan());
}
let bareCss;
let relativeCss;
try {
  bareCss = await compileFrom(
    '@import "tailwindcss";\n@source "@vegastack/ui";\n',
  );
  relativeCss = await compileFrom(
    '@import "tailwindcss";\n@source "./node_modules/@vegastack/ui/dist";\n',
  );
} catch (err) {
  fail(
    `Tailwind compile of the bare-@source probe errored: ${err.message.split("\n")[0]}`,
  );
}
if (!PROBE_CLASS.test(relativeCss)) {
  fail(
    "the control probe — `@vegastack/ui/dist` reached by a relative @source from apps/docs — " +
      "generated no `pointer-events-auto`, so the bare-name probe below it proves nothing. Build " +
      "@vegastack/ui first.",
  );
}
if (PROBE_CLASS.test(bareCss)) {
  fail(
    'a bare `@source "@vegastack/ui"` now RESOLVES through node_modules under the installed ' +
      "Tailwind. packages/design/preset.css says it does not, and chose a relative " +
      "`../ui/dist` because of it — revisit the preset's @source and correct its comment.",
  );
}

console.log(
  `  ✓ verify-preset-source: preset self-contains @source — ` +
    `${ASSERTIONS.length}/${ASSERTIONS.length} package classes generated ` +
    `(Toaster + BrandIcon) from the preset import alone, and a bare ` +
    `\`@source "@vegastack/ui"\` still scans nothing under the installed Tailwind.`,
);
