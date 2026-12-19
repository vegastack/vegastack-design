// `vegastack-design rename` — move a consuming project onto renamed design-system parts.
//
// The design system renames parts in batches (one map per release, `rename-map.json` › `maps`). The
// new names ship beside the old ones for one release, so a consumer moves in one mechanical commit:
// this command rewrites every import, re-export, dynamic import, `vi.mock` path and reference that
// resolves to a renamed registry module, then the renamed token, class and `data-slot` strings.
//
// It parses with the consumer's OWN `typescript` (web and desktop both have it), so the package adds
// no dependency. A name is touched only where it is imported from the old DS module: a local symbol
// with the same name (a page's own `ChatRow`) is never renamed. Files carrying a registry ownership
// header (`// @vegastack <item>@…`) or inside the `ui` alias directory are registry copies the pull
// replaces, and are skipped.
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
  const touched = new Set([
    ...modules.keys(),
    ...[...exportsMap.keys()].map((k) => k.split("#")[0]),
  ]);
  return { modules, exports: exportsMap, jsx, touched, map };
}

/** Where `old#name` goes: [module, export], or null when it stays. */
export function target(compiled, mod, name) {
  const hit = compiled.exports.get(`${mod}#${name}`);
  if (hit) return hit;
  const m = compiled.modules.get(mod);
  return m ? [m, name] : null;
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
 * Rewrite one source text. Returns { text, changes, warnings } (text === input when nothing moved).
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
  const jsxLocals = new Map(); // local name → props to add
  const namespaces = new Map(); // namespace local → old module

  const edit = (start, end, replacement) =>
    edits.push({ start, end, replacement });
  const quote = (lit) => text[lit.getStart(sf)];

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
      if (!c || (!named && !c.name)) {
        // side-effect import or namespace import: the module moves whole
        const to = compiled.modules.get(mod);
        if (ns) namespaces.set(ns.name.text, mod);
        if (to) {
          edit(
            st.moduleSpecifier.getStart(sf),
            st.moduleSpecifier.getEnd(),
            specFor(to),
          );
          changes.push(`import ${mod} → ${to}`);
        } else if (ns)
          warnings.push(
            `${file}: namespace import of ${mod} whose exports move; edit by hand`,
          );
        continue;
      }
      if (c.name) {
        warnings.push(`${file}: default import from ${mod}; edit by hand`);
        continue;
      }
      const groups = new Map(); // module → [specifier text]
      let moved = false;
      for (const el of named.elements) {
        const importedName = (el.propertyName ?? el.name).text;
        const local = el.name.text;
        const hasAlias = Boolean(el.propertyName);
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
        if (jsxProps) jsxLocals.set(renames.get(local) ?? local, jsxProps);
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
    if (!clause) {
      const to = compiled.modules.get(mod);
      if (to) {
        edit(
          st.moduleSpecifier.getStart(sf),
          st.moduleSpecifier.getEnd(),
          specFor(to),
        );
        changes.push(`export * from ${mod} → ${to}`);
      } else
        warnings.push(
          `${file}: export * from ${mod} whose exports move; edit by hand`,
        );
      continue;
    }
    if (!ts.isNamedExports(clause)) {
      warnings.push(`${file}: export * as … from ${mod}; edit by hand`);
      continue;
    }
    const groups = new Map();
    let moved = false;
    for (const el of clause.elements) {
      const importedName = (el.propertyName ?? el.name).text;
      const exported = el.name.text;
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
    const typeOnly = st.isTypeOnly ? "type " : "";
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

  // Dynamic imports, vi.mock/jest.mock paths and other module strings; `m.Old` after a dynamic import.
  const dynamicLocals = new Map(); // identifier bound to a dynamic import's module object → old module
  const renameMember = (nameNode, mod) => {
    const t = target(compiled, mod, nameNode.text);
    if (t && t[1] !== nameNode.text) {
      edit(nameNode.getStart(sf), nameNode.getEnd(), t[1]);
      changes.push(`${mod}.${nameNode.text} → ${t[1]}`);
    }
  };
  const visit = (node) => {
    if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      !ts.isImportDeclaration(node.parent) &&
      !ts.isExportDeclaration(node.parent)
    ) {
      const mod = moduleOf(node.text, file, ui);
      const to = mod && compiled.modules.get(mod);
      if (
        to &&
        (node.text.startsWith(`${ui.alias}/`) || node.text.startsWith("."))
      ) {
        const q = quote(node);
        edit(
          node.getStart(sf),
          node.getEnd(),
          `${q}${respec(node.text, mod, to)}${q}`,
        );
        changes.push(`"${node.text}" → ${to}`);
      }
      if (
        mod &&
        compiled.touched.has(mod) &&
        ts.isCallExpression(node.parent) &&
        node.parent.expression.kind === ts.SyntaxKind.ImportKeyword
      ) {
        trackDynamic(node.parent, mod);
      }
    }
    if (
      ts.isPropertyAccessExpression(node) &&
      ts.isIdentifier(node.expression)
    ) {
      const ns =
        namespaces.get(node.expression.text) ??
        dynamicLocals.get(node.expression.text);
      if (ns) renameMember(node.name, ns);
    }
    if (ts.isQualifiedName(node) && ts.isIdentifier(node.left)) {
      const ns = namespaces.get(node.left.text);
      if (ns) renameMember(node.right, ns);
    }
    ts.forEachChild(node, visit);
  };
  const trackDynamic = (call, mod) => {
    // import(x).then((m) => m.Old) · import(x).then(({ Old }) => …)
    const p = call.parent;
    if (
      ts.isPropertyAccessExpression(p) &&
      p.name.text === "then" &&
      ts.isCallExpression(p.parent)
    ) {
      const cb = p.parent.arguments[0];
      const param =
        cb && (ts.isArrowFunction(cb) || ts.isFunctionExpression(cb))
          ? cb.parameters[0]
          : null;
      if (param && ts.isIdentifier(param.name))
        dynamicLocals.set(param.name.text, mod);
      if (param && ts.isObjectBindingPattern(param.name))
        renameBinding(param.name, mod);
    }
    // const m = await import(x) · const { Old } = await import(x)
    const aw = ts.isAwaitExpression(p) ? p : null;
    const decl = aw && ts.isVariableDeclaration(aw.parent) ? aw.parent : null;
    if (decl && ts.isIdentifier(decl.name))
      dynamicLocals.set(decl.name.text, mod);
    if (decl && ts.isObjectBindingPattern(decl.name))
      renameBinding(decl.name, mod);
  };
  const renameBinding = (pattern, mod) => {
    for (const el of pattern.elements) {
      const key = el.propertyName ?? el.name;
      if (!ts.isIdentifier(key)) continue;
      const t = target(compiled, mod, key.text);
      if (!t || t[1] === key.text) continue;
      if (el.propertyName) edit(key.getStart(sf), key.getEnd(), t[1]);
      else edit(key.getStart(sf), key.getEnd(), `${t[1]}: ${key.text}`);
      changes.push(`${mod}.${key.text} → ${t[1]}`);
    }
  };
  visit(sf);

  // References to renamed import bindings, and JSX props the map adds.
  if (renames.size || jsxLocals.size) {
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
        (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
        ts.isIdentifier(node.tagName)
      ) {
        const original =
          [...renames].find(([, v]) => v === node.tagName.text)?.[0] ??
          node.tagName.text;
        const props =
          jsxLocals.get(renames.get(node.tagName.text) ?? node.tagName.text) ??
          jsxLocals.get(original);
        if (props) {
          const have = new Set(
            node.attributes.properties
              .filter((a) => ts.isJsxAttribute(a))
              .map((a) => a.name.getText(sf)),
          );
          const add = Object.entries(props)
            .filter(([k]) => !have.has(k))
            .map(([k, v]) => ` ${k}${attrValue(v)}`)
            .join("");
          if (add) {
            edit(node.tagName.getEnd(), node.tagName.getEnd(), add);
            changes.push(
              `<${node.tagName.text}> +${Object.keys(props).join(", ")}`,
            );
          }
        }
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
  for (const [from, to] of Object.entries(map.slots ?? {}))
    // a data-slot value or selector naming the part or one of its sub-slots: data-slot="old-…"
    rules.push({
      re: new RegExp(
        `(?<=data-slot["']?\\s*(?:[~^$*|]?=|:)\\s*\\\\?["'\`]?)${esc(from)}(?=$|[-"'\`\\]\\s\\\\])`,
        "gmu",
      ),
      to,
      what: `data-slot ${from}`,
    });
  return rules;
}

export function rewriteText(text, rules) {
  let out = text;
  const changes = [];
  for (const r of rules) {
    r.re.lastIndex = 0;
    const next = out.replace(r.re, r.to);
    if (next !== out) changes.push(`${r.what} → ${r.to}`);
    out = next;
  }
  return { text: out, changes };
}

// ── Entry ───────────────────────────────────────────────────────────────────────────────────────

export function run(opts) {
  const root = resolve(opts.root ?? process.cwd());
  const { key, map } = loadMap(opts.map, opts.mapFile);
  const compiled = compileMap(map);
  const ui = resolveUi(root, opts);
  const rules = textRules(map);
  const ts = loadTypescript(root);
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
    // Registry copies (the `ui` alias directory, or a file with an ownership header) are replaced
    // by the pull, never rewritten here.
    if (
      !opts.includeOwned &&
      (OWNED.test(text) || file.startsWith(ui.dir + sep))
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
