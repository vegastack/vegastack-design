// `vegastack-design rename` — move a consuming project onto renamed design-system parts.
//
// The design system renames parts in batches (one map per release, `rename-map.json` › `maps`). The
// new names ship beside the old ones for one release, so a consumer moves in one mechanical commit:
// this command rewrites every import, re-export, dynamic import, `vi.mock` path and reference that
// resolves to a renamed registry module, then the renamed token, class and `data-slot` strings.
//
// It parses with the consumer's OWN `typescript` (web and desktop both have it), so the package adds
// no dependency. A name is touched only where it is imported from the old DS module: a local symbol
// with the same name (a page's own `ChatRow`) is never renamed. Registry copies, which the pull
// replaces, are skipped: files carrying an ownership header (`// @vegastack <item>@…`) and files in
// the `ui` alias directory, except those the project's `components.owned.json` doesn't list. Those
// are the app's own (a part it kept after the registry dropped it) and move like any other file.
//
//   vegastack-design rename [--dry-run] [--map <phase>] [--root <dir>]
//                           [--ui-alias <alias>] [--ui-dir <dir>] [--include-owned]
//
// Exit 0 when done (cases it cannot rewrite safely are listed with `!` for a hand edit), 1 on bad
// arguments or a missing `typescript`.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import {
  basename,
  dirname,
  extname,
  join,
  relative,
  resolve,
  sep,
} from "node:path";

import { readOwnedRecord } from "./owned-files.mjs";

const USAGE = `
Usage: vegastack-design rename [options]

Rewrites this project's imports and references from renamed design-system parts to their new names
(the map ships with this package: bin/rename-map.json).

Options:
  --map <phase>      the map to apply (default: the newest, e.g. r1)
  --root <dir>       the project root (default: the current directory)
  --dry-run          list what would change; write nothing
  --ui-alias <a>     the components.json \`ui\` alias (default: read components.json, else @/components/ui)
  --ui-dir <dir>     where that alias points on disk (default: resolved through tsconfig paths)
  --include-owned    also rewrite registry-owned copies (the design system's own sources)
  -h, --help         show this help
`;

const CODE = /\.(tsx?|mts|cts|jsx?|mjs|cjs)$/u;
const TEXT = /\.(tsx?|mts|cts|jsx?|mjs|cjs|css|scss|mdx|md|html)$/u;
const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  ".turbo",
  "dist",
  "build",
  "out",
  "coverage",
  ".vercel",
  "public",
]);
const OWNED = /^\/\/ @vegastack [a-z0-9-]+@/u;

export function parseArgs(argv) {
  const opts = { dryRun: false, includeOwned: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = () => {
      const v = argv[++i];
      if (v == null || v.startsWith("--"))
        throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--include-owned") opts.includeOwned = true;
    else if (a === "--map") opts.map = value();
    else if (a === "--root") opts.root = value();
    else if (a === "--ui-alias") opts.uiAlias = value();
    else if (a === "--ui-dir") opts.uiDir = value();
    else if (a === "-h" || a === "--help") opts.help = true;
    else throw new Error(`unknown option ${a}`);
  }
  return opts;
}

export function loadMap(
  name,
  file = new URL("./rename-map.json", import.meta.url),
) {
  const all = JSON.parse(readFileSync(file, "utf8"));
  const names = Object.keys(all.maps ?? {});
  const key = name ?? names.at(-1);
  const map = all.maps?.[key];
  if (!map)
    throw new Error(`no rename map "${key}" (have: ${names.join(", ")})`);
  return { key, map };
}

/** Compile a map into lookups: module → module, module#export → [module, export]. */
export function compileMap(map) {
  const modules = new Map();
  for (const [from, to] of Object.entries(map.parts ?? {}))
    modules.set(from, to);
  for (const [from, to] of Object.entries(map.files ?? {}))
    modules.set(from, to);
  const exportsMap = new Map();
  for (const [from, to] of Object.entries(map.exports ?? {})) {
    const [fm, fe] = from.split("#");
    const [tm, te] = to.split("#");
    exportsMap.set(`${fm}#${fe}`, [tm, te]);
  }
  const jsx = new Map(Object.entries(map.jsx ?? {}));
  // `module#export` → why it has no mechanical replacement: the import stays on the old module
  // (which ships until the next release) and the run lists it for a hand edit.
  const manual = new Map(Object.entries(map.manual ?? {}));
  const touched = new Set([
    ...modules.keys(),
    ...[...exportsMap.keys(), ...Object.keys(map.attrs ?? {})].map(
      (k) => k.split("#")[0],
    ),
  ]);
  // `module#export` → { prop: rule }: a prop whose values change (`values`), that moves to the root it
  // renders inside (`root`, renamed `as`), or that goes (`drop`, with the reason),
  // or one whose default changed (`add` where the props match `when`, else a line saying `otherwise`).
  const attrs = new Map(Object.entries(map.attrs ?? {}));
  return { modules, exports: exportsMap, jsx, attrs, manual, touched, map };
}

/** Where `old#name` goes: [module, export], or null when it stays. */
export function target(compiled, mod, name) {
  if (compiled.manual?.has(`${mod}#${name}`)) return null;
  const hit = compiled.exports.get(`${mod}#${name}`);
  if (hit) return hit;
  const m = compiled.modules.get(mod);
  return m ? [m, name] : null;
}

/**
 * The old module's names that do not simply follow it to its new path: renamed or moved elsewhere
 * ([old, module, export]), or kept on the old module for a hand edit ([old, old module, old]).
 */
export function divergent(compiled, mod) {
  const whole = compiled.modules.get(mod);
  const out = [];
  for (const [key, [m, n]] of compiled.exports) {
    const [fm, fe] = key.split("#");
    if (fm !== mod || compiled.manual.has(key)) continue;
    if (m !== whole || n !== fe) out.push([fe, m, n]);
  }
  for (const key of compiled.manual.keys()) {
    const [fm, fe] = key.split("#");
    if (fm === mod) out.push([fe, mod, fe]);
  }
  return out;
}

function readJson(file) {
  try {
    // tsconfig allows comments and trailing commas
    const text = readFileSync(file, "utf8")
      .replace(/\/\*[\s\S]*?\*\//gu, "")
      .replace(/(^|[^:"'])\/\/.*$/gmu, "$1")
      .replace(/,(\s*[}\]])/gu, "$1");
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function resolveUi(root, opts = {}) {
  const components = readJson(join(root, "components.json"));
  const alias = (
    opts.uiAlias ??
    components?.aliases?.ui ??
    "@/components/ui"
  ).replace(/\/$/u, "");
  if (opts.uiDir) return { alias, dir: resolve(root, opts.uiDir) };
  const ts = readJson(join(root, "tsconfig.json"));
  const co = ts?.compilerOptions ?? {};
  const base = resolve(root, co.baseUrl ?? ".");
  for (const [key, targets] of Object.entries(co.paths ?? {})) {
    if (!key.endsWith("*")) continue;
    const prefix = key.slice(0, -1);
    if (!alias.startsWith(prefix) || !targets?.[0]) continue;
    return {
      alias,
      dir: resolve(base, targets[0].replace("*", alias.slice(prefix.length))),
    };
  }
  return { alias, dir: join(root, "src", alias.replace(/^@\//u, "")) };
}

function stripExt(s) {
  return s.replace(/\.(tsx?|jsx?|mjs)$/u, "");
}

/** The registry module a specifier names in `file`, or null. */
export function moduleOf(spec, file, ui) {
  if (spec.startsWith(`${ui.alias}/`)) {
    const rest = stripExt(spec.slice(ui.alias.length + 1));
    return rest.includes("/") ? null : rest;
  }
  if (spec.startsWith(".")) {
    const abs = resolve(dirname(file), spec);
    if (dirname(abs) === ui.dir) return stripExt(basename(abs));
  }
  return null;
}

function respec(spec, oldMod, newMod) {
  const ext = extname(spec);
  const keep = /\.(tsx?|jsx?|mjs)$/u.test(ext) ? ext : "";
  const head = spec.slice(0, spec.length - keep.length);
  return `${head.slice(0, head.length - oldMod.length)}${newMod}${keep}`;
}

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    if (e.name.startsWith(".") && e.name !== ".storybook") {
      if (e.isDirectory()) continue;
    }
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) walk(p, out);
    } else if (
      TEXT.test(e.name) &&
      !/^CHANGELOG/u.test(e.name) &&
      !/\.generated\./u.test(e.name)
    )
      out.push(p); // generated files are regenerated by their own script, never edited
  }
  return out;
}

function loadTypescript(root) {
  for (const from of [
    join(root, "package.json"),
    join(process.cwd(), "package.json"),
  ]) {
    try {
      return createRequire(from)("typescript");
    } catch {
      /* try the next */
    }
  }
  throw new Error(
    "rename needs the project's own `typescript` (install it as a dev dependency)",
  );
}

// ── Type or value ───────────────────────────────────────────────────────────────────────────────

const kindCache = new Map(); // `${ui.dir}|${mod}` → Map(name → "type" | "value"), or null
const TYPE_ONLY = (ts, d) =>
  ts.isInterfaceDeclaration(d) || ts.isTypeAliasDeclaration(d);

/**
 * What each export of a registry module in the consumer's `ui` directory is: "type" (interfaces,
 * type aliases, type-only re-exports) or "value". An alias barrel needs it: under `isolatedModules`
 * a type re-exported without `export type` does not compile (TS1205). Null when the file is absent.
 */
export function exportKinds(ts, ui, mod, seen = new Set()) {
  const key = `${ui.dir}|${mod}`;
  if (kindCache.has(key)) return kindCache.get(key);
  if (seen.has(key)) return null;
  seen.add(key);
  let file = null;
  for (const ext of [".tsx", ".ts", ".jsx", ".js"]) {
    const p = join(ui.dir, `${mod}${ext}`);
    try {
      if (statSync(p).isFile()) {
        file = p;
        break;
      }
    } catch {
      /* try the next */
    }
  }
  if (!file) return null;
  const sf = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    /x$/u.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const exported = (st) =>
    ts.canHaveModifiers(st) &&
    ts.getModifiers(st)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  // local declarations, and local names bound by imports (`import type` / `import { type X }`)
  const local = new Map();
  const imports = new Map(); // local → [module, name, typeOnly]
  const note = (name, k) => {
    if (local.get(name) !== "value") local.set(name, k);
  };
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st) && st.importClause) {
      const c = st.importClause;
      const from =
        ts.isStringLiteral(st.moduleSpecifier) &&
        moduleOf(st.moduleSpecifier.text, file, ui);
      const nb = c.namedBindings;
      if (nb && ts.isNamedImports(nb))
        for (const el of nb.elements)
          imports.set(el.name.text, [
            from,
            (el.propertyName ?? el.name).text,
            c.isTypeOnly || el.isTypeOnly,
          ]);
      continue;
    }
    if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations)
        if (ts.isIdentifier(d.name)) note(d.name.text, "value");
    } else if (st.name && ts.isIdentifier(st.name))
      note(st.name.text, TYPE_ONLY(ts, st) ? "type" : "value");
  }
  const viaImport = (name) => {
    const hit = imports.get(name);
    if (!hit) return "value";
    const [from, orig, typeOnly] = hit;
    if (typeOnly) return "type";
    return (from && exportKinds(ts, ui, from, seen)?.get(orig)) ?? "value";
  };
  const kinds = new Map();
  for (const st of sf.statements) {
    if (ts.isExportDeclaration(st)) {
      const from =
        st.moduleSpecifier &&
        ts.isStringLiteral(st.moduleSpecifier) &&
        moduleOf(st.moduleSpecifier.text, file, ui);
      if (!st.exportClause) {
        // export * from "./x": every name of x, as x has it
        const inner = from && exportKinds(ts, ui, from, seen);
        if (inner)
          for (const [n, k] of inner)
            if (!kinds.has(n)) kinds.set(n, st.isTypeOnly ? "type" : k);
        continue;
      }
      if (!ts.isNamedExports(st.exportClause)) continue;
      for (const el of st.exportClause.elements) {
        const orig = (el.propertyName ?? el.name).text;
        let k;
        if (st.isTypeOnly || el.isTypeOnly) k = "type";
        else if (st.moduleSpecifier)
          k = (from && exportKinds(ts, ui, from, seen)?.get(orig)) ?? "value";
        else k = local.get(orig) ?? viaImport(orig);
        kinds.set(el.name.text, k);
      }
    } else if (exported(st)) {
      if (ts.isVariableStatement(st)) {
        for (const d of st.declarationList.declarations)
          if (ts.isIdentifier(d.name)) kinds.set(d.name.text, "value");
      } else if (st.name && ts.isIdentifier(st.name))
        // a name declared as both a type and a value exports as a value
        kinds.set(st.name.text, local.get(st.name.text) ?? "value");
    }
  }
  kindCache.set(key, kinds);
  return kinds;
}

// ── Code rewriting ──────────────────────────────────────────────────────────────────────────────

/** Names declared in the file other than through imports (used to avoid clobbering). */
function declaredNames(ts, sf) {
  const names = new Map();
  const add = (id) => {
    if (id && ts.isIdentifier(id))
      names.set(id.text, (names.get(id.text) ?? 0) + 1);
  };
  const visit = (node) => {
    if (
      ts.isVariableDeclaration(node) ||
      ts.isFunctionDeclaration(node) ||
      ts.isClassDeclaration(node) ||
      ts.isInterfaceDeclaration(node) ||
      ts.isTypeAliasDeclaration(node) ||
      ts.isEnumDeclaration(node) ||
      ts.isParameter(node) ||
      ts.isFunctionExpression(node) ||
      ts.isClassExpression(node) ||
      ts.isTypeParameterDeclaration(node)
    )
      add(node.name);
    if (ts.isBindingElement(node)) add(node.name);
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return names;
}

function importedNames(ts, sf) {
  const names = new Set();
  for (const st of sf.statements) {
    if (!ts.isImportDeclaration(st) || !st.importClause) continue;
    const c = st.importClause;
    if (c.name) names.add(c.name.text);
    const nb = c.namedBindings;
    if (nb && ts.isNamespaceImport(nb)) names.add(nb.name.text);
    if (nb && ts.isNamedImports(nb))
      for (const el of nb.elements) names.add(el.name.text);
  }
  return names;
}

function isReferenceIdentifier(ts, id) {
  const p = id.parent;
  if (!p) return false;
  if (ts.isPropertyAccessExpression(p) && p.name === id) return false;
  if (ts.isQualifiedName(p) && p.right === id) return false;
  if (
    (ts.isPropertyAssignment(p) ||
      ts.isPropertySignature(p) ||
      ts.isPropertyDeclaration(p) ||
      ts.isMethodDeclaration(p) ||
      ts.isMethodSignature(p) ||
      ts.isGetAccessor(p) ||
      ts.isSetAccessor(p) ||
      ts.isEnumMember(p)) &&
    p.name === id
  )
    return false;
  if (ts.isJsxAttribute(p) && p.name === id) return false;
  if (ts.isBindingElement(p) && p.propertyName === id) return false;
  if (
    ts.isImportSpecifier(p) ||
    ts.isExportSpecifier(p) ||
    ts.isImportClause(p)
  )
    return false;
  if (ts.isNamespaceImport(p)) return false;
  if (ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p))
    return false;
  if (ts.isImportTypeNode(p) && p.qualifier === id) return false;
  return true;
}

function attrValue(v) {
  if (v === true) return "";
  if (typeof v === "string") return `=${JSON.stringify(v)}`;
  return `={${JSON.stringify(v)}}`;
}

/**
 * A checker over this one file (no lib, no module resolution): it binds the file's own scopes, so
 * a reference resolves to the declaration it means and a same-named local elsewhere never matches.
 */
function fileChecker(ts, sf) {
  const host = {
    getSourceFile: (name) => (name === sf.fileName ? sf : undefined),
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile() {},
    getCurrentDirectory: () => dirname(sf.fileName),
    getDirectories: () => [],
    fileExists: (name) => name === sf.fileName,
    readFile: () => undefined,
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
  };
  return ts
    .createProgram(
      [sf.fileName],
      {
        noResolve: true,
        noLib: true,
        allowJs: true,
        noEmit: true,
        types: [],
        jsx: ts.JsxEmit.Preserve,
      },
      host,
    )
    .getTypeChecker();
}

const MOCK_CALLS = new Set(["mock", "doMock"]);
const PATH_CALLS = new Set([
  "unmock",
  "doUnmock",
  "importActual",
  "importMock",
  "requireActual",
  "requireMock",
]);

/** What a call does with its module string: "import" (binds the module), "mock", "path", or null. */
function callKind(ts, call) {
  const e = call.expression;
  if (e.kind === ts.SyntaxKind.ImportKeyword) return "import";
  if (ts.isIdentifier(e) && e.text === "require") return "import";
  if (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression)) {
    const obj = e.expression.text;
    const fn = e.name.text;
    if ((obj === "vi" || obj === "jest") && MOCK_CALLS.has(fn)) return "mock";
    if ((obj === "vi" || obj === "jest") && PATH_CALLS.has(fn)) return "path";
    if (obj === "require" && fn === "resolve") return "path";
  }
  return null;
}

const isFunctionLike = (ts, n) =>
  n && (ts.isArrowFunction(n) || ts.isFunctionExpression(n));

/**
 * Rewrite one source text. Returns { text, changes, warnings } (text === input when nothing moved).
 *
 * Module paths change only in module syntax: import and export declarations, `import()`,
 * `require()`, `import("…")` types and vi/jest module calls. A module object (a namespace import,
 * a dynamic import's result) is followed through the file's own scopes: its members are renamed
 * with the path only when every use is a plain member read, and every member lands in one module;
 * anything else is listed for a hand edit and left as it was (the old module ships until the next
 * release, so untouched code keeps compiling).
 */
export function rewriteCode(ts, text, file, compiled, ui) {
  const kind = /\.tsx$|\.jsx$/u.test(file)
    ? ts.ScriptKind.TSX
    : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    kind,
  );
  const edits = [];
  const changes = [];
  const warnings = [];
  const declared = declaredNames(ts, sf);
  const imported = importedNames(ts, sf);
  const bound = (n) => declared.has(n) || imported.has(n);
  const renames = new Map(); // local name → new local name
  const jsxBySymbol = new Map(); // binding symbol → props the map adds where it renders
  const partBySymbol = new Map(); // binding symbol → `module#export`, for the map's prop rules
  const attrRoots = new Set(
    [...compiled.attrs.values()].flatMap((rules) =>
      Object.values(rules).flatMap((rule) => rule.root ?? []),
    ),
  );
  const bindings = []; // module objects: namespace imports and dynamic imports
  let checker;
  const symbolOf = (id) =>
    (checker ??= fileChecker(ts, sf)).getSymbolAtLocation(id);

  const edit = (start, end, replacement) =>
    edits.push({ start, end, replacement });
  const quote = (lit) => text[lit.getStart(sf)];
  const at = (node) =>
    `${file}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}`;
  const editPath = (lit, mod, to) => {
    const q = quote(lit);
    edit(
      lit.getStart(sf),
      lit.getEnd(),
      `${q}${respec(lit.text, mod, to)}${q}`,
    );
  };
  const manualNote = (node, mod, name) => {
    const why = compiled.manual.get(`${mod}#${name}`);
    if (why)
      warnings.push(
        `${at(node)}: ${name} stays on ${mod} (${why}); move it by hand before the old part is retired`,
      );
  };

  for (const st of sf.statements) {
    const isImport = ts.isImportDeclaration(st);
    const isReexport = ts.isExportDeclaration(st) && st.moduleSpecifier;
    if (!isImport && !isReexport) continue;
    if (!ts.isStringLiteral(st.moduleSpecifier)) continue;
    const spec = st.moduleSpecifier.text;
    const mod = moduleOf(spec, file, ui);
    if (!mod || !compiled.touched.has(mod)) continue;
    const q = quote(st.moduleSpecifier);
    const specFor = (m) => `${q}${m === mod ? spec : respec(spec, mod, m)}${q}`;

    if (isImport) {
      const c = st.importClause;
      const named =
        c?.namedBindings && ts.isNamedImports(c.namedBindings)
          ? c.namedBindings
          : null;
      const ns =
        c?.namedBindings && ts.isNamespaceImport(c.namedBindings)
          ? c.namedBindings
          : null;
      if (c?.name) {
        warnings.push(`${at(st)}: default import from ${mod}; edit by hand`);
        continue;
      }
      if (ns) {
        // decided with its uses, below
        bindings.push({
          mod,
          path: st.moduleSpecifier,
          what: "namespace import",
          node: st,
          decl: ns.name,
          symbol: symbolOf(ns.name),
          selections: [],
          opaque: false,
        });
        continue;
      }
      if (!named) {
        // side-effect import: the module moves whole
        const to = compiled.modules.get(mod);
        if (to) {
          edit(
            st.moduleSpecifier.getStart(sf),
            st.moduleSpecifier.getEnd(),
            specFor(to),
          );
          changes.push(`import ${mod} → ${to}`);
        }
        continue;
      }
      const groups = new Map(); // module → [specifier text]
      let moved = false;
      for (const el of named.elements) {
        const importedName = (el.propertyName ?? el.name).text;
        const local = el.name.text;
        const hasAlias = Boolean(el.propertyName);
        manualNote(el, mod, importedName);
        const t = target(compiled, mod, importedName) ?? [mod, importedName];
        const [toMod, toName] = t;
        if (toMod !== mod || toName !== importedName) moved = true;
        const typePrefix = el.isTypeOnly ? "type " : "";
        let piece;
        if (hasAlias || toName === importedName) {
          piece =
            toName === local
              ? `${typePrefix}${toName}`
              : `${typePrefix}${toName} as ${local}`;
        } else if (bound(toName) || (declared.get(local) ?? 0) > 0) {
          // the new name is taken in this file (or the old one is shadowed): keep the file's name
          piece = `${typePrefix}${toName} as ${local}`;
        } else {
          piece = `${typePrefix}${toName}`;
          renames.set(local, toName);
        }
        const jsxProps = compiled.jsx.get(`${mod}#${importedName}`);
        const s = jsxProps && symbolOf(el.name);
        if (s) jsxBySymbol.set(s, jsxProps);
        const part = `${mod}#${importedName}`;
        if (compiled.attrs.has(part) || attrRoots.has(part)) {
          const sym = symbolOf(el.name);
          if (sym) partBySymbol.set(sym, part);
        }
        if (!groups.has(toMod)) groups.set(toMod, []);
        groups.get(toMod).push(piece);
      }
      if (!moved) continue;
      const typeOnly = c.isTypeOnly ? "type " : "";
      const out = [...groups]
        .map(
          ([m, pieces]) =>
            `import ${typeOnly}{ ${pieces.join(", ")} } from ${specFor(m)};`,
        )
        .join("\n");
      edit(st.getStart(sf), st.getEnd(), out);
      changes.push(`import from ${mod} → ${[...groups.keys()].join(", ")}`);
      continue;
    }

    // re-export: `export { X } from "old"` keeps the exported name; `export *` moves whole
    const clause = st.exportClause;
    const typeOnly = st.isTypeOnly ? "type " : "";
    if (!clause) {
      const to = compiled.modules.get(mod);
      const odd = divergent(compiled, mod);
      if (to && !odd.length) {
        edit(
          st.moduleSpecifier.getStart(sf),
          st.moduleSpecifier.getEnd(),
          specFor(to),
        );
        changes.push(`export * from ${mod} → ${to}`);
      } else if (to) {
        // the new module lacks the old names: the barrel keeps exporting them, as aliases. Types go
        // in `export type { … }` (isolatedModules rejects a type re-exported as a value, TS1205);
        // the kind comes from the destination copy, else the old one.
        const groups = new Map(); // `${module}|${"type " | ""}` → [specifier text]
        const unknown = [];
        for (const [old, m, n] of odd) {
          let k = "type";
          if (!st.isTypeOnly) {
            k =
              exportKinds(ts, ui, m)?.get(n) ??
              exportKinds(ts, ui, mod)?.get(old);
            if (!k) unknown.push(old);
          }
          const g = `${m}|${k === "type" ? "type " : ""}`;
          if (!groups.has(g)) groups.set(g, []);
          groups.get(g).push(n === old ? n : `${n} as ${old}`);
        }
        edit(
          st.getStart(sf),
          st.getEnd(),
          [
            `export ${typeOnly}* from ${specFor(to)};`,
            ...[...groups].map(([g, p]) => {
              const [m, t] = g.split("|");
              return `export ${t}{ ${p.join(", ")} } from ${specFor(m)};`;
            }),
          ].join("\n"),
        );
        if (unknown.length)
          warnings.push(
            `${at(st)}: could not read ${to} or ${mod} under ${ui.dir} to tell types from values; ${unknown.join(", ")} were re-exported as values (move types to \`export type\` under isolatedModules)`,
          );
        changes.push(
          `export * from ${mod} → ${to} (old names kept as aliases)`,
        );
        for (const [old, m] of odd) if (m === mod) manualNote(st, mod, old);
      } else
        warnings.push(
          `${at(st)}: export * from ${mod} whose exports move; edit by hand`,
        );
      continue;
    }
    if (!ts.isNamedExports(clause)) {
      warnings.push(`${at(st)}: export * as … from ${mod}; edit by hand`);
      continue;
    }
    const groups = new Map();
    let moved = false;
    for (const el of clause.elements) {
      const importedName = (el.propertyName ?? el.name).text;
      const exported = el.name.text;
      manualNote(el, mod, importedName);
      const [toMod, toName] = target(compiled, mod, importedName) ?? [
        mod,
        importedName,
      ];
      if (toMod !== mod || toName !== importedName) moved = true;
      const typePrefix = el.isTypeOnly ? "type " : "";
      const piece =
        toName === exported
          ? `${typePrefix}${toName}`
          : `${typePrefix}${toName} as ${exported}`;
      if (!groups.has(toMod)) groups.set(toMod, []);
      groups.get(toMod).push(piece);
    }
    if (!moved) continue;
    edit(
      st.getStart(sf),
      st.getEnd(),
      [...groups]
        .map(
          ([m, p]) =>
            `export ${typeOnly}{ ${p.join(", ")} } from ${specFor(m)};`,
        )
        .join("\n"),
    );
    changes.push(`re-export from ${mod} → ${[...groups.keys()].join(", ")}`);
  }

  // Module syntax in the body: import()/require() (bound to a module object), vi/jest calls,
  // `import("…")` types. Any other string is data and is never touched.
  const moduleLiteral = (n) =>
    n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n))
      ? n
      : null;
  const touchedModule = (lit) => {
    const mod = lit && moduleOf(lit.text, file, ui);
    return mod && compiled.touched.has(mod) ? mod : null;
  };
  const destructure = (b, pattern) => {
    for (const el of pattern.elements) {
      const key = el.propertyName ?? el.name;
      if (el.dotDotDotToken || !ts.isIdentifier(key)) b.opaque = true;
      else b.selections.push({ key, element: el });
    }
  };
  const trackDynamic = (call, lit, mod) => {
    const b = {
      mod,
      path: lit,
      what: "dynamic import",
      node: call,
      selections: [],
      opaque: false,
    };
    bindings.push(b);
    let v = call;
    while (ts.isParenthesizedExpression(v.parent)) v = v.parent;
    const p = v.parent;
    // import(x).then((m) => m.Old) · import(x).then(({ Old }) => …)
    if (
      ts.isPropertyAccessExpression(p) &&
      p.expression === v &&
      p.name.text === "then" &&
      ts.isCallExpression(p.parent) &&
      p.parent.expression === p
    ) {
      const cb = p.parent.arguments[0];
      if (!isFunctionLike(ts, cb)) b.opaque = true;
      else {
        const param = cb.parameters[0];
        if (!param) return;
        if (ts.isIdentifier(param.name)) {
          b.decl = param.name;
          b.symbol = symbolOf(param.name);
        } else if (ts.isObjectBindingPattern(param.name))
          destructure(b, param.name);
        else b.opaque = true;
      }
      return;
    }
    // const m = await import(x) · const { Old } = await import(x) · (await import(x)).Old · require
    if (ts.isAwaitExpression(p) && p.expression === v) {
      v = p;
      while (ts.isParenthesizedExpression(v.parent)) v = v.parent;
    }
    const host = v.parent;
    if (
      ts.isPropertyAccessExpression(host) &&
      host.expression === v &&
      host.name.text !== "then"
    ) {
      b.selections.push({ key: host.name, member: host });
      return;
    }
    if (ts.isVariableDeclaration(host) && host.initializer === v) {
      if (ts.isIdentifier(host.name)) {
        b.decl = host.name;
        b.symbol = symbolOf(host.name);
      } else if (ts.isObjectBindingPattern(host.name))
        destructure(b, host.name);
      else b.opaque = true;
      return;
    }
    if (ts.isExpressionStatement(host)) return; // loaded for its side effects
    b.opaque = true;
  };
  const objectOf = (fn) => {
    // () => ({ … }) · async () => ({ … }) · () => { return { … } }
    let body = fn.body;
    if (ts.isBlock(body)) {
      const ret = body.statements.find(ts.isReturnStatement);
      if (body.statements.length !== 1 || !ret?.expression) return null;
      body = ret.expression;
    }
    while (ts.isParenthesizedExpression(body)) body = body.expression;
    return ts.isObjectLiteralExpression(body) ? body : null;
  };
  const mockCall = (call, lit, mod) => {
    const whole = compiled.modules.get(mod);
    const dest = whole ?? mod;
    const factory = call.arguments[1];
    const obj =
      factory && isFunctionLike(ts, factory) ? objectOf(factory) : null;
    if (factory && !obj) {
      if (divergent(compiled, mod).length)
        warnings.push(
          `${at(call)}: mock of ${mod} with a factory the codemod can't read; edit by hand`,
        );
      else if (whole) {
        editPath(lit, mod, whole);
        changes.push(`mock ${mod} → ${whole}`);
      }
      return;
    }
    const keys = [];
    for (const prop of obj?.properties ?? []) {
      if (ts.isSpreadAssignment(prop)) continue;
      const name = prop.name;
      if (!name || !(ts.isIdentifier(name) || ts.isStringLiteral(name))) {
        if (divergent(compiled, mod).length) {
          warnings.push(
            `${at(prop)}: mock of ${mod} with a computed key; edit by hand`,
          );
          return;
        }
        continue;
      }
      const t = target(compiled, mod, name.text) ?? [mod, name.text];
      if (t[0] !== dest) {
        warnings.push(
          `${at(prop)}: mock of ${mod} provides ${name.text}, which ${
            t[0] === mod ? "stays on" : "moves to"
          } ${t[0]}; split the mock by hand`,
        );
        return;
      }
      keys.push([prop, name, t[1]]);
    }
    if (whole) {
      editPath(lit, mod, whole);
      changes.push(`mock ${mod} → ${whole}`);
    }
    for (const [prop, name, to] of keys) {
      if (to === name.text) continue;
      if (ts.isShorthandPropertyAssignment(prop))
        edit(name.getStart(sf), name.getEnd(), `${to}: ${name.text}`);
      else
        edit(
          name.getStart(sf),
          name.getEnd(),
          ts.isStringLiteral(name) ? `${quote(name)}${to}${quote(name)}` : to,
        );
      changes.push(`mock ${mod}.${name.text} → ${to}`);
    }
  };
  const importType = (node, lit, mod) => {
    // import("x").Name · typeof import("x").name · import("x").Name.Member
    let q = node.qualifier;
    while (q && ts.isQualifiedName(q)) q = q.left;
    if (!q) {
      bindings.push({
        mod,
        path: lit,
        what: "import type",
        node,
        selections: [],
        opaque: true,
      });
      return;
    }
    bindings.push({
      mod,
      path: lit,
      what: "import type",
      node,
      selections: [{ key: q }],
      opaque: false,
    });
  };
  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      const how = callKind(ts, node);
      const lit = how && moduleLiteral(node.arguments[0]);
      const mod = touchedModule(lit);
      if (mod && how === "import") trackDynamic(node, lit, mod);
      else if (mod && how === "mock") mockCall(node, lit, mod);
      else if (mod && how === "path") {
        const to = compiled.modules.get(mod);
        if (to) {
          editPath(lit, mod, to);
          changes.push(`"${lit.text}" → ${to}`);
        }
      }
    }
    if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteral(node.argument.literal)
    ) {
      const lit = node.argument.literal;
      const mod = touchedModule(lit);
      if (mod) importType(node, lit, mod);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);

  // Every use of a module object, resolved through the file's scopes: `m.Name` / `NS.Type` select
  // a member; anything else (spread, passed on, `m[k]`) hands the module on unseen.
  const bySymbol = new Map();
  for (const b of bindings) if (b.symbol) bySymbol.set(b.symbol, b);
  if (bySymbol.size) {
    const names = new Set(
      bindings.filter((b) => b.decl).map((b) => b.decl.text),
    );
    const uses = (node) => {
      if (ts.isIdentifier(node) && names.has(node.text)) {
        const b = bySymbol.get(symbolOf(node));
        const p = node.parent;
        if (b && node !== b.decl) {
          if (ts.isPropertyAccessExpression(p) && p.expression === node)
            b.selections.push({ key: p.name, member: p });
          else if (ts.isQualifiedName(p) && p.left === node)
            b.selections.push({ key: p.right });
          else b.opaque = true;
        }
      }
      ts.forEachChild(node, uses);
    };
    uses(sf);
  }

  for (const b of bindings) {
    const whole = compiled.modules.get(b.mod);
    const plan = [];
    const dests = new Set();
    for (const s of b.selections) {
      const name = s.key.text;
      manualNote(s.key, b.mod, name);
      const [m, n] = target(compiled, b.mod, name) ?? [b.mod, name];
      dests.add(m);
      plan.push({ ...s, from: name, to: n });
    }
    const changed = plan.some((s) => s.to !== s.from);
    if (b.opaque) {
      // the module object escapes: only a pure path move is safe
      const odd = divergent(compiled, b.mod);
      if (whole && !odd.length) {
        editPath(b.path, b.mod, whole);
        changes.push(`${b.what} ${b.mod} → ${whole}`);
      } else if (whole || changed)
        warnings.push(
          `${at(b.node)}: ${b.what} of ${b.mod} is used in a way the codemod can't follow, and some of its exports move; edit by hand`,
        );
      continue;
    }
    if (dests.size > 1) {
      warnings.push(
        `${at(b.node)}: ${b.what} of ${b.mod} reads exports that now live in different modules (${[...dests].join(", ")}); edit by hand`,
      );
      continue;
    }
    const dest = dests.size ? [...dests][0] : (whole ?? b.mod);
    if (dest !== b.mod) {
      editPath(b.path, b.mod, dest);
      changes.push(`${b.what} ${b.mod} → ${dest}`);
    }
    for (const s of plan) {
      const props = compiled.jsx.get(`${b.mod}#${s.from}`);
      if (s.to !== s.from) {
        if (s.element && !s.element.propertyName)
          edit(s.key.getStart(sf), s.key.getEnd(), `${s.to}: ${s.from}`);
        else edit(s.key.getStart(sf), s.key.getEnd(), s.to);
        changes.push(`${b.mod}.${s.from} → ${s.to}`);
      }
      if (!props) continue;
      if (s.element) {
        const sym = symbolOf(s.element.name);
        if (sym) jsxBySymbol.set(sym, props);
        continue;
      }
      const tag = s.member?.parent;
      if (
        tag &&
        (ts.isJsxOpeningElement(tag) || ts.isJsxSelfClosingElement(tag)) &&
        tag.tagName === s.member
      )
        addProps(tag, props);
      else if (!tag || !ts.isJsxClosingElement(tag))
        warnings.push(
          `${at(s.key)}: ${s.from} becomes ${s.to}, which needs ${Object.keys(props).join(", ")} where it renders; add them by hand`,
        );
    }
  }

  function addProps(node, props) {
    const have = new Set(
      node.attributes.properties
        .filter((a) => ts.isJsxAttribute(a))
        .map((a) => a.name.getText(sf)),
    );
    const add = Object.entries(props)
      .filter(([k]) => !have.has(k))
      .map(([k, v]) => ` ${k}${attrValue(v)}`)
      .join("");
    if (!add) return;
    edit(node.tagName.getEnd(), node.tagName.getEnd(), add);
    changes.push(
      `<${node.tagName.getText(sf)}> +${Object.keys(props).join(", ")}`,
    );
  }

  // Props the map changes, by resolved binding: values remapped in place, a prop moved to the root
  // the part renders inside. A value or a root the codemod can't read is listed, never guessed.
  if (partBySymbol.size) {
    const partOf = (el) =>
      ts.isIdentifier(el.tagName)
        ? partBySymbol.get(symbolOf(el.tagName))
        : undefined;
    const isTag = (n) =>
      ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n);
    const literals = (attr) => {
      const v = attr.initializer;
      if (v && ts.isStringLiteral(v)) return [v];
      const e = v && ts.isJsxExpression(v) ? v.expression : null;
      if (e && ts.isStringLiteral(e)) return [e];
      if (
        e &&
        ts.isConditionalExpression(e) &&
        ts.isStringLiteral(e.whenTrue) &&
        ts.isStringLiteral(e.whenFalse)
      )
        return [e.whenTrue, e.whenFalse];
      return null;
    };
    const attrOf = (el, name) =>
      el.attributes.properties.find(
        (a) => ts.isJsxAttribute(a) && a.name.getText(sf) === name,
      );
    const cut = (attr) => {
      let start = attr.getStart(sf);
      while (/\s/u.test(text[start - 1])) start--;
      edit(start, attr.getEnd(), "");
    };
    const add = (el, name, value) =>
      edit(el.tagName.getEnd(), el.tagName.getEnd(), ` ${name}="${value}"`);
    const usesOf = (sym) => {
      let uses = 0;
      const count = (n) => {
        if (ts.isIdentifier(n) && n.text === sym.name && symbolOf(n) === sym)
          uses++;
        ts.forEachChild(n, count);
      };
      count(sf);
      return uses;
    };
    const roots = new Map(); // root tag → its rule, for the ones no part reported to
    const reported = new Set();
    const applyRules = (el, part) => {
      let sideways = true;
      for (const [name, rule] of Object.entries(compiled.attrs.get(part))) {
        const attr = attrOf(el, name);
        if (rule.add) {
          // A default that changed: keep the old one where the props say so, list the rest.
          if (attr) continue;
          const kept = Object.entries(rule.when).every(([prop, value]) => {
            const given = attrOf(el, prop);
            const found = given && literals(given);
            return found?.length === 1 && found[0].text === value;
          });
          if (kept) {
            add(el, name, rule.add);
            changes.push(`${name}="${rule.add}" kept`);
          } else
            warnings.push(
              `${at(el)}: <${el.tagName.getText(sf)}> ${rule.otherwise}`,
            );
          continue;
        }
        if (rule.drop) {
          if (!attr) continue;
          cut(attr);
          warnings.push(`${at(attr)}: ${name} is gone (${rule.drop})`);
          continue;
        }
        const found = attr ? literals(attr) : [];
        if (!found || found.some((l) => !(l.text in rule.values))) {
          warnings.push(
            `${at(attr)}: ${name} has a value the codemod can't read; move it to ${rule.as ?? name} by hand`,
          );
          continue;
        }
        if (!rule.root) {
          if (!attr) {
            const value = rule.values[rule.default];
            if (sideways) add(el, name, value);
          } else
            for (const l of found)
              if (rule.values[l.text] !== l.text)
                edit(
                  l.getStart(sf),
                  l.getEnd(),
                  `${quote(l)}${rule.values[l.text]}${quote(l)}`,
                );
          continue;
        }
        // `phone ? "bottom" : "right"`: a side drawer already is a bottom drawer on a phone
        const values = found.length ? found.map((l) => l.text) : [rule.default];
        const value =
          values.find((v) => v === "right" || v === "left") ?? values[0];
        sideways = value === "right" || value === "left";
        let up = el.parent;
        while (
          up &&
          !(
            ts.isJsxElement(up) &&
            up.openingElement !== el &&
            partOf(up.openingElement) === rule.root
          )
        )
          up = up.parent;
        if (up) {
          if (!reported.has(up.openingElement))
            add(up.openingElement, rule.as, rule.values[value]);
          reported.add(up.openingElement);
        } else if (value !== rule.default)
          warnings.push(
            `${at(el)}: ${name}="${value}" belongs on the root as ${rule.as}="${rule.values[value]}", which renders elsewhere; add it by hand`,
          );
        if (attr) {
          cut(attr);
          // the condition's variable may have been for this prop alone
          const cond = attr.initializer?.expression?.condition;
          const sym = cond && ts.isIdentifier(cond) && symbolOf(cond);
          if (sym && usesOf(sym) === 2)
            warnings.push(
              `${at(attr)}: ${cond.text} was only for ${name}; delete it`,
            );
        }
        // A side drawer has its close × by default; an edge one has to ask for it.
        if (!sideways && !attrOf(el, "showCloseButton"))
          edit(el.tagName.getEnd(), el.tagName.getEnd(), " showCloseButton");
        changes.push(`${name} → ${rule.as} on the root`);
      }
    };
    const visitTags = (node) => {
      if (isTag(node)) {
        const part = partOf(node);
        if (part && compiled.attrs.has(part)) applyRules(node, part);
        else if (part && attrRoots.has(part))
          for (const rules of compiled.attrs.values())
            for (const rule of Object.values(rules))
              if (rule.root === part) roots.set(node, rule);
      }
      ts.forEachChild(node, visitTags);
    };
    visitTags(sf);
    for (const [el, rule] of roots)
      if (!reported.has(el)) add(el, rule.as, rule.values[rule.default]);
  }

  // References to renamed import bindings, and JSX props the map adds (by resolved binding).
  if (renames.size || jsxBySymbol.size) {
    const refs = (node) => {
      if (ts.isIdentifier(node) && renames.has(node.text)) {
        const p = node.parent;
        if (ts.isShorthandPropertyAssignment(p) && p.name === node) {
          edit(
            node.getStart(sf),
            node.getEnd(),
            `${node.text}: ${renames.get(node.text)}`,
          );
        } else if (
          ts.isExportSpecifier(p) &&
          !p.parent.parent.moduleSpecifier
        ) {
          if (!p.propertyName && p.name === node)
            edit(
              node.getStart(sf),
              node.getEnd(),
              `${renames.get(node.text)} as ${node.text}`,
            );
          else if (p.propertyName === node)
            edit(node.getStart(sf), node.getEnd(), renames.get(node.text));
        } else if (isReferenceIdentifier(ts, node)) {
          edit(node.getStart(sf), node.getEnd(), renames.get(node.text));
        }
      }
      if (
        jsxBySymbol.size &&
        (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
        ts.isIdentifier(node.tagName)
      ) {
        const props = jsxBySymbol.get(symbolOf(node.tagName));
        if (props) addProps(node, props);
      }
      ts.forEachChild(node, refs);
    };
    refs(sf);
  }

  if (!edits.length) return { text, changes, warnings };
  edits.sort((a, b) => b.start - a.start || b.end - a.end);
  let out = text;
  let last = Infinity;
  for (const e of edits) {
    if (e.end > last) continue; // overlapping edit (already rewritten by its statement)
    out = out.slice(0, e.start) + e.replacement + out.slice(e.end);
    last = e.start;
  }
  return { text: out, changes, warnings };
}

// ── Text rewriting: tokens, classes, data-slot names ──────────────────────────────────────────

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");

export function textRules(map) {
  const rules = [];
  for (const [from, to] of Object.entries(map.tokens ?? {}))
    // --token, --color-token and any utility ending in -token (bg-, border-, ring-, …)
    rules.push({
      re: new RegExp(`(?<=-)${esc(from)}(?![\\w-])`, "gu"),
      to,
      what: `token ${from}`,
    });
  for (const [from, to] of Object.entries(map.classes ?? {})) {
    if (from.startsWith("*-"))
      rules.push({
        re: new RegExp(`(?<=-)${esc(from.slice(2))}(?![\\w-])`, "gu"),
        to: to.slice(2),
        what: `class ${from}`,
      });
    else
      rules.push({
        re: new RegExp(`(?<![\\w-])${esc(from)}(?![\\w-])`, "gu"),
        to,
        what: `class ${from}`,
      });
  }
  for (const [from, to] of Object.entries(map.slots ?? {})) {
    // { drop }: the slot is gone, so the attribute goes, the element keeps its own slot, and what the
    // slot did is said at each place it stood: a removal alone would move the element in silence
    if (typeof to !== "string") {
      rules.push({
        re: new RegExp(`\\s+data-slot=(["'])${esc(from)}\\1`, "gu"),
        to: "",
        warn: `data-slot="${from}" is gone (${to.drop})`,
        what: `data-slot ${from}`,
      });
      continue;
    }
    // a data-slot value or selector naming the part or one of its sub-slots: data-slot="old-…"
    rules.push({
      re: new RegExp(
        `(?<=data-slot["']?\\s*(?:[~^$*|]?=|:)\\s*\\\\?["'\`]?)${esc(from)}(?=$|[-"'\`\\]\\s\\\\])`,
        "gmu",
      ),
      to,
      what: `data-slot ${from}`,
    });
  }
  return rules;
}

export function rewriteText(text, rules) {
  let out = text;
  const changes = [];
  const warnings = [];
  for (const r of rules) {
    r.re.lastIndex = 0;
    if (r.warn)
      for (const m of out.matchAll(r.re)) {
        // the attribute's own line: the match starts at the space before it
        const end = m.index + m[0].length;
        warnings.push({
          line: out.slice(0, end).split("\n").length,
          message: r.warn,
        });
      }
    const next = out.replace(r.re, r.to);
    if (next !== out) changes.push(`${r.what} → ${r.to || "removed"}`);
    out = next;
  }
  return { text: out, changes, warnings };
}

// ── Entry ───────────────────────────────────────────────────────────────────────────────────────

export function run(opts) {
  const root = resolve(opts.root ?? process.cwd());
  const { key, map } = loadMap(opts.map, opts.mapFile);
  const compiled = compileMap(map);
  const ui = resolveUi(root, opts);
  const rules = textRules(map);
  const ts = loadTypescript(root);
  const record = readOwnedRecord(root);
  const kept = (file) =>
    record !== null && !record.has(relative(root, file).split(sep).join("/"));
  const results = [];
  const warnings = [];
  for (const file of walk(root)) {
    let text;
    try {
      if (!statSync(file).isFile()) continue;
      text = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    // Registry copies are replaced by the pull, never rewritten here.
    if (
      !opts.includeOwned &&
      (OWNED.test(text) || (file.startsWith(ui.dir + sep) && !kept(file)))
    )
      continue;
    let out = text;
    const changes = [];
    if (CODE.test(file)) {
      const r = rewriteCode(ts, out, file, compiled, ui);
      out = r.text;
      changes.push(...r.changes);
      warnings.push(...r.warnings);
    }
    const t = rewriteText(out, rules);
    out = t.text;
    changes.push(...t.changes);
    warnings.push(...t.warnings.map((w) => `${file}:${w.line}: ${w.message}`));
    if (out !== text)
      results.push({ file, text: out, changes: [...new Set(changes)] });
  }
  if (!opts.dryRun) for (const r of results) writeFileSync(r.file, r.text);
  return { key, root, ui, results, warnings };
}

export function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(`rename: ${e.message}\n${USAGE}`);
    return 1;
  }
  if (opts.help) {
    console.log(USAGE);
    return 0;
  }
  let report;
  try {
    report = run(opts);
  } catch (e) {
    console.error(`rename: ${e.message}`);
    return 1;
  }
  const { key, root, ui, results, warnings } = report;
  console.log(
    `rename --map ${key}: ${results.length} file(s) ${opts.dryRun ? "would change" : "changed"} (ui ${ui.alias} → ${relative(root, ui.dir) || "."})`,
  );
  for (const r of results)
    console.log(
      `  ${relative(root, r.file).split(sep).join("/")}: ${r.changes.join("; ")}`,
    );
  for (const w of warnings)
    console.warn(
      `  ! ${relative(root, w.split(": ")[0])}: ${w.split(": ").slice(1).join(": ")}`,
    );
  return 0;
}
