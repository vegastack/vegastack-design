---
name: vegastack-audit
description: Read-only audit of an app's code against the VegaStack design system — hardcoded values, off-system utilities, className overrides on design-system parts, slop patterns, token drift, retired names, accessibility gaps, setup mistakes, copied-in parts that drifted from the registry, and a project's override baseline. Reports file:line findings with severity. Use when asked to audit a project for design-system alignment, find overrides or stale VegaStack parts, or check a branch before it lands. Not for building UI (vegastack-ui), reviewing screenshots (vegastack-screen-review) or auditing the design system's own source.
---

# VegaStack audit

Report findings and edit nothing: the owner decides. Each finding is
`file:line · rule · fix · severity`, where the rule is a register ID or a section below and the fix is
the part, prop or token to use.

Audit the app's own UI source. Leave out the copied-in parts (`components/ui/`, or the `ui` alias in
`components.json`): those are the registry's, and their drift is section 1.
[references/checks.md](references/checks.md) has a search for each section.

A search gives candidates; open each hit before reporting it. A `#` in a comment, a URL fragment or an
id selector isn't a colour. An arbitrary value holding `var(--…)`, a `calc()` over one, `fr`, `%`,
`auto` or a CSS keyword is fine. A false error costs the owner more trust than a finding is worth.

## 1. Drift, retired names and setup

```bash
pnpm exec vegastack-design check-updates
pnpm exec vegastack-design doctor
```

- `⬆ update`: **info**; review it with `--diff`.
- `≈ drift`: edited on purpose (a commit or comment owns it) is a **warning**, since it no longer gets
  fixes; name the way back (a token override, a prop or a wrapper, then pull again). Otherwise **error**.
- An item the registry removed or shrank, still installed: **error**, delete the file `check-updates`
  names. A copy nothing imports: **warning**, delete it.
- Each retired name `doctor` lists: **error**, with its replacement. A retired name compiles to nothing,
  so the page looks slightly wrong instead of breaking.
- Setup, each an **error**: theme CSS after the app's CSS; no `isolation: isolate` on the app root; no
  `suppressHydrationWarning` on `<html>`; a second `VegaStackProvider`, or one below a route boundary.

## 2. Overrides on design-system parts

- **Dead override**, which the part already does: `w-full` on `SelectTrigger`, `min-w-0` on
  `ItemContent`, flex or gap on `AlertAction`, `self-end` on `FieldCounter`, `variant` on `SettingsCard`, `flex flex-col gap-N` on a
  body slot (use its `gap`). Delete it. **warning**
- **Override a prop replaces**: `text-right tabular-nums` on a cell (`numeric`), `truncate` on
  `ItemTitle` (`lines`), an inline-link button (`variant="inline"`), a resized `PersonAvatar` (`size`),
  `TooltipTrigger inline-flex text-muted-foreground` (`InfoHint`), `[&_tbody]:motion-stagger`
  (`DataList stagger`). Name the prop. **warning**
- **Real override**: layout, colour, radius, border or spacing no prop expresses, a `[&_…]` selector
  into a part, `-mx-*` on a row, sizes on a `Skeleton`, a border on `Empty`. Report it as a
  design-system gap with the variant it needs. **warning**; **error** when it breaks a rule (radius off
  role, colour off token, a ring).

**Baseline.** Where a project keeps a file → count map of known overrides (such as
`scripts/ui-rules-baseline.json`), a count above it or a file not in it is an **error**, and a count
below it is **info** ("lower the baseline to n"). A baseline only goes down.

## 3. Hardcoded values and off-system utilities

**Error:**

- a hex literal, a raw palette class (`bg-red-500`) or a visual property in an inline style; only `--*`
  properties are allowed there (COL-20);
- an arbitrary font size (TYP-18): `text-[13px]` is `text-small`, `text-[15px]` is `text-chat`;
- a corner off its role: `rounded-md`, `rounded-lg`, bare `rounded`, `rounded-[…]` (BRD-12);
- a focus ring, glow or focus border colour in app code (FOC-14), or `outline-none` with no other focus
  sign;
- a status fill as ink on its own tint (`bg-destructive/10 text-destructive`): use `-text`;
- `uppercase` or a local `tracking-*`, except `tracking-widest` on a shortcut hint (TYP-6, TYP-7);
- `React.forwardRef`: React 19 takes `ref` as a prop.

**Warning:**

- arbitrary px a stock utility says (`h-[32px]`);
- a shape that contradicts what the element is, or a sharp chip in a round field (BRD-12, BRD-9);
- a ring as a surface edge, a decorative border on a card, a removed settings divider (BRD-1, BRD-14);
- per-component scrollbar styling, an `overflow-*` scroller without positioning, a vertical scroller
  nested in the scrolling page;
- `truncate` on a flex element.

**Not findings:** `shadow-md`, `text-4xl`, `font-semibold`, `transition-colors`, `duration-100`,
`ease-in-out`, `z-50`, `opacity-50`, a `/NN` alpha, `h-8`, `size-4`, `cursor-default` on a menu row, a
`hover:` without an `active:`.

## 4. Token drift

- A redefined `--color-*` bridge variable, or a design-system token shadowed under its own name:
  **error**. Override the runtime variable instead (`--primary`), which is legitimate unless it breaks
  contrast in either theme (**error**).
- A literal that copies a token, such as an `oklch(…)`, a `cubic-bezier` or a duration: **warning**, name
  the token (motion is `duration-{instant,quick,state,layout}` and `ease-{standard,enter,exit}`).
- An installed `@vegastack/design-tokens` older than the latest while parts were pulled since: **warning**.
  Mixed versions are the usual cause of "unknown utility" bugs.

## 5. Slop patterns in code

- **Reserved hover slot:** `opacity-0 … group-hover:opacity-100` on an action group with a fixed or
  minimum width; the ⋯ takes the place of a trailing fact (`ItemTrailing swap`). **warning**
- **Edge-touching fill:** a row with `-mx-*`, or a hover fill with no inset (LAY-20). **warning**
- **Opaque hover:** `hover:bg-muted`, `-accent` or `-secondary`, at any alpha, on a row or control; use
  the translucent `state-layer` (COL-24, INT-4). **warning**
- **Theme-blind state:** a hover or active class that sets `text-foreground` or a neutral fill on a part
  with an accent selected state, with no `not-data-active` guard (COL-24). **error**
- **Big buttons:** `size="lg"` more than once per screen, or `lg` or `default` in a row, card or thread
  ask. **warning**
- **Badge for status:** a `Badge` with a status word in a row or header (COL-25). Flag the word too:
  "Needs input" is "Needs you", with its reason, in the row's `MetaLine`. **warning**
- **Filled card** (`bg-muted`, `bg-card`) behind a draft, email, preview or question; **a label naming the
  agent** above a composer; **uneven gaps** in a nav group. **warning**
- **Art and icons:** ASCII or dot-matrix empty art, serif on a UI label (TYP-22), emoji as an icon
  (ICO-12), a hand-written `<svg>` icon (ICO-3), a second icon library (ICO-1), `<p>No …</p>` instead of
  `Empty`. **warning**
- **Static hero placeholder** (Ask, Search, New task) where `typePlaceholder` exists. **info**

## 6. Parts, states and accessibility

- A raw `<button>`, `<input>`, `<select>` or `<textarea>`, or a hand-built dialog, menu, tooltip, tab
  set, pill, tile, avatar stack or empty state, where a part exists: **warning**.
- An icon-only control with no accessible name: **error**.
- A control without a 44 × 44 hit area on touch (no `hit-slop`, no design-system part): **warning**
  (A11Y-24); the fix isn't a larger visible control. Menu, select and combobox rows already do this on
  touch, so an app rule that repeats it is a **warning**.
- A data surface with no loading, empty or error state, or a hand-sized `Skeleton` where the part exports
  its own: **warning**.

## The report

Group by file, then line. End with the counts per severity and the three changes that would remove the
most findings.
