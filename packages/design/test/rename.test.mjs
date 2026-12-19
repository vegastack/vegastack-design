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
    assert.deepEqual(report.warnings, []);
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
