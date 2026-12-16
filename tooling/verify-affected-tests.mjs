#!/usr/bin/env node

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { ROOT } from "./lib/fs.mjs";

const FILES = {
  package: "package.json",
  planner: "tooling/affected-tests.mjs",
};

function readSources() {
  return Object.fromEntries(
    Object.entries(FILES).map(([key, path]) => [
      key,
      readFileSync(`${ROOT}/${path}`, "utf8"),
    ]),
  );
}

function verify(sources) {
  const pkg = JSON.parse(sources.package);
  assert.match(pkg.scripts?.["check:affected"] ?? "", /affected-tests\.mjs/);
  assert.match(pkg.scripts?.["check:component"] ?? "", /--component/);
  assert.equal(
    pkg.scripts?.["verify:affected"],
    "node tooling/verify.mjs affected",
  );
  assert.equal(
    pkg.scripts?.["test:full"],
    "node tooling/full-browser-suite.mjs",
  );

  assert.match(sources.planner, /export function reverseClosure/);
  assert.match(sources.planner, /collectWorkingTreeChanges/);
  assert.match(sources.planner, /changedContractRecords/);
  assert.match(sources.planner, /changedRegistryRecords/);
  assert.match(sources.planner, /unclassified path:/);
  // A DELETED registry path has no owner left to find, so the classifier must recognise the
  // deletion rather than fail closed on it — otherwise no batch can ever retire a component.
  assert.match(sources.planner, /registry-deletion/);
  assert.match(sources.planner, /change\.status\.startsWith\("D"\)/);
  // ...and a component test file the range DELETED must never reach the vitest command line.
  // vitest resolves no file, exits 0, and the lane is silently empty — the exact fail-open the
  // selector exists to prevent. The presence check plus its `droppedTestFiles` report is the fix.
  assert.match(sources.planner, /deleted in range, not run:/);
  assert.match(
    sources.planner,
    /if \(existsSync\(join\(cwd, file\)\)\) componentTests\.push\(file\);/,
  );
  // Tests exist only for declared invariants (DOC-13); the plan names the affected preview
  // modules so the Sonnet preview pass knows what to capture.
  assert.match(sources.planner, /preview modules \(Sonnet preview pass\):/);
  assert.match(sources.planner, /previewModules: sorted\(previewModules\)/);
}

const sources = readSources();
verify(sources);

if (process.argv.includes("--self-test")) {
  const mutations = [
    [
      "planner drops reverse closure",
      "planner",
      "export function reverseClosure",
      "function droppedReverseClosure",
    ],
    [
      "planner accepts unknown paths",
      "planner",
      "unclassified path:",
      "ignored path:",
    ],
    [
      "planner stops recognising a deletion",
      "planner",
      "registry-deletion",
      "registry-unknown",
    ],
    [
      "planner treats a rename's old path as a deletion",
      "planner",
      'change.status.startsWith("D")',
      'change.status.startsWith("R")',
    ],
    [
      "planner runs a test file the range deleted",
      "planner",
      "if (existsSync(join(cwd, file))) componentTests.push(file);",
      "componentTests.push(file);",
    ],
    [
      "planner stops reporting the tests it dropped",
      "planner",
      "deleted in range, not run:",
      "silently skipped:",
    ],
    [
      "planner stops naming the previews to capture",
      "planner",
      "preview modules (Sonnet preview pass):",
      "previews:",
    ],
    [
      "planner drops the preview modules from the plan",
      "planner",
      "previewModules: sorted(previewModules)",
      "previewModules: []",
    ],
    [
      "manual full command bypasses its runner",
      "package",
      '"test:full": "node tooling/full-browser-suite.mjs"',
      '"test:full": "pnpm -F @vegastack/ui test"',
    ],
  ];
  for (const [name, file, find, replacement] of mutations) {
    const changed = sources[file].replace(find, replacement);
    assert.notEqual(changed, sources[file], `mutation did not apply: ${name}`);
    assert.throws(
      () => verify({ ...sources, [file]: changed }),
      undefined,
      name,
    );
    console.log(`✓ ${name}`);
  }
  console.log(
    `verify-affected-tests --self-test: ${mutations.length}/${mutations.length} mutations rejected`,
  );
} else {
  console.log("verify-affected-tests: affected planner guards intact");
}
