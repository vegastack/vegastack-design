---
name: component
description: The authoring contract for adding a NEW component to the vegastack-design repo or changing an existing one — the upstream-first loop, single source of truth, tokens, naming rules and API canon, the skeleton and phone-contract duties every part carries, responsive and accessibility checklists, the four artefacts every PR carries, and the local verify loop. Use when asked to add, build, scaffold, rename, update, change, fix, or refactor a component, hook, or block in this repo. Not for building app screens from existing parts (vegastack-ui), reviewing a branch (ds-review) or releasing (ds-release).
---

# Authoring or changing a component

**First question, always: does upstream ship this component?**

```bash
ls vendor/shadcn/4.21.0/ui/<name>.tsx                              # upstream ships it?
node -p "!!require('./packages/ui/upstream/ours.json').items['<name>']"   # or is it one of ours?
```

If it exists in `vendor/`, the file you ship is **upstream's file plus an approved patch**, and the
per-component loop below is the whole procedure. If it does not, it is one of ours: § 1 onward is the
authoring contract, and it must be recorded in `packages/ui/upstream/ours.json` or the parity gate
fails it.

Reference implementations — read the source, not a description of it. Upstream-backed:
`packages/ui/registry/ui/button.tsx` with `packages/ui/upstream/patches/button.patch` beside it (six
decision IDs, one hunk each). Ours: `date-picker.tsx` (a keeper that composes upstream's `calendar`,
`popover` and `button`). The per-file rules are the sections below and `design-lint`.

**What is authoritative, in order:** `vendor/shadcn/4.21.0/` and the `tooling/upstream/*` gates (they
decide what a shared component may contain) → existing component source and `tooling/design-lint.mjs`
(they define what passes) → `design.md` (the gated doctrine) → the official docs for the Base UI /
Tailwind / React versions in `package.json`. Anything in `docs/plans/` is a point-in-time record of a
past decision, not a description of the system today.

**No new decisions.** A difference from upstream is legal only if
`packages/ui/upstream/decisions.json` marks its ID **ours**. If the case is not covered, stop and ask
MK; never invent a row, and never re-open a settled one because the code is awkward. Two subagents
invented `A11Y-14` and `A11Y-15` during the reset; both were reverted and the numbers are permanently
burned.

**`design.md` is living, and a direction change owes it an update — in this same PR.**
`pnpm design:sync:check` gates only the derived surfaces and cannot tell you the prose went stale, so
that judgment is yours and skipping it is how the doctrine rots.

Deep reference, loaded on demand:

- [references/tokens.md](references/tokens.md) — the complete token vocabulary and the
  arbitrary-value / inline-style contracts. Read before writing any class string.
- [references/testing.md](references/testing.md) — what earns a test (DOC-13) and the browser-mode
  conventions for an invariant test.
- [references/conventions.md](references/conventions.md) — where a new thing goes, and the checklist
  before adding a prop.
- [references/motion-mechanisms.md](references/motion-mechanisms.md) — Base UI lifecycle, keyed and
  docked presence, animated-icon handles. Read before animating anything.
- [references/checklists.md](references/checklists.md) — the responsive and accessibility checklists.
  Read before opening the PR.
- [references/pr-artefacts.md](references/pr-artefacts.md) — every file a component or block PR
  touches, in dependency order.

## The per-component loop (upstream-backed components)

Every component shadcn ships is **upstream's file plus an approved patch**. Do exactly this, every
time — including when you are only changing one class:

```bash
N=button
cp vendor/shadcn/4.21.0/ui/$N.tsx packages/ui/registry/ui/$N.tsx   # 1. upstream, verbatim
#                                                                    2. apply mapped exceptions only
pnpm upstream:diff $N                                              # 3. regenerate the patch
#                                                                    4. preview  5. docs  6. contract
pnpm registry:build && pnpm check:component $N                     # 7. build and verify
```

1. **Copy upstream verbatim.** Never edit the previous VegaStack file, never merge the two by hand,
   never "port" or improve upstream in passing. Starting from upstream every time is what makes the
   diff readable and the gate meaningful.
2. **Apply only the exceptions this component is assigned.**
   `packages/ui/upstream/exception-map.json` is the assignment: its `required` map lists, per
   decision ID, the components whose patch header must name it. In practice the recurring hunks are:
   strip the `ring-3 ring-ring/50` focus glow (FOC-6/FOC-13), strip every focus-variant border
   colour so no border moves on focus or while open (FOC-14 — bar text entry's `…:border-input-focus`; invalid keeps
   `aria-invalid:border-destructive` in every state, with no `not-focus:` guard), delete upstream's `cursor-default` (INT-1), drop
   `disabled:pointer-events-none` (FRM-4), add the theme scope inside the portal (OVL-13), move a
   tinted status surface onto the `-text` ink (A11Y-13), and swap the `cn` import (DOC-2).
   **If an exception seems to need a structural rewrite, stop and ask MK** rather than rewriting the
   component. A component whose patch ends up empty is the expected outcome, not a missed step.
3. **`pnpm upstream:diff <name>`**, then write the header, naming only live `ours` rows of the
   register (a retired ID such as FOC-1 fails parity). It is mandatory and the tool refuses a patch
   without it:

   ```
   # component: dialog
   # decisions: FOC-6, FOC-13, OVL-13, DOC-2
   # hunks:
   #   1: drop the focus-visible ring glow (FOC-6, FOC-13)
   ```

   A **no-hunk** decision is legitimate and is recorded in the header with its reason — that is how
   A11Y-6 on `scroll-area` and API-5 on `tabs` are recorded.

4. **Preview and tests.** The preview shows every variant, size and state; the Sonnet preview pass
   captures it. Tests hold invariants only (DOC-13): no render, class, variant or axe tests. Write a
   test only for a behaviour invariant (async once-per-press, data loss, security, keyboard or focus
   contract) and declare it in the record's `invariants`.
5. **Docs page**, mirroring upstream's own section list — see § 5.
6. **Contract record**, then `pnpm design:derived`.
7. **`pnpm registry:build`**, then `pnpm check:component <name>`.

Three questions before every commit: does this file equal upstream plus its patch? does every hunk
name an ID the register marks **ours**? does the page carry every section upstream's page has?

`pnpm upstream:check` answers all three mechanically, and runs inside `pnpm lint`.

## 0. Single source of truth (mechanics: [references/pr-artefacts.md](references/pr-artefacts.md))

Every component exists in **three synced places**; you edit **one**:

1. **Canonical (EDIT THIS)** — `packages/ui/registry/ui/<name>.tsx`, or
   `packages/ui/registry/blocks/<name>/` for a block.
2. **Docs copy-in (GENERATED)** — `apps/docs/components/ui/<name>.tsx`, re-synced byte-for-byte.
3. **Registry JSON (GENERATED)** — `apps/docs/public/r/<name>.json`, built by `shadcn build`,
   carrying `meta.integrity` and the `// @vegastack <name>@<ver> sha256-…` provenance header.

```bash
pnpm run registry:build   # validate → build → stamp → header → verify-headers → verify-registry-deps
```

Idempotent and fully local. **Never** hand-edit the copy-in or the JSON, and never fix component
styling in `apps/docs/components/preview/*.tsx` — previews only COMPOSE the component.

Changing an existing component follows the same path: edit canonical → `registry:build` (the
re-stamped integrity IS the change signal downstream) → affected tests → a targeted look at the page
→ changeset. Pull-request CI supplies the one authoritative full-static plus affected-browser proof.

## 1. Tokens

Zero hardcoded visual values — enforced by `tooling/design-lint.mjs`. Full vocabulary in
[references/tokens.md](references/tokens.md). The rules that bite most often:

- Semantic colours only — no hex, no numbered Tailwind palette. `bg-black/10` and `bg-white` are
  upstream's own scrim vocabulary and are fine.
- **No focus-ring glow, anywhere** — no `ring-3`, no `ring-ring/NN`, no `focus-visible:ring-*`, no
  `shadow-[0_0_0_…]`. **No focus border either (FOC-14)**: no focus- or open-variant border
  colour; every control keeps its resting `border-border`/`border-input`. base.css owns the one cue,
  an `accent`/50 tint — except text entry: no fill, an eased `border-input-focus` border (MK 2026-09-27).
  This is the rule that keeps the reset from unwinding on the next pull.
- Corners are a **role** (BRD-12): `rounded-control|segment|icon|capsule|chip|inline|mark|item|block|card|bubble|overlay|tile`
  and `row-fill` (a square band) for table rows; the shape says what the thing is, one shape per row
  (`references/tokens.md` § Radius).
- Scrolling (BRD-SCR, Foundations › Scrolling): never style a scrollbar per component (`base.css`
  styles them all; `scrollbar-none` only beside fades or arrows); every `overflow-*-auto|scroll`
  carries `relative` (design-lint `scroller-positioned`); one vertical scroller per region — a view
  inside the shell's content area takes the remaining height, never adds a second page scroll;
  sideways strips show `scroll-fade-x` or arrows. Sizes, shadows, z-index, alpha and
  opacity are **plain Tailwind**: `h-8`, `size-4`, `shadow-md`, `z-50`, `bg-foreground/10`, `opacity-50`. The token families that used
  to own them are deleted.
- Type comes from the type tokens: the stock steps plus 13 and 15 px (TYP-18) and the named display
  steps (TYP-21); serif only where TYP-22 allows. **The metrics are not yours to set**: the `@theme`
  bridge owns line-height and letter-spacing, so never write `tracking-*` (`raw-tracking`), never an
  arbitrary `text-[13px]` (`arbitrary-text-size`), and never `uppercase` — sentence case, always.
  Mono is for code; a label or a sentence is `font-sans`.
- Motion reads tokens only (MOT-16): upstream's `transition-all duration-100 ease-in-out` becomes a
  MOT-16 hunk on `duration-quick|state|…` and `ease-enter|exit`; `polish-raw-motion` flags the rest.
  Which token for which interaction is the `motion` skill; how to wire it is
  [references/motion-mechanisms.md](references/motion-mechanisms.md).

## 2. Naming

Four rules (API-64), for every file, export, prop and part (`check-retired-names.mjs` enforces 2 and 3
on registry files):

1. **A name says what the thing is**, in plain words — no jargon or implementation words (`lazy`, `managed`).
2. **It uses the app's word** (`copy.md`): thread, never `chat`; helper, never `subagent`; automation, never `routine`; recording, never `meeting`; activity, never `touchpoint`.
3. **The main export matches the file**: `thread-row.tsx` exports `ThreadRow`.
4. **One name per job**: find the part that already does the job and extend it; a second name for it is drift.

A rename is recorded once in `tooling/retired-names.json` (kept for good) and reaches every app
through its pull; never keep the old name as an alias.

## 3. What every part carries

- **Its skeleton.** A part that shows loaded content exports `<Name>Skeleton` from the same file, in
  the final shape and size, so content replaces it with no shift.
- **No hover-reserved slot.** A control that appears on hover or focus takes the place of an
  existing trailing fact (the ⋯ swaps in over the time, `ItemTrailing swap`); never an empty
  `opacity-0` box that keeps its width. On touch it lives in swipe or long-press.
- **Its phone answer.** The contract record carries `phone: "<AppName>" | "n/a" | "planned"`, where
  `AppName` is "App" + the web name in the phone's `lib/ds`; `verify-component-contracts` checks it
  and `contract.g.dart` is generated from it. Changing the variants, sizes, states or copy keys of a
  part with a phone twin changes the phone contract: say so in the PR.
- **Hit areas and insets.** `hit-slop` on every control; `touch-row` on menu and option rows
  (A11Y-24); row fills wear `row-surface` (LAY-20); nested corners use `corner-scope` (BRD-9).

## 4. API canon

Before adding a prop, part, component or block to one that is ours, run the checklist and the
decision tree in [references/conventions.md](references/conventions.md).

- **Flat exports only** — no dotted sub-component namespaces. Compound parts are separate named
  exports (`AlertTitle`, `DialogTrigger`, `EmptyHeader`, `ItemMedia`).
- **React 19 ref-as-prop, never `React.forwardRef`** (banned by the `forward-ref` AST rule). The four
  patterns — props spread onto the host, `useRender`'s `ref` param, explicit placement, delegating
  wrapper — are in
  [`docs/ledger/ref-forwarding-spec.md`](../../../docs/ledger/ref-forwarding-spec.md). Type with
  `ComponentPropsWithRef<'div'>`, never `ComponentPropsWithoutRef`.
- **`intent`** (API-17) names a hue-only axis on a component that is **ours** — never a synonym
  (`color`, `status`); there is no `color` prop anywhere in the system. **A component reset onto
  upstream does not get an `intent` axis**: its variants follow base-nova, so it takes upstream's flat
  `variant` list verbatim, and our four status families surface as EXTRA `variant` values written in
  upstream's own `destructive` shape (COL-12) — `Badge` and `Alert` are the model. A tinted status
  surface takes the family's `-text` ink, never the fill used as ink (A11Y-13). The one exception is
  `Progress`, which takes `tone` (`default`, `warning`, `danger`; API-41, operator-approved).
- **`data-slot`** on every part, plus `data-variant`/`data-size`/`data-state` reflecting the resolved
  CVA variant so consumers can target state in CSS without new props. Base UI already supplies
  `data-highlighted`/`data-selected`/`data-focused` — style off those, do not duplicate them. There
  is no `data-shape`, and on an upstream-backed component no `data-tone` apart from `Progress`
  (API-41): both axes went with the reset, and their mirrors with them.
- **Render-prop contract** — a component owning a SINGLE polymorphic root must expose Base UI's
  `render` prop: either a thin Base UI wrapper (props extend the Base UI component's own, never
  `Omit<…, 'render'>`), or you own the root via `useRender` with `render?: useRender.RenderProp`
  threaded through. `Omit<…, 'render'>` is banned (`render-contract`) with no exemptions at all —
  the one entry, `split-button.tsx`, went with Batch 7a of the shadcn reset.
  Purely-presentational multi-element shells (Card, PageHeader, Empty) never had
  `render` — that is not a regression, and it is different from stripping one via `Omit`. A new
  exemption goes in the lint's allowlist with a one-line rationale, and needs review — do not add one
  to work around a type error.
- **`'use client'` at the LOWEST interactive leaf only.** A pure presentational compound stays
  server-safe with no directive; a file that unconditionally wires a hook needs it (an accepted cost,
  not a defect to work around). `presentational-client-boundary` lint rejects a directive with no
  concrete client requirement.

  "Server-safe" is a runtime claim enforced by `tooling/verify-rsc-safety.mjs`; which hooks are
  `undefined` under `react-server` is in [references/checklists.md](references/checklists.md).

- **CVA** for variants, **`cn()`** from `@vegastack/design` for merging — its `twMerge` config
  extends the `font-size` classGroup with the custom type utilities so they merge correctly against
  `text-foreground`. Do not hand-roll class concatenation.
- **Icons** — `lucide-react` (direct import is fine for internal chrome: chevrons, spinners) or
  `Icon`/`BrandIcon` from `@vegastack/design/icons`; app and company logos through `Logo`;
  drawings through `Illustration` (ICO-1, ICO-3). No other library (`icon-source`), no inline
  `<svg>` as an icon (`inline-svg-icon`).
- **Icon-only controls are `<Button size="icon">`** — plus `icon-xs`, `icon-sm` and `icon-lg`,
  upstream's four square tiers, each needing an explicit `aria-label`, which `icon-button-name`
  checks. There is no `IconButton`: Batch 7a of the shadcn reset retired it, so the accessible name
  is a lint guarantee rather than a type-level one. Every icon size is already a 10px rounded
  square (`rounded-icon`, BRD-12) and every other size a 10px rounded rectangle (`rounded-control`),
  except the 24px tier (`xs`, `icon-xs`), which is `rounded-segment` (8px); nested in a field they
  take `rounded-segment`; inside a `corner-scope` (the top bar, a floating bar, the composer) they
  become circles and capsules; `shape="pill"` makes one button a pill in a row of pills.
- **Chevron policy** — `ChevronsUpDown` on triggers that search (Combobox, SearchableSelect, sortable
  headers); `ChevronDown` on triggers that open a fixed list (Select, DatePicker, Accordion). Never mix.
- **Size names are upstream's**: `default` with `xs`, `sm` and `lg` around it, plus `icon`,
  `icon-xs`, `icon-sm`, `icon-lg`; heights are plain utilities. A part of ours with a size axis uses
  these names, and most need no axis at all.
- **No native interactive HTML** — canonical components may not render native
  `<button>`/`<input>`/`<select>`/`<textarea>` without an exact per-tag count and rationale in
  `RAW_INTERACTIVE_EXEMPTIONS` (`raw-interactive-html`). Compose the VegaStack control instead.

## 5. What a PR carries

**Four artefacts per PR: the source, its preview, its MDX page, and a changeset** (plus a test only
for a declared invariant, DOC-13). The registry item and the contract record travel with the source;
the preview barrel entry and nav entry with the page. When the change moves doctrine or
instructions, the same PR updates `design.md`, the affected skill, or `AGENTS.md`/`docs/RUNBOOK.md`.

1. `packages/ui/registry/ui/<name>.tsx` (or a hook, a `registry:lib`, or a block's `page.tsx` +
   relative `components/*`), JSDoc on every exported prop, a named `<Name>Props`.
2. A test only for a behaviour invariant, listed in the record's `invariants` and `testFiles`.
3. `apps/docs/components/preview/<name>.tsx` and its barrel entry.
4. `apps/docs/content/docs/components/<name>.mdx`, to `design.md` § Docs canon; an upstream-backed
   page mirrors upstream's sections and closes with `## Deviations`.
5. The `registry.json` item, `registryDependencies` namespaced `@vegastack/<name>`.
6. A changeset whose body opens with one section emoji.
7. The contract record in `component-contracts.json` (with its `phone` field), then
   `pnpm design:derived`.

Every rule and exception for each of these: [references/pr-artefacts.md](references/pr-artefacts.md).

## 6. Verify

Local tests are optional feedback. `check:component` delegates to the affected planner: it runs the
invariant tests of the component and its transitive reverse dependents plus their owned cross-cutting
suites, and lists the affected preview modules for the Sonnet preview pass. `check:affected` derives the same scope from the working tree. Both use an
incremental UI typecheck.

```bash
pnpm upstream:check                            # vendor integrity + byte parity + variant coverage
pnpm upstream:diff <name>                      # (re)generate a patch; refuses a header with no IDs
pnpm check:component <name>                    # explicit component + reverse dependents
pnpm check:affected                            # derive from staged, unstaged, and untracked work
pnpm gen                                       # after any edit: every generator (~5 s); the pre-commit hook runs it too
pnpm -F @vegastack/docs dev                    # targeted light/dark + narrow/wide agent review
```

PR CI runs the static proof, the affected Chromium tests, the docs build and (on a registry-shape change)
the consume proof as parallel jobs behind the required `PR quality` check (`docs/RUNBOOK.md` § 4). `component-contracts.json` supplies source, test, preview and dependency ownership;
`verify-registry-deps` reconciles dependency declarations against real imports. An unknown path,
stale owner or generated-file drift fails rather than selecting nothing.

1. The Sonnet preview pass is the visual check (DOC-13): it captures the affected previews in
   light/dark and narrow/wide, exercising applicable states. Never commit captures.
2. The complete suite runs nightly on `main` (`full-suite.yml`) and on demand with
   `pnpm test:full --engines chromium|all`. It is not a PR or release requirement.
