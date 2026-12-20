// rename — the codemod a consumer runs once per release must move every use of a renamed part and
// touch nothing else: a page's own symbol with an old part's name, a name already taken in the file,
// and the registry copies the pull replaces are the cases that would break an app silently.
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const PKG = join(dirname(fileURLToPath(import.meta.url)), "..");
const { run } = await import(join(PKG, "bin/rename.mjs"));

function project(files) {
  const root = mkdtempSync(join(tmpdir(), "vsd-rename-"));
  const all = {
    "components.json": JSON.stringify({ aliases: { ui: "@/components/ui" } }),
    "tsconfig.json": JSON.stringify({
      compilerOptions: { paths: { "@/*": ["./src/*"] } },
    }),
    ...files,
  };
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

test("moves imports and references of renamed parts, and leaves look-alikes alone", () => {
  const root = project({
    "src/page.tsx": [
      'import { ChatComposer, ChatComposerInput } from "@/components/ui/chat-composer";',
      'import { RecordAsideSection } from "@/components/ui/record-aside";',
      "function RecordDetailsSection() { return null; }",
      "export const Page = () => (",
      "  <ChatComposer><ChatComposerInput /><RecordAsideSection /><RecordDetailsSection /></ChatComposer>",
      ");",
      "",
    ].join("\n"),
    // a page's own ChatRow, not imported from the design system
    "src/who.tsx":
      "type ChatRow = { id: string };\nexport const rows: ChatRow[] = [];\n",
    "src/card.tsx": [
      'import * as React from "react";',
      "const Name = React.lazy(() =>",
      '  import("@/components/ui/agent-name-lazy").then((m) => ({ default: m.LazyAgentName })),',
      ");",
      'import { LazyAgentName } from "@/components/ui/agent-name-lazy";',
      "export const A = ({ a }) => <LazyAgentName agent={a} />;",
      "",
    ].join("\n"),
    // a registry copy: the pull replaces it, the codemod never edits it
    "src/components/ui/thread-message.tsx":
      'import { ChatChip } from "@/components/ui/chat-chip";\n',
    "src/app.css": '[data-slot="chat-composer-box"] { gap: 0 }\n',
  });
  try {
    const report = run({ root, map: "r1" });
    const read = (p) => readFileSync(join(root, p), "utf8");

    const page = read("src/page.tsx");
    assert.match(
      page,
      /import \{ Composer, ComposerInput \} from "@\/components\/ui\/composer";/,
    );
    assert.match(page, /<Composer><ComposerInput \/>/);
    // RecordDetailsSection is taken in this file: the import keeps the file's name
    assert.match(
      page,
      /import \{ RecordDetailsSection as RecordAsideSection \} from "@\/components\/ui\/record-details";/,
    );
    assert.match(page, /<RecordAsideSection \/><RecordDetailsSection \/>/);

    assert.equal(
      read("src/who.tsx"),
      "type ChatRow = { id: string };\nexport const rows: ChatRow[] = [];\n",
    );

    const card = read("src/card.tsx");
    assert.match(
      card,
      /import\("@\/components\/ui\/person-hover-card"\)\.then\(\(m\) => \(\{ default: m\.AgentName \}\)\)/,
    );
    assert.match(card, /<AgentName lazy variant="compact" agent=\{a\} \/>/);

    assert.equal(
      read("src/components/ui/thread-message.tsx"),
      'import { ChatChip } from "@/components/ui/chat-chip";\n',
    );
    assert.equal(
      read("src/app.css"),
      '[data-slot="composer-box"] { gap: 0 }\n',
    );
    // React.lazy's wrapper renders AgentName where the codemod can't see: its props are a hand edit
    assert.equal(report.warnings.length, 1);
    assert.match(report.warnings[0], /needs lazy, variant where it renders/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("--dry-run writes nothing", () => {
  const source =
    'import { StatusIcon } from "@/components/ui/status-icon";\nexport const X = StatusIcon;\n';
  const root = project({ "src/x.ts": source });
  try {
    const report = run({ root, map: "r1", dryRun: true });
    assert.equal(report.results.length, 1);
    assert.equal(readFileSync(join(root, "src/x.ts"), "utf8"), source);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// Codex R1 review (r1-codex-api #5, #7–#12; r1-codex-tooling #1–#5): each case below broke an app
// without a warning.
test("a dynamic import's members follow only that import's own binding", () => {
  const root = project({
    "src/a.ts": [
      'const C = import("@/components/ui/chat-composer").then((m) => m.ChatComposer);',
      "type Local = { ChatComposer: number };",
      "function f(m: Local) { return m.ChatComposer; }",
      "const rows: Local[] = [];",
      "rows.map((m) => m.ChatComposer);",
      'export const label = "@/components/ui/chat-composer";',
      "export { C, f };",
      "",
    ].join("\n"),
  });
  try {
    const report = run({ root, map: "r1" });
    const a = readFileSync(join(root, "src/a.ts"), "utf8");
    assert.match(
      a,
      /import\("@\/components\/ui\/composer"\)\.then\(\(m\) => m\.Composer\)/,
    );
    assert.match(a, /function f\(m: Local\) \{ return m\.ChatComposer; \}/);
    assert.match(a, /rows\.map\(\(m\) => m\.ChatComposer\)/);
    // a string that only looks like a module path is data
    assert.match(a, /label = "@\/components\/ui\/chat-composer"/);
    assert.deepEqual(report.warnings, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an export that moves to another module takes the dynamic import's path with it", () => {
  const root = project({
    "src/a.ts": [
      'export const A = import("@/components/ui/agent-question-form").then((m) => m.AgentQuestionAnswers);',
      'export const B = import("@/components/ui/agent-question-form").then((m) => [m.AgentQuestionAnswers, m.AgentQuestionForm]);',
      'export const C = (await import("@/components/ui/chat-composer")).ChatComposer;',
      'export type P = import("@/components/ui/chat-composer").ChatComposerProps;',
      'export type D = typeof import("@/components/ui/filter-bar-managed").describeFilter;',
      "",
    ].join("\n"),
  });
  try {
    const report = run({ root, map: "r1" });
    const a = readFileSync(join(root, "src/a.ts"), "utf8");
    assert.match(
      a,
      /A = import\("@\/components\/ui\/question-card"\)\.then\(\(m\) => m\.QuestionAnswers\)/,
    );
    // mixed destinations: left as it was, and listed
    assert.match(
      a,
      /B = import\("@\/components\/ui\/agent-question-form"\)\.then\(\(m\) => \[m\.AgentQuestionAnswers, m\.AgentQuestionForm\]\)/,
    );
    assert.match(
      a,
      /\(await import\("@\/components\/ui\/composer"\)\)\.Composer;/,
    );
    assert.match(a, /import\("@\/components\/ui\/composer"\)\.ComposerProps;/);
    assert.match(
      a,
      /typeof import\("@\/components\/ui\/filter-builder"\)\.describeFilter;/,
    );
    assert.equal(report.warnings.length, 1);
    assert.match(report.warnings[0], /different modules/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("JSX props go only where the imported part renders, through every import form", () => {
  const root = project({
    "src/a.tsx": [
      'import { LazyAgentName } from "@/components/ui/agent-name-lazy";',
      'import * as A from "@/components/ui/agent-name-lazy";',
      "export const X = ({ a }) => <LazyAgentName agent={a} />;",
      "export function Y({ LazyAgentName }) { return <LazyAgentName />; }",
      "export const Z = ({ a }) => <A.LazyAgentName agent={a}></A.LazyAgentName>;",
      "export async function W() {",
      '  const { LazyPersonName } = await import("@/components/ui/agent-name-lazy");',
      "  return <LazyPersonName />;",
      "}",
      "",
    ].join("\n"),
  });
  try {
    const report = run({ root, map: "r1" });
    const a = readFileSync(join(root, "src/a.tsx"), "utf8");
    // the shadowing parameter keeps the file's name on the import, and gets no props
    assert.match(
      a,
      /import \{ AgentName as LazyAgentName \} from "@\/components\/ui\/person-hover-card";/,
    );
    assert.match(
      a,
      /X = \(\{ a \}\) => <LazyAgentName lazy variant="compact" agent=\{a\} \/>/,
    );
    assert.match(a, /return <LazyAgentName \/>; \}/);
    assert.match(
      a,
      /import \* as A from "@\/components\/ui\/person-hover-card";/,
    );
    assert.match(
      a,
      /<A\.AgentName lazy variant="compact" agent=\{a\}><\/A\.AgentName>/,
    );
    assert.match(
      a,
      /const \{ PersonName: LazyPersonName \} = await import\("@\/components\/ui\/person-hover-card"\);/,
    );
    assert.match(a, /return <LazyPersonName lazy \/>;/);
    assert.deepEqual(report.warnings, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a barrel's export * keeps the old names, and mocks follow their module", () => {
  const root = project({
    "src/index.ts": 'export * from "@/components/ui/chat-composer";\n',
    "src/a.test.ts": [
      'vi.mock("@/components/ui/chat-composer", () => ({ ChatComposer: vi.fn(), ComposerMic: vi.fn() }));',
      'vi.mock("@/components/ui/chat-work-log", () => ({ WorkLog: vi.fn(), LiveLine: vi.fn() }));',
      "",
    ].join("\n"),
    "src/b.ts":
      'import { WorkLog, LiveLine } from "@/components/ui/chat-work-log";\nexport { WorkLog, LiveLine };\n',
  });
  try {
    const report = run({ root, map: "r1" });
    const read = (p) => readFileSync(join(root, p), "utf8");
    const index = read("src/index.ts");
    assert.match(index, /^export \* from "@\/components\/ui\/composer";$/m);
    assert.match(
      index,
      /export \{[^}]*\bComposer as ChatComposer\b[^}]*\} from "@\/components\/ui\/composer";/,
    );
    const t = read("src/a.test.ts");
    assert.match(
      t,
      /vi\.mock\("@\/components\/ui\/composer", \(\) => \(\{ Composer: vi\.fn\(\), ComposerMic: vi\.fn\(\) \}\)\);/,
    );
    // LiveLine stays on chat-work-log: the mock can't be split mechanically
    assert.match(
      t,
      /vi\.mock\("@\/components\/ui\/chat-work-log", \(\) => \(\{ WorkLog/,
    );
    const b = read("src/b.ts");
    assert.match(b, /import \{ WorkLog \} from "@\/components\/ui\/work-log";/);
    assert.match(
      b,
      /import \{ LiveLine \} from "@\/components\/ui\/chat-work-log";/,
    );
    assert.equal(
      report.warnings.filter((w) => /split the mock/.test(w)).length,
      1,
    );
    assert.equal(
      report.warnings.filter((w) => /LiveLine stays on chat-work-log/.test(w))
        .length,
      1,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// Every mapping lands on an export that exists: a map entry naming a missing export writes an
// import that cannot compile, in every consumer at once.
test("every r1 destination exists in the registry sources", async () => {
  const { createRequire } = await import("node:module");
  const { existsSync, readdirSync: ls } = await import("node:fs");
  const ts = createRequire(join(PKG, "package.json"))("typescript");
  const { compileMap, loadMap, target } = await import(
    join(PKG, "bin/rename.mjs")
  );
  const REG = join(PKG, "../ui/registry");
  const files = new Map();
  const scan = (dir) => {
    for (const e of ls(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) scan(p);
      else if (/\.tsx?$/.test(e.name) && !/\.test\./.test(e.name)) {
        const name = e.name.replace(/\.tsx?$/, "");
        if (!files.has(name)) files.set(name, p);
      }
    }
  };
  scan(join(REG, "ui"));
  const exportsOf = (mod) => {
    const file = files.get(mod);
    if (!file || !existsSync(file)) return null;
    const sf = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    const names = new Set();
    for (const st of sf.statements) {
      if (
        ts.isExportDeclaration(st) &&
        !st.exportClause &&
        st.moduleSpecifier
      ) {
        const from = st.moduleSpecifier.text.replace(
          /^@\/components\/ui\//,
          "",
        );
        for (const n of exportsOf(from) ?? []) names.add(n);
      } else if (
        ts.isExportDeclaration(st) &&
        st.exportClause &&
        ts.isNamedExports(st.exportClause)
      )
        for (const el of st.exportClause.elements) names.add(el.name.text);
      else if (
        ts.canHaveModifiers(st) &&
        ts.getModifiers(st)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
      ) {
        if (ts.isVariableStatement(st))
          for (const d of st.declarationList.declarations)
            names.add(d.name.getText(sf));
        else if (st.name) names.add(st.name.text);
      }
    }
    return names;
  };
  const compiled = compileMap(loadMap("r1").map);
  const problems = [];
  const has = (mod, name, why) => {
    const names = exportsOf(mod);
    if (names && !names.has(name))
      problems.push(`${why}: ${mod} has no export ${name}`);
  };
  for (const [from] of compiled.modules) {
    const names = exportsOf(from);
    if (!names) continue; // a block or a file outside registry/ui
    for (const name of names) {
      const t = target(compiled, from, name);
      if (t) has(t[0], t[1], `${from}#${name}`);
    }
  }
  for (const [key, [m, n]] of compiled.exports) {
    const [fm, fe] = key.split("#");
    has(fm, fe, `${key} (source)`);
    has(m, n, key);
  }
  for (const key of compiled.manual.keys()) {
    const [fm, fe] = key.split("#");
    has(fm, fe, `${key} (manual)`);
  }
  assert.deepEqual(problems, []);
});
