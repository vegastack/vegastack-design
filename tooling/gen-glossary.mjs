#!/usr/bin/env node
// The vegastack-words glossary (DS-5.7, 20-12-2026). The product's one word list is the design
// refresh's copy.md, which lives in the web repo's plans; the design system keeps a copy of it in
// `packages/design/skills/vegastack-words/source/copy.md`, so it never reads a path in another repo.
// `source/additions.md` holds what the decisions made after copy.md add (each row cites its
// decision) and the Never list the web guard mirrors. This script writes `references/glossary.md`
// from those two files; the glossary is never edited by hand.
//
//   node tooling/gen-glossary.mjs                 regenerate the glossary from the stored copy
//   node tooling/gen-glossary.mjs --from <path>   refresh source/copy.md from copy.md, then regenerate
//   node tooling/gen-glossary.mjs --check         fail when the glossary is stale (writes nothing)
//
// The new copy is parsed and the whole glossary built in memory first; nothing is written unless
// both are valid, so a bad import never leaves a half-refreshed pair. --check never takes --from.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import prettier from "prettier";

const root = fileURLToPath(new URL("..", import.meta.url));
const skill = join(root, "packages/design/skills/vegastack-words");
const copyPath = join(skill, "source/copy.md");
const additionsPath = join(skill, "source/additions.md");
const target = join(skill, "references/glossary.md");

const args = process.argv.slice(2);
const check = args.includes("--check");
const fromIndex = args.indexOf("--from");

/** Prettier's own shape, so `prettier --check` and this script never undo each other. */
async function format(text, filepath) {
  return prettier.format(text, {
    ...(await prettier.resolveConfig(filepath)),
    filepath,
  });
}

if (check && fromIndex !== -1) {
  console.error(
    "✗ gen-glossary: --check compares the stored copy; it cannot take --from",
  );
  process.exit(2);
}

let importedCopy = null;
if (fromIndex !== -1) {
  const from = args[fromIndex + 1];
  if (!from || !existsSync(resolve(from))) {
    console.error("✗ gen-glossary: --from needs the path to copy.md");
    process.exit(1);
  }
  importedCopy = await format(readFileSync(resolve(from), "utf8"), copyPath);
}

/** A markdown table row's cells (no escaped pipes occur in these sources). */
const cells = (line) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());
const isRule = (line) => /^\|[\s:|-]+\|$/.test(line.trim());

/**
 * Sections of a markdown file under one `## ` heading: each `### ` heading with its prose and its
 * one table. The heading level-2 block ends at the next `## ` heading or a `---` line.
 */
function sections(text, h2) {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.trim() === `## ${h2}`);
  if (start === -1) throw new Error(`gen-glossary: no "## ${h2}" section`);
  const out = [];
  let current = null;
  for (const line of lines.slice(start + 1)) {
    if (/^## /.test(line) || line.trim() === "---") break;
    if (/^### /.test(line)) {
      current = {
        title: line.slice(4).trim(),
        prose: [],
        head: null,
        rows: [],
      };
      out.push(current);
      continue;
    }
    if (!current) {
      // Prose and a table straight under the `## ` heading are one section named for it.
      if (!line.trim()) continue;
      current = { title: h2, prose: [], head: null, rows: [] };
      out.push(current);
    }
    if (line.startsWith("|")) {
      if (isRule(line)) continue;
      if (!current.head) current.head = cells(line);
      else current.rows.push(cells(line));
    } else if (line.trim() && !current.head) current.prose.push(line.trim());
  }
  // A heading's lead prose with no table under it (an intro line) carries no words.
  return out.filter((section) => section.head);
}

const table = ({ head, rows }) =>
  [
    `| ${head.join(" | ")} |`,
    `| ${head.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.join(" | ")} |`),
  ].join("\n");

const copy = importedCopy ?? readFileSync(copyPath, "utf8");
const additions = readFileSync(additionsPath, "utf8");

/** Fail before writing anything when a source lacks what the glossary is built from. */
function invalid(message) {
  console.error(`✗ gen-glossary: ${message}; nothing was written`);
  process.exit(1);
}

let glossary;
let never;
let examples;
let voice;
try {
  glossary = sections(copy, "Glossary");
  // copy.md's own Glossary is checked before anything merges into it (R1 Codex tooling #14): an
  // import whose Glossary lost its tables must fail, not pass on the additions alone.
  if (!glossary.length || glossary.some((s) => !s.rows.length))
    throw new Error("copy.md's Glossary has no word tables");
  const added18 = sections(copy, "Added 18-12 (consistency review)");
  if (!added18.length || added18.some((s) => !s.rows.length))
    throw new Error(
      'copy.md\'s "Added 18-12 (consistency review)" has no word tables',
    );
  const additionRows = sections(additions, "Glossary additions");
  if (!additionRows.length || additionRows.some((s) => !s.rows.length))
    throw new Error('additions.md\'s "Glossary additions" has no word tables');
  for (const added of added18)
    glossary.push({ ...added, title: "Added 18-12" });
  for (const added of additionRows) {
    const into = glossary.find((section) => section.title === added.title);
    if (into) {
      if (into.head.length !== added.head.length)
        throw new Error(
          `gen-glossary: "${added.title}" columns differ from copy.md's`,
        );
      into.rows.push(...added.rows);
    } else glossary.push(added);
  }
  never = sections(additions, "Never list")[0];
  examples = sections(copy, "Copy examples");
  voice = copy
    .split("## Voice")[1]
    ?.split(/\n---\n|\n## /)[0]
    ?.trim();
} catch (error) {
  invalid(error.message.replace(/^gen-glossary: /, ""));
}
if (!glossary.length || glossary.some((s) => !s.rows.length))
  invalid("copy.md's Glossary has no word tables");
if (!never?.rows.length) invalid("additions.md has no Never list table");
if (!examples.length) invalid("copy.md has no Copy examples tables");
if (!voice) invalid('copy.md has no "## Voice" section');

const anchor = (title) =>
  title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
const contents = [
  "Voice",
  "Never list",
  ...glossary.map((s) => s.title),
  ...examples.map((s) => `Examples: ${s.title}`),
];

const raw = `<!-- Generated by gen-glossary from source/copy.md and source/additions.md. Do not edit: change a source and regenerate. -->

# Glossary

One word per concept, on web and phone: the design refresh's copy.md with the later decisions
applied (rows that cite a decision come from source/additions.md). Where this page and a newer
decision disagree, the decision wins and the source is fixed.

## Contents

${contents.map((title) => `- [${title}](#${anchor(title)})`).join("\n")}

## Voice

${voice}

## Never list

${never.prose.join("\n")}

${table(never)}

${glossary
  .map(
    (section) =>
      `## ${section.title}\n\n${section.prose.length ? `${section.prose.join("\n")}\n\n` : ""}${table(section)}`,
  )
  .join("\n\n")}

${examples
  .map((section) => `## Examples: ${section.title}\n\n${table(section)}`)
  .join("\n\n")}
`;

const page = await format(raw, target);

if (check) {
  if (!existsSync(target) || readFileSync(target, "utf8") !== page) {
    console.error(
      "✗ gen-glossary: packages/design/skills/vegastack-words/references/glossary.md is stale; run node tooling/gen-glossary.mjs",
    );
    process.exit(1);
  }
  console.log("✓ gen-glossary: the glossary is current");
} else {
  if (importedCopy !== null) writeFileSync(copyPath, importedCopy);
  writeFileSync(target, page);
  console.log(
    `✓ gen-glossary: ${glossary.reduce((n, s) => n + s.rows.length, 0)} words, ${never.rows.length} never-list entries`,
  );
}
