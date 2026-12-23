#!/usr/bin/env node
// `pnpm gen` — run every generator in dependency order (30-10-2026). One command replaces the
// per-surface `--check`/`--write` dance: run it after any change, commit what it writes, and CI's
// `gen-clean` check fails only if a generator would still change the tree.
//
//   node tooling/gen.mjs           write every generated surface
//   node tooling/gen.mjs --check   fail if a generator would change a file, and leave the tree as it
//                                  was: a second check of the same tree says the same
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { putBack, treeState } from "./lib/tree-state.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const check = process.argv.includes("--check");

const steps = [
  ["agent face spec", ["node", "tooling/agent-face-spec.mjs"]],
  ["chart spec schemas", ["node", "tooling/chart-spec-schema.mjs"]],
  [
    "contract fields",
    ["node", "tooling/verify-component-contracts.mjs", "--write"],
  ],
  ["illustration set", ["node", "tooling/gen-illustrations.mjs"]],
  ["brand marks", ["node", "tooling/gen-brand-marks.mjs"]],
  ["registry", ["pnpm", "-s", "registry:build"]],
  ["contract-derived surfaces", ["node", "tooling/sync-component-derived.mjs"]],
  ["design.md surfaces", ["node", "tooling/sync-design-md.mjs"]],
  ["email tokens", ["node", "tooling/generate-email-tokens.mjs"]],
  ["toaster mirror", ["node", "tooling/sync-toaster-mirror.mjs"]],
  ["docs changelog", ["node", "tooling/sync-changelog.mjs"]],
  ["runbook page", ["node", "tooling/sync-runbook-page.mjs"]],
  ["vegastack-words glossary", ["node", "tooling/gen-glossary.mjs"]],
];

const before = check ? treeState(root) : null;

for (const [label, [command, ...args]] of steps) {
  const started = Date.now();
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8" });
  if (result.status !== 0) {
    process.stderr.write(result.stdout + result.stderr);
    console.error(`✗ gen: ${label} failed (${args.join(" ")})`);
    process.exit(result.status ?? 1);
  }
  console.log(
    `✓ gen: ${label} (${((Date.now() - started) / 1000).toFixed(1)}s)`,
  );
}

if (before) {
  const stale = putBack(root, before);
  if (stale.length) {
    console.error(
      "✗ gen --check: generated files are stale. Run `pnpm gen` and commit the result:",
    );
    console.error(stale.map((path) => `  ${path}`).join("\n"));
    process.exit(1);
  }
  console.log("✓ gen --check: every generated surface is current");
}
