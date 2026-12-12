---
name: vegastack-design-system
description: Build product UI with the VegaStack design system — which component to pick, the semantic token vocabulary, composition patterns for forms and overlays, and the do/don't rules that keep code on-system. Use before generating or editing any UI code in a project that consumes @vegastack/design.
---

# VegaStack design system

Base UI + Tailwind v4 + OKLCH semantic tokens, on shadcn's `base-nova` style. Components are
copy-in via a private shadcn registry; the runtime and token layer are public npm. Load this before
writing UI code. First-time project setup (packages, provider, registry access) is the
`vegastack-consume` skill.

## Read the reference the task needs

| When you are…                                                    | Read                                                                                                                     |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| choosing a component, or unsure a component can do something     | [picking.md](references/picking.md): the deciding rules, "Names hide abilities", "Which component for X", starter blocks |
| looking for a component by family                                | [components.md](references/components.md): the full roster, one line each                                                |
| picking a colour, type size, radius, motion or interaction state | [tokens.md](references/tokens.md)                                                                                        |
| building a form, an overlay, a list page or a record page        | [composition.md](references/composition.md)                                                                              |
| checking a rule, or replacing old vocabulary                     | [rules.md](references/rules.md): every do/don't, the retired-vocabulary table, the shadcn reset                          |

The live contract for any one component is its page at <https://design.vegastack.com/docs/components>
(`/llms.txt` for agents). `pnpm dlx shadcn@latest list @vegastack` lists registry items with their
`meta.whenToUse` / `meta.whenNotToUse`.

## Token vocabulary

Always the semantic utility, never a raw value.

- **Surface:** `bg-background` (page) · `bg-card` · `bg-popover` · `bg-sidebar`. **Fill:**
  `bg-primary` (solid action) · `bg-secondary` · `bg-muted` · `state-layer` (hover + press, never an
  opaque `hover:bg-muted`).
- **Text:** `text-foreground` · `text-muted-foreground`. **Status:** `bg-{destructive,success,warning,info}`
  with `-foreground` on the fill and `-text` on the page or on the family's own `/10` tint.
- **Roles, not `text-primary`:** `text-link`, `text-primary-text`, `bg-unread`, `text-check` (a done
  check), `bg-mark`, `bg-ink`.
- **Border:** `border border-border` for a card's edge (never a ring), `border-input` for a field;
  a popup or floating bar is `border-popover-border` + `surface-popup`.
- **Radius is a role:** `rounded-{control,segment,chip,capsule,item,card,overlay,tile,…}`, `row-fill`
  for a table row. Never `rounded-sm|md|lg|xl…`, bare `rounded` or `rounded-[…]`; on a VegaStack
  control take shape from its `shape` prop.
- **Type:** Tailwind's `text-{xs…7xl}` with `font-{sans,mono,heading}`. No `text-[13px]`, no
  `tracking-*`, no `uppercase`.
- **Plain Tailwind is on-system** for size, shadow, z-index, alpha, weight and motion (`size-4`,
  `shadow-md`, `z-50`, `bg-foreground/10`, `opacity-50`).

## The rules that decide most code

1. **Right component, right variant.** `Button` variants are `default · outline · secondary · ghost ·
destructive · link`. An icon-only action is `<Button size="icon">` (or `icon-xs|sm|lg`) with
   an `aria-label`; an icon-only link stays an `<a>` with `buttonVariants({ size: "icon" })`. A row's, card's or inline block's actions are `secondary` (the main one) and
   `outline` (the rest); the filled primary is only the page's top-bar action and a dialog's
   confirm. A toolbar scope switch is `Tabs`, Grid | List | Board is the `ListToolbar` Layout tool, a form choice is `RadioGroup`, and `ToggleGroup` is only for pressed action/value choices; a status notice is
   `Alert`; the one pill is `Chip` (`onRemove` for removable). One shape per row: a button in a
   row of chips (a filter row's Clear or + Filter) is `Button shape="pill"`; a person is `PersonAvatar`; a page title is `PageHeader`; a record list is `DataList` (static markup `Table`, editable `DataGrid`); empty is
   `Empty`, tiered. Retired with no drop-in: `IconButton`, `Segmented`, `OTPInput`,
   `CheckboxGroup`, `FieldInline`, `SplitButton`, `ProgressIndicator` (map in rules.md).
2. **No focus rings, outlines or glows** — `base.css` paints the focus tint. Never
   `focus-visible:ring-*`, `focus-visible:outline-*`, `ring-3`, or a border that changes colour on
   focus. Lint rejects them. Text entry is the one exception, and the DS components already darken
   their border: never restate it in app code.
3. **A check is never green.** Done, selected, approved, uploaded: `text-check` or `StatusGlyph`. In agent UI
   a status hue is a glyph or words, never a fill; ink on a status tint is `-text`
   (`bg-destructive/10 text-destructive-text`), and buttons inside a tinted `Alert` keep its hover.
4. **Numbers are tabular, not mono.** Counts, dates, amounts: regular font with `tabular-nums`,
   numeric columns right-aligned. `font-mono` is for code and identifiers (`SYS-1042`) only.
5. **The parent sets a control's width** — every form control is `w-full`; never `w-56`/`w-64`
   on one. Buttons keep their own size (icon buttons stay square). Truncate on an inner span with `min-w-0` on the flex container.
6. **Icons:** `Icon`/`BrandIcon` from `@vegastack/design/icons` or `lucide-react` for internal
   chrome; never `size`/`width`/`height` on a lucide icon (size it with `size-4`), never inline
   `<svg>`, never a second icon library. People icons are the round set (`UserRound`).
7. **Retired vocabulary compiles to nothing** (`text-h1…h4`, `text-label`, `text-code`,
   `text-display-*`, `surface-1/2/3`, `--alpha-*`, `--z-*`, `shadow-overlay`): no build or type
   error, the style just vanishes. Run `vegastack-design doctor` after any upgrade or generated
   change; it lists each with `file:line`.
8. **Every state:** default, hover, focus, loading, empty, error, success, disabled. One live region
   per component through `useAnnouncer`.

Polymorphism is `render`; class merging is `cn()` from `@vegastack/design`. Everything else, with
its reasons, is in [rules.md](references/rules.md).
