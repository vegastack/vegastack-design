#!/usr/bin/env node
// Workflow gate (30-10-2026): actionlint (syntax, expressions, shell), zizmor (GitHub Actions
// security: injection, credential persistence, unpinned actions, excessive permissions) and the few
// house rules no general tool knows. It replaces verify-workflow-security.mjs and its mutation
// harness (~900 lines that re-encoded every job's exact shape, so each workflow edit meant editing the
// gate). CI runs it only when `.github/**` or this file changes.
//
//   node tooling/verify-workflows.mjs            all three
//   node tooling/verify-workflows.mjs --policy   house rules only (no binaries needed)
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIR = join(ROOT, ".github/workflows");
/**
 * GitHub-hosted runners: this repo is public, and the org's self-hosted runner groups refuse
 * public repositories (so fork PRs never reach our machines). Hosted minutes are free for public
 * repos, and each job gets a fresh VM.
 */
const RUNNERS = ["ubuntu-latest"];
/** Jobs allowed to mint an OIDC token (npm trusted publishing; Sigstore signing). */
const OIDC_JOBS = new Set([
  "release.yml:publish",
  "release.yml:deploy",
  "deploy.yml:registry",
]);
/**
 * The only container volumes a job may mount. No parent directory, no Docker socket, no other host
 * path; the trusted caches only in workflows that never run pull-request code.
 */
const PR_VOLUMES = [
  "/opt/vsk-runner/pnpm-store:/pnpm-store",
  "/opt/vsk-runner/turbo-cache:/turbo-cache",
];
const TRUSTED_VOLUMES = [
  "/opt/vsk-runner/pnpm-store-trusted:/pnpm-store-trusted",
  "/opt/vsk-runner/trusted-tools:/trusted-tools",
  "/opt/vsk-runner/docs-cache-trusted:/docs-cache",
];
const ALLOWED_VOLUMES = {
  "ci.yml": PR_VOLUMES,
  "full-suite.yml": PR_VOLUMES,
  "release.yml": TRUSTED_VOLUMES,
  "deploy.yml": TRUSTED_VOLUMES,
};

function policy() {
  const lock = parseYaml(readFileSync(join(ROOT, "pnpm-lock.yaml"), "utf8"));
  const playwright =
    lock.importers?.["."]?.devDependencies?.playwright?.version;
  assert.match(
    playwright ?? "",
    /^\d+\.\d+\.\d+$/,
    "lockfile must pin one root playwright",
  );
  const image = `mcr.microsoft.com/playwright:v${playwright}-noble`;
  const problems = [];
  const check = (ok, message) => ok || problems.push(message);

  for (const file of readdirSync(DIR).filter((f) => /\.ya?ml$/.test(f))) {
    const source = readFileSync(join(DIR, file), "utf8");
    const workflow = parseYaml(source);
    check(
      !/\b(?:NPM_TOKEN|NODE_AUTH_TOKEN)\b/.test(source),
      `${file}: npm publishing is token-free OIDC`,
    );
    check(
      !("pull_request_target" in (workflow.on ?? {})),
      `${file}: pull_request_target is banned`,
    );
    check(
      !/mac-mini|macos/i.test(JSON.stringify(workflow.jobs)),
      `${file}: the Mac runners are retired (29-10-2026)`,
    );
    for (const [id, job] of Object.entries(workflow.jobs ?? {})) {
      const label = `${file}:${id}`;
      if (job.uses) {
        // A reusable-workflow call: the called workflow's own jobs are checked where they live.
        check(
          /^\.\/\.github\/workflows\//.test(job.uses),
          `${label}: only local reusable workflows`,
        );
        check(
          job.permissions?.["id-token"] !== "write" || OIDC_JOBS.has(label),
          `${label}: id-token: write is reserved`,
        );
        continue;
      }
      check(
        RUNNERS.includes(job["runs-on"]),
        `${label}: runs-on must be one of ${RUNNERS.join(", ")}`,
      );
      check(
        job.container?.image === image,
        `${label}: container must be ${image} (derived from pnpm-lock.yaml)`,
      );
      check(
        Number.isInteger(job["timeout-minutes"]),
        `${label}: needs timeout-minutes`,
      );
      const oidc = job.permissions?.["id-token"] === "write";
      check(
        !oidc || OIDC_JOBS.has(label),
        `${label}: id-token: write is reserved for ${[...OIDC_JOBS].join(", ")}`,
      );
      const allowed = ALLOWED_VOLUMES[file] ?? [];
      for (const volume of job.container?.volumes ?? [])
        check(
          allowed.includes(volume),
          `${label}: volume ${volume} is not allowed (allowed: ${allowed.join(", ") || "none"})`,
        );
      check(
        !job.container?.options,
        `${label}: container options are not allowed`,
      );
      check(!job.services, `${label}: service containers are not allowed`);
    }
    if (file === "ci.yml") {
      for (const [id, job] of Object.entries(workflow.jobs ?? {}))
        check(
          String(job.if ?? "").includes(
            "github.event.pull_request.head.repo.full_name == github.repository",
          ),
          `ci.yml:${id}: fork pull requests must never run on the LAN runners`,
        );
    }
  }
  if (problems.length) {
    for (const problem of problems) console.error(`✗ ${problem}`);
    process.exit(1);
  }
  console.log(
    "✓ verify-workflows: house rules hold (runners, container, OIDC, trusted caches, forks)",
  );
}

function tool(name) {
  if (process.platform === "linux" && ["x64", "arm64"].includes(process.arch)) {
    // Execute exactly the path the installer verified, never a directory scan.
    return execFileSync(
      process.execPath,
      [join(ROOT, "tooling/trusted-tool.mjs"), name],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "inherit"],
      },
    )
      .trim()
      .split("\n")
      .at(-1);
  }
  return name; // a developer machine: brew install actionlint zizmor
}

function run(binary, args) {
  const result = spawnSync(binary, args, { cwd: ROOT, stdio: "inherit" });
  if (result.error) {
    console.error(
      `✗ verify-workflows: cannot run ${binary} (${result.error.message})`,
    );
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

policy();
if (!process.argv.includes("--policy")) {
  run(tool("actionlint"), ["-config-file", ".github/actionlint.yaml"]);
  run(tool("zizmor"), [
    "--offline",
    "--config",
    ".github/zizmor.yml",
    ".github/workflows",
  ]);
  console.log("✓ verify-workflows: actionlint and zizmor clean");
}
