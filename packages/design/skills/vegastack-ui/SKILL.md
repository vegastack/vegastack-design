---
name: vegastack-ui
description: Build product UI with the VegaStack design system (React, Tailwind v4, Base UI) — pick the right part and token, write the React code for pages, forms, dialogs, empty states, lists and threads, and draw the VegaStack mark. Use before writing or editing any UI code in a project that uses @vegastack/design, including a screen that carries an illustration. Not for deciding a page's layout (vegastack-pages), setup (vegastack-setup), auditing an app (vegastack-audit), screenshots (vegastack-screen-review), copy (vegastack-words), drawing illustrations (vegastack-illustrations) or Flutter (vegastack-phone).
---

# VegaStack UI

Parts are copied into the app (`components/ui/`) from a private shadcn registry; tokens and `cn()`
come from npm. A part's types and JSDoc in that folder are its contract, and its page is
`https://design.vegastack.com/docs/components/<name>`. An ID such as `COL-24` names a rule in the
design system's register: cite it in a finding or a commit; there is nothing to look up.

Open only what the task needs:

- [references/components.md](references/components.md): every part's name, by family. Then open the
  one family file for when to use a part and what to use instead.
- [references/areas.md](references/areas.md): which parts make up a record page, settings, a thread,
  the composer, spaces and projects, the Library, smart input and signed-out pages.
- [references/quality-bar.md](references/quality-bar.md): before designing or rebuilding a screen.

One part per job. Don't compose by hand what a part does, and don't restyle a part with `className`
to make it another one. When no prop fits, the design system is missing a variant: say so instead of
overriding it in the app.

## Choices agents get wrong

**Actions**

- In a row, card or inline block, actions are `size="sm"`: `secondary` for the main one, `outline`
  for the rest. The filled `default` is only for the page's one primary (last in the list toolbar, or in
  a record's title row) and a dialog's confirm.
  Allow and Deny in a thread are `size="sm" shape="pill"`.
- A link that looks like a button is `<Link className={buttonVariants({ variant, size })}>`, never
  `Button render={<Link/>}`. A link-weight action inside text is `variant="inline"`.
- A 44 × 44 touch target comes from `hit-slop`, already inside the parts; the visible size stays
  compact (A11Y-24).

**Rows and lists**

- A row's fill is inset with its own radius through `row-surface` (LAY-20); no `-mx-*` on a row part.
- A row's ⋯ takes the place of a trailing fact (time, count, dot) on hover, focus or open:
  `ItemTrailing swap`. No empty slot waits for it; on touch it lives in swipe or long-press.
- A list page is `DataList` (`view` for List, Board and Grid; `sections`, `loadMore`, `getRowHref`),
  under a `ListToolbar` with its `FilterRow`. `DataGrid` adds editing; `Table` is static markup.
- On a `BoardCard`, what waits on a person is `ask` (one, the rest in `moreCount`), not a badge.
- `ScopeTabs` is the one switcher: `mode="links"` for pages, `mode="state"` in place. A form choice is
  `RadioGroup`; pressed values are `ToggleGroup`.
- A short fixed set is `Select`, a long one `Select search`, free text or chips `Combobox`.

**Things, people and status**

- A typed item leads with `IconTile` or `FileTile`, a company or app with `Logo`,
  a person with `PersonAvatar` (an agent passes its `face`), a space with `PlaceIcon`, a project with
  `ProjectRing`. For Google and Microsoft products `Logo` shows only the official mark, so pass
  `provider`, not a domain. Emoji are user content only (ICO-12).
- Status is a word and a state icon, not a badge (COL-25): `StatusGlyph`, and
  `MetaLine status={{ state, word, reason }}` ("Needs you · reason", in amber), or
  `StatusChip variant="meta"` in a cell. Checks are drawn in `text-check`, not green. `Badge` is for
  counts and Beta.

**Empty, loading and feedback**

- Every empty region is `Empty`, with one action. `tier="page"` or `"hero"` takes its module's sketch
  as `art` (`sketch-library`, `sketch-tasks`, `sketch-inbox` …); `section` and `inline` take none. No
  icon tile, ASCII or dot-matrix in its place. `preset="no-results"` and `"error"` bring a drawing and
  only a fallback title: pass yours ("No {things} match", "Couldn't load {things}") and the action
  (Clear filters, Try again).
- Loading uses the skeleton the part exports (`ItemSkeleton`, `TableSkeleton rows`,
  `PageHeaderSkeleton`), not a `Skeleton` sized by hand. A spinner goes through `useDelayedPending`.
- After an action, `toast.add({ title })`, with Undo when it can be reversed.

**Overlays**

- Forms and record editing open in a `Drawer swipeDirection="right"` (the default is `down`, a bottom sheet
  on which `size` does nothing), or `FormDialog`, which writes one; set `size`, not a width class. `ResponsiveDialog` is for a short choice, `ConfirmDialog` for a yes, menus and popovers
  for quick picks. There is no `Sheet`.
- Pass `dirty` as a boolean always: `true` makes closing ask first, `false` lets a swipe close from
  anywhere, and left out a swipe closes only from the header. Cancel is a `DrawerClose`
  (`ResponsiveDialogClose` in a `ResponsiveDialog`), not a `Button` that sets `open`; on a phone it
  gives way to the ×, which takes its `disabled` and `onClick`. A footer primary whose only text is
  "Save" or "Done" gives way the same way to the green ✓ at the header's end; other primaries stay, and a
  Save beside one stays with it. In
  a phone header an icon action takes an `aria-label` (it draws on the ×'s circle) and words are a
  `Button`, never bare text.
- Footers are right-aligned, primary last, the rest `variant="secondary"`.

**Surfaces**

- `Card` is `surface="tonal"`, or `"plain"` (no fill) for drafts, previews, email and questions. A
  `pattern` never sits under more than two lines of text.
- `HeroSurface` is the one coloured ground, at most one per screen and never under dense text. A main
  page takes it through `PageHeader ground`; which page takes which is in vegastack-pages.
- Glass is only for floating chrome: `surface-glass` on desktop windows; `surface-chrome` (with
  `text-glass-ink`) for what floats over a page at phone width, a thread's jump button and the
  recording player's docked bar (`MediaDock`).
  `ShellBottomBar` draws its own veil, so add no fill or line to it. Content fades under a floating
  header with `scroll-edge-t`.

**Text and time**

- Dates and durations go through `RelativeTime`, `DateTime`, `Duration`, `DueLabel` and
  `@/lib/date-time` with the viewer's `timeZone`; not `toLocaleString` or a date library.
- Rich text renders through `MarkdownView`; editing through `TextEdit format="markdown"`.

**Starter blocks:** for a whole page, start from the closest block (`list-page-01`, `shell-01`,
`board-01`, `settings-01` … in components.md) rather than from nothing.

## Tokens

Use the utility, never a raw value (COL-20). Plain Tailwind is right for size, spacing, shadow,
z-index, alpha, weight and transitions.

| Role    | Utilities                                                                                                                                                                 |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surface | `bg-background` (page), `bg-surface`, `bg-card`, `bg-popover`, `surface-popup`                                                                                            |
| Fill    | `bg-primary`, `bg-secondary`, `bg-muted`, `bg-state-selected`, `bg-state-tile`, `bg-nav-selected`                                                                         |
| Text    | `text-foreground`, `text-muted-foreground`, `text-primary-text` (accent ink), `text-link`, `text-check`                                                                   |
| Status  | `bg-{destructive,success,warning,info}`; `-foreground` is the ink on that fill, `-text` the ink on the page or the family's tint                                          |
| Border  | `border-border`, `border-input`, `border-popover-border`: a real border on a surface edge, never a ring (BRD-1)                                                           |
| Radius  | a role, not a size (BRD-12): `rounded-{control,segment,icon,capsule,chip,inline,mark,item,block,card,bubble,overlay,tile}`                                                |
| Type    | `text-xs` 12, `text-small` 13, `text-sm` 14, `text-chat` 15, `text-base` 16, `text-lg`, `text-page-title`, `text-document` (TYP-18)                                       |
| Display | serif: `text-display-{sm,md,lg,xl}`, `text-sheet-title`, `text-quote`                                                                                                     |
| Motion  | `duration-{instant,quick,state,layout}`, `duration-{quick,state}-exit`, `ease-{standard,enter,exit,emphasized,spring}`, `motion-stagger` (first load only), `motion-swap` |
| Page    | `px-4 py-6`, `md:px-8 md:py-8`; `gap-6` under `PageHeader`, `gap-8` between sections (LAY-27)                                                                             |

- **States** are translucent layers (COL-24): `state-layer` for hover (a press adds
  nothing: no shrink, no darker fill),
  `data-active:bg-state-selected`, `layer-selected` over a fill. Not `hover:bg-muted`: it hides the
  accent, which must survive hover, press and animation in all seven accent themes.
- **Accents:** name the role (`text-link`, `text-primary-text`, `bg-unread`, `bg-mark`), not
  `text-primary`. Status, charts, tags and mentions never take the accent.
- **Focus** is a global background tint: no rings, glows or focus border colours (FOC-14).
- **Shape** comes from the part's `shape` prop. A label (badge, tag, status, chip) is a pill
  wherever it sits, `rounded-chip` (BRD-12). Controls inside a round field follow its curve through
  `corner-scope` (BRD-9).
- **Type:** no arbitrary size, `tracking-*` or `uppercase` (TYP-6, TYP-7). Numbers are `tabular-nums`;
  `font-mono` is for code and identifiers.
- **Serif** is only for display moments (TYP-22): the greeting line, the check-in question, the
  end-of-page quote, sheet titles and Library document titles; never a UI label. A greeting is split:
  "Morning, MK." in `text-display-sm`, the sentence after it in sans body text.
- **Override** the runtime variable (`:root { --primary: … }`), not the `--color-*` bridge.

## Composition

- A form field is `Field` › `FieldLabel`, control, `FieldDescription`, `FieldError`, with
  `data-invalid` or `data-disabled` on the `Field`; checkboxes share a `FieldSet` and `FieldLegend`.
  Short values take `Field width="sm"` or `"md"` (LAY-34), not `max-w-*`.
- Polymorphism is Base UI's `render`, not `asChild`. Overlays animate from `data-starting-style` and
  `data-ending-style`.
- Page changes move the content, never the shell (`use-view-transition`, MOT-16); a panel opening or a
  maximise animates size and position.
- Announce through `useAnnouncer`, not a second live region.
- `truncate` goes on an inner span with `min-w-0` on the flex parent, or use `ItemTitle lines`.
- The page scrolls in the shell; a bounded region is `ScrollArea`.
- Icons are lucide or the lucide-animated copies, with no `size` prop (ICO-1, ICO-3); illustrations
  come from `Illustration`, not a pasted SVG.
- Dividers are not borders (BRD-14): settings rows keep inset dividers, cards get no decorative edge.
  A row between lines hovers as a band, edge to edge, and its lines stay; a row in a list without
  lines hovers as an inset `rounded-item` fill (BRD-12).

A utility that seems to do nothing is probably retired vocabulary: `vegastack-design doctor` lists each
one with its replacement. Run it after an upgrade.

## The VegaStack mark

`VegaStackMark` (`variant="mark"` or `"wordmark"`) draws in the surrounding ink. Don't recolour,
stretch, outline or redraw it, and don't set "VegaStack" in a font beside the mark: use the wordmark.
It is decorative; pass `label="VegaStack"` when it stands alone. One wordmark per page, in its header.
`animated` plays once, on a splash or sign-in screen. There is no marketing palette or type: ask
before inventing a brand treatment. A customer's name never names a product concept, part or token.
