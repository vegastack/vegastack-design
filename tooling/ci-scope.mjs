#!/usr/bin/env node
// What a pull request's change makes CI run (12-12-2026, lean CI plan § P12). One place decides, so
// `ci.yml`, `consume-if-affected.mjs` and a local `pnpm verify` agree:
//
//   docs      the docs `next build` and its export contracts: anything the site is built from
//             changed (docs app, the packages and registry it renders, build tooling, dependencies).
//             Four releases broke on MDX that PR CI never built (deploy runs 46324568972,
//             48929113625, …); this is that gap.
//   consume   the real `shadcn add` round-trip (`verify-shadcn-consume.mjs`, ~4.5 min): the registry's
//             SHAPE changed (an item added or removed, its type, dependencies, registryDependencies or
//             file targets; not titles, descriptions, categories or `meta`), or the CLI, the public
//             packages, the lockfile or the consume tooling. Releases deploy the registry before
//             anything else checks it (deploy.yml `registry` job), so this stays blocking on PRs that
//             can break it; the nightly full suite runs it on every commit of main.
//   tooling   the checkers' own `--self-test`s: the checkers (or what runs them) changed.
//
//   node tooling/ci-scope.mjs --base <sha> --head <sha>   prints the scope; with GITHUB_OUTPUT set,
//                                                         also writes docs=…, consume=…, tooling=…
//   node tooling/ci-scope.mjs                             the working tree against origin/main
import { spawnSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";

const REGISTRY = "packages/ui/registry.json";

/** Files whose change can alter the built docs site. */
export const AFFECTS_DOCS =
  /^(apps\/docs\/|packages\/|vendor\/|tooling\/(?!test\/|runner\/)|design\.md$|package\.json$|pnpm-lock\.yaml$|pnpm-workspace\.yaml$|turbo\.json$)/;

/** Files whose change can break the real `shadcn add` round-trip, the registry itself aside. */
export const AFFECTS_CONSUME =
  /^(packages\/design\/(bin|src)\/|packages\/design\/(package\.json|tsup\.config\.ts)$|packages\/design-tokens\/|vendor\/shadcn\/|tooling\/(verify-shadcn-consume|verify-registry-deps|registry-[a-z-]+|consume-if-affected|ci-scope)\.mjs$|apps\/docs\/components\.json$|pnpm-lock\.yaml$|package\.json$)/;

/** Files whose change makes the checkers' own self-tests worth running. */
export const AFFECTS_TOOLING =
  /^(tooling\/|apps\/docs\/scripts\/|packages\/design\/test\/|vitest\.tooling\.config\.ts$|package\.json$|apps\/docs\/package\.json$|pnpm-lock\.yaml$)/;

/** Item keys that describe an item without changing what `shadcn add` installs. */
const METADATA_KEYS = new Set([
  "title",
  "description",
  "categories",
  "meta",
  "docs",
  "author",
]);

/**
 * The install-relevant projection of a registry: every item key but the metadata ones, files
 * reduced to path, type and target, keyed by item name. Top-level keys other than `items` and
 * `$schema` count too.
 */
export function registryShape(registry) {
  const shape = {};
  for (const [key, value] of Object.entries(registry ?? {}))
    if (key !== "items" && key !== "$schema") shape[`registry.${key}`] = value;
  for (const item of registry?.items ?? []) {
    const projected = {};
    for (const key of Object.keys(item).sort()) {
      if (METADATA_KEYS.has(key)) continue;
      projected[key] =
        key === "files"
          ? (item.files ?? []).map(({ path, type, target }) => ({
              path,
              type,
              target,
            }))
          : item[key];
    }
    shape[`item.${item.name}`] = projected;
  }
  return shape;
}

export function registryShapeChanged(before, after) {
  return stableJson(registryShape(before)) !== stableJson(registryShape(after));
}

function stableJson(value) {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object")
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`)
      .join(",")}}`;
  return JSON.stringify(value);
}

function git(args, cwd) {
  const result = spawnSync("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
  if (result.status !== 0)
    throw new Error(`git ${args.join(" ")} failed: ${result.stderr.trim()}`);
  return result.stdout;
}

function registryAt(rev, cwd) {
  // `rev` absent is the working tree. A registry missing at a revision is an empty one; one that
  // does not parse throws, so the caller fails rather than guessing a scope.
  let source;
  try {
    source = rev
      ? git(["show", `${rev}:${REGISTRY}`], cwd)
      : readFileSync(join(cwd ?? ".", REGISTRY), "utf8");
  } catch {
    return { items: [] };
  }
  return JSON.parse(source);
}

/**
 * Scope for a commit range (`base...head`, i.e. from their merge base), or for the working tree
 * against `base` when `head` is absent.
 */
export function scopeFor({ base = "origin/main", head, cwd } = {}) {
  const from = git(["merge-base", base, head ?? "HEAD"], cwd).trim();
  // NUL-delimited, renames split into a deletion and an addition: a moved file counts by both its
  // old and new path, and a non-ASCII path arrives unquoted, so neither can slip past every rule.
  const files = git(
    [
      "diff",
      "--name-only",
      "--no-renames",
      "-z",
      head ? `${from}...${head}` : from,
    ],
    cwd,
  )
    .split("\0")
    .filter(Boolean);
  const reasons = { docs: [], consume: [], tooling: [] };
  for (const file of files) {
    if (AFFECTS_DOCS.test(file)) reasons.docs.push(file);
    if (AFFECTS_CONSUME.test(file)) reasons.consume.push(file);
    if (AFFECTS_TOOLING.test(file)) reasons.tooling.push(file);
  }
  if (files.includes(REGISTRY)) {
    const after = registryAt(head, cwd);
    if (registryShapeChanged(registryAt(from, cwd), after))
      reasons.consume.push(`${REGISTRY} (shape)`);
  }
  return {
    files: files.length,
    docs: reasons.docs.length > 0,
    consume: reasons.consume.length > 0,
    tooling: reasons.tooling.length > 0,
    reasons,
  };
}

const isMain =
  resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url);
if (isMain) {
  const arg = (name) => {
    const i = process.argv.indexOf(name);
    return i > 0 ? process.argv[i + 1] : undefined;
  };
  const scope = scopeFor({ base: arg("--base"), head: arg("--head") });
  for (const key of ["docs", "consume", "tooling"]) {
    const why = scope.reasons[key];
    console.log(
      `ci-scope: ${key}=${scope[key]}${why.length ? ` (${why.slice(0, 5).join(", ")}${why.length > 5 ? ", …" : ""})` : ""}`,
    );
  }
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `docs=${scope.docs}\nconsume=${scope.consume}\ntooling=${scope.tooling}\n`,
    );
}
