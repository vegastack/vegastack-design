# design-lint rule reference

A 1:1 mirror of `tooling/design-lint.mjs`. Every rule below is `id`-tagged in that script's `RULES`
array or a dedicated pass — cite the `id` when reporting a finding. **If this list and the script
disagree, the script is ground truth and this file is stale.** Re-sync it; never trust memory.

`tooling/skill-lint.mjs` gates the rule ids here against the ids `design-lint.mjs` actually reports,
in both directions, and fails a "deleted" entry that the script still runs, so an added or removed
rule fails the build until this file is re-synced.

Register IDs in parentheses are live `ours` rows of `docs/plans/2026-09-18-shadcn-reset/decisions.md`.
Where a rule rests on upstream behaviour, it says "base-nova": those rows were collapsed into the
register's one header line and have no ID any more.

## Contents

- [The shadcn reset changed what this file can say](#the-shadcn-reset-changed-what-this-file-can-say)
- [Component source rules](#component-source-rules) — rules 1–37
  - colour and tokens: `hex-color`, `raw-palette`, `no-color-bridge`, `accent-role`, `opaque-state-fill`
  - focus and edges: `no-focus-ring-glow`, `no-focus-border`, `no-surface-ring`, `surface-edge`,
    `surface-depth`
  - type: `raw-tracking`, `arbitrary-text-size`, `uppercase-transform`, `tabular-figures`
  - icons: `icon-source`, `loader-mark`, `inline-svg-icon`, `no-success-check`
  - corners and scrolling: `no-radius-ramp`, `floating-capsule`, `scroller-positioned`
  - motion: `restated-motion-reduce`, `chat-motion-tokens`, `polish-raw-motion`
  - agent parts: `no-status-fill`
  - API and React: `render-contract`, `forward-ref`, `raw-interactive-html`,
    `presentational-client-boundary`, `icon-button-name`, `hand-rolled-ref-merge`
  - parts to compose: `polish-avatar-group`, `polish-confirm-fork`, `polish-share-fork`
  - hygiene: `important`, `flex-truncate-conflict`, `class-whitespace`,
    `descendant-override-density`, `class-glue`
- [Deleted by the reset](#deleted-by-the-reset-and-why-do-not-report-these)
- [Adjacent gates](#adjacent-gates-not-design-lint-rules)
- [Raw CSS rules](#raw-css-rules)

## The shadcn reset changed what this file can say

Batch 1 of `docs/plans/2026-09-18-shadcn-reset/` rebuilt the linter around one question: **would this
rule reject the upstream file this system is now built from?** Every rule whose decision followed
upstream (base-nova) was deleted, because upstream writes exactly what it banned —
`transition-all`, `transition-colors`, `duration-100`, `ease-in-out`, `shadow-md`,
`bg-muted/50`, `opacity-50`, `z-50`, `h-[18.4px]`, `text-4xl`, `font-semibold`,
`tracking-tight`, `cursor-default` on menu rows, and a `hover:` with no `active:` beside it. Seventeen
rules went; one arrived, `no-focus-ring-glow`, which is the machine half of the one visual decision
this reset keeps against upstream everywhere. A second, `loader-mark`, arrived later for the same
reason on a smaller decision (ICO-8).

**When you find something the linter no longer covers, that is usually the decision, not a gap.**
Check `decisions.md` before reporting it. What survived is the set that is still true of a system
built on shadcn: no off-system colour, one icon source, no inline SVG icons, React-19 ref semantics,
the Base UI `render` contract, the client boundary, the native-control budget, and the hygiene rules
that catch bugs nobody can see in review.

## Component source rules

1. **`hex-color`** — any `#fff`/`#a1b2c3` literal. Use a semantic token. (COL-20 — kept.) One
   position is masked out, and only one: a hex inside an **attribute-selector value**
   (`[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50`) is a colour being
   TARGETED so a token can replace it, not one being authored — which is COL-20 being enforced
   rather than broken. Batch 6 of the shadcn reset added it for upstream's `chart.tsx`; a file
   allowlist would have switched the rule off for that whole file, so the mask is by position and
   every authored hex in every file is still rejected. Both halves are observed in
   `verify-design-lint-structural.mjs`. **One registry file is on `HEX_COLOR_FILE_ALLOWLIST`**
   (MK, 2026-10-05): `blocks/email-kit/email-tokens.ts`, because email clients read neither CSS
   variables nor OKLCH. It is GENERATED from the DTCG tokens by `tooling/generate-email-tokens.mjs`
   (`--check` runs in `design:verify`), so its hex is never authored; the carve-out is by exact path,
   and the structural specimen proves a sibling file in the same block still fails.
2. **`raw-palette`** — a colour-property utility against a raw Tailwind palette (`bg-neutral-900`,
   `text-red-500`, `border-slate-200`). Use a semantic token. Note the shape: the rule requires a
   NUMBERED palette step, so upstream's `bg-black/10` modal scrim and `bg-white` pass, which is
   deliberate — the scrim follows base-nova.
3. **`important`** — `!important` anywhere in component source, **and Tailwind's `!` modifier**
   (`p-0!`, legacy `!p-0`, `hover:!mt-2`) in a class string, which compiles to the same thing
   (extended 2026-09-23; the regex had only ever read the literal text `!important`). The literal
   has one exception in component source — the same generated `email-tokens.ts`, whose dark-mode
   CSS string must beat the light colours email clients need inline (MK, 2026-10-05) — and the two
   sanctioned raw-CSS exceptions apply only to token/app CSS (see below). The modifier has one table, `IMPORTANT_MODIFIER_EXEMPTIONS`, keyed by path tail from
   `/ui/` or `/blocks/` (so the canonical file and its docs copy-in share an entry) with an EXACT
   count per file, failing closed in both directions like the native-control budget: upstream's
   own verbatim uses (tooltip, command, sidebar, menubar, badge, button-group, pagination,
   attachment and five blocks) plus two of ours with the reason on their line (`data-table-parts`'
   `pe-2!`, `media-player-controls`' `*:min-h-0!`). Prose ending in `!` is not a token — a token
   must carry a `-`, `:` or `[`.
4. **`icon-source`** — an import from a non-sanctioned icon library (`@heroicons/`, `@tabler/icons`,
   `react-icons`, `phosphor-react`, `@phosphor-icons/`, `feather-icons`, `react-feather`,
   `@radix-ui/react-icons`, `@fortawesome/`, `ionicons`, `@ant-design/icons`, `@mui/icons-material`,
   `boxicons`, `@iconify/`). Sanctioned: `lucide-react`, the `lucide-animated` mirrors under
   `registry/ui/icons/**`, and `Icon`/`BrandIcon` from `@vegastack/design/icons`. (ICO-1.)
5. **`no-focus-ring-glow`** (FOC-6 / FOC-13, **new in the reset**) — `ring-3`, `ring-[3px]`,
   `ring-ring/NN`, any `focus-visible:ring-*`, or a `shadow-[0_0_0_…]` box-shadow ring. shadcn writes
   `focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50` on button, input,
   checkbox, switch, badge, accordion, slider, scroll-area and the field cards; this system has
   exactly ONE focus affordance per kind: the global `:focus-visible` background tint (`accent` at
   50%) in `@vegastack/design-tokens/base.css` (FOC-13), and for text entry a subtle darker border
   with no fill (FOC-14's text-entry exception).
   **This is the rule that makes the reset hold.** Every batch from 2 onward starts by copying an
   upstream file that carries the glow verbatim, so without a machine check the halo returns on the
   next pull and nothing says so. It is not scoped to focus contexts on purpose: in component source a
   ring utility is the upstream glow coming back, so `bubble`'s decorative `ring-3 ring-card` cutout
   became `outline-3 outline-card` (identical paint, no box-shadow) in Batch 1. Hero and presence
   glows are token surfaces (COL-32), not ring utilities.
6. **`no-focus-border`** (FOC-14, **ours since MK 2026-09-26**) — a border COLOUR under any variant
   chain that names focus or an active popup: `focus:`, `focus-visible:`, `focus-within:`,
   `not-focus:`, `has-[…:focus]:`, `data-focused:` or `data-popup-open:` followed by `border-<colour>`
   (`focus:border-ring/70`, `focus-within:border-ring/70`, `data-popup-open:border-input`,
   `not-focus:aria-invalid:border-destructive`). A control keeps its resting `border-border` /
   `border-input` in every state; the focus cue is `base.css`'s background tint. **The one
   exemption is text entry (MK 2026-09-27)**: in `TEXT_ENTRY_FOCUS_BORDER_FILES` (input, textarea,
   input-group, combobox, panel-search, questionnaire, text-edit) a token ending in
   `:border-input-focus` passes — that exact shape only, any other colour there still fails. Invalid
   holds its destructive border in every state, so the old `not-focus:` / `not-focus-within:` /
   `not-data-[active=true]:` guards are rejected too (the text-entry class carries a
   `not-…invalid` guard instead). Width, side and style utilities (`focus:border`, `border-0`,
   `border-t`, `border-solid`) and `border-border` itself pass. The geometry test's focus sweep is
   the runtime half: a non-text control whose border moves fails, and so does a text-entry control
   whose background moves or whose border does not (invalid: whose border moves).
7. **`no-surface-ring`** (BRD-1, **ours since MK 2026-09-23**) — a 1px ring width (`ring-1`,
   `ring-px`, `ring-[1px]`, and bare `ring`, which is 1px in Tailwind v4 — read from the AST, since
   it is also an English word and a token name: any bare `ring` at a class position (a `className`
   or `class`, a class-named binding, a `cn`/`cva`/`clsx` argument), and elsewhere only in a literal
   that is wholly class-shaped with another utility beside it; prose in `aria-label`/`title` never counts) or a hairline ink (`ring-foreground`,
   `ring-border`, `ring-black`, `ring-white`, `ring-input`, `ring-sidebar-border`, with or without
   an alpha), each also as its `inset-ring` twin, under any variant —
   upstream's `ring-1 ring-foreground/10` surface outline and every other spelling of it. Cards and floating
   surfaces draw a real `border border-border`; the reset had taken upstream's ring while
   `foundations/elevation.mdx` still described a border, and consumers read the ring as an unwanted
   outline. Same job as `no-focus-ring-glow`: every pull of card, dialog, alert-dialog, popover,
   hover-card, select, the menus, combobox and navigation-menu brings the ring back verbatim.
   The floating sidebar's `ring-sidebar-border` is the same outline and became
   `border border-sidebar-border` (MK 23-09-2026). Avatar's `ring-2 ring-background` is the
   page-coloured gap between stacked avatars, not an outline, and passes; so does a bare focus-ring
   colour such as `ring-sidebar-ring`, which paints nothing without a width.

8. **`loader-mark`** (AST, ICO-8, **new 2026-09-22**) — a `lucide-react` import of `Loader2`,
   `Loader2Icon`, `LoaderCircle` or `LoaderCircleIcon` in canonical registry source. Those are FOUR
   NAMES for ONE glyph — lucide re-exports the first two straight off `LoaderCircle` — and ICO-8
   gives the system one indeterminate loading mark, lucide `Loader` (`LoaderIcon`). The rule reads
   the IMPORTED name, not the local binding, so `import { LoaderCircle as Spin }` is caught. Same
   role as `no-focus-ring-glow`: byte parity already holds `spinner` and `toast` to their
   ICO-8 hunks (`sonner` carried one too, until it was retired on 2026-09-22), but nothing stopped a NEW component of ours — which has no patch — from reaching
   for the mark upstream writes everywhere. Scoped to `registry/{ui,blocks}/` and excluding
   `registry/ui/icons/`: the 467 animated mirrors are a lucide CATALOGUE, and the docs'
   `spinnerCustomization` preview mounts `LoaderCircleIcon` on purpose to show what swapping the
   mark looks like. Where a loading affordance is what you mean, compose the `spinner` registry
   item rather than importing any mark directly.
   One exception (operator, 2026-12-24): `status-glyph.tsx`, whose `working` state is the one working
   mark for an agent.

9. **`raw-tracking`** (TYP-6, with the ramp of TYP-15, **new 2026-09-22**) — any `tracking-*` except `tracking-widest`.
   The `@theme inline` bridge carries per-size `--text-*--letter-spacing` for the HEADING tier
   (`text-lg` and up, running −0.012em at 18px to −0.06em at 72px) and deliberately holds the COPY
   tier (`text-xs`/`sm`/`base`) at zero, which is Geist's own copy/heading split. The failure mode
   this catches is quiet: Tailwind compiles the ramp as
   `letter-spacing: var(--tw-tracking, <ramp value>)`, so a local `tracking-*` SILENTLY WINS and one
   component stops obeying the global authority while everything still looks fine. `tracking-widest`
   is the one allowance — the keyboard-shortcut hint idiom (`⌘K`) in Command, Menubar, DropdownMenu
   and ContextMenu, a role the ramp does not cover. Allowing the CLASS rather than pinning those
   four paths is deliberate: a fifth menu surface gets the idiom for free and every other spelling
   still fails. The registry had exactly one copy-tier offender, `empty`'s `tracking-tight` at 14px,
   removed under TYP-6.
10. **`arbitrary-text-size`** (TYP-18, **new 2026-09-22**) — `text-[13px]`, `text-[0.8rem]` and any
    other arbitrary LENGTH font size. An arbitrary value bypasses the `--text-*` namespace entirely,
    so it can receive neither the ramp's line-height nor its letter-spacing and it sits on no tier
    anyone can name. Matches a length only, so `text-[var(--x)]` and arbitrary colours are not this
    rule's business (`hex-color` owns those). It does not flatten upstream's control-size type ladder,
    which TYP-18 keeps. 13 and 15 px are real steps now (TYP-18, decision 74): reach them through their type token,
    never `text-[13px]` or `text-[15px]`.
11. **`uppercase-transform`** (TYP-7, **new 2026-09-22**) — the `uppercase` utility or a
    `textTransform: "uppercase"` inline style. `design.md` § Voice & content is sentence case for
    EVERYTHING, and TYP-7 is an `ours` row enforced by this rule — the old `uppercase-mono` rule was
    deleted because upstream has none, not because the transform became free. Twelve `font-mono text-xs uppercase` eyebrows had survived across the docs shell anyway.
    The decisive argument is not taste: two of them rendered real CSS custom-property names through
    the transform, so `--text-lg` displayed as `--TEXT-LG`, a false identifier on a design-system
    docs site. A CSS transform silently rewrites whatever it is handed. **If a string is uppercase,
    write it uppercase in the string.** Removing these also removed the last justification for
    positive `tracking-*`, which existed only to make uppercase legible — see `raw-tracking`.
12. **`tabular-figures`** (TYP-10, **new 2026-09-22**) — a registry file that formats a number
    through `Intl.NumberFormat` or `.toFixed(` and carries no `tabular-nums` anywhere. TYP-10 has
    been **ours** since the reset ("tabular figures on code and data") and had NO gate for four
    days, which is how `number-field` shipped proportional digits: holding its stepper made the
    value visibly jitter as digit widths changed. The signal is deliberately narrow —
    `.toLocaleString(` is EXCLUDED because `calendar` calls it with `{ month: "short" }` to produce a
    month NAME, and a rule that fires on a string is a rule that gets switched off. Components that
    render digits in a fixed-width box (`pagination`'s `size="icon"` links) or render no figure text
    at all (`slider` renders thumbs, `kbd` renders key glyphs) are out of scope: there is no jitter
    to prevent. A per-column opt-in satisfies it — `data-grid` inherits `tabular-nums` from
    `columnCellClass` when a column declares `mono`, which is correct, since not every column holds
    figures.

13. **`opaque-state-fill`** (COL-24 + INT-4, **new 2026-10-31**, operator) — an opaque neutral
    hover (`hover:bg-muted`, `hover:bg-accent`, `hover:bg-sidebar-accent`, `hover:bg-secondary`,
    any alpha of them) or a tile that swaps to `group-hover/…:bg-background` on its row's hover. A
    hover is the `state-layer` utility — a translucent foreground layer over any rest fill, with its
    pressed step — because an opaque hover reads 0 on a muted ground and four times stronger on the
    dark page than in light, and the swapped tile turned black in dark. A translucent
    `hover:bg-background/15` over a coloured banner is not this rule's business.
14. **`inline-svg-icon`** — a raw `<svg …>` JSX element used as an icon. The allowlist is ONE file:
    `empty.tsx`, which draws upstream's decorative backdrop — a non-icon graphic primitive. Two
    entries left rather than being carried: the lucide-animated mirrors, now data modules over one
    factory with no JSX at all (`tooling/verify-animated-icons.mjs` asserts that directly), and
    `progress-indicator`, whose determinate ring went with the component when Batch 7a of the shadcn
    reset retired it. (ICO-3.)
15. **`render-contract`** — `Omit<…, 'render'>` in a registry component's props type, stripping Base
    UI's polymorphic `render` prop. There is NO allowlisted exemption: `split-button.tsx` was the one
    entry, and Batch 7a of the shadcn reset retired it, so the rule now fails closed for every file.
    "Purely presentational, no single root" (Card/PageHeader/Empty/SettingsRow)
    is a valid reason to have NO `render` prop at all, which is different from stripping one via
    `Omit` — do not accept the former as justification for the latter. (API-15.)
16. **`forward-ref`** (AST) — calls through React's namespace/default import or a named `forwardRef`
    import (including aliases) are banned. React 19 components accept `ref` as a normal prop. This
    applies to generated animated icons too — normalize at the generator, never by hand-editing a
    generated file. (API-15.)
17. **`raw-interactive-html`** (AST) — canonical registry components may not render native
    `<button>`/`<input>`/`<select>`/`<textarea>` unless the file has an exact per-tag count and a
    concrete adapter/integration rationale in `RAW_INTERACTIVE_EXEMPTIONS`. Counts fail closed in both
    directions: adding or removing a reviewed native control requires re-audit. (API-15.) Batch 6 of
    the shadcn reset is what "removing" looks like: upstream's `AttachmentTrigger` reaches its button
    through `useRender({ defaultTagName: "button" })` and writes no `<button>` JSX, so the
    `/attachment.tsx` entry dropped to zero and was DELETED rather than carried at `{}` — an
    exemption that can no longer be reached is one that should not exist.
18. **`presentational-client-boundary`** (AST-assisted, file-scoped) — a canonical component with
    `'use client'` must contain a concrete client requirement: a Base UI/approved engine dependency, a
    React hook/context, an event binding, or a browser API. Pure presentational wrappers stay
    server-safe. (API-16.)
19. **`icon-button-name`** (AST, TypeScript-parsed — catches multi-line JSX) — a
    `<Button size="icon*">` with no `aria-label`/`aria-labelledby` on the same element AND no spread
    that could supply one. Upstream's Button HAS `icon`, `icon-xs`, `icon-sm` and `icon-lg` sizes
    (the sizes follow base-nova, and Batch 7a retired `IconButton`), so this rule is now the ONE
    accessible-name check for every icon-only button in the system — there is no longer a wrapper
    enforcing it at the type level.
20. **`hand-rolled-ref-merge`** (AST) — the same identifier tested with `typeof x === "function"` AND
    assigned through `x.current = …` in one file. That pair is a ref fan-out and nothing else. Under
    React 19 ref-as-prop, "I need the node and must also forward it" is the normal case, so the
    pattern reappears constantly; `mergeRefs` from `@vegastack/design` is the one implementation
    (wrap the call in `useMemo` — it is not memoized).
21. **`flex-truncate-conflict`** — `flex`/`inline-flex` co-located with `truncate`/`line-clamp-*` in
    one class literal on the same element. `.flex` always wins the display conflict (verified in the
    compiled cascade), silently defeating the ellipsis. Correct pattern: `flex min-w-0` on the
    container, `truncate` on an inner span. (LAY-11.)
22. **`restated-motion-reduce`** — `motion-reduce:transition-none`, `motion-reduce:animate-none`,
    `motion-reduce:duration-0` or `motion-reduce:transition-duration-*`. base.css already drops movement
    under `prefers-reduced-motion` and keeps opacity fades. Scoped on purpose:
    `motion-reduce:transform-none` and other END-STATE suppressions are NOT restatements — they
    remove the displacement itself, which the global reset does not — and stay legal. (MOT-5.)
23. **`class-whitespace`** — a leading, trailing or doubled space inside a class string. Invisible in
    review, survives every merge, and defeats grep (`"a  b"` does not match `/a b/`, which is how
    audit sweeps undercounted). Applies to plain string literals only: a template's spans are joined
    with a synthetic space by the parser, and a multi-line literal is prose, not a class string.
24. **`descendant-override-density`** — more than 20 `[&…]:` overrides in one class literal. Past that
    the component has stopped styling itself and started styling its children's internals from the
    outside (`audio-player` held 76). Give the child a `data-slot` and let it own the rule.
25. **`class-glue`** — two adjacent class string literals concatenated with `+` and NO separating
    space, so JavaScript welds them into one word and the utility on BOTH sides of the seam is
    destroyed (`"…p-0.5" + "bg-muted …"` ships `p-0.5bg-muted`, which Tailwind never emits and the
    browser silently drops). **AST-only, and it has to be**: every other rule reads one literal at a
    time. Four instances shipped to consumers under a clean `design-lint` — the Switch measured
    `background-color: rgba(0, 0, 0, 0)` in both states (2026-09-09). The ONLY sanctioned fix is
    `[…].join(" ")`, the form `input.tsx` uses: padding the seam with a space is itself a
    `class-whitespace` violation. Not a violation: `"text-" + size` (a deliberate build, not two
    literals) and a prose message split across lines (no class context on either side).

26. **`no-success-check`** (AST, COL-25, **new 2026-11-13**) — anywhere in canonical registry
    source, a `lucide-react` check icon (`Check`, `CircleCheck`, `CheckCircle2`, `BookmarkCheck`,
    `ListChecks`, `CopyCheck`, `BadgeCheck` … and their `*Icon` names, under any local alias) whose
    `className` — a literal, `cn()` arguments, or any `const` it reads, module map or local class
    string alike — names `success`, `green` or `emerald`; and an object literal pairing a check icon
    with such a class (`{ Icon: BookmarkCheck, className: "text-success-text" }`). The operator's
    rule: checks are primary (`text-primary`, `StatusGlyph`), never green.
    `vegastack-design doctor` runs the same pattern over an app's own code as a failure.
27. **`no-status-fill`** (COL-25, **new 2026-11-13**) — in the agent component set (`message-*`,
    `task-list`, `plan-card`, `memory-*`, `agent-*`, `chat-*`,
    `activity-feed`, `status-icon`, `status-glyph`, `text-spinner`, `upload-panel`, `context-ring`,
    `run-usage`, `tool-call-chip`, `cited-list`, `file-card`): `bg-success`, `bg-warning` or
    `bg-destructive`, with any variant and `/NN`. A status hue in agent UI is a glyph or words; a card
    is transparent, with a hairline only where a boundary is needed. The `-text` inks are not fills
    and are not matched.
28. **`chat-motion-tokens`** (MOT-14, **new 2026-11-13**) — in the agent component set, excluding
    upstream-backed files (their timings are upstream's): a numeric or arbitrary `duration-*` and a
    stock or arbitrary `ease-*` (`ease-in`, `ease-out`, `ease-in-out`, `ease-linear`, `ease-[…]`).
    Use `duration-instant|quick|quick-exit|state|state-exit|layout` with
    `ease-enter|exit|standard`.
29. **`no-radius-ramp`** (BRD-12, **new 2026-11-16**) — in registry source, a corner that is not a
    role: a ramp step (`rounded-xs|sm|md|lg|xl|2xl|3xl|4xl`), bare `rounded`, an arbitrary length
    (`rounded-[4px]`, `rounded-[calc(var(--radius)-3px)]`, upstream's `rounded-[min(var(--radius-md),10px)]`),
    a radius variable (`rounded-(--cell-radius)`) or the retired `rounded-chat-card`, under any
    variant and in any side form. Use `rounded-control|segment|icon|capsule|chip|inline|mark|item|block|card|bubble|overlay|tile`;
    `none`, `full` and `[inherit]` stay legal. Upstream pulls arrive with ramp steps, so this rule is
    what makes a re-pull restate its corners.
    **`floating-capsule`** (BRD-12, **new 2026-11-18**) — in registry source, a class string that
    floats (`fixed`, `sticky`, or `absolute` with a `shadow-*`) yet wears `rounded-control`: a floating
    bar is `rounded-capsule`, and its buttons follow (`[&_[data-slot=button]]:rounded-capsule`).
    **`scroller-positioned`** (BRD-SCR, **new 2026-11-19**) — in registry source, a class string
    with `overflow-*-auto|scroll` (any variant) that names no `relative`, `absolute`, `fixed` or
    `sticky`. An unpositioned scroller lets an absolute descendant (a screen-reader-only label)
    escape to the next scroller up and give it a second scrollbar — the task page's double scroll.
    Add `relative` beside the overflow.
30. **`no-color-bridge`** (OVL-13 theme scopes, **new 2026-11-16**) — in registry source, a read of the
    `@theme inline` colour bridge: `var(--color-<semantic>)` (any spacing, across lines), Tailwind's
    `bg-(--color-x)` and `bg-(color:--color-x)` shorthands, or such a read as a fallback. The bridge
    resolves once on `:root`, so inside a `.dark` subtree or a scoped portal it paints the root
    theme's value. Read the runtime token (`var(--foreground)`) or use a colour utility. The names
    are the keys of `semantic.tokens.json`; chart series keys (`--color-desktop`) are not the bridge.
    One named exemption: `ui/chart.tsx`'s `border-(--color-border)`, upstream's local variable
    assigned on the indicator's own style.
    One exception (operator, 2026-12-24): `--alert-icon` in `alert.tsx`, an alert's icon being in its
    family's colour.

31. **`accent-role`** (COL-27, **new 2026-11-25**) — `text-primary` in any spelling (`text-check` for a
    done check, `text-link` for a link in text, `text-primary-text` for accent ink), and an opacity as
    a solid fill's hover or press (`hover:bg-primary/80`, `active:bg-primary/70`): use
    `bg-primary-hover` / `bg-primary-pressed`. A tint's own hover under 50% passes.

32. **`polish-raw-motion`** (MOT-16, **new 2026-12-15**, warn until polish Phase B) — a duration,
    easing or transition that is not a motion token: `duration-<n>`, `duration-[…]`, `ease-[…]`, the
    stock `ease-in|out|in-out|linear`, `transition-all`, `delay-[…]`, a bare `cubic-bezier(`.
    `duration-0` passes. `DESIGN_LINT_POLISH=fail` makes it fail.
33. **`polish-avatar-group`** (API-50, **new 2026-12-15**, warn) — `AvatarGroup` outside `avatar.tsx`
    and `members-stack.tsx`: a stack of people is `MembersStack`.
34. **`polish-confirm-fork`** (API-50, **new 2026-12-15**, warn) — `AlertDialog` outside
    `alert-dialog.tsx` and `confirm-dialog.tsx`: a confirmation is `ConfirmDialog`.
35. **`polish-share-fork`** (API-50, **new 2026-12-15**, warn) — a dialog with a people picker and an
    access level or member list outside the share dialog, member list, people picker and permission
    menu: sharing is `ShareDialog`.
36. **`surface-edge`** (BRD-14, amended 2026-12-15) — an element painted a resting tone (`bg-card`,
    `bg-surface`) on a surface corner (`rounded-card`, `rounded-block`) with no border of its own and
    no `data-surface`: the attribute draws its edge (`--surface-edge`, base.css) where the tone alone
    is too small to read, and its CanvasText edge under forced colours.
37. **`surface-depth`** (BRD-14, amended 2026-12-15) — nesting shifts one step and stops two deep: a
    tonal surface inside a tonal surface is `data-surface="nested"` on `bg-raised`, nothing tonal goes
    inside a nested one, and a nested surface never paints its parent's own tone. Panels with their
    own structural border (`docked`, `overlay`, `sheet`, `side`) are not levels.

### Deleted by the reset, and why (do not report these)

`tooling/skill-lint.mjs` fails any rule in the first column that `design-lint.mjs` still runs.

| Deleted rule              | Why                                                                                                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `removed-radius-xl`       | corners are policed by role in `no-radius-ramp` (BRD-12)                                                                                                   |
| `raw-control-size`        | control heights follow base-nova                                                                                                                           |
| `raw-icon-size`           | icon sizes follow base-nova                                                                                                                                |
| `direct-lucide-size`      | icon sizes follow base-nova                                                                                                                                |
| `raw-z-index`             | z-index follows base-nova                                                                                                                                  |
| `raw-alpha`               | the alpha ladder is gone                                                                                                                                   |
| `raw-opacity`             | the opacity ladder is gone                                                                                                                                 |
| `alpha-opacity-role`      | the alpha and opacity ladders are gone                                                                                                                     |
| `opacity-alpha-role`      | the alpha and opacity ladders are gone                                                                                                                     |
| `off-scale-text`          | named steps are TYP-21's; size literals are `arbitrary-text-size`                                                                                          |
| `raw-heavy-weight`        | weights follow base-nova                                                                                                                                   |
| `raw-effect`              | shadows follow base-nova; where they belong is BRD-3                                                                                                       |
| `faint-text-role`         | the token is gone                                                                                                                                          |
| `uppercase-mono`          | replaced by `uppercase-transform` (TYP-7)                                                                                                                  |
| `arbitrary-value`         | arbitrary values follow base-nova                                                                                                                          |
| `inline-style`            | inline styles follow base-nova                                                                                                                             |
| `transition-pairing`      | replaced by motion tokens, `polish-raw-motion` (MOT-16)                                                                                                    |
| `raw-motion`              | replaced by `polish-raw-motion` (MOT-16)                                                                                                                   |
| `color-transition`        | replaced by `polish-raw-motion` (MOT-16)                                                                                                                   |
| `transition-all`          | replaced by `polish-raw-motion` (MOT-16)                                                                                                                   |
| `outline-none`            | follows base-nova                                                                                                                                          |
| `standard-control-cursor` | cursor on native controls follows base-nova                                                                                                                |
| `restated-focus`          | replaced by `no-focus-ring-glow`                                                                                                                           |
| `viewport-magic`          | follows base-nova                                                                                                                                          |
| `hover-without-pressed`   | the pressed step is the `state-layer` utility (INT-4)                                                                                                      |
| `fill-token-as-text`      | follows base-nova                                                                                                                                          |
| `field-group-pairing`     | its trigger, `fieldControlGroup`, was deleted with the shared recipes; the geometry lane measures the forced-colours outline on a real focused addon field |

### Adjacent gates, not design-lint rules

- **`tooling/verify-token-references.mjs`** — every `--token` a component NAMES must exist. An
  undefined custom property is not an error anywhere: Tailwind emits the `var()`, the browser drops
  the declaration, and the element paints its inherited value. design-lint checks the token
  vocabulary; only this checks existence. Contract = the built token theme plus Tailwind's own, plus
  file-locals, a closed list of Base UI runtime variables, and the chart series keys (scoped by FILE
  — a bare `/^--color-/` exemption would swallow every colour-token typo). Its roots are the
  registry, the two docs component trees, and `packages/design/src`.
- **`tooling/contrast-check.mjs`** — the fail-closed WCAG gate over the built token theme (A11Y-1),
  with its own `--self-test`. It gates the TOKEN CONTRACT, not every composition: upstream's soft
  status pattern (`bg-destructive/10 text-destructive`) composites below AA in light with shadcn's
  own red, and ships that way because that pattern follows base-nova.
- **`tooling/verify-test-css-layers.mjs`** — every compiled-CSS test lane must import the layer set
  `packages/design/preset.css` ships. A lane missing `utilities.css` measures fixtures stripped of
  every custom `@utility`, silently.

## Raw CSS rules

`--token-css` mode runs ONLY the `!important` check — the Tailwind-utility rules would false-positive
on legitimate `oklch()`/custom-property declarations.

`!important` in plain CSS is banned with **exactly two** sanctioned exceptions. Flag anything outside
these:

- **(A)** Inside a `@media (prefers-reduced-motion: reduce)` block — the WCAG reduced-motion reset in
  `packages/design-tokens/src/base.css` (MOT-5).
- **(B)** The scroll-lock scrollbar-compensation zero-out — ONLY `margin-right: 0(px) !important` and
  `--removed-body-scroll-bar-size: 0(px) !important`, ONLY inside the exact
  `html > body[data-scroll-locked]` selector block in `apps/docs/app/global.css`. It cancels
  `react-remove-scroll-bar`'s runtime-injected `!important`, which nothing else can beat.
