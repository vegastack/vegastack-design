#!/usr/bin/env node
// The vegastack-words glossary (DS-5.7, 20-12-2026). The product's one word list is the design
// refresh's copy.md, which lives in the web repo's plans; the design system keeps a copy of it in
// `packages/design/skills/vegastack-words/source/copy.md`, so it never reads a path in another repo.
// `source/additions.md` holds what the decisions made after copy.md add (each row cites its
// decision) and the Never list the web guard mirrors. This script writes `references/glossary.md`
// (the words) and `references/examples.md` (good and bad strings) from those two files; neither is
// edited by hand. Both are lists, not tables, and leave out where a row came from (a decision, a
// conflict): agents read them, and the padding and the provenance were most of the bytes.
//
//   node tooling/gen-glossary.mjs                 regenerate the glossary from the stored copy
//   node tooling/gen-glossary.mjs --from <path>   refresh source/copy.md from copy.md, then regenerate
//   node tooling/gen-glossary.mjs --check         fail when the glossary is stale (writes nothing)
//
// The new copy is parsed and the whole glossary built in memory first; nothing is written unless
// both are valid, so a bad import never leaves a half-refreshed pair. --check never takes --from.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import prettier from "prettier";

const root = fileURLToPath(new URL("..", import.meta.url));
const skill = join(root, "packages/design/skills/vegastack-words");
const copyPath = join(skill, "source/copy.md");
const additionsPath = join(skill, "source/additions.md");
const target = join(skill, "references/glossary.md");
const examplesTarget = join(skill, "references/examples.md");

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

/** What a source note is made of: a decision, a call, a plan item, copy.md's conflicts. */
const SOURCE_NOTE =
  /(?:see )?(?:copy\.md )?(?:decisions?|conflicts?|call|MANDATE|copy\.md|PL §[\d.]+|P\d+|carried(?: from the earlier list)?)(?: \d+)?(?:(?:,| and) (?:P?\d+|(?:decisions?|conflicts?|call) \d+|copy\.md|PL §[\d.]+|P\d+))*/
    .source;
/** A cell without its source notes, which the reader of the glossary can't look up. */
const plain = (cell) =>
  cell
    .replace(
      new RegExp(
        ` ?\\((?:${SOURCE_NOTE}|none in the sources|today|\\d{2})\\)`,
        "g",
      ),
      "",
    )
    .replace(
      new RegExp(`[;,] (?:approved, )?(?:${SOURCE_NOTE})(?=\\))`, "g"),
      "",
    )
    .trim();

/** A words table as a list: the word, what it is never called, where it applies. */
const wordList = ({ rows }) =>
  rows
    .map(([use, never, where]) =>
      [
        `- ${plain(use)}`,
        plain(never ?? "") && `never: ${plain(never)}`,
        plain(where ?? "") && `where: ${plain(where)}`,
      ]
        .filter(Boolean)
        .join(" — "),
    )
    .join("\n");

/** The Never list: the banned word, what to write, where the ban holds. */
const neverList = ({ rows }) =>
  rows
    .map(
      ([never, use, where]) =>
        `- ${plain(never)} → ${plain(use)}${/^Everywhere/.test(where) ? "" : ` — only: ${plain(where)}`}`,
    )
    .join("\n");

/** An examples table as a list. Its first column is a surface when there are three. */
const exampleList = ({ head, rows }) =>
  rows
    .map((row) => {
      const [surface, good, bad] = head.length === 3 ? row : ["", ...row];
      return `- ${surface ? `${plain(surface)}: ` : ""}${plain(good)}${plain(bad) ? ` — not: ${plain(bad)}` : ""}`;
    })
    .join("\n");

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
    glossary.push({ ...added, title: "Dates, web and phone" });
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
} catch (error) {
  invalid(error.message.replace(/^gen-glossary: /, ""));
}
if (!glossary.length || glossary.some((s) => !s.rows.length))
  invalid("copy.md's Glossary has no word tables");
if (!never?.rows.length) invalid("additions.md has no Never list table");
if (!examples.length) invalid("copy.md has no Copy examples tables");

const HEADER =
  "<!-- Generated by the design system from source/. Do not edit, and read this instead of source/. -->";

const page = await format(
  `${HEADER}

# Glossary

One word per concept, on web and phone. Look a word up: \`grep -i "<word>" glossary.md\`.

## Never list

The web app's copy guard fails on these.

${neverList(never)}

${glossary
  .map(
    (section) =>
      `## ${section.title}\n\n${section.prose.length ? `${section.prose.join("\n")}\n\n` : ""}${wordList(section)}`,
  )
  .join("\n\n")}
`,
  target,
);
const examplesPage = await format(
  `${HEADER}

# Example strings

Illustrations of the templates, not strings to reuse on another surface.

${examples.map((section) => `## ${section.title}\n\n${exampleList(section)}`).join("\n\n")}
`,
  examplesTarget,
);
const pages = [
  [target, page],
  [examplesTarget, examplesPage],
];

if (check) {
  const stale = pages.filter(
    ([path, text]) => !existsSync(path) || readFileSync(path, "utf8") !== text,
  );
  if (stale.length) {
    for (const [path] of stale)
      console.error(
        `✗ gen-glossary: ${relative(root, path)} is stale; run node tooling/gen-glossary.mjs`,
      );
    process.exit(1);
  }
  console.log("✓ gen-glossary: the glossary and its examples are current");
} else {
  if (importedCopy !== null) writeFileSync(copyPath, importedCopy);
  for (const [path, text] of pages) writeFileSync(path, text);
  console.log(
    `✓ gen-glossary: ${glossary.reduce((n, s) => n + s.rows.length, 0)} words, ${never.rows.length} never-list entries`,
  );
}
