#!/usr/bin/env node
// Fail-closed inventory for every canonical component that mounts UI outside its theme subtree.
// A `.vs-marketing` class cannot cross a portal boundary by inheritance, so each owner must read
// the internal theme scope and attach it to a real element rendered inside the portal/engine host.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

const ROOT = "packages/ui/registry/ui";

// This is deliberately explicit as well as discoverable: adding/removing a portal is an audited
// architecture change, not something that should silently change the expected coverage count.
const EXPECTED_HOSTS = new Map([
  // `floating-surface.tsx` was the single portal host for every anchored overlay from the
  // 2026-09-07 audit (B3-01), and it is GONE. The reset emptied it one batch at a time — tooltip in
  // Batch 2, select and combobox in Batch 3, popover, hover-card and the two menus in Batch 4,
  // navigation-menu in Batch 5 — until its last two consumers, `emoji-picker` and
  // `shortcut-overlay`, used it only for the panel-search row and no portal at all. Batch 7a
  // retired it (extras.md RETIRE: "each upstream popup owns its chrome"), so it has no entry here:
  // both of those overlays now compose `popover` and `dialog`, whose own entries below carry the
  // scope for them.
  // Batch 5 put `navigation-menu` on upstream's file, which hosts its own Portal around the
  // Positioner instead of composing `floating-surface`. Same host shape as the other anchored
  // overlays: `NavigationMenuPositioner` reads `useInternalThemeScope()` and attaches it to the
  // Positioner INSIDE the portal. That is also why the file gains `'use client'` (API-16) — a hook
  // call needs the boundary, and upstream ships none.
  [
    "packages/ui/registry/ui/navigation-menu.tsx",
    ["NavigationMenuPrimitive.Portal"],
  ],
  // Modal surfaces own their own portal — they position themselves rather than an anchor, so they
  // never went through the floating composer. Batch 4 of the shadcn reset put them on
  // upstream's files: each one's exported pass-through `*Portal` reads `useInternalThemeScope()`
  // and wraps its children in a `display: contents` element carrying the class. A `contents`
  // wrapper generates no box, so it cannot become a containing block for the fixed-positioned
  // backdrop or popup inside it; what it does is restore inheritance after the portal jumps to
  // `<body>`, for the exported escape hatch as well as for `*Content`.
  ["packages/ui/registry/ui/alert-dialog.tsx", ["AlertDialogPrimitive.Portal"]],
  ["packages/ui/registry/ui/dialog.tsx", ["DialogPrimitive.Portal"]],
  // Base UI's Drawer, the same shape. `sheet.tsx` is a layer over it and hosts no portal (OVL-33).
  ["packages/ui/registry/ui/drawer.tsx", ["DrawerPrimitive.Portal"]],
  ["packages/ui/registry/ui/toast.tsx", ["ToastPrimitive.Portal"]],
  // The anchored overlays Batch 4 moved off `floating-surface.tsx`, the same way Tooltip left it
  // in Batch 2 and Select/Combobox in Batch 3: each is upstream's file now and hosts its own
  // Portal, with the scope attached to the Positioner INSIDE it.
  ["packages/ui/registry/ui/popover.tsx", ["PopoverPrimitive.Portal"]],
  // CommentPopover (ours, 2026-09-29) anchors Base UI's popover to a virtual rect, which upstream's
  // PopoverContent does not expose, so it hosts the Portal itself — scoped on its Positioner, the
  // same shape as popover.tsx.
  ["packages/ui/registry/ui/comment-margin.tsx", ["PopoverPrimitive.Portal"]],
  ["packages/ui/registry/ui/hover-card.tsx", ["PreviewCardPrimitive.Portal"]],
  // TWO hosts each, because upstream has two: the exported pass-through `*Portal` (scoped through
  // a `contents` wrapper) and `*Content`'s own portal (scoped on its Positioner). Menubar is
  // deliberately absent — it opens no portal of its own, composing dropdown-menu's parts instead,
  // which is why its patch header records OVL-13 as a no-hunk decision and `menubar.test.tsx`
  // asserts the rendered popup carries the scope.
  [
    "packages/ui/registry/ui/dropdown-menu.tsx",
    ["MenuPrimitive.Portal", "MenuPrimitive.Portal"],
  ],
  [
    "packages/ui/registry/ui/context-menu.tsx",
    ["ContextMenuPrimitive.Portal", "ContextMenuPrimitive.Portal"],
  ],
  // Tooltip left `floating-surface.tsx` in Batch 2 of the shadcn reset: it is now upstream's file,
  // which hosts its own `Tooltip.Portal`. OVL-13 is the patch hunk that makes that host scoped —
  // `TooltipContent` reads `useInternalThemeScope()` and attaches it to the Positioner INSIDE the
  // portal. Each of Batches 4 and 5 moves the remaining anchored overlays here the same way.
  ["packages/ui/registry/ui/tooltip.tsx", ["TooltipPortal"]],
  // Select and Combobox left `floating-surface.tsx` in Batch 3 of the shadcn reset, the same way
  // Tooltip left it in Batch 2: they are upstream's files now, and each hosts its own Portal.
  // OVL-13 is the patch hunk that makes those hosts scoped — `SelectContent` and `ComboboxContent`
  // read `useInternalThemeScope()` and attach it to the Positioner INSIDE the portal.
  ["packages/ui/registry/ui/select.tsx", ["SelectPrimitive.Portal"]],
  ["packages/ui/registry/ui/combobox.tsx", ["ComboboxPrimitive.Portal"]],
  // TextEdit's own floating parts (the drag handle, table grips and "+" bars, drop line) follow
  // the document, not an anchor element — `FloatingLayer` is a raw `createPortal` to `<body>` inside
  // a `contents` wrapper carrying `useInternalThemeScope()`. The second is each image's ⋯ menu
  // trigger, portaled into its node view's slot INSIDE the editor (never `<body>`), so it stays in
  // the theme subtree; its menu popup is a scoped `DropdownMenuContent`.
  [
    "packages/ui/registry/ui/text-edit-editor.tsx",
    ["createPortal", "createPortal"],
  ],
  // The caret-anchored suggestion list behind TextEdit's slash and mention menus and
  // TemplateEditor's placeholder picker (Regent #423 gave the three one owner): it must keep focus
  // and the caret in the editor, so no Base UI popup fits — a `position: fixed` listbox portaled to
  // `<body>` inside a `contents` wrapper carrying `useInternalThemeScope()`.
  ["packages/ui/registry/ui/suggestion-menu.tsx", ["createPortal"]],
  // DocumentLayoutDecisionBar's dock space (Regent O-7, API-36): on a phone the bar floats over the
  // window's bottom, so it portals an EMPTY, aria-hidden spacer into its own layout's grid (never
  // `<body>`) to keep that much room under the page's end. It stays inside the theme subtree and
  // paints nothing, so it carries no scope of its own.
  ["packages/ui/registry/ui/document-layout-tools.tsx", ["createPortal"]],
  // ReviewBlock's list bar with `barContainer`: it portals into the page column the host names (never
  // `<body>`), so the bar stands at that column's foot after whatever the page holds. The host picks
  // the element, so the bar carries `useInternalThemeScope()` on its own root.
  ["packages/ui/registry/ui/review-block.tsx", ["createPortal"]],
  // MarkdownView's selection Comment button (Regent Pages #469): like TextEdit's bubble it must
  // leave the reader's selection where it is, so no Base UI popup fits — a `position: fixed`
  // toolbar portaled to `<body>`, carrying `useInternalThemeScope()` on its own root.
  ["packages/ui/registry/ui/markdown-view-client.tsx", ["createPortal"]],
  // FloatingCellEditor's lock layer (Regent Tables grid): an invisible `position: fixed` surface
  // portaled to `<body>` so a transformed or clipped grid row cannot shrink it to the row; it
  // paints nothing, and carries `useInternalThemeScope()` on its own root like the toolbar above.
  ["packages/ui/registry/ui/floating-cell-editor.tsx", ["createPortal"]],
  // FileViewer's lazily loaded stages put their own controls (Copy, Find, Present) in the viewer's
  // header: they portal into a slot that header renders, inside the viewer's own popup (never
  // `<body>`), so they stay in its theme subtree and carry no scope of their own.
  ["packages/ui/registry/ui/file-viewer-stage.tsx", ["createPortal"]],
  // FilterBuilder's Match all | Match any switch, when its host gives it a place in the panel's
  // head: it portals into that slot, inside the same panel or sheet (never `<body>`), so it stays
  // in the theme subtree and carries no scope of its own.
  ["packages/ui/registry/ui/filter-builder.tsx", ["createPortal"]],
  // A phone sheet's one head (TBH-14): ListToolbarSheetAction and a drilled-in page's action
  // (Done, Clear) portal into the end slot of the head the sheet itself renders, inside the drawer
  // (never `<body>`), so they stay in its theme subtree and carry no scope of their own.
  [
    "packages/ui/registry/ui/list-toolbar.tsx",
    ["createPortal", "createPortal"],
  ],
]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      if (name !== "icons") walk(path, out);
    } else if (name.endsWith(".tsx") && !name.endsWith(".test.tsx")) {
      out.push(path.replaceAll("\\", "/"));
    }
  }
  return out;
}

function isPortalHost(tag, portalAliases) {
  const leaf = tag.split(".").at(-1);
  return leaf === "Portal" || portalAliases.has(tag);
}

function nearestFunction(ancestors) {
  return [...ancestors]
    .reverse()
    .find(
      (node) =>
        ts.isFunctionDeclaration(node) ||
        ts.isFunctionExpression(node) ||
        ts.isArrowFunction(node) ||
        ts.isMethodDeclaration(node),
    );
}

function functionLabel(node, sf) {
  if ("name" in node && node.name) return node.name.getText(sf);
  if (ts.isVariableDeclaration(node.parent) && node.parent.name)
    return node.parent.name.getText(sf);
  return "<anonymous>";
}

const observed = new Map();
const violations = [];

for (const file of walk(ROOT)) {
  const src = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(
    file,
    src,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const portalAliases = new Set();
  const createPortalBindings = new Set();
  const reactDomNamespaces = new Set();
  const importedScopeHook = sf.statements.some((statement) => {
    // The hook lives at the `/theme-scope` subpath: it calls `React.createContext()` at module
    // scope, so re-exporting it from the root entry would make that entry crash under the
    // `react-server` condition for every server-safe component that imports `cn` from it.
    // The bare root specifier stays accepted so a stale import is reported as a violation
    // by the scope check below rather than silently skipped here.
    if (
      !ts.isImportDeclaration(statement) ||
      (statement.moduleSpecifier.text !== "@vegastack/design/theme-scope" &&
        statement.moduleSpecifier.text !== "@vegastack/design")
    ) {
      return false;
    }
    const bindings = statement.importClause?.namedBindings;
    return (
      bindings &&
      ts.isNamedImports(bindings) &&
      bindings.elements.some(
        (element) =>
          element.propertyName?.text === "useInternalThemeScope" ||
          element.name.text === "useInternalThemeScope",
      )
    );
  });
  for (const statement of sf.statements) {
    if (
      !ts.isImportDeclaration(statement) ||
      !ts.isStringLiteral(statement.moduleSpecifier)
    )
      continue;
    const spec = statement.moduleSpecifier.text;
    const bindings = statement.importClause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) {
      for (const element of bindings.elements) {
        const imported = (element.propertyName ?? element.name).text;
        if (imported === "Portal") portalAliases.add(element.name.text);
        if (spec === "react-dom" && imported === "createPortal") {
          createPortalBindings.add(element.name.text);
        }
      }
    }
    if (spec === "react-dom" && bindings && ts.isNamespaceImport(bindings)) {
      reactDomNamespaces.add(bindings.name.text);
    }
  }
  // A module-scope alias of a primitive's Portal (`const TooltipPortal = TooltipPrimitive.Portal`,
  // tooltip.tsx: React Compiler copies a namespace a component reads into a local, which keeps the
  // whole primitive in every bundle) hosts a portal like the member it names.
  for (const statement of sf.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const decl of statement.declarationList.declarations) {
      if (
        ts.isIdentifier(decl.name) &&
        decl.initializer &&
        ts.isPropertyAccessExpression(decl.initializer) &&
        decl.initializer.name.text === "Portal"
      ) {
        portalAliases.add(decl.name.text);
      }
    }
  }
  const hosts = [];
  const ancestors = [];

  function visit(node) {
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const tag = node.tagName.getText(sf);
      if (isPortalHost(tag, portalAliases)) {
        hosts.push(tag);
        const owner = nearestFunction(ancestors);
        const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
        if (!owner) {
          violations.push(
            `${file}:${line + 1} ${tag} has no component/function owner`,
          );
        } else {
          const ownerText = owner.getText(sf);
          const hook = ownerText.match(
            /\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*useInternalThemeScope\s*\(\s*\)/,
          );
          if (!importedScopeHook || !hook) {
            violations.push(
              `${file}:${line + 1} ${functionLabel(owner, sf)} renders ${tag} without calling useInternalThemeScope()`,
            );
          } else {
            const scopeName = hook[1];
            let scopedClassName = false;
            function inspectOwner(child) {
              if (
                ts.isJsxAttribute(child) &&
                child.name.getText(sf) === "className"
              ) {
                if (
                  new RegExp(`\\b${scopeName}\\b`).test(
                    child.initializer?.getText(sf) ?? "",
                  )
                ) {
                  scopedClassName = true;
                }
              }
              ts.forEachChild(child, inspectOwner);
            }
            // Scope must be attached inside this exact portal/engine subtree; using it on the
            // trigger or another sibling in the owner would not restore inheritance after the
            // portal jumps to `<body>`.
            inspectOwner(ts.isJsxOpeningElement(node) ? node.parent : node);
            if (!scopedClassName) {
              violations.push(
                `${file}:${line + 1} ${functionLabel(owner, sf)} reads ${scopeName} but does not attach it through a className inside ${tag}`,
              );
            }
          }
        }
      }
    }
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      const rawCreatePortal =
        (ts.isIdentifier(expression) &&
          createPortalBindings.has(expression.text)) ||
        (ts.isPropertyAccessExpression(expression) &&
          ts.isIdentifier(expression.expression) &&
          reactDomNamespaces.has(expression.expression.text) &&
          expression.name.text === "createPortal");
      if (rawCreatePortal) {
        const tag = "createPortal";
        hosts.push(tag);
        const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
        if (!EXPECTED_HOSTS.get(file)?.includes(tag))
          violations.push(
            `${file}:${line + 1} raw ${tag}() bypasses the reviewed portal host contract; use an inventoried, theme-scoped host`,
          );
      }
    }
    ancestors.push(node);
    ts.forEachChild(node, visit);
    ancestors.pop();
  }

  visit(sf);
  if (hosts.length > 0) observed.set(file, hosts);
}

for (const [file, expected] of EXPECTED_HOSTS) {
  const actual = observed.get(file) ?? [];
  if (
    actual.length !== expected.length ||
    actual.some((host, index) => host !== expected[index])
  ) {
    violations.push(
      `${file} portal inventory changed: expected [${expected.join(", ")}], observed [${actual.join(", ")}]`,
    );
  }
}
for (const [file, hosts] of observed) {
  if (!EXPECTED_HOSTS.has(file)) {
    violations.push(
      `${file} introduces unreviewed portal host(s) [${hosts.join(", ")}]; add a scoped, rationale-reviewed inventory record`,
    );
  }
}

if (violations.length > 0) {
  console.error(`✗ portal theme scope: ${violations.length} violation(s)`);
  for (const violation of violations) console.error(`  - ${violation}`);
  process.exit(1);
}

const hostCount = [...observed.values()].reduce(
  (sum, hosts) => sum + hosts.length,
  0,
);
console.log(
  `✓ portal theme scope: ${observed.size} canonical owners / ${hostCount} hosts are explicitly inventoried and scoped`,
);
