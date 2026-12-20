#!/usr/bin/env node
// vegastack-design skills — install the public VegaStack agent skills into a consuming project.
//
// The skills ship inside this package (see `files` in package.json), so this is a pure local
// copy: no network, no credentials, no registry access. Files are COPIED rather than symlinked
// because node_modules is ephemeral — a symlink into it breaks on the next clean install.
//
// Safety posture, matching the registry verifier:
//   • never overwrite an existing file without --force (it reports what would change instead)
//   • never write THROUGH a symlink at the destination — refuse it, do not follow it
//   • --dry-run performs every check and writes nothing
//   • it removes only skill directories THIS package used to ship under an older name
//     (RETIRED_SKILLS), and only when they are real directories whose SKILL.md names that skill —
//     never a consumer's own skill, never through a symlink
import {
  readFileSync,
  readdirSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  lstatSync,
  rmSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS_DIR = join(PKG_ROOT, "skills");

/**
 * Skills this package shipped under names it no longer uses. An install removes them so a project
 * never carries two versions of the same guidance. Kept for good: a name is never taken off.
 */
export const RETIRED_SKILLS = [
  "vegastack-brand",
  "vegastack-design-system",
  "vegastack-design-audit",
  "vegastack-consume",
];

const SURFACES = {
  claude: ".claude/skills",
  codex: ".agents/skills",
};

const USAGE = `vegastack-design skills — install the VegaStack agent skills

Usage:
  vegastack-design skills install [options]   Copy the skills into this project
  vegastack-design skills list                Show the skills bundled with this package

Options:
  --dir <path>    Project root to install into (default: the current directory)
  --claude        Only install for Claude Code (.claude/skills)
  --codex         Only install for Codex (.agents/skills)
  --force         Overwrite files that already exist and differ
  --dry-run       Report what would change; write nothing
  -h, --help      Show this help

With neither --claude nor --codex, both surfaces are installed. An install also removes the
skills this package used to ship under older names (${RETIRED_SKILLS.join(", ")});
it never removes a skill it did not ship.`;

/** Skill directory names bundled in this package. */
function bundledSkills() {
  if (!existsSync(SKILLS_DIR)) return [];
  return readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter(
      (e) =>
        e.isDirectory() && existsSync(join(SKILLS_DIR, e.name, "SKILL.md")),
    )
    .map((e) => e.name)
    .sort();
}

/** Files of one skill, relative to that skill's directory. */
function skillFiles(skill) {
  const base = join(SKILLS_DIR, skill);
  const out = [];
  for (const entry of readdirSync(base, {
    withFileTypes: true,
    recursive: true,
  })) {
    if (!entry.isFile()) continue;
    const abs = join(entry.parentPath ?? entry.path, entry.name);
    out.push(relative(base, abs).split(sep).join("/"));
  }
  return out.sort();
}

function describe(skill) {
  const src = readFileSync(join(SKILLS_DIR, skill, "SKILL.md"), "utf8");
  const fm = /^---\n([\s\S]*?)\n---/.exec(src);
  const desc = fm && /^description:\s*(.+)$/m.exec(fm[1])?.[1]?.trim();
  if (!desc) return "";
  return desc.length > 100 ? `${desc.slice(0, 99)}…` : desc;
}

/** True when `path` or any parent up to `stop` is a symlink. */
function throughSymlink(path, stop) {
  for (let probe = path; probe.startsWith(stop); probe = dirname(probe)) {
    try {
      if (lstatSync(probe).isSymbolicLink()) return true;
    } catch {
      /* does not exist — fine */
    }
    if (probe === stop) break;
  }
  return false;
}

/**
 * Every file each retired skill ever shipped, as relative path → sha256 list (retired-skills.json,
 * frozen from the history that published them). A directory is ours only if every file in it is
 * one of these, byte for byte.
 */
let retiredManifest;
function shippedFiles(skill) {
  retiredManifest ??= JSON.parse(
    readFileSync(join(PKG_ROOT, "bin", "retired-skills.json"), "utf8"),
  ).skills;
  return retiredManifest[skill] ?? {};
}

/** The `name` in SKILL.md's OPENING frontmatter block only, or null. */
function frontmatterName(src) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/.exec(src);
  if (!block) return null;
  return /^name:\s*(\S+)\s*$/m.exec(block[1])?.[1] ?? null;
}

/**
 * Walk a candidate directory without following links. Returns the files as
 * [{ rel, abs }], or null if anything in it is a link or not a plain file or directory.
 */
function plainFiles(dir) {
  const out = [];
  const walk = (abs) => {
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      const child = join(abs, entry.name);
      const stat = lstatSync(child);
      if (stat.isSymbolicLink()) return false;
      if (stat.isDirectory()) {
        if (!walk(child)) return false;
      } else if (stat.isFile()) {
        out.push({
          rel: relative(dir, child).split(sep).join("/"),
          abs: child,
        });
      } else return false;
    }
    return true;
  };
  return walk(dir) ? out : null;
}

/** Is this directory, file for file, a copy this package shipped? */
function isShippedCopy(dir, skill) {
  const files = plainFiles(dir);
  if (!files || files.length === 0) return false;
  const skillMd = files.find((f) => f.rel === "SKILL.md");
  if (!skillMd) return false;
  if (frontmatterName(readFileSync(skillMd.abs, "utf8")) !== skill)
    return false;
  const shipped = shippedFiles(skill);
  return files.every(({ rel, abs }) =>
    (shipped[rel] ?? []).includes(
      createHash("sha256").update(readFileSync(abs)).digest("hex"),
    ),
  );
}

/** Identity of a path for the re-check before removal: dev + inode, never through a link. */
function identity(path) {
  const stat = lstatSync(path);
  if (stat.isSymbolicLink() || !stat.isDirectory()) return null;
  return `${stat.dev}:${stat.ino}`;
}

/**
 * Retired package-owned skill directories present in the target: [{ dir, skill, id, parentId }].
 * A directory qualifies only if it is real (not reached through a symlink) and every file in it
 * matches a file this package once shipped under that name. Anything else is kept.
 */
function retiredInstalls(opts) {
  const found = [];
  const skipped = [];
  const bundled = new Set(bundledSkills());
  for (const surface of opts.surfaces) {
    const root = join(opts.dir, SURFACES[surface]);
    // A name this build still bundles is not retired here, whatever the list says.
    for (const skill of RETIRED_SKILLS.filter((s) => !bundled.has(s))) {
      const dir = join(root, skill);
      try {
        lstatSync(dir);
      } catch {
        continue; // not installed
      }
      let ours = false;
      let id = null;
      let parentId = null;
      try {
        id = identity(dir);
        parentId = identity(root);
        ours =
          id !== null &&
          parentId !== null &&
          !throughSymlink(dir, opts.dir) &&
          isShippedCopy(dir, skill);
      } catch {
        ours = false;
      }
      if (!ours) {
        skipped.push(relative(opts.dir, dir));
        continue;
      }
      found.push({ dir, skill, id, parentId });
    }
  }
  return { found, skipped };
}

function parseArgs(argv) {
  const opts = {
    dir: process.cwd(),
    surfaces: [],
    force: false,
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dir") {
      const value = argv[++i];
      if (!value) throw new Error("--dir needs a path");
      opts.dir = resolve(value);
    } else if (arg === "--claude") opts.surfaces.push("claude");
    else if (arg === "--codex") opts.surfaces.push("codex");
    else if (arg === "--force") opts.force = true;
    else if (arg === "--dry-run") opts.dryRun = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  if (opts.surfaces.length === 0) opts.surfaces = ["claude", "codex"];
  opts.surfaces = [...new Set(opts.surfaces)];
  return opts;
}

function list() {
  const skills = bundledSkills();
  if (skills.length === 0) {
    console.error("no skills are bundled with this build of @vegastack/design");
    return 1;
  }
  console.log(`${skills.length} skill(s) bundled with @vegastack/design:\n`);
  for (const skill of skills)
    console.log(`  ${skill}\n    ${describe(skill)}\n`);
  console.log("Install with: vegastack-design skills install");
  return 0;
}

function install(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (error) {
    console.error(`${error.message}\n`);
    console.error(USAGE);
    return 2;
  }

  const skills = bundledSkills();
  if (skills.length === 0) {
    console.error("no skills are bundled with this build of @vegastack/design");
    return 1;
  }
  if (!existsSync(opts.dir)) {
    console.error(`target directory does not exist: ${opts.dir}`);
    return 1;
  }

  const planned = []; // { to, from, action }
  const blocked = [];
  const conflicts = [];

  for (const surface of opts.surfaces) {
    for (const skill of skills) {
      for (const file of skillFiles(skill)) {
        const from = join(SKILLS_DIR, skill, file);
        const to = join(opts.dir, SURFACES[surface], skill, file);

        // Refuse to write through a symlink anywhere on the destination path we own.
        let symlinked = false;
        for (
          let probe = to;
          probe.startsWith(join(opts.dir, SURFACES[surface].split("/")[0]));
          probe = dirname(probe)
        ) {
          try {
            if (lstatSync(probe).isSymbolicLink()) {
              symlinked = true;
              break;
            }
          } catch {
            /* does not exist yet — fine */
          }
        }
        if (symlinked) {
          blocked.push(relative(opts.dir, to));
          continue;
        }

        if (existsSync(to)) {
          if (readFileSync(to).equals(readFileSync(from))) continue; // already correct
          if (!opts.force) {
            conflicts.push(relative(opts.dir, to));
            continue;
          }
          planned.push({ from, to, action: "overwrite" });
        } else {
          planned.push({ from, to, action: "write" });
        }
      }
    }
  }

  if (blocked.length) {
    console.error("refusing to write through a symlink:");
    for (const path of blocked) console.error(`  ${path}`);
    console.error("\nRemove or relocate these entries, then run again.");
    return 1;
  }

  if (conflicts.length) {
    console.error("these files already exist and differ — not overwriting:");
    for (const path of conflicts) console.error(`  ${path}`);
    console.error(
      "\nRe-run with --force to overwrite, or move your versions aside first.",
    );
    return 1;
  }

  const retired = retiredInstalls(opts);
  for (const path of retired.skipped) {
    console.error(`kept: modified or not ours — ${path}`);
  }

  if (planned.length === 0 && retired.found.length === 0) {
    console.log(`✓ skills already up to date in ${opts.dir}`);
    return 0;
  }

  if (opts.dryRun) {
    console.log(
      `Would write ${planned.length} file(s) and remove ${retired.found.length} retired skill(s) in ${opts.dir}:\n`,
    );
    for (const { to, action } of planned)
      console.log(`  ${action}  ${relative(opts.dir, to)}`);
    for (const { dir } of retired.found)
      console.log(`  remove  ${relative(opts.dir, dir)}/`);
    console.log("\n(dry run — nothing was written)");
    return 0;
  }

  // A read-only checkout, a permissions problem, or a full disk must fail with something a human
  // can act on — not an unhandled stack trace out of a CLI a consumer just installed.
  const written = [];
  for (const { from, to } of planned) {
    try {
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, readFileSync(from));
      written.push(to);
    } catch (error) {
      console.error(
        `failed to write ${relative(opts.dir, to)}: ${error.code ?? ""} ${error.message}`,
      );
      if (written.length) {
        console.error(
          `\n${written.length} file(s) were already written before this failed:`,
        );
        for (const path of written)
          console.error(`  ${relative(opts.dir, path)}`);
        console.error(
          "Re-run once the cause is fixed; the command is idempotent.",
        );
      }
      return 1;
    }
  }

  const removed = [];
  for (const { dir, id, parentId } of retired.found) {
    // Re-check right before removal: the directory and its parent must still be the very same
    // real directories, so a swap for a link between the check and here removes nothing.
    let same = false;
    try {
      same = identity(dir) === id && identity(dirname(dir)) === parentId;
    } catch {
      same = false;
    }
    if (!same) {
      console.error(
        `kept: modified or not ours — ${relative(opts.dir, dir)} changed during the install`,
      );
      continue;
    }
    try {
      rmSync(dir, { recursive: true, force: true });
      removed.push(dir);
    } catch (error) {
      console.error(
        `failed to remove retired skill ${relative(opts.dir, dir)}: ${error.code ?? ""} ${error.message}`,
      );
      return 1;
    }
  }

  const surfaceLabel = opts.surfaces.map((s) => SURFACES[s]).join(" and ");
  console.log(`✓ installed ${skills.length} skill(s) into ${surfaceLabel}`);
  for (const skill of skills) console.log(`  ${skill}`);
  if (removed.length) {
    console.log("\nRemoved retired skills this package used to ship:");
    for (const dir of removed) console.log(`  ${relative(opts.dir, dir)}`);
  }
  console.log(
    "\nRestart your agent if it was already running, so it picks up the new directory.",
  );
  return 0;
}

export function main(argv) {
  const [sub, ...rest] = argv;
  if (sub === "--help" || sub === "-h" || sub === "help" || sub == null) {
    console.log(USAGE);
    return 0;
  }
  if (sub === "list") return list();
  if (sub === "install") return install(rest);
  console.error(`unknown skills subcommand: ${sub}\n`);
  console.error(USAGE);
  return 2;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(main(process.argv.slice(2)));
}
