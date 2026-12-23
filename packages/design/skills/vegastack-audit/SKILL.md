---
name: vegastack-audit
description: Read-only audit of an app that consumes the VegaStack design system — finds hardcoded values, off-system utilities, className overrides on design-system parts (live and dead), the slop patterns, token drift, retired names, accessibility gaps, setup mistakes and copied-in parts that drifted from the registry, and checks a project's override baseline. Reports file:line findings with severity; never edits. Use when asked to audit a project for design-system alignment, find overrides or stale VegaStack parts, or check a branch before it lands. Not for building UI (vegastack-ui), reviewing screenshots (vegastack-screen-review) or auditing the design system's own source.
---

# VegaStack audit (read-only)

**Reports findings; never edits.** The output is a list grouped by file:
`file:line · rule · fix · severity`. Never auto-fix: the owner decides.

Scope it to the app's own UI source. **Exclude the copied-in parts directory** (`components/ui/`,
or the `ui` alias in `components.json`): those files are the registry's; their drift is §1, not a
styling finding. The search commands for every section are in
[references/checks.md](references/checks.md); open it before you run anything.

**Searches give candidates, not findings.** Open every hit before reporting it. A `#` in a comment,
a URL fragment or an id selector is not a colour; an arbitrary value that holds a `var(--…)`, a
`calc()` over one, `fr`, `%`, `auto` or a CSS keyword is legitimate. A false error costs the owner
more trust than the finding is worth.

Rules are cited by their register ID (the design system's rule register, published with its docs at
<https://design.vegastack.com/docs>); quote the ID, never paraphrase the row. The slop patterns are listed in the vegastack-ui skill's quality bar.

## 1. Drift, retired names and setup (run first)

```bash
npx --package=@vegastack/design vegastack-design check-updates
npx --package=@vegastack/design vegastack-design doctor
```

- `⬆ update`: a newer registry version — **info**, worth a deliberate `--diff` review.
- `≈ drift`: the copied-in file differs from the registry item. Edited on purpose (a commit or
  comment owns it): **warning**, it no longer gets fixes; name the way back (a token override, a
  prop, a wrapper, then re-pull). Nobody meant it: **error**.
- An item the registry removed or shrank, still installed: **error** — `check-updates` names the
  file to delete. A pulled copy nothing imports any more: **warning**, delete it.
- `doctor` lists retired vocabulary with `file:line` and the replacement: each is an **error**; cite
  it rather than re-deriving it. Retired names compile to nothing, so the page looks subtly wrong
  rather than broken.
- Setup: theme CSS imported before the app's CSS; `isolation: isolate` on the app root; one
  `VegaStackProvider` at the root with `suppressHydrationWarning` on `<html>`; never a second
  provider or one below a route boundary. Each failure is an **error**.

## 2. Overrides on design-system parts

An app override on a DS part means a missing variant or a habit the part already covers (MANDATE
principle 4). Three kinds:

- **Dead override** — the part already does it: `SelectTrigger w-full`, `AlertAction` flex/gap,
  `FieldCounter self-end`, `ItemContent min-w-0`, a body slot re-stacked with
  `flex flex-col gap-N` (use its `gap` prop). Delete it. **warning**
- **Override with a prop** — a class that a variant or prop expresses: `text-right tabular-nums` on
  a cell (`numeric`), `truncate` on `ItemTitle` (`lines`), an inline-link button (`variant="inline"`),
  a resized `PersonAvatar` (`size`), a `SettingsCard variant`, a quiet `AppLink`,
  `TooltipTrigger inline-flex text-muted-foreground` (`InfoHint`), `[&_tbody]:motion-stagger`
  (`DataList stagger`). Name the prop. **warning**
- **Real override** — layout, colour, radius, border or spacing that no prop expresses, a descendant
  selector `[&_…]` into a part, `-mx-*` on a row part, sizing classes on `Skeleton`, a border on
  `Empty`. Report it as a design-system gap with the variant it needs. **warning**; **error** when it
  breaks a rule (radius off-role, colour off-token, a ring).

**Ratchet baseline.** If the project keeps a baseline of known overrides (a file → count map that
may only shrink, e.g. `scripts/ui-rules-baseline.json` in the VegaStack web app), compare: a count
above its baseline, or a file not in it, is an **error**; a file now below its count is **info**
("lower the baseline to n"). Never propose raising a baseline.

## 3. Hardcoded values and off-system utilities

- Hex literal, raw palette class (`bg-red-500`), or an inline style with a visual property (only
  `--*` custom properties are allowed): **error** (COL-20).
- Arbitrary px where a stock utility says the same (`h-[32px]`): **warning**. Arbitrary font size
  (`text-[13px]`: `text-small`; `text-[15px]`: `text-chat`): **error** (TYP-18).
- Off-role corner (`rounded-md`, bare `rounded`, `rounded-[…]`), or a shape that contradicts what
  the element is: **error** / **warning** (BRD-12). A sharp chip in a round field: **warning**
  (BRD-9).
- Focus ring, glow or focus border colour in app code: **error** (FOC-14). `outline-none` with no
  other focus affordance: **error**.
- Status fill as ink on its own tint (`bg-destructive/10 text-destructive`): **error**; use `-text`.
- Local `tracking-*` (except `tracking-widest` on a shortcut hint) or `uppercase`: **error** (TYP-6,
  TYP-7).
- A ring as a surface edge; a decorative border on a card; a removed settings divider: **warning**
  (BRD-1, BRD-14).
- Per-component scrollbar styling; an `overflow-*` scroller without positioning; a nested vertical
  scroller inside the scrolling page: **warning**.

**Not findings** (upstream's own vocabulary, reporting them is noise): `shadow-md`, `text-4xl`,
`font-semibold`, `transition-colors`, `duration-100`, `ease-in-out`, `z-50`, `opacity-50`, a `/NN`
alpha, `h-8`, `size-4`, `cursor-default` on a menu row, a `hover:` without an `active:`.

## 4. Token drift

- The app redefines a `--color-*` bridge variable, or shadows a DS token under its own name: **error**.
- A literal that equals a token (`oklch(…)` copied from the theme, a `cubic-bezier` or duration
  copied from the motion tokens, `200ms` where `duration-*` exists): **warning**, use the token.
- A runtime token override (`:root { --primary: … }`) is legitimate; one that breaks contrast in
  either theme is **error**.
- `@vegastack/design-tokens` older than the version the installed parts were built against
  (`check-updates` shows both): **warning**; mixed versions are the usual cause of "unknown
  utility" bugs.

## 5. The slop patterns

Check every screen file for the patterns the quality bar lists. Mechanical signals (candidates, then
open each):

- **Reserved hover slot:** `opacity-0 … group-hover:opacity-100` on a ⋯ or action group with a
  fixed width or `min-w-*` — the ⋯ must swap with a trailing fact (`ItemTrailing swap`). **warning**
- **Edge-touching fills:** a row part with `-mx-*`, or a hover fill with no inset. **warning**
- **Opaque hover:** `hover:bg-muted`, `hover:bg-accent`, `hover:bg-secondary` (any alpha) on a row,
  item or control is a finding on its own, accent or not: a hover is the translucent `state-layer`
  utility, which reads the same on every ground and in both themes (COL-24, INT-4). **warning**
- **Big buttons:** `size="lg"` (or `default` in a row, card or thread ask) more than once per screen.
  **warning**
- **Chrome that says nothing:** a label or chip naming the agent above a composer. **warning**
- **Filled cards behind content:** `bg-muted`/`bg-card` on a draft, email, preview or question card.
  **warning**
- **Theme-blind states:** a hover or active class that sets `text-foreground` or a neutral fill on a
  part with an accent selected state, with no `not-data-active` guard. **error** (COL-24)
- **Uneven group gaps:** a nav section with no title, or a stray margin on one item. **warning**
- **Static hero placeholder:** a hero input (Ask, Search, New task) with a fixed `placeholder` where
  `typePlaceholder` examples exist. **info**
- **Badges for status:** `Badge variant="warning|info|success|destructive"` carrying a status word in
  a row or header. **warning** (COL-25). Flag the word too: "Needs input" is "Needs you", written in
  the row's meta line with its reason (`MetaLine`, amber word and glyph), never a badge.
- Also: ASCII or dot-matrix empty art, serif on a UI label (TYP-22), emoji as an icon (ICO-12), a
  hand-written `<svg>` icon (ICO-3), a second icon library (ICO-1), `<p>No …</p>` instead of `Empty`.

## 6. Parts, states and accessibility

- Raw `<button>`, `<input>`, `<select>`, `<textarea>`, or a hand-rolled dialog, menu, tooltip, tab
  set, pill, tile, avatar stack or empty state where a part exists: **warning**.
- Icon-only control with no accessible name: **error**.
- A control without a 44 × 44 hit area on a coarse pointer (no `hit-slop`, no DS part): **warning**
  (A11Y-24). Never fix it by enlarging the visible control. The rows of a menu, select or combobox are
  drawn 44 tall on touch by the parts themselves: an app rule that does it again is a **warning**.
- A data surface with no loading, empty or error state: **warning**. A hand-sized `Skeleton` where the
  part exports its own skeleton: **warning**.
- `truncate` on a flex element: **warning**.
- `React.forwardRef`: **error** (React 19 takes `ref` as a prop).

## 7. Output

Group by file; inside a file, by line. Each finding: `file:line` · rule (register ID or section) ·
the fix (the part, prop or token to use) · severity.

- **error** — a hardcoded value, a rule broken, an accessibility violation, retired vocabulary, a
  removed item still installed, an unintended edit to a copied-in part, a baseline exceeded.
- **warning** — an override, raw HTML where a part exists, a slop pattern, a missing state, token
  drift with a working fallback, an owned (deliberately edited) copy.
- **info** — an available update, a baseline that can shrink, a hint worth adopting.

End with counts per severity and the three changes that would remove the most findings. Report,
and let the owner decide.
