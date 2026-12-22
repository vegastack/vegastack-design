#!/usr/bin/env node
// The browser tests run on Playwright's chromium-headless-shell on macOS (#1243: full Chromium
// crashes there without a display). A clean worktree, or a Playwright bump, may not have that
// build in the shared ms-playwright cache yet; this installs it before the tests, so the browser
// step needs no manual setup. Linux and CI keep the `chromium` channel and are untouched.
//
//   node tooling/ensure-headless-shell.mjs     install the pinned headless shell if it is missing
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

if (process.platform !== "darwin") process.exit(0);

const cwd = new URL("../packages/ui/", import.meta.url).pathname;
const playwright = (...args) =>
  spawnSync("pnpm", ["exec", "playwright", ...args], {
    cwd,
    encoding: "utf8",
  });

// Where the pinned build lives, as Playwright itself resolves it (cache dir and revision).
const dry = playwright("install", "--dry-run", "chromium-headless-shell");
const dir = /Install location:\s+(\S*chromium_headless_shell-\d+)/.exec(
  dry.stdout ?? "",
)?.[1];
if (dry.status !== 0 || !dir) {
  console.error(
    `ensure-headless-shell: could not resolve the headless shell's location\n${dry.stderr ?? ""}`,
  );
  process.exit(1);
}
// Playwright writes this marker last, so a half-finished download counts as missing.
if (existsSync(join(dir, "INSTALLATION_COMPLETE"))) process.exit(0);

console.log(
  `ensure-headless-shell: ${dir} is missing — installing Playwright's chromium-headless-shell (one time, shared cache)`,
);
const install = spawnSync(
  "pnpm",
  ["exec", "playwright", "install", "chromium-headless-shell"],
  { cwd, stdio: "inherit" },
);
process.exit(install.status ?? 1);
