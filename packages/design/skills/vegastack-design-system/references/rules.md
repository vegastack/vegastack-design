# Do and don't

Every do/don't rule, the retired vocabulary with its replacements, and the shadcn reset that removed the old API.

**Do**

- Use a semantic token for every visual value.
- Use `render` for polymorphism and `cn()` from `@vegastack/design` for class merging.
- Use `Icon`/`BrandIcon` from `@vegastack/design/icons`, or `lucide-react` directly for internal
  chrome.
- Implement every applicable state: default, hover, focus, loading, empty, error, success, disabled.
- Draw every check — done, selected, approved, allowed, uploaded — in the `check` ink
  (`text-check`, or `StatusGlyph`), never green; in agent UI a status hue is a glyph or words,
  never a fill, and a card is `ChatCard` only for something to act on or open (COL-25). The
  doctor fails on a green check.
- In a chat, move on the chat motion set (`duration-quick|state|layout`, `ease-enter|exit`) and show
  one loader per turn, the bolt `TextSpinner` (Strike working, Pulse waiting); a running row is a still ◐ (MOT-14).
- Put `truncate` on an inner span, with `min-w-0` on the flex container.
- Let the parent decide a form control's width — every control is `w-full`.
- Give a row's, card's or inline block's actions `secondary` (the main one) and `outline` (the
  rest); the filled primary `Button` is only the page's top-bar action and a dialog's confirm.
- Set numbers — counts, dates, amounts, quantities — in the regular font with `tabular-nums`, and
  right-align a numeric column. `font-mono` is for code and identifiers (`SYS-1042`) only.
- Title a page with `PageHeader` (`font-heading text-page-title font-semibold`, 26/600); a section heading is
  `font-heading text-base font-medium`, a group label `text-xs font-medium text-muted-foreground`.
- Let the shape say WHAT a thing is (BRD-12), never where it sits or how tall it is: a token or
  state (chip, badge, tag, count, reaction, filter chip, quick-filter toggle, switch) is a pill
  (`rounded-chip`, `ToggleGroup shape="pill"`); the app frame and anything floating (the top bar,
  floating bars, controls over media) are `rounded-capsule capsule-scope`, their buttons circles; an
  action or input in the page is `rounded-control` (10px) — `rounded-segment` (8px) at 24px and for a
  control inside a control; a list row is `rounded-item` (inset); a table row is `row-fill` (square,
  full width); anything inside anything is concentric. One shape per row: a button in a row of chips
  is `Button shape="pill"` (the filter row's + Filter and Clear use `FILTER_ROW_ACTION`). Take shape
  from the component (`shape` on Button, Input, InputGroup, ToggleGroup) — never `rounded-*` on a
  VegaStack control, never `rounded-sm|md|lg|xl…`, bare `rounded` or `rounded-[…]`. Other roles:
  `rounded-inline` (token in text), `rounded-mark`, `rounded-block`, `rounded-card`, `rounded-bubble`,
  `rounded-overlay`, `rounded-tile` (square media).
- Scroll the way the shell does (BRD-SCR): the page scrolls in the shell's content area — add no
  page-level scroller; a view inside it (`RecordLayout`, `Board height="fill"`) fills what is left.
  Give every `overflow-*-auto` element `relative`; never style its scrollbar (the global thin bar
  applies); use `ScrollArea` for a bounded region; fade a sideways strip with `scroll-fade-x
scrollbar-none`.
- Reach for a plain Tailwind utility for size, shadow, z-index, alpha, weight and motion:
  `h-8`, `size-4`, `shadow-md`, `z-50`, `bg-foreground/10`, `opacity-50`,
  `font-semibold`, `transition-colors duration-100 ease-in-out` are all on-system now.

**Don't**

- Hardcode a hex, a px value, or a raw Tailwind palette class (`bg-neutral-900`, `text-red-500`).
- Add a focus ring, outline, glow or focus border. No focus rings anywhere, Tabs included: `base.css`
  paints a subtle background tint on focus, and no border changes colour on focus or while a popup
  is open (FOC-14) — except text entry, whose DS components already darken their border subtly with
  no fill; never restate that in app code. Only an invalid field's destructive border holds in every
  state. `ring-3`, `ring-ring/50`, `focus-visible:ring-*`, `focus-visible:outline-*` and
  any `focus:`/`focus-within:`/`data-popup-open:` border colour are rejected by lint.
- Leave a neutral hover on a button inside a tinted container — a status `Alert` already gives its
  buttons the family's own hover; don't override it back to `hover:bg-muted`.
- Set `outline-none` without providing another focus affordance.
- Use a status FILL as ink on its own tint — `bg-destructive/10 text-destructive` measures 3.99:1.
  The ink on a tint is `-text`.
- Pull in a second icon library, hand-write an inline `<svg>` as an icon, or pass
  `size`/`width`/`height` to a lucide component.
- Hand-roll a removable pill, or a `role="status"` live region with its own sequence counter.
- Give a form control a fixed width (`w-56`, `w-64`) — it reads fine on the page it was tuned for
  and overflows at 320px. Constrain the parent instead.
- Write an arbitrary text size (`text-[13px]`, `text-[0.8rem]`, `text-[2rem]/9`). It bypasses the
  `--text-*` namespace, so it receives neither the ramp's line-height nor its letter-spacing, and
  lint rejects it. Take the nearest ramp step. Likewise no local `tracking-*` and no `uppercase`.
- Draw a surface edge with a ring (`ring-1 ring-foreground/10`). Cards and floating surfaces use
  `border border-border` (BRD-1); lint rejects the ring.
- Expect a compatibility shim from before the reset. There is none — see the migration guide.
- Write retired vocabulary. It compiles to **nothing** — no build error, no type error — so a heading
  silently renders as body text. `vegastack-design doctor` scans your source and lists every
  occurrence with `file:line`; run it after any upgrade or generated change.

  | Retired                                                    | Write instead                                                                                                           |
  | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
  | `text-h1` · `text-h2` · `text-h3` · `text-h4`              | `PageHeader` (page) · `font-heading text-base font-medium` (section) · `text-lg font-semibold`; `text-base font-medium` |
  | `text-label` · `text-label-sm` · `text-strong`             | `text-sm font-medium` · `text-xs font-medium` · `text-sm font-semibold`                                                 |
  | `text-mono-label` · `text-code` · `text-code-sm`           | `text-xs font-medium` (a label is sans) · `font-mono text-sm` · `font-mono text-xs`                                     |
  | `text-display-{sm,md,lg,xl}`                               | `text-4xl` · `text-5xl` · `text-6xl` · `text-7xl`                                                                       |
  | `bg-{destructive,success,warning,info}-subtle`             | `bg-destructive/10` (the family at `/10`), `-text` ink on it                                                            |
  | `--alpha-*` · `--opacity-*`                                | the literal: `bg-foreground/10`, `opacity-50`                                                                           |
  | `--z-*`                                                    | `z-10` (raised) · `z-50` (every overlay; DOM order decides)                                                             |
  | `shadow-overlay` · `backdrop-blur-glass`                   | `shadow-md` (popover, menu) · `shadow-lg` (sheet, submenu, toast) · none on a dialog · delete it                        |
  | `icon-button` · `segmented`                                | `Button size="icon"` + `aria-label` · joined `ToggleGroup`                                                              |
  | `progress-indicator` · `field-inline` · `floating-surface` | `Progress` / `Spinner` · `EditableCell` · `Popover`                                                                     |
  | `section-header` · `sonner`                                | your own heading markup · `toast` (`toast.add({ title })`)                                                              |

## The shadcn reset

**The shadcn reset is a clean break, with no compatibility layer** — no aliases, no deprecation
shims, no re-exports. It ships as an ordinary minor release, so the version number does not warn you;
this section does. Every component shadcn ships is now upstream's own file, so its API is upstream's
API. The complete break is in the shadcn-reset migration guide that ships with the release notes; the
live contract for any single component is its page at
<https://design.vegastack.com/docs/components>. The headlines, because they decide most code an agent
writes:

- **Retired, with no drop-in:** `IconButton` → `Button size="icon*"` · `OTPInput` → `InputOTP` ·
  `CheckboxGroup` → `FieldSet` + `Checkbox` ·
  `FieldInline` → `EditableCell` · `Segmented` → a joined `ToggleGroup` · `SplitButton` → a
  `ButtonGroup` composition · `ProgressIndicator` → `Progress` + `Spinner` · `OnboardingChecklist` →
  an `ItemGroup` of `Item` rows under a `Progress`. The ten marketing components were deleted outright.
- **Gone from the token layer:** the surface ladder (`surface-1/2/3`), every `--alpha-*` and
  `--opacity-*`, `--size-*`, `--icon-*`, `--z-*`, `--shadow-overlay`, and the role type scale
  (`text-h1`, `text-label`, `text-code`, `text-mono-label`, `text-display-*`).
- **Gone from `@vegastack/design`:** `surfaceInteractive`, `surfaceInteractiveGroup`,
  `fillInteractive`, `FillTone`, `fieldControl`, `fieldControlGroup`, `selectedChipVariants`.
  `cn`, `TIMINGS`, `FLOATING`, `mergeRefs`, `prose`/`proseClassName` and the icon runtime all stay.
