#!/usr/bin/env node

/**
 * Fail-closed reconciliation for packages/ui/component-contracts.json.
 *
 * The contract inventory is tooling metadata, not a consumer API. This verifier deliberately
 * derives the authoritative item classes from registry type + SOURCE PATH, never from the name, so
 * a component whose name begins with `icon-` can never be mistaken for one of the generated
 * `icon-*` mirrors. `icon-button` was the component that made the point; Batch 7a of the shadcn
 * reset retired it, and the path-based classification is what still holds the line.
 *
 *   node tooling/verify-component-contracts.mjs                          # reconcile
 *   node tooling/verify-component-contracts.mjs --write-data-attributes  # resync the extraction
 *   node tooling/verify-component-contracts.mjs --self-test              # NEGATIVE: prove drift fails
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import prettier from "prettier";
import { ensureBuildOutputs } from "./lib/derived-build-outputs.mjs";

import { ROOT as root, relativeToRoot, walk } from "./lib/fs.mjs";
import {
  isGeneratedAnimatedIcon,
  registryFilePaths,
} from "./lib/animated-icon-inventory.mjs";
import { validateAffectedPolicy } from "./affected-tests.mjs";

// This verifier reads the contract-derived BUILD OUTPUTS (the icon gallery and the home catalog)
// and asserts they reconcile with the contract. They are untracked since WP4/R4, so in a fresh
// clone they may not exist yet; generate them first. That also makes THIS the check that catches a
// stale generator — regenerate, then reconcile, rather than comparing a checked-in file.
ensureBuildOutputs({ force: true });
const readJson = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
const registry = readJson("packages/ui/registry.json");
const contractsPath = "packages/ui/component-contracts.json";
const contracts = readJson(contractsPath);
const problems = [];
// `--write-data-attributes` regenerates every component's `dataAttributes` field from source
// and rewrites the contract (prettier-formatted); the default mode verifies the field matches.
// `--write` (alias `--write-data-attributes`) rewrites every field the source already determines:
// dataAttributes, sourceFiles, public symbol names, registry/npm dependencies and wave rosters.
// `pnpm gen` runs it; the check mode then only fails on what a human must decide.
const writeDataAttributes =
  process.argv.includes("--write") ||
  process.argv.includes("--write-data-attributes");

/** The symbol kind a new export gets when `--write` adds it; review it in the diff. */
function inferSymbolKind(name, sourcePaths) {
  const text = sourcePaths
    .filter((path) => /\.tsx?$/.test(path) && existsSync(join(root, path)))
    .map((path) => readFileSync(join(root, path), "utf8"))
    .join("\n");
  const decl = (kw) =>
    new RegExp(`export\\s+(?:declare\\s+)?${kw}\\s+${name}\\b`).test(text);
  if (decl("interface")) return "interface";
  if (decl("type")) return "type";
  if (/^use[A-Z]/.test(name)) return "hook";
  if (/Variants$/.test(name)) return "variant-builder";
  if (/^[A-Z]/.test(name))
    return decl("const") ? "component-constant" : "component";
  if (decl("const")) return "constant";
  return "function";
}

/** Bring a component record's source-derived fields in line with the registry item and source. */
function writeDerivedFields(record, item) {
  const keepOrder = (current, next) => [
    ...(current ?? []).filter((value) => next.includes(value)),
    ...next.filter((value) => !(current ?? []).includes(value)),
  ];
  record.registryDependencies = keepOrder(
    record.registryDependencies,
    item.registryDependencies ?? [],
  );
  record.npmDependencies = keepOrder(
    record.npmDependencies,
    item.dependencies ?? [],
  );
  record.sourceFiles = keepOrder(record.sourceFiles, registryFilePaths(item));
  const names = sourceExports(record.sourceFiles);
  const existing = new Map(
    (record.publicSymbols ?? []).map((s) => [s.name, s]),
  );
  const order = [
    ...(record.publicSymbols ?? [])
      .map((symbol) => symbol.name)
      .filter((name) => names.includes(name)),
  ];
  for (const name of names) if (!order.includes(name)) order.push(name);
  record.publicSymbols = order.map(
    (name) =>
      existing.get(name) ?? {
        name,
        kind: inferSymbolKind(name, record.sourceFiles),
        source:
          record.sourceFiles.find((path) => /\.tsx?$/.test(path)) ??
          record.sourceFiles[0],
        ref: {
          status: "not-applicable",
          rationale:
            "Added by pnpm gen; set a target if this part forwards a ref.",
        },
      },
  );
}

function fail(message) {
  problems.push(message);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

function sorted(values) {
  return [...values].sort((a, b) => a.localeCompare(b));
}

function sameStrings(actual, expected, label) {
  const a = sorted(actual);
  const e = sorted(expected);
  if (JSON.stringify(a) !== JSON.stringify(e)) {
    fail(
      `${label}: expected ${JSON.stringify(e)}, received ${JSON.stringify(a)}`,
    );
  }
}

/**
 * The engine identities a component's dependency list implies.
 *
 * `@shadcn/react` is the one package with more than one sanctioned SUBPATH, so its identity is read
 * from the SOURCE rather than assumed: Batch 6 of the shadcn reset added
 * `@shadcn/react/questionnaire` beside `@shadcn/react/message-scroller`, and a hard-coded
 * `message-scroller` would have quietly mislabelled the new component's engine. Everything else is
 * one package, one identity.
 */
function expectedEnginePackages(dependencies = [], sourceFiles = []) {
  const packages = new Set();
  for (const dependency of dependencies) {
    if (dependency.startsWith("@shadcn/react")) {
      for (const file of sourceFiles) {
        const source = existsSync(join(root, file))
          ? readFileSync(join(root, file), "utf8")
          : "";
        for (const match of source.matchAll(
          /from\s+["']@shadcn\/react\/([a-z-]+)["']/g,
        )) {
          packages.add(`@shadcn/react/${match[1]}`);
        }
      }
    }
    if (dependency.startsWith("react-resizable-panels"))
      packages.add("react-resizable-panels");
    if (dependency.startsWith("recharts")) packages.add("recharts");
    if (dependency === "motion" || dependency.startsWith("motion@"))
      packages.add("motion");
    if (dependency.startsWith("@tiptap/")) packages.add("tiptap");
    if (dependency.startsWith("next-themes")) packages.add("next-themes");
    if (dependency.startsWith("react-day-picker"))
      packages.add("react-day-picker");
    if (dependency.startsWith("marked@")) packages.add("marked");
    // `diff` (jsdiff), the engine behind `diff-view` (MK 2026-09-29).
    if (dependency.startsWith("diff@")) packages.add("diff");
    // `mermaid`, the diagram renderer behind `mermaid-block` (MK 2026-10-14).
    if (dependency.startsWith("mermaid@")) packages.add("mermaid");
    // `uqr`, the QR encoder behind `qr-code` (MK blanket approval 27-10-2026, D19, Regent W2-MTG).
    if (dependency.startsWith("uqr@")) packages.add("uqr");
    // The D1-D4 sanctioned engines (MK, 2026-07-27). `-hitbox` folds into the
    // pragmatic engine identity.
    if (dependency.startsWith("@tanstack/react-table"))
      packages.add("@tanstack/react-table");
    if (dependency.startsWith("@tanstack/react-virtual"))
      packages.add("@tanstack/react-virtual");
    if (dependency.startsWith("@atlaskit/pragmatic-drag-and-drop"))
      packages.add("@atlaskit/pragmatic-drag-and-drop");
    if (dependency.startsWith("react-dropzone")) packages.add("react-dropzone");
    // Pre-approved with upstream's whole dependency set (DOC-7, MK 2026-09-18) and adopted by the
    // shadcn reset: `input-otp` in Batch 3 and `cmdk` in Batch 4. `sonner` was adopted with them
    // and retired on 2026-09-22 (OVL-10): Toast is the one notification engine, so the package is
    // gone from the tree and needs no engine identity here.
    if (dependency.startsWith("input-otp")) packages.add("input-otp");
    if (dependency.startsWith("cmdk")) packages.add("cmdk");
    // Batch 5: `carousel` is new here, and `embla-carousel-react` is its slide engine.
    if (dependency.startsWith("embla-carousel-react"))
      packages.add("embla-carousel-react");
  }
  return sorted(packages);
}

function extractExports(source) {
  // Public examples in JSDoc often contain `export default function ...`; strip comments so the
  // lexical extractor only sees module declarations. Generated icon files keep their real export.
  // Line comments are removed first because an alias example such as `@/components/ui/*` inside
  // one would otherwise look like the start of a block comment and swallow the next declaration.
  source = source.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
  const names = new Set();
  const direct =
    /\bexport\s+(?:default\s+)?(?:declare\s+)?(?:async\s+)?(?:function|class|const|let|var|interface|type|enum)\s+([A-Za-z_$][\w$]*)/g;
  for (const match of source.matchAll(direct)) names.add(match[1]);
  const lists = /\bexport\s+(?:type\s+)?{([^}]+)}/gs;
  for (const match of source.matchAll(lists)) {
    for (const entry of match[1].split(",")) {
      const clean = entry.replace(/\/\*[\s\S]*?\*\//g, "").trim();
      if (!clean) continue;
      const pieces = clean.replace(/^type\s+/, "").split(/\s+as\s+/);
      const exported = (pieces[1] ?? pieces[0]).trim();
      if (/^[A-Za-z_$][\w$]*$/.test(exported)) names.add(exported);
    }
  }
  return sorted(names);
}

function sourceExports(paths) {
  const names = new Set();
  for (const path of paths.filter((candidate) => /\.tsx?$/.test(candidate))) {
    const absolute = join(root, path);
    if (!existsSync(absolute)) continue;
    for (const name of extractExports(readFileSync(absolute, "utf8")))
      names.add(name);
  }
  return sorted(names);
}

/* ── `dataAttributes` — the `data-*` attributes and CSS custom properties each exported part renders
 *
 * Extracted from the canonical source through the TypeScript AST, never hand-typed: for every
 * exported function component the walk collects the JSX attributes named `data-*` in that
 * function's own body (a literal string value is listed; an expression value — `data-size={size}`,
 * a conditional, `dataSlot ?? "button"` — records the literal branches it can see and otherwise
 * `values: []`, meaning "mirrors a prop or state"), plus the `--*` keys of object-literal `style`
 * props. Attributes rendered by an unexported helper the part composes are attributed to the
 * helper, not the part — the contract records what a part's own function paints.
 *
 * The docs generate the Anatomy `data-slot` names and the API Reference "data attributes" table
 * from this field (`apps/docs/lib/generated-sections.ts`, `components/api-table.tsx`); this
 * verifier fails when the field drifts from the source, and `--write-data-attributes` resyncs it.
 */
function literalStrings(node) {
  if (!node) return [];
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return [node.text];
  }
  if (ts.isParenthesizedExpression(node))
    return literalStrings(node.expression);
  if (ts.isConditionalExpression(node)) {
    return [
      ...literalStrings(node.whenTrue),
      ...literalStrings(node.whenFalse),
    ];
  }
  if (
    ts.isBinaryExpression(node) &&
    (node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken ||
      node.operatorToken.kind === ts.SyntaxKind.BarBarToken)
  ) {
    return [...literalStrings(node.left), ...literalStrings(node.right)];
  }
  return [];
}

function collectDataAttributes(fn, sourceFile, into) {
  const visit = (node) => {
    // Nested function components are their own parts (or private helpers); do not descend.
    if (
      node !== fn &&
      (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node))
    ) {
      return;
    }
    if (ts.isJsxAttribute(node)) {
      const name = node.name.getText(sourceFile);
      if (name.startsWith("data-")) {
        const entry = into.attributes.get(name) ?? new Set();
        into.attributes.set(name, entry);
        if (node.initializer) {
          const values = ts.isJsxExpression(node.initializer)
            ? literalStrings(node.initializer.expression)
            : literalStrings(node.initializer);
          for (const value of values) entry.add(value);
        }
      }
      if (
        name === "style" &&
        node.initializer &&
        ts.isJsxExpression(node.initializer)
      ) {
        let expression = node.initializer.expression;
        while (
          expression &&
          (ts.isAsExpression(expression) ||
            ts.isParenthesizedExpression(expression))
        ) {
          expression = expression.expression;
        }
        if (expression && ts.isObjectLiteralExpression(expression)) {
          for (const property of expression.properties) {
            if (!ts.isPropertyAssignment(property)) continue;
            const key = property.name;
            const text = ts.isComputedPropertyName(key)
              ? literalStrings(key.expression)[0]
              : ts.isStringLiteral(key)
                ? key.text
                : undefined;
            if (text?.startsWith("--")) into.cssVariables.add(text);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(fn);
}

function computeDataAttributes(record) {
  const result = {};
  for (const path of record.sourceFiles.filter((candidate) =>
    /\.tsx$/.test(candidate),
  )) {
    const absolute = join(root, path);
    if (!existsSync(absolute)) continue;
    const sourceFile = ts.createSourceFile(
      path,
      readFileSync(absolute, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    for (const statement of sourceFile.statements) {
      if (
        !ts.isFunctionDeclaration(statement) ||
        !statement.name ||
        !statement.body
      ) {
        continue;
      }
      const name = statement.name.text;
      const isPart = (record.publicSymbols ?? []).some(
        (symbol) => symbol.name === name && symbol.kind === "component",
      );
      if (!isPart) continue;
      const found = { attributes: new Map(), cssVariables: new Set() };
      collectDataAttributes(statement, sourceFile, found);
      if (found.attributes.size === 0 && found.cssVariables.size === 0)
        continue;
      result[name] = {
        attributes: [...found.attributes.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([attribute, values]) => ({
            name: attribute,
            values: sorted(values),
          })),
        cssVariables: sorted(found.cssVariables),
      };
    }
  }
  return result;
}

/**
 * The `dataAttributes` drift comparison, as one function so `--self-test` can prove it REJECTS a
 * drifted record. The reconciliation below calls it; nothing else compares the two.
 */
function dataAttributesProblem(record, expected) {
  if (
    JSON.stringify(record.dataAttributes ?? null) === JSON.stringify(expected)
  ) {
    return null;
  }
  return `component ${record.name}: dataAttributes is stale — run node tooling/verify-component-contracts.mjs --write-data-attributes`;
}

/**
 * `--self-test` — the NEGATIVE proof for the extraction gate.
 *
 * The reconciliation's own green run only shows that the contract currently matches the source.
 * It says nothing about whether a mismatch would be CAUGHT, and a gate never observed failing is
 * an assumption (AGENTS.md § Verification). So this drifts a real component record in
 * memory — four ways, each a distinct shape of rot — and requires every one to be rejected, then
 * requires the pristine record to pass.
 *
 *   node tooling/verify-component-contracts.mjs --self-test
 */
function selfTest() {
  const components = contracts.components ?? [];
  const subject = components.find(
    (record) =>
      Object.keys(computeDataAttributes(record)).length > 0 &&
      Object.values(computeDataAttributes(record)).some(
        (part) => part.attributes.length > 0,
      ),
  );
  if (!subject) {
    console.error(
      "✗ verify-component-contracts self-test: no component record yields extractable dataAttributes — the extractor is not being exercised",
    );
    process.exit(1);
  }
  const expected = computeDataAttributes(subject);
  const part = Object.keys(expected).find(
    (name) => expected[name].attributes.length > 0,
  );

  const clone = () => JSON.parse(JSON.stringify(expected));
  const drifts = [
    [
      "an attribute the source no longer renders",
      (data) => {
        data[part].attributes.push({ name: "data-gone", values: [] });
      },
    ],
    [
      "an attribute the source renders and the contract dropped",
      (data) => {
        data[part].attributes.shift();
      },
    ],
    [
      "a changed literal value",
      (data) => {
        data[part].attributes[0].values = ["not-what-the-source-says"];
      },
    ],
    [
      "a whole part the source no longer exports",
      (data) => {
        data.PartThatDoesNotExist = { attributes: [], cssVariables: [] };
      },
    ],
  ];

  for (const [label, drift] of drifts) {
    const data = clone();
    drift(data);
    const problem = dataAttributesProblem(
      { name: subject.name, dataAttributes: data },
      expected,
    );
    if (!problem) {
      console.error(
        `✗ verify-component-contracts self-test: "${label}" was NOT rejected`,
      );
      process.exit(1);
    }
  }

  if (
    dataAttributesProblem(
      { name: subject.name, dataAttributes: null },
      expected,
    ) === null
  ) {
    console.error(
      "✗ verify-component-contracts self-test: a MISSING dataAttributes field was not rejected",
    );
    process.exit(1);
  }

  if (
    dataAttributesProblem(
      { name: subject.name, dataAttributes: expected },
      expected,
    ) !== null
  ) {
    console.error(
      "✗ verify-component-contracts self-test: the pristine record was rejected",
    );
    process.exit(1);
  }

  const testless = { name: "x" };
  const declared = {
    name: "x",
    invariants: ["An async confirm runs once per press"],
    testFiles: [subject.sourceFiles[0]],
  };
  const invariantDrifts = [
    [
      "testFiles with no invariants",
      { name: "x", testFiles: declared.testFiles },
    ],
    [
      "invariants with no testFiles",
      { name: "x", invariants: declared.invariants },
    ],
    ["an empty invariants list", { ...declared, invariants: [] }],
    ["a blank invariant", { ...declared, invariants: [" "] }],
    [
      "a missing test file",
      { ...declared, testFiles: ["packages/ui/registry/ui/gone.test.tsx"] },
    ],
  ];
  for (const [label, record] of invariantDrifts) {
    if (invariantTestProblems(record, "x").length === 0) {
      console.error(
        `✗ verify-component-contracts self-test: "${label}" was NOT rejected`,
      );
      process.exit(1);
    }
  }
  if (
    invariantTestProblems(testless, "x").length !== 0 ||
    invariantTestProblems(declared, "x").length !== 0
  ) {
    console.error(
      "✗ verify-component-contracts self-test: a test-less record or a declared invariant with its test was rejected",
    );
    process.exit(1);
  }
  console.log(
    `✓ verify-component-contracts self-test: ${invariantDrifts.length} invariant-test shapes rejected (DOC-13); a test-less record and a declared invariant accepted`,
  );
  console.log(
    `✓ verify-component-contracts self-test: dataAttributes drift on \`${subject.name}.${part}\` rejected in five shapes (added, dropped, changed value, phantom part, missing field); the extracted record accepted`,
  );
  process.exit(0);
}

if (process.argv.includes("--self-test")) selfTest();

/**
 * Tests hold invariants only (DOC-13, Regent operator 2026-12-15). A record needs no test: its
 * source, docs page, nav entry and preview module are required, and the preview is what the Sonnet
 * preview pass captures. A record that declares `invariants` (short strings naming the behaviour
 * each test holds) must list the `testFiles` that hold them, and they must exist; a record with
 * `testFiles` must say which invariants they hold.
 */
function invariantTestProblems(record, label) {
  const problems = [];
  const { invariants, testFiles } = record;
  if (invariants === undefined && testFiles === undefined) return problems;
  if (
    !Array.isArray(invariants) ||
    invariants.length === 0 ||
    !invariants.every(
      (line) => typeof line === "string" && line.trim().length > 0,
    )
  )
    problems.push(
      `${label}: testFiles need a non-empty invariants list naming the behaviour they hold (DOC-13); a test with no invariant is deleted, not kept`,
    );
  if (!Array.isArray(testFiles) || testFiles.length === 0)
    problems.push(
      `${label}: invariants are declared but no testFiles hold them (DOC-13)`,
    );
  for (const path of Array.isArray(testFiles) ? testFiles : [])
    if (!existsSync(join(root, path)))
      problems.push(`${label}: test file is missing: ${path}`);
  return problems;
}

function validateRichRecord(record, item, label) {
  assert(
    record && typeof record === "object",
    `${label}: record must be an object`,
  );
  if (!record || typeof record !== "object") return;
  if (writeDataAttributes && item) writeDerivedFields(record, item);
  assert(
    record.registryType === item.type,
    `${label}: registryType must be ${item.type}`,
  );
  assert(
    typeof record.family === "string" && record.family.length > 0,
    `${label}: missing family`,
  );
  assert(
    typeof record.wave === "string" && record.wave.length > 0,
    `${label}: missing wave`,
  );
  sameStrings(
    record.sourceFiles ?? [],
    registryFilePaths(item),
    `${label} sourceFiles`,
  );
  for (const path of record.sourceFiles ?? []) {
    assert(
      existsSync(join(root, path)),
      `${label}: source file is missing: ${path}`,
    );
  }

  assert(
    Array.isArray(record.publicSymbols) && record.publicSymbols.length > 0,
    `${label}: publicSymbols must be non-empty`,
  );
  sameStrings(
    (record.publicSymbols ?? []).map((symbol) => symbol.name),
    sourceExports(record.sourceFiles ?? []),
    `${label} public symbols`,
  );
  for (const symbol of record.publicSymbols ?? []) {
    assert(
      typeof symbol.kind === "string" && symbol.kind.length > 0,
      `${label}/${symbol.name}: missing symbol kind`,
    );
    assert(
      symbol.ref && typeof symbol.ref.status === "string",
      `${label}/${symbol.name}: missing ref status`,
    );
    assert(
      typeof symbol.ref?.target === "string" ||
        typeof symbol.ref?.rationale === "string",
      `${label}/${symbol.name}: ref needs a target or rationale`,
    );
  }

  for (const dimension of ["variants", "sizes"]) {
    const value = record[dimension];
    assert(
      value && typeof value.status === "string",
      `${label}: missing ${dimension} status`,
    );
    assert(
      Array.isArray(value?.dimensions),
      `${label}: ${dimension}.dimensions must be an array`,
    );
    assert(
      (value?.dimensions?.length ?? 0) > 0 ||
        typeof value?.rationale === "string",
      `${label}: empty ${dimension} needs a rationale`,
    );
  }

  for (const stateKind of ["behavior", "accessibility", "visual"]) {
    const state = record.states?.[stateKind];
    assert(
      state && typeof state.status === "string",
      `${label}: missing states.${stateKind}.status`,
    );
    assert(
      Array.isArray(state?.values) && state.values.length > 0,
      `${label}: states.${stateKind}.values must be non-empty`,
    );
    assert(
      typeof state?.evidence === "string",
      `${label}: states.${stateKind} needs evidence`,
    );
  }
  assert(
    record.responsive && typeof record.responsive.status === "string",
    `${label}: missing responsive status`,
  );
  assert(
    Array.isArray(record.responsive?.risks),
    `${label}: responsive.risks must be an array`,
  );
  assert(
    typeof record.responsive?.rationale === "string",
    `${label}: responsive needs a rationale`,
  );
  assert(
    record.motion && typeof record.motion.status === "string",
    `${label}: missing motion status`,
  );
  assert(
    Array.isArray(record.motion?.mechanisms),
    `${label}: motion.mechanisms must be an array`,
  );
  assert(
    typeof record.motion?.reducedMotion?.status === "string",
    `${label}: missing reduced-motion status`,
  );
  assert(
    typeof record.motion?.reducedMotion?.rationale === "string",
    `${label}: reduced motion needs a rationale`,
  );
  assert(Array.isArray(record.engines), `${label}: engines must be an array`);
  sameStrings(
    (record.engines ?? []).map((engine) => engine.package),
    expectedEnginePackages(item.dependencies, record.sourceFiles),
    `${label} engines`,
  );
  for (const engine of record.engines ?? []) {
    assert(
      typeof engine.role === "string" && engine.role.length > 0,
      `${label}/${engine.package}: engine role is required`,
    );
  }
  assert(
    typeof record.docsSlug === "string" && record.docsSlug.startsWith("/"),
    `${label}: invalid docsSlug`,
  );
  sameStrings(
    record.registryDependencies ?? [],
    item.registryDependencies ?? [],
    `${label} registryDependencies`,
  );
  sameStrings(
    record.npmDependencies ?? [],
    item.dependencies ?? [],
    `${label} npmDependencies`,
  );

  for (const problem of invariantTestProblems(record, label))
    assert(false, problem);
  assert(
    record.coverage && typeof record.coverage === "object",
    `${label}: missing coverage model`,
  );
}

assert(contracts.schemaVersion === 1, "schemaVersion must be 1");
assert(
  contracts.kind === "vegastack-component-contract-inventory",
  "unexpected inventory kind",
);

// Wave membership is DERIVED from each record's `wave` field (30-10-2026). The rosters used to be
// typed three times — here, in the contract's `expectedWaveMembers`, and its `expectedWaveCounts` —
// so adding a component meant editing the gate. `pnpm gen` (`--write`) rewrites the contract's copy.
const WAVE_NAMES = [
  "Core controls",
  "Forms/editing",
  "Navigation/layout",
  "Overlays",
  "Data display",
  "Content/marketing",
  "AI/chat",
  // Not a browse group: components other components install, with no page of their own. See
  // `isSharedGuideOnly` below — every member of this wave must carry that whole shape.
  "Shared internals",
];
/** Names in `wave`, keeping the contract's existing order (it is the display order) and appending new ones. */
const membersOf = (records, wave) => {
  const names = (records ?? [])
    .filter((record) => record.wave === wave)
    .map((record) => record.name);
  const current = contracts.expectedWaveMembers?.[wave];
  const kept = Array.isArray(current)
    ? current.filter((name) => names.includes(name))
    : [];
  return [...kept, ...names.filter((name) => !kept.includes(name))];
};
const expectedComponentWaveMembers = Object.fromEntries(
  WAVE_NAMES.map((wave) => [wave, membersOf(contracts.components, wave)]),
);
const expectedWaves = Object.fromEntries(
  WAVE_NAMES.map((wave) => [wave, expectedComponentWaveMembers[wave].length]),
);
const derivedHookMembers = membersOf(contracts.hooks, "Hooks");
const derivedBlockMembers = membersOf(contracts.blocks, "Block");
if (writeDataAttributes) {
  contracts.expectedWaveMembers = {
    ...contracts.expectedWaveMembers,
    ...expectedComponentWaveMembers,
    Hooks: derivedHookMembers,
    Block: derivedBlockMembers,
  };
  contracts.expectedWaveCounts = {
    ...contracts.expectedWaveCounts,
    ...expectedWaves,
    Hooks: derivedHookMembers.length,
    Block: derivedBlockMembers.length,
  };
}
// The homepage renames three waves for display. The map is the only hand-maintained coupling
// between the contract's wave keys and `home-component-catalog.generated.ts`; an unmapped wave is a
// hard failure rather than a silent skip.
// A wave with NO entry here is not a homepage group at all (`Shared internals`); a wave that is a
// group but is unmapped is still a hard failure, because `homeWaves` below reads this map.
const HOME_WAVE_TITLES = {
  "Core controls": "Core controls",
  "Forms/editing": "Forms & editing",
  "Navigation/layout": "Navigation & layout",
  Overlays: "Overlays",
  "Data display": "Data display",
  "Content/marketing": "Content & marketing",
  "AI/chat": "AI & chat",
};
/** The waves the homepage catalog groups by — every wave that has a display title. */
const homeWaves = Object.keys(expectedWaves).filter(
  (wave) => HOME_WAVE_TITLES[wave] !== undefined,
);

for (const [wave, count] of Object.entries(expectedWaves)) {
  assert(
    contracts.expectedWaveCounts?.[wave] === count,
    `expectedWaveCounts[${wave}] must be ${count} (run pnpm gen)`,
  );
  sameStrings(
    contracts.expectedWaveMembers?.[wave] ?? [],
    expectedComponentWaveMembers[wave],
    `expectedWaveMembers[${wave}] (run pnpm gen)`,
  );
}

assert(Array.isArray(registry.items), "registry.items must be an array");
const registryNames = registry.items.map((item) => item.name);
assert(
  new Set(registryNames).size === registryNames.length,
  "registry item names must be unique",
);
const registryByName = new Map(registry.items.map((item) => [item.name, item]));

const registryIcons = registry.items.filter(isGeneratedAnimatedIcon);
const registryComponents = registry.items.filter(
  (item) => item.type === "registry:ui" && !isGeneratedAnimatedIcon(item),
);
const registryHooks = registry.items.filter(
  (item) => item.type === "registry:hook",
);
const registryBlocks = registry.items.filter(
  (item) => item.type === "registry:block",
);
// Batch 8 of the shadcn reset (2026-09-18) split the block partition in two. 68 of the 100 blocks
// are the ported chart cards: one shape over `card` + `chart` + recharts, documented as seven
// family galleries and modeled by a shared contract plus a compact member list, exactly as the 467
// generated icon mirrors are. The split is read off the CONTRACT's member list rather than the
// name, so a chart block that leaves `chartBlocks.members` immediately fails the page-block arm
// (it becomes an unmodeled `registry:block`) instead of being silently reclassified by a prefix.
const chartBlockNames = new Set(
  (contracts.chartBlocks?.members ?? []).map((member) => member.name),
);
const registryChartBlocks = registryBlocks.filter((item) =>
  chartBlockNames.has(item.name),
);
const registryPageBlocks = registryBlocks.filter(
  (item) => !chartBlockNames.has(item.name),
);
// `registry:lib` — a pure data/helper module with no React in it, installed under the consumer's
// `lib` alias. It renders nothing, so it carries no docs page, preview, VRT route or wave.
const registryLibs = registry.items.filter(
  (item) => item.type === "registry:lib",
);

// ── the inventory counts, DERIVED ───────────────────────────────────────────────────────────────
//
// These were five hardcoded literals, so adding a component meant editing a gate script — and a
// literal that has to be edited by hand is a literal that can be edited WRONG. O1 (#66) found
// `components: 111` committed against `totalRegistryItems: 559` on a tree whose real partition was
// 112 + 439 + 7 + 1; the arithmetic did not close, and nothing noticed, because each number was
// only ever compared against a copy of itself.
//
// `packages/ui/registry.json` is the machine authority for inventory (AGENTS.md § Truth hierarchy,
// rank 2), so the counts are read off its partition and every consumer below is reconciled against
// THAT. The gate still fails closed in both directions — the contract file, the generated home
// catalog, the icon gallery, the animated-icon manifest and § Numbers must all agree with the
// registry — but it no longer holds an opinion of its own that can drift away from it.
const expected = {
  totalRegistryItems: registry.items.length,
  components: registryComponents.length,
  animatedIcons: registryIcons.length,
  hooks: registryHooks.length,
  blocks: registryPageBlocks.length,
  chartBlocks: registryChartBlocks.length,
  libs: registryLibs.length,
};

// The partition must be exhaustive: an item that is none of the five kinds would otherwise be
// counted in the total and in nothing else, which is the shape of O1's defect. `registry:lib`
// arrived on main while this change was in flight and is exactly the event this assertion is for.
assert(
  expected.components +
    expected.animatedIcons +
    expected.hooks +
    expected.blocks +
    expected.chartBlocks +
    expected.libs ===
    expected.totalRegistryItems,
  `registry.json partition does not close: ${expected.components} components + ` +
    `${expected.animatedIcons} animated icons + ${expected.hooks} hooks + ${expected.blocks} ` +
    `blocks + ${expected.chartBlocks} chart blocks + ${expected.libs} libs = ${expected.components + expected.animatedIcons + expected.hooks + expected.blocks + expected.chartBlocks + expected.libs}, ` +
    `but the registry holds ${expected.totalRegistryItems} items. Some item is of a kind this ` +
    `gate does not model.`,
);

// `component-contracts.json` is the OTHER authority (inventory membership); it must agree with the
// registry item for item. This is the assertion that corrupting registry.json's item list trips.
for (const [key, value] of Object.entries(expected)) {
  assert(
    contracts.expectedCounts?.[key] === value,
    `expectedCounts.${key} is ${contracts.expectedCounts?.[key]} but packages/ui/registry.json ` +
      `holds ${value}. NOTHING GENERATES expectedCounts — \`pnpm design:derived\` only reads it. ` +
      `Set "expectedCounts": { "${key}": ${value} } by hand in ${contractsPath}; if the registry ` +
      `itself is wrong, fix it there instead and re-run.`,
  );
}
const components = contracts.components ?? [];

/**
 * A SHARED-GUIDE-ONLY component: a real `registry:ui` item that other components install as a
 * dependency, with no consumer-facing page of its own — the way `drag-item` is
 * handled, but for a `.tsx` that ships React parts. `data-table-parts` is the first (MK,
 * 2026-09-18): `data-grid` and `data-list` both import it, so it cannot be retired without
 * duplicating it, and it is not something a consumer picks off a list.
 *
 * The shape is asserted below rather than assumed, so the exemption cannot be half-declared: a
 * record either carries the whole shared-guide-only shape or it is navigated like every other
 * component. That is what keeps this from becoming a way to hide a page that should exist.
 */
const isSharedGuideOnly = (record) => record.coverage?.navigation === "exempt";
for (const record of components.filter(isSharedGuideOnly)) {
  assert(
    record.coverage?.docs === "shared-guide-only",
    `${record.name}: a navigation-exempt component must declare coverage.docs "shared-guide-only"`,
  );
  for (const key of ["preview", "vrt"]) {
    assert(
      record.coverage?.[key] === "exempt",
      `${record.name}: a navigation-exempt component must declare coverage.${key} "exempt"`,
    );
  }
  assert(
    !record.docsSlug?.startsWith("/docs/components/"),
    `${record.name}: a navigation-exempt component must point docsSlug at the shared guide`,
  );
  assert(
    record.previewModule === undefined,
    `${record.name}: a navigation-exempt component must declare no previewModule`,
  );
}
const navigatedComponents = components.filter(
  (record) => !isSharedGuideOnly(record),
);

const icons = contracts.animatedIcons?.members ?? [];
const hooks = contracts.hooks ?? [];
const blocks = contracts.blocks ?? [];
const chartBlocks = contracts.chartBlocks?.members ?? [];
const libs = contracts.libs ?? [];
assert(
  components.length === expected.components,
  `contracts.components must contain ${expected.components} records`,
);
assert(
  icons.length === expected.animatedIcons,
  `animatedIcons.members must contain ${expected.animatedIcons} records`,
);
assert(
  hooks.length === expected.hooks,
  `contracts.hooks must contain ${expected.hooks} records`,
);
assert(
  blocks.length === expected.blocks,
  `contracts.blocks must contain ${expected.blocks} record`,
);
assert(
  chartBlocks.length === expected.chartBlocks,
  `chartBlocks.members must contain ${expected.chartBlocks} records`,
);
assert(
  libs.length === expected.libs,
  `contracts.libs must contain ${expected.libs} record`,
);

const modeled = [
  ...components,
  ...icons,
  ...hooks,
  ...blocks,
  ...chartBlocks,
  ...libs,
];
const modeledNames = modeled.map((record) => record.name);
assert(
  modeledNames.length === expected.totalRegistryItems,
  `modeled total must be ${expected.totalRegistryItems}`,
);
assert(
  new Set(modeledNames).size === modeledNames.length,
  "every modeled item name must be globally unique",
);
sameStrings(modeledNames, registryNames, "modeled/registry item names");
for (const problem of validateAffectedPolicy(contracts, { cwd: root }))
  fail(`affectedTestPolicy: ${problem}`);

// Affected-test ownership is part of the same component authority, not a second hand-maintained
// graph. Every cross-cutting browser file must appear exactly once, every owner must be a modeled
// registry item, and every declared group must be one the selector understands. Without the
// filesystem reconciliation a newly added browser suite would be silently absent from targeted CI.
const affectedPolicy = contracts.affectedTestPolicy;
assert(
  affectedPolicy && typeof affectedPolicy === "object",
  "affectedTestPolicy is required",
);
assert(
  ["geometryTestFile", "geometryCanaries", "geometryUnswept"].every(
    (key) => !(key in (affectedPolicy ?? {})),
  ),
  "affectedTestPolicy: the geometry suite is retired (DOC-13); the preview modules are captured by the Sonnet preview pass",
);
assert(
  Array.isArray(affectedPolicy?.crossCuttingTests),
  "affectedTestPolicy.crossCuttingTests must be an array",
);
const crossCuttingBrowserFiles = readdirSync(join(root, "packages/ui/test"))
  .filter((name) => name.endsWith(".browser.test.tsx"))
  .map((name) => `packages/ui/test/${name}`);
sameStrings(
  (affectedPolicy?.crossCuttingTests ?? []).map((entry) => entry.file),
  crossCuttingBrowserFiles,
  "affected cross-cutting browser inventory",
);
const knownAffectedGroups = new Set(["tokens", "shared-runtime"]);
for (const entry of affectedPolicy?.crossCuttingTests ?? []) {
  assert(
    typeof entry.file === "string" && existsSync(join(root, entry.file)),
    `affected test entry points at a missing file: ${entry.file}`,
  );
  assert(
    Array.isArray(entry.owners),
    `${entry.file}: affected test owners must be an array`,
  );
  for (const owner of entry.owners ?? []) {
    assert(
      modeledNames.includes(owner),
      `${entry.file}: affected test owner ${owner} is not a modeled registry item`,
    );
  }
  assert(
    Array.isArray(entry.globalInputGroups),
    `${entry.file}: globalInputGroups must be an array`,
  );
  for (const group of entry.globalInputGroups ?? []) {
    assert(
      knownAffectedGroups.has(group),
      `${entry.file}: unknown affected-test input group ${group}`,
    );
  }
}

/**
 * DS-2.19: a part's built-in English strings, `copy: { camelCaseKey: "Default string" }`. The phone
 * contract carries them (DsPart.copy) so a twin says the same words. Each default must be one of the
 * part's own string literals or JSX texts (read with TypeScript, so comments and JSDoc `@default`s
 * don't count), so the map can't drift from what renders: change the part and its entry together.
 */
function renderedStrings(path) {
  const source = readFileSync(join(root, path), "utf8");
  const file = ts.createSourceFile(
    path,
    source,
    ts.ScriptTarget.Latest,
    true,
    path.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const strings = new Set();
  const visit = (node) => {
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    )
      strings.add(node.text.replace(/\s+/g, " ").trim());
    ts.forEachChild(node, visit);
  };
  visit(file);
  return strings;
}
function copyProblems(record) {
  if (record.copy === undefined) return [];
  const label = `component ${record.name}`;
  const { copy } = record;
  if (
    !copy ||
    typeof copy !== "object" ||
    Array.isArray(copy) ||
    !Object.keys(copy).length
  )
    return [`${label}: copy must be a non-empty { key: "Default string" } map`];
  const rendered = new Set(
    record.sourceFiles
      .filter((path) => /\.tsx?$/.test(path) && existsSync(join(root, path)))
      .flatMap((path) => [...renderedStrings(path)]),
  );
  const problems = [];
  for (const [key, value] of Object.entries(copy)) {
    if (!/^[a-z][A-Za-z0-9]*$/.test(key))
      problems.push(`${label}: copy key "${key}" must be camelCase`);
    if (typeof value !== "string" || !value.trim() || value.trim() !== value) {
      problems.push(
        `${label}: copy.${key} must be a non-empty, trimmed string`,
      );
      continue;
    }
    if (!rendered.has(value))
      problems.push(
        `${label}: copy.${key} ${JSON.stringify(value)} is not in its source files (a string literal or JSX text); change the part and its copy entry together`,
      );
  }
  return problems;
}

const waveCounts = Object.fromEntries(
  Object.keys(expectedWaves).map((wave) => [wave, 0]),
);
for (const record of components) {
  const item = registryByName.get(record.name);
  assert(
    item && registryComponents.includes(item),
    `component ${record.name} does not map to a registry component`,
  );
  if (!item) continue;
  validateRichRecord(record, item, `component ${record.name}`);
  // Canon row 0's `status` and `since` live here and are written onto the page by
  // `tooling/sync-component-derived.mjs`. The vocabulary is checked once, at the authority.
  assert(
    ["stable", "preview", "deprecated"].includes(record.status),
    `component ${record.name}: status must be stable | preview | deprecated (found ${JSON.stringify(record.status)})`,
  );
  assert(
    typeof record.since === "string" && /^\d+\.\d+\.\d+$/.test(record.since),
    `component ${record.name}: since must be a semver version (found ${JSON.stringify(record.since)})`,
  );
  // DS-2.19 (decision 77): every part names its phone twin. "AppX" is a widget the phone's
  // lib/ds has (generated into dist/contract.g.dart; the phone's check-ds-boundary fails when it
  // lacks one), "planned" a twin the contract names that isn't built yet, "n/a" none. A part with
  // several twins lists them.
  assert(
    record.phone === "n/a" ||
      record.phone === "planned" ||
      (typeof record.phone === "string" &&
        /^App[A-Z][A-Za-z0-9]*$/.test(record.phone)) ||
      (Array.isArray(record.phone) &&
        record.phone.length > 1 &&
        record.phone.every(
          (n) => typeof n === "string" && /^App[A-Z][A-Za-z0-9]*$/.test(n),
        )),
    `component ${record.name}: phone must be "AppName", ["AppA", "AppB"], "planned" or "n/a" (found ${JSON.stringify(record.phone)})`,
  );
  copyProblems(record).forEach(fail);
  const expectedDataAttributes = computeDataAttributes(record);
  if (writeDataAttributes) {
    record.dataAttributes = expectedDataAttributes;
  } else {
    const drift = dataAttributesProblem(record, expectedDataAttributes);
    if (drift) fail(drift);
  }
  if (record.wave in waveCounts) waveCounts[record.wave]++;
  else fail(`component ${record.name}: unknown wave ${record.wave}`);

  const docsFile = join(root, "apps/docs/content", `${record.docsSlug}.mdx`);
  assert(
    existsSync(docsFile),
    `component ${record.name}: docs page missing for ${record.docsSlug}`,
  );
  // A shared-guide-only component has no page and no preview of its own — its docsSlug is the
  // guide, which the assertion above still proves exists. The shape itself is asserted once, where
  // `isSharedGuideOnly` is defined.
  if (isSharedGuideOnly(record)) continue;
  const previewFile = join(
    root,
    "apps/docs/components/preview",
    `${record.previewModule}.tsx`,
  );
  assert(
    existsSync(previewFile),
    `component ${record.name}: preview module missing: ${record.previewModule}.tsx`,
  );
  if (existsSync(docsFile) && existsSync(previewFile)) {
    const docsSource = readFileSync(docsFile, "utf8");
    // The page's SECTIONS are `tooling/content-lint.mjs`'s job — it owns `design.md` § Docs canon
    // (vocabulary, order, the tail rule, generated-not-typed) and proves each rule fails on a
    // fixture. A second heading list here could only drift out of agreement with it. What stays
    // here is what only the contract can check: that the page renders a real preview, and that the
    // preview export the frontmatter names exists.
    assert(
      docsSource.includes("<ComponentPreview"),
      `component ${record.name}: Examples must include a rendered ComponentPreview`,
    );
    const previewName = docsSource.match(
      /^preview:\s*([A-Za-z_$][\w$]*)\s*$/m,
    )?.[1];
    assert(
      Boolean(previewName),
      `component ${record.name}: docs frontmatter is missing its preview export name`,
    );
    if (previewName) {
      const previewSource = readFileSync(previewFile, "utf8");
      assert(
        /^\s*(['"])use client\1;/m.test(previewSource),
        `component ${record.name}: preview module must declare 'use client'`,
      );
      const exported = new RegExp(
        `\\bexport\\s+(?:async\\s+)?(?:function|const)\\s+${previewName}\\b`,
      );
      assert(
        exported.test(previewSource),
        `component ${record.name}: ${record.previewModule}.tsx does not export ${previewName}`,
      );
    }
  }
}
for (const [wave, count] of Object.entries(expectedWaves)) {
  assert(
    waveCounts[wave] === count,
    `${wave} must contain ${count} components; received ${waveCounts[wave]}`,
  );
  sameStrings(
    components
      .filter((record) => record.wave === wave)
      .map((record) => record.name),
    expectedComponentWaveMembers[wave],
    `${wave} component membership`,
  );
}
sameStrings(
  contracts.expectedWaveMembers?.Hooks ?? [],
  derivedHookMembers,
  "Hooks membership (run pnpm gen)",
);
sameStrings(
  contracts.expectedWaveMembers?.Block ?? [],
  derivedBlockMembers,
  "Block membership (run pnpm gen)",
);
assert(
  contracts.expectedWaveMembers?.["Animated icons"] ===
    "packages/ui/animated-icon-sources.json",
  "Animated icons membership must be sourced from packages/ui/animated-icon-sources.json",
);
assert(
  contracts.expectedWaveCounts?.Hooks === derivedHookMembers.length &&
    contracts.expectedWaveCounts?.Block === derivedBlockMembers.length,
  "expectedWaveCounts for Hooks/Block are stale (run pnpm gen)",
);
// DERIVED, like `expectedCounts.animatedIcons` above: the count comes off `packages/ui/registry.json`,
// which is a different file from the `component-contracts.json` value being checked, so this
// reconciles two authorities rather than comparing a number with a copy of itself.
assert(
  contracts.expectedWaveCounts?.["Animated icons"] === registryIcons.length,
  `expectedWaveCounts[Animated icons] is ${contracts.expectedWaveCounts?.["Animated icons"]} but ` +
    `packages/ui/registry.json holds ${registryIcons.length} animated icons`,
);

const sharedIcon = contracts.animatedIcons?.sharedContract;
assert(
  sharedIcon && sharedIcon.generated === true,
  "animatedIcons.sharedContract.generated must be true",
);
assert(
  sharedIcon?.family === "animated-icon",
  "animated icon shared family must be animated-icon",
);
assert(
  sharedIcon?.wave === "Animated icons",
  "animated icon shared wave must be Animated icons",
);
assert(
  sharedIcon?.ref?.target === "animation handle",
  "animated icon shared ref target must be animation handle",
);
assert(
  Array.isArray(sharedIcon?.publicSymbolShape),
  "animated icon publicSymbolShape must be an array",
);
assert(
  Array.isArray(sharedIcon?.engines) &&
    sharedIcon.engines.some((engine) => engine.package === "motion"),
  "animated icons must model the motion engine",
);
assert(
  typeof sharedIcon?.motion?.reducedMotion?.status === "string",
  "animated icon shared contract needs reduced-motion status",
);
assert(
  typeof sharedIcon?.motion?.reducedMotion?.rationale === "string",
  "animated icon shared contract needs reduced-motion rationale",
);
assert(
  sharedIcon?.motion?.reducedMotion?.status === "intrinsic",
  "animated icons must implement intrinsic reduced motion",
);
assert(
  sharedIcon?.sizes?.dimensions?.some((dimension) =>
    dimension.values?.some((value) => value.includes("1rem")),
  ),
  "animated icons must model the runtime default size (1rem)",
);
sameStrings(
  sharedIcon?.registryDependencies ?? [],
  [],
  "animated icon shared registryDependencies",
);
// Every generated icon item declares the same two npm dependencies, and `version-sync` stamps the
// published range onto the items AND onto this shared record. Derive the expectation from the items
// rather than pinning a literal: the literal still read `@vegastack/design@^0.1.0` while the items
// had moved to ^0.4.1, so it was proving the record matched a constant, not the registry.
assert(
  new Set(registryIcons.map((item) => JSON.stringify(item.dependencies ?? [])))
    .size === 1,
  "every animated icon item must declare the same npm dependencies",
);
sameStrings(
  sharedIcon?.npmDependencies ?? [],
  registryIcons[0]?.dependencies ?? [],
  "animated icon shared npmDependencies",
);

for (const member of icons) {
  const item = registryByName.get(member.name);
  assert(
    item && registryIcons.includes(item),
    `animated icon ${member.name} does not map to a generated icon registry item`,
  );
  if (!item) continue;
  const paths = registryFilePaths(item);
  assert(
    member.sourceFile === paths[0],
    `animated icon ${member.name}: sourceFile must match registry`,
  );
  assert(
    existsSync(join(root, member.sourceFile)),
    `animated icon ${member.name}: source is missing`,
  );
  sameStrings(
    member.publicSymbols ?? [],
    sourceExports([member.sourceFile]),
    `animated icon ${member.name} public symbols`,
  );
}
const animatedSourceManifest = readJson(
  "packages/ui/animated-icon-sources.json",
);
assert(
  animatedSourceManifest.itemCount === expected.animatedIcons &&
    animatedSourceManifest.items?.length === expected.animatedIcons,
  `animated-icon source manifest must contain all ${expected.animatedIcons} items`,
);
sameStrings(
  animatedSourceManifest.items?.map((item) => `icon-${item.name}`) ?? [],
  icons.map((member) => member.name),
  "animated-icon source manifest membership",
);
for (const item of animatedSourceManifest.items ?? []) {
  assert(
    item.license === "MIT",
    `animated icon ${item.name}: license must be MIT`,
  );
  assert(
    /^https:\/\/lucide-animated\.com\/r\/.+\.json$/.test(item.url),
    `animated icon ${item.name}: invalid upstream URL`,
  );
  assert(
    /^[a-f0-9]{64}$/.test(item.sha256),
    `animated icon ${item.name}: invalid upstream SHA-256`,
  );
}
const animatedBrowserTest = readFileSync(
  join(root, "packages/ui/registry/ui/animated-icons.test.tsx"),
  "utf8",
);
// The one invariant suite the 467 mirrors share: every icon honours reduced motion (DOC-13).
assert(
  animatedBrowserTest.includes("prefers-reduced-motion"),
  "animated-icon browser test must verify reduced motion",
);

for (const record of hooks) {
  const item = registryByName.get(record.name);
  assert(
    item && registryHooks.includes(item),
    `hook ${record.name} does not map to a registry hook`,
  );
  if (!item) continue;
  validateRichRecord(record, item, `hook ${record.name}`);
}

for (const record of libs) {
  const item = registryByName.get(record.name);
  assert(
    item && registryLibs.includes(item),
    `lib ${record.name} does not map to a registry lib`,
  );
  if (!item) continue;
  validateRichRecord(record, item, `lib ${record.name}`);
}

for (const record of blocks) {
  const item = registryByName.get(record.name);
  assert(
    item && registryBlocks.includes(item),
    `block ${record.name} does not map to a registry block`,
  );
  if (!item) continue;
  validateRichRecord(record, item, `block ${record.name}`);
  const docsFile = join(root, "apps/docs/content", `${record.docsSlug}.mdx`);
  assert(
    existsSync(docsFile),
    `block ${record.name}: docs page missing for ${record.docsSlug}`,
  );
  assert(
    existsSync(
      join(root, "apps/docs/components/preview", `${record.previewModule}.tsx`),
    ),
    `block ${record.name}: preview module missing`,
  );
}

// ── the chart blocks, reconciled member by member against their shared contract ─────────────────
// The shape animatedIcons established: one contract for the family, a compact member list, and a
// gate that still checks EVERY member against the registry and the source. What is shared is the
// docs page and the preview module (no test: a chart block holds no behaviour invariant, DOC-13);
// what is not shared is membership, the file, its exports, or its dependency lists.
const chartShared = contracts.chartBlocks?.sharedContract;
assert(
  chartShared && typeof chartShared === "object",
  "chartBlocks.sharedContract is missing",
);
assert(
  chartShared?.ported === "new-york-v4",
  "chartBlocks.sharedContract.ported must name the style the members were ported from",
);
assert(
  chartShared?.testFile === undefined,
  "chartBlocks.sharedContract.testFile is retired: chart blocks are checked by their preview fixtures (DOC-13)",
);
const chartFamilies = new Set();
for (const member of chartBlocks) {
  const label = `chart block ${member.name}`;
  const item = registryByName.get(member.name);
  assert(
    item && registryChartBlocks.includes(item),
    `${label} does not map to a registry block`,
  );
  if (!item) continue;
  if (writeDataAttributes) {
    const exported = sourceExports([member.sourceFile]);
    member.publicSymbols = [
      ...(member.publicSymbols ?? []).filter((name) => exported.includes(name)),
      ...exported.filter(
        (name) => !(member.publicSymbols ?? []).includes(name),
      ),
    ];
    const keep = (current, next) => [
      ...(current ?? []).filter((value) => next.includes(value)),
      ...next.filter((value) => !(current ?? []).includes(value)),
    ];
    member.registryDependencies = keep(
      member.registryDependencies,
      item.registryDependencies ?? [],
    );
    member.npmDependencies = keep(
      member.npmDependencies,
      item.dependencies ?? [],
    );
  }
  sameStrings(
    [member.sourceFile],
    registryFilePaths(item),
    `${label} sourceFile`,
  );
  assert(
    existsSync(join(root, member.sourceFile)),
    `${label}: source file is missing: ${member.sourceFile}`,
  );
  sameStrings(
    member.publicSymbols ?? [],
    sourceExports([member.sourceFile]),
    `${label} public symbols`,
  );
  sameStrings(
    member.registryDependencies ?? [],
    item.registryDependencies ?? [],
    `${label} registryDependencies`,
  );
  sameStrings(
    member.npmDependencies ?? [],
    item.dependencies ?? [],
    `${label} npmDependencies`,
  );
  assert(
    typeof member.chartFamily === "string" &&
      member.docsSlug === `/docs/blocks/charts-${member.chartFamily}` &&
      member.previewModule === `charts-${member.chartFamily}`,
    `${label}: docsSlug and previewModule must be the ${member.chartFamily} family's gallery`,
  );
  chartFamilies.add(member.chartFamily);
  assert(
    existsSync(join(root, "apps/docs/content", `${member.docsSlug}.mdx`)),
    `${label}: gallery page missing for ${member.docsSlug}`,
  );
  // Every member is PREVIEWED by its family module, so the Sonnet preview pass captures it —
  // proven per member rather than assumed.
  const previewSource = readFileSync(
    join(root, "apps/docs/components/preview", `${member.previewModule}.tsx`),
    "utf8",
  );
  assert(
    extractExports(previewSource).includes(member.previewFixture),
    `${label}: ${member.previewModule}.tsx does not export the fixture ${member.previewFixture}`,
  );
}
const chartGallerySlugs = [...chartFamilies]
  .sort()
  .map((family) => `/docs/blocks/charts-${family}`);

// Canonical source parity: no unregistered non-test implementation may hide beside the modeled
// files. Generated icon mirrors are reconciled separately from top-level components/hooks.
const topLevelCanonical = readdirSync(join(root, "packages/ui/registry/ui"), {
  withFileTypes: true,
})
  .filter(
    (entry) =>
      entry.isFile() &&
      /\.tsx?$/.test(entry.name) &&
      !/\.test\.tsx?$/.test(entry.name),
  )
  .map((entry) => `packages/ui/registry/ui/${entry.name}`);
const modeledTopLevel = [...components, ...hooks]
  .flatMap((record) => record.sourceFiles)
  .filter((path) => /^packages\/ui\/registry\/ui\/[^/]+\.tsx?$/.test(path));
sameStrings(
  modeledTopLevel,
  topLevelCanonical,
  "top-level canonical source inventory",
);
// The same parity for `registry:lib` sources. `utils.ts` is the repo-local `@/lib/utils` shim
// (a re-export of `cn` so canonical sources resolve in-tree) — never a registry item, never
// shipped, so it is the one exempt file here.
const canonicalLibFiles = readdirSync(join(root, "packages/ui/registry/lib"), {
  withFileTypes: true,
})
  .filter(
    (entry) =>
      entry.isFile() &&
      /\.tsx?$/.test(entry.name) &&
      !/\.test\.tsx?$/.test(entry.name) &&
      entry.name !== "utils.ts",
  )
  .map((entry) => `packages/ui/registry/lib/${entry.name}`);
sameStrings(
  libs.flatMap((record) => record.sourceFiles),
  canonicalLibFiles,
  "canonical registry:lib source inventory",
);
const iconFiles = readdirSync(join(root, "packages/ui/registry/ui/icons"))
  .filter((name) => name.endsWith(".tsx"))
  .map((name) => `packages/ui/registry/ui/icons/${name}`);
sameStrings(
  icons.map((member) => member.sourceFile),
  iconFiles,
  "animated-icon source inventory",
);
// The shared walker (tooling/lib/fs.mjs) rather than a private one: it fails closed on an
// unreadable root and never follows a symlink, so a moved blocks tree cannot read as "no drift".
const blockFiles = walk(join(root, "packages/ui/registry/blocks"), {
  include: (relative) => !/\.test\.tsx?$/.test(relative),
}).map((absolute) => relativeToRoot(absolute));
sameStrings(
  [
    ...blocks.flatMap((record) => record.sourceFiles),
    ...chartBlocks.map((member) => member.sourceFile),
  ],
  blockFiles,
  "block source inventory",
);

// Docs navigation and the preview barrel must cover every applicable modeled page exactly once.
const componentNav = readJson(
  "apps/docs/content/docs/components/meta.json",
).pages.filter((page) => !page.startsWith("---"));
const componentDocNames = navigatedComponents.map((record) =>
  record.docsSlug.split("/").at(-1),
);
assert(
  new Set(componentNav).size === componentNav.length,
  "component navigation contains duplicate pages",
);
sameStrings(componentNav, componentDocNames, "component docs navigation");
const blockNav = readJson(
  "apps/docs/content/docs/blocks/meta.json",
).pages.filter((page) => !page.startsWith("---"));
sameStrings(
  blockNav,
  [
    ...blocks.map((record) => record.docsSlug.split("/").at(-1)),
    // Seven gallery pages for the 68 chart blocks, derived from the members' own families rather
    // than listed here, so a new family cannot arrive without its page.
    ...chartGallerySlugs.map((slug) => slug.split("/").at(-1)),
  ],
  "block docs navigation",
);

const previewIndex = readFileSync(
  join(root, "apps/docs/components/preview/index.tsx"),
  "utf8",
);
const previewExports = [
  ...previewIndex.matchAll(/export\s+\*\s+from\s+['"]\.\/([^'"]+)['"]/g),
].map((match) => match[1]);
assert(
  new Set(previewExports).size === previewExports.length,
  "preview index contains duplicate exports",
);
for (const record of [...navigatedComponents, ...blocks, ...chartBlocks]) {
  assert(
    previewExports.includes(record.previewModule),
    `${record.name}: preview index does not export ${record.previewModule}`,
  );
}
const allowedPreviewInfrastructure = new Set(["index", "utilities", "wrapper"]);
const previewFiles = readdirSync(join(root, "apps/docs/components/preview"))
  .filter((name) => name.endsWith(".tsx"))
  .map((name) => name.replace(/\.tsx$/, ""))
  .filter((name) => !allowedPreviewInfrastructure.has(name));
sameStrings(
  previewFiles,
  [
    ...[...navigatedComponents, ...blocks].map(
      (record) => record.previewModule,
    ),
    ...chartGallerySlugs.map((slug) => slug.split("/").at(-1)),
  ],
  "preview module inventory",
);
const allPreviewFixtureExports = new Set(
  previewFiles.flatMap((module) =>
    extractExports(
      readFileSync(
        join(root, "apps/docs/components/preview", `${module}.tsx`),
        "utf8",
      ),
    ),
  ),
);

// The homepage catalog is a contract-derived build output, and until WP4 nothing
// reconciled it: a generator mutated to drop a component, mis-group one, or emit a wrong title
// passed `verify-component-contracts.mjs`, `design:derived:check` (which skips build outputs) and
// docs lint alike. It is asserted here on the same terms as the route lists above — regenerated by
// `ensureBuildOutputs({ force: true })` at the top of this file, then reconciled against
// `expectedWaveMembers` / `expectedCounts`, so the check catches the GENERATOR, not a stale file.
const homeCatalogSource = readFileSync(
  join(root, "apps/docs/lib/home-component-catalog.generated.ts"),
  "utf8",
);
const homeGroupsMatch = homeCatalogSource.match(
  /export const HOME_COMPONENT_GROUPS = ([\s\S]*?) as const;/,
);
assert(Boolean(homeGroupsMatch), "could not parse HOME_COMPONENT_GROUPS");
const homeGroups = homeGroupsMatch ? JSON.parse(homeGroupsMatch[1]) : [];
for (const [constant, value] of [
  ["HOME_TOTAL_REGISTRY_ITEM_COUNT", expected.totalRegistryItems],
  ["HOME_COMPONENT_COUNT", expected.components],
  ["HOME_ANIMATED_ICON_COUNT", expected.animatedIcons],
  ["HOME_HOOK_COUNT", expected.hooks],
  ["HOME_BLOCK_COUNT", expected.blocks],
]) {
  assert(
    new RegExp(`export const ${constant} = ${value};`).test(homeCatalogSource),
    `generated home catalog: ${constant} must be ${value}`,
  );
}
sameStrings(
  homeGroups.map((group) => group.title),
  homeWaves.map((wave) => HOME_WAVE_TITLES[wave]),
  "generated home catalog wave groups",
);
const componentByName = new Map(
  components.map((record) => [record.name, record]),
);
const homeCatalogNames = [];
for (const wave of homeWaves) {
  const group = homeGroups.find(
    (candidate) => candidate.title === HOME_WAVE_TITLES[wave],
  );
  assert(Boolean(group), `generated home catalog is missing wave ${wave}`);
  if (!group) continue;
  sameStrings(
    group.components.map((entry) => entry.name),
    contracts.expectedWaveMembers?.[wave] ?? [],
    `generated home catalog membership [${wave}]`,
  );
  assert(
    group.components.length === contracts.expectedWaveCounts?.[wave],
    `generated home catalog [${wave}] must list ${contracts.expectedWaveCounts?.[wave]} components; received ${group.components.length}`,
  );
  for (const entry of group.components) {
    homeCatalogNames.push(entry.name);
    const record = componentByName.get(entry.name);
    assert(
      Boolean(record),
      `generated home catalog names an unmodeled component: ${entry.name}`,
    );
    if (!record) continue;
    assert(
      entry.title === record.title,
      `generated home catalog title for ${entry.name}: expected ${JSON.stringify(record.title)}, received ${JSON.stringify(entry.title)}`,
    );
    assert(
      entry.href === record.docsSlug,
      `generated home catalog href for ${entry.name}: expected ${record.docsSlug}, received ${entry.href}`,
    );
  }
}
assert(
  homeCatalogNames.length === navigatedComponents.length &&
    new Set(homeCatalogNames).size === homeCatalogNames.length,
  `generated home catalog must list each of the ${navigatedComponents.length} browsable components exactly once; received ${homeCatalogNames.length} (${new Set(homeCatalogNames).size} unique)`,
);
sameStrings(
  homeCatalogNames,
  navigatedComponents.map((record) => record.name),
  "generated home catalog component inventory",
);

const iconDocsFile = join(
  root,
  "apps/docs/content",
  `${contracts.animatedIcons.sharedContract.docsSlug}.mdx`,
);
assert(existsSync(iconDocsFile), "shared animated-icon docs page is missing");
if (existsSync(iconDocsFile)) {
  const iconDocs = readFileSync(iconDocsFile, "utf8");
  assert(
    iconDocs.includes("(/docs/foundations/icons/gallery)"),
    "shared animated-icon docs page must link to the dedicated IconGallery route",
  );
}
const iconGalleryRouteFile = join(
  root,
  "apps/docs/app/docs/foundations/icons/gallery/page.tsx",
);
assert(
  existsSync(iconGalleryRouteFile),
  "dedicated animated-icon gallery route is missing",
);
if (existsSync(iconGalleryRouteFile)) {
  const iconGalleryRoute = readFileSync(iconGalleryRouteFile, "utf8");
  assert(
    iconGalleryRoute.includes(
      'import { IconGallery } from "@/components/icon-gallery"',
    ) && iconGalleryRoute.includes("<IconGallery />"),
    "dedicated animated-icon gallery route must directly import and render IconGallery",
  );
}
const generatedIconGallery = readFileSync(
  join(root, "apps/docs/components/animated-icon-gallery.generated.tsx"),
  "utf8",
);
const generatedIconImports = [
  ...generatedIconGallery.matchAll(
    /import\s+{\s*([A-Za-z_$][\w$]*Icon)\s*}\s+from\s+['"]@\/components\/ui\/icons\/([^'"]+)['"]/g,
  ),
];
assert(
  generatedIconImports.length === expected.animatedIcons,
  `generated icon gallery must import ${expected.animatedIcons} members; received ${generatedIconImports.length}`,
);
sameStrings(
  generatedIconImports.map((match) => match[2]),
  icons.map((member) => member.name.replace(/^icon-/, "")),
  "generated icon gallery membership",
);
const foundationNav = readJson(
  "apps/docs/content/docs/foundations/meta.json",
).pages.filter((page) => !page.startsWith("---"));
assert(
  foundationNav.includes("icons"),
  "foundations navigation is missing the shared Icons page",
);

const exemptions = contracts.modeledExemptions ?? [];
assert(
  Array.isArray(exemptions) && exemptions.length > 0,
  "modeledExemptions must be non-empty",
);
assert(
  new Set(exemptions.map((entry) => entry.id)).size === exemptions.length,
  "modeled exemption ids must be unique",
);
for (const exemption of exemptions) {
  assert(
    typeof exemption.id === "string" && exemption.id.length > 0,
    "modeled exemption needs an id",
  );
  assert(
    Array.isArray(exemption.appliesTo) && exemption.appliesTo.length > 0,
    `${exemption.id}: appliesTo must be non-empty`,
  );
  assert(
    typeof exemption.rationale === "string" && exemption.rationale.length > 0,
    `${exemption.id}: rationale is required`,
  );
}

let unknownStatuses = 0;
function countUnknownStatuses(value) {
  if (!value || typeof value !== "object") return;
  if (value.status === "unknown") unknownStatuses += 1;
  for (const child of Object.values(value)) countUnknownStatuses(child);
}
countUnknownStatuses(contracts);
assert(
  unknownStatuses === 0,
  `component contract must contain zero unknown statuses; received ${unknownStatuses}`,
);

if (writeDataAttributes) {
  const formatted = await prettier.format(JSON.stringify(contracts, null, 2), {
    parser: "json",
    filepath: join(root, contractsPath),
  });
  writeFileSync(join(root, contractsPath), formatted);
  console.log(
    `✓ verify-component-contracts: wrote the derived fields for ${components.length} components`,
  );
  process.exit(0);
}

if (problems.length > 0) {
  console.error(`✗ verify-component-contracts: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`  ✗ ${problem}`);
  process.exit(1);
}

console.log("✓ verify-component-contracts: complete registry reconciliation");
console.log(
  `  inventory: ${modeledNames.length} unique items (${components.length} components + ${icons.length} animated icons + ${hooks.length} hooks + ${blocks.length} blocks + ${chartBlocks.length} chart blocks + ${libs.length} libs)`,
);
console.log(
  `  component audit matrix: ${components.length}/${components.length} source + docs + nav + preview contracts reconciled (the preview is what the Sonnet preview pass captures); ${[...components, ...hooks, ...blocks, ...libs].filter((record) => record.invariants).length} items hold declared invariants with their browser tests (DOC-13)`,
);
console.log(
  `  chart blocks: ${chartBlocks.length}/${chartBlocks.length} members reconciled through the shared contract across ${chartGallerySlugs.length} family galleries`,
);
console.log(
  `  animated icons: ${icons.length}/${icons.length} exact generated members reconciled through the shared contract`,
);
console.log(`  modeled exemptions: ${exemptions.length}`);
for (const exemption of exemptions)
  console.log(`    - ${exemption.id}: ${exemption.rationale}`);
