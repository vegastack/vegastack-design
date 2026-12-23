---
name: vegastack-ui
description: Build product UI with the VegaStack design system — pick the right part and token, compose pages, forms, overlays, lists and threads, and draw the VegaStack mark and wordmark. Use before writing or editing any UI code in a project that consumes @vegastack/design (React, Tailwind v4, Base UI). Not for installing or wiring the system (vegastack-setup), auditing an app (vegastack-audit), reviewing screenshots (vegastack-screen-review), product copy (vegastack-words), drawing illustrations (vegastack-illustrations) or Flutter code (vegastack-phone).
---

# VegaStack UI

Base UI + Tailwind v4 + OKLCH semantic tokens on shadcn's `base-nova` style. Parts are copied in
from a private shadcn registry; the token layer and runtime are public npm. Rules live once, in the
design system's rule register, and are cited here by ID (`COL-24`); the live contract of any part is
its page at `https://design.vegastack.com/docs/components/<name>` (for example
<https://design.vegastack.com/docs/components/button>).

Read [references/quality-bar.md](references/quality-bar.md) before designing a screen: it holds the
principles and the slop list every screen is checked against. Read
[references/components.md](references/components.md) when choosing between parts: it is the whole
roster, grouped by family, one line each. Query the registry for `meta.whenToUse` /
`meta.whenNotToUse` on close calls: `pnpm dlx shadcn@4.21.0 list @vegastack`.

## Pick a part

One part per job. If two seem to fit, the roster's one-liners or `whenNotToUse` decide; never
compose by hand what a part already does, and never restyle a part with `className` to make it
another part. A missing variant is a design-system change, not an app override.

**Actions and shape**

- `Button` `variant`: `default · outline · secondary · ghost · destructive · link`, plus ours:
  `inline` (a link-weight action in text) and `shape="pill"`. Sizes `default · xs · sm · lg` and
  `icon · icon-xs · icon-sm · icon-lg`; an icon-only button always has an `aria-label`. A row's,
  card's or inline block's actions are `sm`: `secondary` for the main one, `outline` for the rest;
  the filled `default` is only the page's top-bar action and a dialog's confirm. Asks inside a thread
  (Allow, Deny) are `size="sm" shape="pill"`.
- A link that looks like a button is a link: `<Link className={buttonVariants({ variant, size })}>`,
  never `Button render={<Link/>}`.
- Shape says what a thing is (BRD-12): take it from the part (`shape` on `Button`, `Input`,
  `InputGroup`, `ToggleGroup`), never `rounded-*` on a VegaStack control. Inside a round field, chips
  and tiles follow the field's curve through `corner-scope` (BRD-9); elsewhere chips keep
  their small corner.
- Every control gets a 44 × 44 hit area on a coarse pointer through `hit-slop` (A11Y-2, A11Y-24); the
  visible size stays compact. Never enlarge a visible control to reach 44. Menu, select and combobox
  rows are drawn 44 tall on touch by the parts; add nothing.

**Rows, lists and tables**

- A row's fill is inset with its own radius: every row part, menu item and table `row-fill` wears
  `row-surface` (LAY-20). Never write `-mx-*` on a row part.
- A row's ⋯ takes the place of a trailing fact (time, count, dot) on hover, focus or open:
  `ItemTrailing swap`. Never reserve an empty slot for a control that appears on hover; on touch
  the ⋯ lives in swipe or long-press.
- A list page is `DataList` (`view` + `onViewChange` for List · Board · Grid, `sections`, `loadMore`,
  `getRowHref`, a trailing slot for row actions, `stagger` once on first load). `DataGrid` adds
  editing; `Table` is static markup. A list toolbar is `ListToolbar` with its `FilterRow`.
- A board is `DataList view="board"` with `BoardCard` content; `onMove` is optimistic. `context` sits
  above the title, `figure`/`due`/`assignee` make the foot, and what waits on a person is `ask` (one
  ask, the rest in `moreCount`), never a badge. A lane beside the board is `leading` + `BoardLane`.
- One switcher: `ScopeTabs` — `links` for URL navigation (`aria-current`, counts), `state` for local
  scope, an overflow menu, `variant="capsule"` in a floating bar. Form choices are `RadioGroup`;
  pressed values are `ToggleGroup`.
- A short fixed option set is `Select`; a long one is `Select search` (`remote` with
  `useAsyncSearch` for server search); free text or chips is `Combobox`.

**Typed items, people and logos**

- A typed item (file, record kind, space) leads with a tinted square: `IconTile` (`tone`: a tag hue,
  `file:<kind>`, `neutral`, `accent`) or its preset `FileTile` (`kind | contentType | name`, `mono`
  on thread surfaces, `thumbnail`). A glyph alone in the text colour is `FileGlyph`.
- An app or company is `Logo`: `provider` for an integration's official mark (ICO-11), `domain` +
  `name` for a company (stored logo, then the favicon, then a monogram tile; the monogram shows
  first, never a grey box). Google, Gmail, Drive, Calendar, Contacts, Microsoft, Outlook and
  OneDrive show only their own logo, with no monogram or blank plate until it loads; beside "Google
  Workspace" or "Microsoft 365" use `provider="google"` or `"microsoft"`.
- A person is `PersonAvatar` (`size` `2xs · xs · sm · md · default · lg · xl`; an agent passes its
  `face`); a group of people is `MembersStack`; a space or team mark is `PlaceIcon`; a project is
  `ProjectRing`; one place picker is `PlaceChip`. Round lucide people icons (`UserRound`) only.
- Emoji appear only as user content (ICO-12); never as an icon, a mark or a decoration.

**Status, empty and loading**

- Status is a word and a state icon, not a badge (COL-25, COL-30): `StatusGlyph` (working ring,
  needs, suggested bulb, done check, queued, failed) and `MetaLine status={{ state, word, reason }}`
  ("Needs you · reason" in amber). `StatusChip variant="meta"` renders the same in a cell. `Badge`
  is for counts and Beta. Every check is drawn in the `check` ink, never green.
- Every empty region is `Empty`: `tier` `hero · page · section · inline`, `art`, `preset` `no-results` (with "Clear filters") or `error`
  (`role="alert"`, "Try again"), one `action`. Never a bare `<p>No …</p>`. Words follow
  vegastack-words. A `page` or `hero` empty state takes its module's hand-drawn sketch as `art`
  (decision 27): Library `sketch-library`, Tasks `sketch-tasks`, Inbox `sketch-inbox`, Recordings
  `sketch-recordings`, Search `sketch-search` (the full set is in vegastack-illustrations); a
  `section` or `inline` one has no art. Never dot-matrix, ASCII or an icon tile in its place.
- Loading is the part's own skeleton (`PageHeaderSkeleton`, `ItemSkeleton`, `CardSkeleton`,
  `TableSkeleton rows`, `SkeletonText`), never a sized `Skeleton` you shaped by hand. A spinner waits
  ~300 ms before showing and stays ≥ 500 ms (`useDelayedPending`).
- Feedback after an action is `toast.add({ title })`, with Undo where the action is reversible.

**Surfaces**

- `Card` `surface`: `tonal` (default) or `plain` (transparent: drafts, previews, email, question
  cards). `pattern`: `grain` (the product's texture, COL-31), `dots`, `iso`, `mesh` — never under more
  than two lines of text. `media`, `href` (whole card is the link, `press`), hover a background fill only (MOT-20).
- A ground with colour is `HeroSurface` (COL-28): `aurora · conic` move, for a hero; `grain-soft ·
mesh · daylight · dots` are still, for a main page's header through `PageHeader ground tone art`.
  One per screen, never behind dense text; never a gradient by hand. Which page takes which:
  vegastack-pages. Today's users: the check-in card,
  an agent's first run, voice.
- A picture on a space, project, collection or product is `Cover` (`shape` `tile · band`, `src`, `hue`
  - `seed`, `art`): one crop, no words on it, no hover movement.
- Glass is only for floating chrome. Desktop windows use `surface-glass`; what floats
  over a page at phone width, the chat composer there, and a thread's jump button at every
  width, use `surface-chrome` (`text-glass-ink`, `text-glass-ink-muted`). The phone's tab bar has no box:
  `ShellBottomBar` draws its own soft veil, so add no fill, line or fade to it;
  a web page never uses a `backdrop-blur-*` "glass".
- Content under a floating header fades: `scroll-edge-t` (sideways strips: `scroll-edge-x`). Never a
  hard line under a header.

**Which part for X**

- **A page:** `Shell` › `ShellMain` › `ShellPage` (`size` `prose · default · full` from one
  `definePageWidths` map) › `PageHeader` › `ListToolbar` › `DataList` › the `Empty` tier that fits.
- **A record page:** `RecordLayout` with its one side panel `RecordPanel`; facts in `PropertyList`
  (from `record-details`); the body is `ScopeTabs` + panels, no card around them. A record from a list
  opens in `Peek`.
- **Settings:** `SettingsSection` › `SettingsCard` › `SettingsRow` (one tonal look, inset dividers,
  BRD-14); a row that opens something takes `href`, never a button inside it; one row alone is a
  `SettingsCapsule`, a limit a `MeterRow`, the account a `SettingsAccountCard`; a one-line helper
  under a group where needed. A connect or expired-link page is `ConnectNotice`.
- **Outside the app** (sign in, a password, a second step, an unsubscribe): `SignedOutFrame` with one
  `SignedOutMoment` and a `SignedOutPanel`; a code someone was sent is `OneTimeCodeInput`, never six
  inputs or a plain `InputOTP`.
- **Inline editing:** `EditableCell` (`variant` `cell` or `heading`, `onSave` returning a promise);
  never wrap it in a styled `Input`.
- **Overlays:** forms and record editing open in a `Drawer` (`swipeDirection="right"`, a bottom drawer
  on a phone; `size` `sm · md · lg · xl`, never a width class) or a `FormDialog`, which writes one. Pass
  `dirty` while there are unsaved changes and make Cancel a `DrawerClose` (`ResponsiveDialogClose` in a `ResponsiveDialog`), never a `Button` that sets `open`: it asks before losing them, and on a phone it gives way to the ×, which takes over its `disabled` and `onClick`. Pass `false` while there are none: a form that leaves `dirty` out closes on a swipe only from its header.
  `ResponsiveDialog` only for a short choice, `ConfirmDialog` for a confirmation; menus and popovers
  only for quick picks. Never `Sheet` (deprecated: `npx vegastack-design rename --map r2`). Footers:
  right-aligned, primary last, every secondary action `variant="secondary"`.
- **A thread:** `ThreadMessage` (`typeScale="chat"`, TYP-20; your bubble takes the agent's colour,
  COL-35; rhythm LAY-33), `ReplyRow` under a reply, `WorkLog` for working and steps (a plain live
  step, the timer after 5 s), `DraftBlock` (Send stays disabled while a `Placeholder` is left),
  `RequestCard`, `QuestionCard` (Skip, Next, Send or Send all), `PlanCard`, `MadeCard`,
  `RecordChanges`, `MediaGroup`. An agent message may open with `Illustration`
  (`thread-brief · thread-result · thread-question`).
- **The composer:** `Composer` with `target={agent}` preselected in the @ picker and `ComposerMeta`
  (agent, model, scope) in a quiet row under the field, both in a `ComposerDock` with
  `ThreadJumpToLatest` at the scroller's foot. No agent chrome above the field. A hero
  input cycles examples with `typePlaceholder examples` (MOT-18).
- **Spaces and projects:** `PlaceCard` (with `onJoin` for one you can join) in a grid, `PlaceTree` in
  the Spaces column, `PlaceChip` for where an item lives, `ProjectRing` for a project. Updates are
  `UpdateStream` with `UpdateComposer` and `HealthPicker`; comments and changes `CommentStream`; who
  can see it `MemberList` (`rows` for a project in a space, `selectable` for a private list); a
  project form's milestones `MilestoneList editable`; an empty space's start card
  `FeatureIntro compact`; two to four options that need a sentence `ChoiceCard`, a few of
  a word or two `ChoiceChip`; images picked in a form `ImageTile`.
- **Library:** `HeroBand` with `HeroBandInput` opens the home, `TemplateCard preview` starts a page;
  a page is `DocumentLayout` with `typeScale="document"` (16/28 in 680px, TYP-20, LAY-27),
  `VersionList` for its history, comments anchored in `RecordPanel`; a table that is the page is
  `DataGrid embedded bare`; a file that is the page is `FileViewer mode="page" fill`.
- **Form widths:** `Field width="sm"` or `"md"` for a short value (LAY-34), never a `max-w-*`.
- **Answers on a record:** `AnswerBar`; an option list is `QuestionOptionRow`.
- **Smart input:** `FillValue`, `Underline`, `DecisionLine`, `Pick` (`PickSheet` on phone web).
- **Dates and times:** `RelativeTime`, `DateTime`, `Duration`, `DueLabel` and `@/lib/date-time`;
  never `toLocaleString` or a date library. Pass the viewer's `timeZone`.
- **Rendered rich text:** `MarkdownView` (`typeScale` `compact · document · chat · reading`,
  `headingOffset`) and `TextEdit format="markdown"`; anything else wears `proseClassName`.

**Starter blocks** (`shadcn add @vegastack/<name>`, copy once, then own): `shell-01`,
`list-page-01`, `board-01`, `settings-01`, `settings-02`, `review-split-01`, `notifications-01`,
`command-search-01`, `status-pages-01`, `login-01`, `start-page-01`, `email-kit`. Start from the
closest one.

## Tokens

Semantic custom properties from `@vegastack/design-tokens/theme.css` (OKLCH, light and dark). Always
the utility, never a raw value (COL-20).

| Role       | Utilities                                                                                                                                                                              |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surface    | `bg-background` (page) · `bg-surface` · `bg-card` · `bg-popover` · `surface-popup`                                                                                                     |
| Fill       | `bg-primary` · `bg-secondary` · `bg-muted` · `state-layer` (hover + press) · `bg-state-selected` · `bg-state-tile` · `bg-nav-selected`                                                 |
| Text       | `text-foreground` · `text-muted-foreground` · `text-primary-text` (accent ink) · `text-link` · `text-check`                                                                            |
| Status     | `bg-{destructive,success,warning,info}` · `-foreground` (ink on the fill) · `-text` (ink on the page or the family's tint)                                                             |
| File kinds | `bg-file-{kind}-subtle` · `text-file-{kind}` (glyph) · `text-file-{kind}-text`; through `IconTile tone="file:<kind>"`, not by hand                                                     |
| Hero       | `surface-aurora` · `surface-conic` · `surface-grain-soft` · `surface-mesh` · `surface-daylight` · `surface-dots-soft` · `text-hero-ink` · `text-hero-ink-muted`; through `HeroSurface` |
| Pattern    | `surface-grain` · `surface-dots` · `surface-iso`; through `Card pattern`; `surface-cover` through `Cover`                                                                              |
| Border     | `border-border` · `border-input` · `border-popover-border` — a real border on a surface edge (BRD-1), never a ring                                                                     |
| Radius     | a role, never a size: `rounded-{control,segment,icon,capsule,chip,inline,mark,item,block,card,bubble,overlay,tile}` · `row-fill` (BRD-12)                                              |
| Type       | `text-xs` 12 · `text-small` 13 · `text-sm` 14 · `text-chat` 15 · `text-base` 16 · `text-lg` · `text-page-title` · `text-document` (TYP-18, -21)                                        |
| Display    | serif: `text-display-sm · -md · -lg · -xl` · `text-sheet-title` · `text-quote` (TYP-22: display moments only)                                                                          |
| Motion     | `duration-{instant,quick,state,layout}` (and `-exit`) · `ease-{standard,enter,exit,emphasized,spring}` · `motion-stagger` · `motion-swap`                                              |
| Loops      | `text-working` (the working shimmer) · the skeleton clock · `HeroSurface` (MOT-8); every loop stills under reduced motion (MOT-5)                                                      |
| Spacing    | `--row-inset` · the page-rhythm gaps (`px-4 py-6`, `md:px-8 md:py-8`, `gap-6` under `PageHeader`, `gap-8` between sections) (LAY-27)                                                   |

- **Interaction states are one formula** (COL-24): hover, press, selected, open and highlighted are
  translucent layers (`state-layer`, `data-active:bg-state-selected`, `layer-selected` over a fill).
  Never an opaque `hover:bg-muted`. A selected or active part keeps its accent through hover, press
  and animation in every accent theme (slop 7).
- **Accents** (COL-27): seven colours, set by `AccentScript`, `setAccent`, `AccentPicker`,
  `AccentScope` (from `accent-scope`); light and dark are `ThemePicker`. Name the role, never `text-primary`: `text-link`,
  `text-primary-text`, `bg-unread`, `text-check`, `bg-mark`, `bg-ink`. Status, charts, tags, mentions
  and focus never take the accent.
- **Status inks:** `-foreground` on the solid, `-text` on the page and on the family's `/10`–`/30`
  tint; the fill as text on its own tint fails contrast.
- **Focus** is the global background tint; no rings, glows or focus borders (FOC-14). Text entry's
  subtle focus border lives inside the DS parts; never restate it.
- **Type:** never an arbitrary size (`text-[13px]`: use `text-small`), a local `tracking-*` (TYP-6)
  or `uppercase` (TYP-7). Numbers are `tabular-nums` in the regular font; `font-mono` is for code and
  identifiers. Serif only at display moments: the greeting line, the check-in question, the
  end-of-page quote, sheet titles, Library document titles (TYP-22; never a UI label). The greeting
  is split: "Morning, MK." is serif (`text-display-sm`), the day's sentence after it is sans body
  text (decision 60); one serif heading for both is wrong.
- **Overriding a token:** redefine the runtime variable (`:root { --primary: … }`), never a
  `--color-*` bridge variable.
- Plain Tailwind is on-system for size, shadow, z-index, alpha, weight and transitions (`h-8`,
  `shadow-md`, `z-50`, `bg-foreground/10`, `opacity-50`, `font-semibold`).

## Composition

- **Forms are composed:** `Field` › `FieldLabel`, the control, `FieldDescription`, `FieldError` as
  children; `data-invalid` / `data-disabled` on the `Field`. A set of checkboxes is `FieldSet` +
  `FieldLegend` + one `Field` each. Every control is `w-full`; the parent sets the width (LAY-3).
- **Compound parts are flat exports** (`DialogTrigger`, `DialogContent`); polymorphism is Base UI's
  `render`, never `asChild`. `cn()` from `@vegastack/design` merges classes.
- **Overlays** animate from `data-starting-style` / `data-ending-style`; `VegaStackProvider` mounts
  theme, toast, tooltip and direction once at the root, and the root has `isolation: isolate`.
- **Motion:** content moves on the motion tokens; page changes move the content only, never the shell
  (`use-view-transition`, MOT-16); lists stagger once and never on refresh; a panel opening or a
  maximise animates size and position, never a jump.
- **One live region:** `useAnnouncer` (`announce` + one `Announcer`).
- **Truncation:** `truncate` on an inner span with `min-w-0` on the flex parent, or `ItemTitle lines`.
- **Scrolling:** the page scrolls in the shell; a view inside fills what is left; a bounded region is
  `ScrollArea`; never style a scrollbar.

## The VegaStack mark and wordmark

- One mark: `VegaStackMark` (`variant` `mark | wordmark`, `size` `sm · default · lg · xl`). Never
  redraw, re-letter, recolour with a brand fill, stretch, outline or add effects to it, and never
  set "VegaStack" in a font beside the `mark` variant when the `wordmark` variant is meant.
- It draws in `currentColor`: it takes the surrounding ink in both themes. Decorative by default; pass
  `label="VegaStack"` when it stands alone (a sign-in or download header).
- Keep its built-in clear space; nothing touches it. `animated` arrives once on a splash or sign-in
  screen; it never loops.
- A page carries one wordmark at most, in its header; it is the one way back to the app.
- The product is VegaStack. A customer's name never names a product concept, part or token.
- There is no marketing palette or marketing type: product surfaces use the product tokens. Do not
  invent a brand treatment; ask.

## Do not

- Hardcode a hex, a px value or a raw palette class (`bg-neutral-900`, `text-red-500`).
- Draw a surface edge with a ring, or a decorative border on a card; separate with space and tone.
  Settings rows keep their inset dividers: dividers are not borders (BRD-14).
- Hand-write an inline `<svg>` icon, use a second icon library, or pass `size` to a lucide icon
  (ICO-1, ICO-3). Illustrations come from `Illustration`, never a pasted SVG.
- Hand-roll a pill, a tile, a stack of faces, an empty state, a status badge, a live region or a
  theme toggle.
- Override a DS part's layout with `className` (`SelectTrigger w-full`, `ItemContent min-w-0`,
  `CardContent flex flex-col gap-4`): the part already does it or takes a prop (`gap`, `numeric`,
  `lines`, `variant`). If it doesn't, the design system is missing a variant.
- Write retired vocabulary. It compiles to nothing. `vegastack-design doctor` lists every occurrence
  with `file:line` and its replacement; run it after any upgrade or generated change.
