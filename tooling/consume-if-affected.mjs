#!/usr/bin/env node
// Run the real `shadcn add` consume proof (`verify.mjs consume`, ~4.5 min) only when the change can
// affect it, as `tooling/ci-scope.mjs` decides (registry shape, CLI, public packages, lockfile,
// consume tooling). Usage: node tooling/consume-if-affected.mjs --base <sha> --head <sha>
// With no range (a local working-tree run) it compares against origin/main.
import { spawnSync } from "node:child_process";

import { scopeFor } from "./ci-scope.mjs";

const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
let scope;
try {
  scope = scopeFor({ base: arg("--base"), head: arg("--head") });
} catch (error) {
  console.error(`consume-if-affected: ${error.message}`);
  process.exit(1);
}
if (!scope.consume) {
  console.log("consume-if-affected: no consume input changed; skipped");
  process.exit(0);
}
console.log(
  `consume-if-affected: ${scope.reasons.consume.length} consume input(s) changed (${scope.reasons.consume.slice(0, 5).join(", ")}…)`,
);
const run = spawnSync("node", ["tooling/verify.mjs", "consume"], {
  stdio: "inherit",
});
process.exit(run.status ?? 1);
