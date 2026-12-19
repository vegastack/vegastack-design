# What a PR carries, in full

Two mechanics worth knowing. JSON payloads carry no provenance header — a `//` comment would break
them, so `registry-header`/`verify-headers` skip `.json` files and item-level `meta.integrity`
covers them instead. And `public/r` is pruned to current items on every build: `shadcn build` is
additive-only, so a renamed or removed item's stale JSON would otherwise linger and could re-stamp a
source file with a dead identity.

**Four artefacts per PR: the source, its preview, its MDX page, and a changeset** (plus a test only
for a declared invariant, DOC-13). Everything else in
this list travels WITH one of those four — the preview and barrel entry belong to the page, the
registry item and the contract record belong to the source — and none of them is a separate errand.
When the change moves doctrine or instructions, the same PR updates `design.md`, the affected skill
(and its mirror, via `pnpm gen`) or `AGENTS.md`/`docs/RUNBOOK.md`. Never leave them for a later PR.

**A BLOCK carries the same four, in a different shape** (Batch 8 of the shadcn reset,
2026-09-18). A block is a copy-once PAGE with no prop surface, so: its source is
`packages/ui/registry/blocks/<name>/page.tsx` plus `components/*.tsx`, and those parts import each
other RELATIVELY (`./components/<x>`) — never `@/components/<x>`, which upstream uses and which
would make fifteen blocks fight over one flat `components/<x>.tsx` on install. It has no test
unless it holds a declared invariant (DOC-13); its preview is what the Sonnet pass captures. Its page lives under `apps/docs/content/docs/blocks/` and is NOT
under the docs canon. Its contract record goes in `contracts.blocks`, and a block whose source is
upstream's (it is named in `vendor/shadcn/4.21.0/manifest.json`) is exempt from
`verify-public-api-docs` for the same reason a migrated component is — adding JSDoc to upstream's
file would be a hunk with no decision ID behind it.

For component `<name>` (PascalCase `<Name>`), in dependency order:

1. **`packages/ui/registry/ui/<name>.tsx`** — or `.ts` for a pure hook (`type: registry:hook`).
   A module with **no React in it at all** — a dataset, a lookup, an exported class-string recipe —
   is a `registry:lib` instead: it lives in `packages/ui/registry/lib/<name>.ts`, targets
   `@lib/<name>.ts`, is imported as `@/lib/<name>`, and is modeled in the contract's `libs` bucket
   (family `lib`, wave `Libs`) with `docs: "shared-guide-only"` — no docs page, no preview, no VRT
   route, and a test only for a declared invariant. `drag-item` is one. Reach for it
   when two components would otherwise carry the same bulk data or the same class string.
   `'use client'` only if interactive. JSDoc every exported prop (`@default` where relevant) so
   `ApiTable` renders correctly; JSDoc the component with an `@example`. Export a named
   `<Name>Props` and any `<name>Variants` CVA.
2. **`packages/ui/registry/ui/<name>.test.tsx`** — only when the component holds a behaviour
   invariant that can break silently (DOC-13); one test per invariant, listed in the record's
   `invariants` and `testFiles`. See [testing.md](testing.md).
3. **`apps/docs/components/preview/<name>.tsx`** — starts with `'use client';` (RSC-safety for
   compound sub-part access, not just interactivity). Named example functions each wrapped in
   `<Wrapper>`, importing from `@/components/ui/<name>`. Export `<name>()` plus
   `<name>Variants()`/`<name>Sizes()`/`<name>States()` as applicable.
4. **`apps/docs/content/docs/components/<name>.mdx`** — written to `design.md` § Docs canon, which
   `tooling/content-lint.mjs` enforces. Frontmatter (row 0): `title`, `description`, `audience`,
   `registry` (the item name — required, never inferred from the slug), `status`, `since`, `a11y`,
   `preview`. Sections, in this order and no others:
   Install (`<InstallSteps name="<name>" />`) → Usage → Scope (composites) →
   Anatomy (`<Anatomy name="<name>" />`, required when the item exports more than one component
   part) → Examples (`<ComponentPreview …/>`) → Playground (a curated `<…Playground />`, or the
   Story explorer where none exists, or neither — never both, DD-3) → API Reference
   (`<ApiTable path="../../packages/ui/registry/ui/<name>.tsx" name="<Name>Props" />`) →
   Accessibility (keyboard table + `<StatesTested name="<name>" />`) → Do/Don't (`<DoDont …/>`) →
   Deviations. The generated halves are never hand-typed.
   **No `{@link}`** — MDX parses `{…}` as JS; use inline code.

   **For an upstream-backed component the Examples section is not yours to shape.** Its `###`
   headings are upstream's own docs sections, in upstream's order, taken from
   `vendor/shadcn/4.21.0/docs/<name>.json`, and each one carries its own live
   `<ComponentPreview name="…" />` whose fixture is built from upstream's example code (adapted only
   for our import paths). `tooling/upstream/verify-variant-coverage.mjs` matches them occurrence by
   occurrence in document order — so upstream's two same-titled `Custom Items` sections on `combobox`
   need two headings and two different previews — and rejects a preview name the barrel does not
   export. Upstream has a section we cannot support is a **stop-and-ask**, never a silent omission.

   **The page then closes with `## Deviations`** (canon row 10): one bullet per decision ID the
   component's patch implements, in the patch header's order, one line each. A component whose patch
   is only the `cn` import says so and lists DOC-2 alone. Nothing follows it. A component that is
   **ours** has no Deviations section and closes on Do / Don't instead.

   **A component that is ours writes its own section list**, since there is no upstream page to
   mirror, and it must be recorded in `packages/ui/upstream/ours.json`.

5. **`registry.json` item** — `type`, `title`, `description`, `categories`, `dependencies`, and
   **`registryDependencies` namespaced `@vegastack/<name>`**
   for every other `@vegastack` component imported from `@/components/ui/*` (a bare `"toggle"`
   resolves to shadcn's own radix component and overwrites ours). `files: [{ path: "…", type: "…",
target: "@ui/<name>.tsx" }]` — the `@ui/` placeholder, never a hard-coded path, resolves to each
   consumer's configured `aliases.ui`. `meta: { whenToUse, whenNotToUse, version }`.
   `verify-registry-deps.mjs` fail-closes on phantom AND missing deps — let the gate catch drift
   rather than hand-guessing _which_ deps to list.

   It also checks version ranges, against the version `pnpm-lock.yaml` actually resolves for
   `packages/ui` — so take each `dependencies` pin from `packages/ui/package.json`, which declares
   that version, and never from a neighbouring registry item, which was stamped at a different time.
   A pin that does not admit the installed version fails the gate by name. (Until 2026-09-18 the
   check compared against the FLOOR of the workspace's own range, which a range always admits, so it
   could only notice two declarations disagreeing — that is how `lucide-react` once shipped at both
   `^1.20.0` and `^0.525.0` across a major boundary.)

6. **A changeset** — `pnpm changeset`. Its body OPENS with one of the eight CHANGELOG section
   emoji (`🧩 🔧 🗑 🛠 📦 📚 🐛 ⚠️`), which is how the release entry is assembled at version time;
   `tooling/changeset-lint.mjs` fails the lint chain without one. Do **not** hand-edit
   `/CHANGELOG.md` — `tooling/changelog-assemble.mjs` writes the entry once per release.
7. **`apps/docs/components/preview/index.tsx`** barrel re-export + the nav entry in
   `apps/docs/content/docs/components/meta.json` (pick the right group heading; see the file for the
   convention).
8. **The contract record** — add (for a new component) or UPDATE (for a change to variants, sizes,
   states, motion, engines, invariants or test files) the component's record in
   [`packages/ui/component-contracts.json`](../../../../packages/ui/component-contracts.json), then run
   `pnpm design:derived`. It refreshes the committed prose surfaces (the component matrix, the
   public skill roster, the audit register, README § Inventory) — commit those
   — and it writes the two **untracked build outputs**,
   `apps/docs/lib/home-component-catalog.generated.ts` and
   `apps/docs/components/animated-icon-gallery.generated.tsx` (`tooling/lib/derived-build-outputs.mjs`
   is the list). `prepare:content` writes those, `.gitignore` excludes them, and there is nothing to
   stage — the authority you commit is the contract record. No lane consumes a generated route list
   any more: the visual check is the Sonnet preview pass over the preview barrel (DOC-13). Never
   hand-edit a generated file, and never leave a skipped test (rejected by
   `tooling/content-lint.mjs`).
