#!/usr/bin/env node
// changelog-lint — fail-closed validation of the root CHANGELOG.md:
//   • entry headings: `## [x.y.z] — <Month D, YYYY>` (em dash, friendly date), descending versions
//   • section headings from the FIXED vocabulary only
//   • every commit link's sha exists in this repo (git cat-file)
//   • every /docs (or design.vegastack.com/docs) link resolves to a real content page
// Wired into the docs lint chain; also run by the ds-release skill before releasing.
//
// The last two rules are exported as `proseProblems()` because a changeset body becomes a
// CHANGELOG bullet verbatim: `tooling/changeset-lint.mjs` runs them at PR time so a dead docs link
// or an unknown sha is caught by the author, not by the release-day lint on the assembled file.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import assert from "node:assert/strict";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "CHANGELOG.md");
const CONTENT = join(ROOT, "apps/docs/content");

export const VOCAB = new Set([
  "🧩 New components",
  "🔧 Changed components",
  "🗑 Removed / renamed",
  "🛠 CLI & tooling",
  "📦 npm",
  "📚 Docs",
  "🐛 Fixed",
  "⚠️ Breaking",
]);
const ENTRY_RE =
  /^## \[(\d+\.\d+\.\d+)\] — (January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}$/;

// Anchors and query strings refine the destination; they must not make the underlying page
// disappear from validation.
const docsLinkPattern =
  /\((?:https:\/\/design\.vegastack\.com)?(\/docs\/[a-z0-9\-/]+)(?:[?#][^)\s]+)?\)/g;

/** Every `/docs/...` page path a piece of prose links to, anchors and queries stripped. */
export const docsLinks = (text) =>
  [...text.matchAll(docsLinkPattern)].map((match) => match[1]);

/** Every commit sha a piece of prose links to. */
export const commitShas = (text) =>
  [...text.matchAll(/commit\/([0-9a-f]{7,40})/g)].map((match) => match[1]);

// REACHABILITY, not existence (bugs.md 2026-09-07, root fix deferred to #49 and taken here).
//
// The probe used to be `git cat-file -e <sha>^{commit}`, which asks whether the OBJECT EXISTS in
// the local database. An amended, rebased or squashed commit stays in that database — the reflog
// keeps it alive — long after it stops being reachable from any branch. So a link to an orphaned
// sha passed on the machine that wrote the entry and resolved to nothing on GitHub for everybody
// else: the failure was invisible exactly where it was introduced. That shipped once, in the
// 0.7.0 entry's link to `7ec6372`.
//
// `git merge-base --is-ancestor <sha> HEAD` asks the question the reader's browser will ask: is
// this commit in the history this branch publishes? An orphan is not, so it now fails. A sha that
// is not an object at all also fails, which is the old rule's whole coverage — this is strictly
// stronger, never weaker.
const shaReachable = (sha) => {
  try {
    execSync(`git merge-base --is-ancestor ${sha}^{commit} HEAD`, {
      cwd: ROOT,
      stdio: "ignore",
    });
    return true;
  } catch {
    return false;
  }
};

const docsPageExists = (path) => {
  const rel = path.replace(/^\/docs\//, "");
  return (
    existsSync(join(CONTENT, "docs", `${rel}.mdx`)) ||
    existsSync(join(CONTENT, "docs", rel, "index.mdx"))
  );
};

/**
 * The rules that apply to any CHANGELOG prose, wherever it is written — the assembled file or a
 * pending changeset body destined to become one of its bullets.
 *
 * `skipCommitShas` is for the changeset caller, which BANS commit links outright (a changeset's
 * sha is pre-merge by construction, so reachability is the wrong question there) and would
 * otherwise report the same link twice under two different rules.
 */
export function proseProblems(text, { skipCommitShas = false } = {}) {
  const problems = [];
  if (!skipCommitShas)
    for (const sha of commitShas(text))
      if (!shaReachable(sha))
        problems.push(
          `commit link references a sha that is not in this branch's history: ${sha} ` +
            `(the object may still exist locally after an amend/rebase/squash; GitHub will 404 it)`,
        );
  for (const path of docsLinks(text))
    if (!docsPageExists(path))
      problems.push(`docs link resolves to no content page: ${path}`);
  for (const expr of bareBraces(text))
    problems.push(
      `bare ${expr} outside code: the docs changelog is MDX, so it evaluates as JavaScript and ` +
        `breaks the docs build; wrap it in backticks`,
    );
  for (const tag of bareTags(text))
    problems.push(
      `bare ${tag} outside code: the docs changelog is MDX, so it parses as an unclosed JSX tag ` +
        `and breaks the docs build; wrap it in backticks`,
    );
  return problems;
}

/** `{…}` in prose (outside inline code spans), which MDX would evaluate as an expression. */
export function bareBraces(text) {
  return [...text.replace(/`[^`]*`/g, "").matchAll(/\{[^}\n]*\}/g)].map(
    (m) => m[0],
  );
}

/** Prose with Markdown code spans removed (a run of N backticks closes only on a run of N). */
function withoutCodeSpans(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    if (text[i] === "\\") {
      // An escaped character is literal text, never markup.
      out += " ";
      i += 2;
      continue;
    }
    if (text[i] !== "`") {
      out += text[i++];
      continue;
    }
    let n = 0;
    while (text[i + n] === "`") n++;
    const fence = "`".repeat(n);
    let k = i + n;
    let close = -1;
    while ((k = text.indexOf(fence, k)) !== -1) {
      if (text[k + n] !== "`" && text[k - 1] !== "`") {
        close = k;
        break;
      }
      k += n;
    }
    if (close === -1) {
      // An unmatched run is literal backticks.
      out += fence;
      i += n;
    } else {
      out += " ";
      i = close + n;
    }
  }
  return out;
}

/**
 * Tags that would break MDX in prose (outside code spans and escapes): an opening `<word>` never
 * closed in its own paragraph or list item, or a close that doesn't match the innermost open tag.
 * Balanced, nested HTML such as `<kbd>Esc</kbd>` and self-closing `<br />` pass.
 */
export function bareTags(text) {
  const problems = [];
  // Fenced code blocks are code, not prose: drop them (CommonMark: a closer is the same
  // character, at least as long, nothing after it) before anything reads tags or list markers.
  const kept = [];
  let fence = null;
  for (const line of text.split("\n")) {
    if (!fence) {
      const m = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
      // A backtick fence's info string has no backtick, or the line is inline code instead.
      if (m && !(m[1][0] === "`" && m[2].includes("`"))) fence = m[1];
      else kept.push(line);
    } else if (
      new RegExp(`^ {0,3}\\${fence[0]}{${fence.length},}[ \\t]*$`).test(line)
    )
      fence = null;
  }
  const prose = kept.join("\n");
  const blocks = prose.split(
    /\n\s*\n|\n(?=[ \t]*(?:[-*+]|\d+[.)])[ \t]|[ \t]*#)/,
  );
  for (const block of blocks) {
    const prose = withoutCodeSpans(block);
    const stack = [];
    for (const m of prose.matchAll(
      /<(\/?)([A-Za-z][\w.:-]*)((?:\s+(?:[^<>"'\n]|"[^"\n]*"|'[^'\n]*')*?)?)\s*(\/?)>/g,
    )) {
      const [tag, closing, name, , self] = m;
      if (self) continue;
      if (!closing) stack.push({ name, tag });
      else if (stack.length && stack[stack.length - 1].name === name)
        stack.pop();
      else problems.push(tag);
    }
    problems.push(...stack.map((t) => t.tag));
  }
  return problems;
}

function selfTest() {
  assert.deepEqual(bareTags("```\nexample\n```~~~\n```\n\nthen <date>"), [
    "<date>",
  ]);
  assert.deepEqual(bareTags("```<example>```\n\nthen <date>"), ["<date>"]);
  assert.deepEqual(bareTags('hatched with "Not recorded before <date>".'), [
    "<date>",
  ]);
  assert.deepEqual(
    bareTags("hatched with `Not recorded before <date>`; a → b, 1 < 2 > 0"),
    [],
  );
  assert.deepEqual(bareTags("press <kbd>Esc</kbd> to close"), []);
  assert.deepEqual(bareTags('a <br /> and <img src="x.png" /> and <Foo/>'), []);
  assert.deepEqual(bareTags("<kbd><em>Esc</kbd></em>").length > 0, true);
  assert.deepEqual(bareTags("- one <kbd>\n- two </kbd>").length > 0, true);
  assert.deepEqual(bareTags("1) one <kbd>\n2) two </kbd>").length > 0, true);
  assert.deepEqual(bareTags("-\tone <kbd>\n-\ttwo </kbd>").length > 0, true);
  assert.deepEqual(bareTags('a <img alt="a > b" />'), []);
  assert.deepEqual(
    bareTags("Migrate:\n\n```diff\n- <Old>\n+ <New>\n```\n"),
    [],
  );
  assert.deepEqual(
    bareTags("~~~\ncode\n~~~~\n\nthen <date>\n\n~~~\nmore\n~~~"),
    ["<date>"],
  );
  assert.deepEqual(bareTags("``a `b` <date>`` and \\<date>"), []);
  assert.deepEqual(bareTags("`<date>`` then <date>"), ["<date>", "<date>"]);
  assert.deepEqual(bareBraces('named "Move {label}" now'), ["{label}"]);
  assert.deepEqual(bareBraces("named `Move {label}` and `{ a, b }`"), []);
  assert.deepEqual(
    docsLinks("See [API](/docs/components/button#api-reference)."),
    ["/docs/components/button"],
  );
  assert.deepEqual(
    docsLinks(
      "See [API](https://design.vegastack.com/docs/components/button?tab=api#props).",
    ),
    ["/docs/components/button"],
  );
}

function main() {
  selfTest();
  const lines = readFileSync(SRC, "utf8").split("\n");
  const problems = [];
  const versions = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("## ")) {
      const m = ENTRY_RE.exec(line);
      if (!m)
        problems.push(
          `L${i + 1}: bad entry heading (want "## [x.y.z] — July 19, 2026"): ${line}`,
        );
      else versions.push(m[1]);
    }
    if (line.startsWith("### ")) {
      const name = line.slice(4).trim();
      if (!VOCAB.has(name))
        problems.push(
          `L${i + 1}: section "${name}" not in the fixed vocabulary`,
        );
    }
  }

  // descending semver order
  const num = (v) => v.split(".").map(Number);
  for (let i = 1; i < versions.length; i++) {
    const [a, b] = [num(versions[i - 1]), num(versions[i])];
    const cmp = a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
    if (cmp <= 0)
      problems.push(
        `entries out of order: ${versions[i - 1]} then ${versions[i]} (must be descending)`,
      );
  }
  if (versions.length === 0) problems.push("no version entries found");

  problems.push(...proseProblems(lines.join("\n")));

  if (problems.length) {
    console.error(
      `✗ changelog-lint: ${problems.length} problem(s) in CHANGELOG.md`,
    );
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(
    `✓ changelog-lint: ${versions.length} entr${versions.length === 1 ? "y" : "ies"}, vocabulary/dates/order/shas/links all valid`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
