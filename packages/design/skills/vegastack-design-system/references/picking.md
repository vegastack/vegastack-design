# Picking a component

The rules that decide most component questions, the abilities hidden behind component names, and the "which component for X" index. The roster itself is [components.md](components.md).

[components.md](components.md) is the complete roster, grouped by family, with
each component's one-line purpose. Read it when choosing between components.

You can also query the live registry, which carries `meta.whenToUse` / `meta.whenNotToUse` on every
item to disambiguate close calls (primary vs. ghost vs. destructive):

```bash
pnpm dlx shadcn@latest list @vegastack
```

Rules that decide most component questions:

- **`Button` is one axis** — `variant` is `default · outline · secondary · ghost · destructive ·
link` (upstream's set, verbatim). `destructive` is a soft tint, not a solid red fill. Icon-only
  actions are `<Button size="icon">` (or `icon-xs` / `icon-sm` / `icon-lg`) with an `aria-label`;
  an icon in a bare `<button>` is off-system. An icon-only LINK stays an `<a>` styled with
  `buttonVariants({ variant, size: "icon" })` — never a `Button`, which would put `role="button"`
  on navigation. `loading` is ours: it holds the label's box and sets `aria-busy`.
- **Leading icons are muted and follow the row** — menus, select/combobox/command items, sidebar
  buttons, nav links, toggles, ghost/outline buttons, breadcrumb links and item media mute a
  leading icon and turn it full colour on hover, focus, highlight, selection, active, open and
  pressed. Never add `text-muted-foreground` (or any colour) to those icons; only intentional
  status colours belong there. Destructive rows keep `text-destructive`.
- **People icons are the round lucide set** — `UserRound`, `UsersRound`, `CircleUserRound` (and
  their `-Plus`/`-Check` kin), never the square-shouldered `User`, `Users` or `CircleUser`, so a
  person reads the same as an `Avatar` everywhere.
- **A person is always `PersonAvatar`** (from `person-avatar`) — the photo, else initials (one rule,
  `personInitials`, exported from `person-avatar`) on the person's stored `hue`, else muted. Pass `hue` wherever a
  person is (`RecordChip` `person`, `BoardCard` `assignee`, `InboxItem` `avatar`, `PropertyPerson`,
  `SearchableSelect` `itemToAvatar`); never hand-roll `Avatar` + initials for a person, and set a
  person's own photo with `AvatarPicker`. Size it with `size` (`2xs` 16 · `xs` 20 · `sm` 24 ·
  `default` 32 · `lg` 40 · `xl` 64), never a `className="size-*"`. An agent (`kind: "agent"`) is
  its face: pass `person.face` (`{ v: 1, preset, palette }`, an `AgentFace` preset and palette) and
  `faceState`; `motion` only where the person is looking at that agent. A vendor's logo goes in
  the hover card's footer, never on the face.
- **Control sizes are upstream's names: `default · xs · sm · lg`**, plus
  `icon · icon-xs · icon-sm · icon-lg` where a square tier exists. The old `md` default is gone, and
  most of the components that are ours dropped their `size` prop entirely and take their height from
  what they compose. Four keepers still carry a small private axis over something that is not a
  control height — `Chip` (`sm`/`md`, the inline and control pill scales), `StatusIcon`, `Stat` and
  `Image`'s corner — and they say so on their own pages.
- **Compose `shell`** for the global bar, rail, column, top bar and main region — never hand-roll
  the landmarks. A record from a list opens in `Peek`; a record page is `RecordLayout`, with its
  one side panel of stacked sections in `RecordPanel` (▥ `RecordPanelToggle` in the page bar).
- **Space a page with the page-rhythm recipe** — gutters `px-4 py-6` / `md:px-8 md:py-8`,
  `gap-6` under `PageHeader`, `gap-8` between sections, `gap-3` from a section heading or a list
  toolbar to its content, `--card-spacing` inside a card, and `FieldGroup`'s own gaps in a form
  (<https://design.vegastack.com/docs/foundations/spacing#page-rhythm>).
- **`select`** for a short fixed option set; **`searchable-select`** when the list is long enough to
  need a search field (reach for it before composing `combobox` by hand); **`combobox`** directly only for free text,
  suggestions or multi-select chips.
- **One view-switch rule.** Form choices use `radio-group`; toolbar scope switches use default
  `Tabs`, and Grid | List | Board is the `ListToolbar`'s Layout tool. `ToggleGroup` is for
  pressed action/value choices. URL navigation uses links and the route-tabs recipe.

- **Empty is tiered** — nothing yet, no matches ("Clear filters"), couldn't load (`role="alert"`,
  "Try again"), blocked. Pick the tier from the empty-state foundation
  (<https://design.vegastack.com/docs/foundations/empty-states>); never leave a region blank.
  `Empty` always shows an icon (`icon`, `Inbox` by default). In a `DataList`, use `emptyState` for
  "nothing yet" and `noResults={{ onClear }}` for "no matches" (SearchX, "No matches", "Clear
  filters" wired to the FilterRow's `onClear`) — never hand-roll empty markup.
- **List toolbars are one recipe** — `ListToolbar`: scope `Tabs` (`TabsList size="sm"
overflow="menu"`) left; the search, then the tools — Filter (n), Sort (`SortMenu`), Layout
  (List | Board | Grid icons), Display (`DisplayMenu`: row height, columns, group) and ⋯ — right;
  it measures itself and folds tools into Display and ⋯ when tight. The Filter tool opens a
  `FilterRow`: `+ Filter` (`AddFilterMenu`), the pinned `ListFacet` / `PeopleFacet` /
  `DateRangeFilter` chips (28px pills with 12px text, dashed while unset, tinted when set), the
  other chips, Clear — one chip tier and one shape: `+ Filter` and Clear are ghost 28px pills
  (`FILTER_ROW_ACTION`); people facets take `itemToSecondaryLabel={(p) => p.email}`. Tables are `DataList` with `sortable` columns (`compare`, `sortFirst`,
  `sortMode="client"`) and `rowActions` (the ⋯ column, always last); row links are never underlined.
- **`alert`** for an in-content notice — `variant` is `default · destructive · success · warning ·
info`, each an ink on the `card` surface with a required icon.
- **`chip` is the ONE pill** — `hue` × `size` (`sm` inline · `md` control-scale) × `active`, with
  `onRemove` giving a real 24×24 remove control. `Tag` and `FilterChip` wrap that primitive; `ComboboxChip` is Base UI's own chip and does not share its geometry
  yet. Never hand-roll a pill with its own height, radius, or a sub-24px `×`. A **`badge`** is the different job: status, never removable, never a selection.
- **`useAnnouncer` is the one live region** — destructure `announce` and `Announcer` from it and
  render ONE `Announcer` element per component, mounted for its life. It keeps the region observed from first paint
  and re-keys it per call, so repeating an identical string still announces. Do not hand-roll a
  `role="status"` node with a `{text, seq}` counter.
- **The user menu is one standard**: the rail footer's avatar opens it; the menu header shows the avatar and name with the email; then Profile
  and Settings, a Theme `DropdownMenuSub` whose `DropdownMenuRadioGroup` (Light · Dark · System, with
  Sun · Moon · Monitor icons) is bound to `theme`/`setTheme` from `useVegaStackTheme()`, Keyboard
  shortcuts, a separator, and Sign out. Every item has an icon. Do not hand-roll a theme toggle button.
- **`code-block`** for static syntax-highlighted source; **`terminal`** for command sessions.
- **`navigation-menu`** is top-level site navigation with panels, not a menu inside a page.

## Names hide abilities

A component's name undersells it. Before composing something by hand, check this list:

| Component                                              | What it already does                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Command`                                              | Renders inline as well as in `CommandDialog` (wide 820px palette by default). `CommandFilters` holds type chips (`ToggleGroup wrap`) and Selects under the input; bare `<CommandFooter />` shows ↵/⌘↵/Esc `Kbd` hints; `CommandLoading` shows the animated search icon. An item's check mark is `data-checked` — visual only, so it is not a form value.                                         |
| `Combobox`                                             | `multiple` with `ComboboxChips`; `filter={null}` hands filtering to your server.                                                                                                                                                                                                                                                                                                                 |
| `SearchableSelect`                                     | The Select-shaped search picker, with `clearable`. `multiple` for several values; `remote` plus `useAsyncSearch` hands search and paging to your server.                                                                                                                                                                                                                                         |
| `Item`                                                 | A link tile with `render={<a />}`; `ItemGroup` gives a set of items list semantics.                                                                                                                                                                                                                                                                                                              |
| `DialogContent` · `SheetContent`                       | `size`: `sm · default · lg · xl` (a side sheet). Never a width class.                                                                                                                                                                                                                                                                                                                            |
| `DataList`                                             | Per-column `mobile` (`merge` · `visible` · `hidden`), `minWidth`, and `mergedRender` so a merged value keeps its context (`4 to review`), `mergedLayout="line"` for one compact meta line. `DataGrid` adds editing, multi-key sort and a column picker; `Table` is static markup.                                                                                                                |
| `DataList` paging and rows                             | `loadMore` for keyset paging, `getRowHref` for rows that are links, `rowProps` for `data-*` and a `highlighted` new row, `sections` + `getRowSection` for collapsible groups, and `rowActionsColumn` for a per-row menu.                                                                                                                                                                         |
| `LoadMore` · `useAsyncSearch`                          | The Load more footer of a keyset list (keeps its width while loading, "Try again", an end caption) · the server-search engine: debounce, dropped stale responses, cursor paging.                                                                                                                                                                                                                 |
| `SortableList`                                         | `layout="grid"` reorders tiles as well as rows.                                                                                                                                                                                                                                                                                                                                                  |
| `FilterRow` / `FilterBuilder`                          | `FilterRow` is the chip row a `ListToolbar`'s Filter tool opens, and `ListFacet` is a "Status: Open" facet on `SearchableSelect` (single or `multiple`, local or `remote`); `FilterBuilder` (the `filter-bar-managed` item) edits a nested and/or tree over your field vocabulary. All controlled.                                                                                               |
| `Stat`                                                 | `StatDelta` for change, `StatEmpty` for nothing to report.                                                                                                                                                                                                                                                                                                                                       |
| `PropertyList` · `DataList` · `SettingsRow`            | A record's facts · many records · one setting with its control.                                                                                                                                                                                                                                                                                                                                  |
| `ActionBar`                                            | The docked bar for bulk selection ("5 selected"), unsaved changes and batch progress.                                                                                                                                                                                                                                                                                                            |
| `TruncatedText` · `IconText` · `TableCellText`         | Overflow detection, hover and keyboard reveal, and tap-to-toggle on touch.                                                                                                                                                                                                                                                                                                                       |
| `RelativeTime`                                         | `mode="ago"` ("3 minutes ago") or `mode="day"` ("Yesterday").                                                                                                                                                                                                                                                                                                                                    |
| `EditableCell` · `AutoSaveInput` · `useInlineEdit`     | Click-to-edit: `variant` `cell` in a table, `heading` (+ `flush`) for a title; `multiline`, `required`, `onSave` promise, `onNavigate` · a field that saves as you type, with its status · the hook `EditableCell` is built on.                                                                                                                                                                  |
| `AttachmentGroup` · `Dropzone` · `useFileDrop`         | A file list with per-file state · a drop target · the drop and paste engine.                                                                                                                                                                                                                                                                                                                     |
| `PageHeader`                                           | Title, description, `breadcrumb`, a back link (`backHref`) and `actions`.                                                                                                                                                                                                                                                                                                                        |
| `MultiStepForm` · `Stepper` · `Questionnaire` · `Tabs` | A form in steps · progress display (`navigable` on request) · one question at a time · peer regions.                                                                                                                                                                                                                                                                                             |
| `NativeSelect`                                         | The platform `<select>`, so a touch device opens its own picker.                                                                                                                                                                                                                                                                                                                                 |
| `Board`                                                | `height` (`fill` · `auto` · a length), `onAdd` + `addLabel`, `collapsedColumns` + `onCollapsedChange`, `getColumnActions`, `readOnly`, `moveErrorToast`; a column's `lockedReason` explains why it cannot take a card; `itemLinkRender` is a template, the card's `href` wins.                                                                                                                   |
| `AudioPlayer`                                          | `mediaRef` to drive playback, a transcript button and a waveform; `docked` pins it to the bottom of a scroll column, `variant="floating"` is the centred pill, `onOpenChange` adds its close button, `actionsRef` seeks it, and `onSourceExpired` renews an expired signed URL once. `AudioPlayerProvider` + `GlobalAudioPlayer` + `useGlobalPlayer()` keep one recording playing across routes. |
| `Tabs`                                                 | `TabsList variant="line"` and `Tabs orientation="vertical"`; route tabs draw a `nav` from `tabsListVariants` and `tabsTriggerVariants`, which need no `data-orientation`. `useTabsSwipe` adds a touch swipe between controlled tabs.                                                                                                                                                             |
| `MessageScroller`                                      | `defaultScrollPosition` (`start` · `end` · `last-anchor`), `scrollToMessage` from `useMessageScroller()`, and `useMessageScrollerVisibility()`.                                                                                                                                                                                                                                                  |

## Which component for X

- **A page** → `Shell` › `ShellMain` › `ShellPage` (`size`: `prose` for forms and
  settings, `default` for lists and record pages, `full` for boards and canvases — picked per route
  from one `definePageWidths` map, never a `max-w-*` or padding class; see
  <https://design.vegastack.com/docs/foundations/page-layout>) › `PageHeader` › `ListToolbar` (with its `FilterRow`) › `DataList` (or
  `DataGrid`) › the `Empty` tier that fits. The spacing between them is the page-rhythm recipe
  (<https://design.vegastack.com/docs/foundations/spacing#page-rhythm>).
- **Inline editing** → `EditableCell` with `onSave` returning a promise: `variant="cell"` inside a
  table cell, `variant="heading"` inside the `h1`, `multiline` for notes, `required` for names. Edit
  looks like view (no border, same box), so never add width, border, padding or background classes
  to it or wrap it in a styled `Input`; it rolls back and toasts Retry on failure by itself.
- **A record's details** → `PropertyList`, in `Card` sections titled with an `h2` in `CardTitle`.
- **Settings** → `SettingsSection` › `SettingsCard` › `SettingsRow`.
- **A button that navigates** → `<Link className={buttonVariants()}>` (see Composition patterns).
- **A status** → `Badge` with a status `variant`; an in-content notice → `Alert`.
- **A metric** → `Stat`.
- **A confirmation that interrupts** → `AlertDialog`; a form or detail in an overlay → `Dialog` or
  `Sheet`.
- **An overlay's footer** (`DialogFooter`, `AlertDialogFooter`, `SheetFooter`, `DrawerFooter`,
  `MultiStepFormActions`) is as plain as its header: no background, no top border, no extra padding
  or negative margins. Actions are right-aligned, primary last; every secondary action (Cancel,
  Keep editing, Back, Save draft) is `variant="secondary"`, never `outline` — `AlertDialogCancel`
  and `DialogFooter showCloseButton` already default to it. A Sheet's Cancel may sit at the start
  edge: give it `data-slot="sheet-cancel"` and `SheetFooter` pushes it left with `me-auto`.
- **Feedback after an action** → `toast.add({ title })`.
- **A recording's text beside its player** → `Transcript` (follows `currentTime`, seeks through
  `onSeek`, searches; `onSpeakerRename` makes each turn's speaker name inline-editable) with a `docked`
  `AudioPlayer` at the bottom of the column — or, when playback must survive navigation, one
  `AudioPlayerProvider` in the app shell, `GlobalAudioPlayer` at the end of the main column and
  `useGlobalPlayer().open(track, { at })` / `useGlobalPlayerTime()` on the page.
- **A record page's header** → an inline-editable title, a `MetaLine` of icon + text facts,
  `RecordChip`s for the records it links to (a picker trigger with a ↗ link), and one `StatusLine`
  for its processing state (progress, or an error with its reason and Retry inline). The body is
  default `Tabs` stretched full width (`TabsList className="w-full"`) with `useTabsSwipe` on the
  panels, and no cards around the panels.
- **A list page with a grid, list or board view** → one `DataList` with `view` + `onViewChange`
  (it fills a `ListToolbar` toolbar's Layout tool and remembers the view for the session) and
  `views` for the ones the page allows. The grid renders a `MediaCard` per row (whole card is the
  link, ⋯ on hover/focus/touch) with `sections` as headings; `view="board"` makes `sections` Board
  lanes with `onMove` and a per-section `loading` / `loadMore` / `emptyState`. Record images are a
  column `thumbnail` + `thumbnailFallback` (the app mark) — never a hand-rolled card grid, card or
  `<img>`. A count needing attention is `<Badge variant="warning"><TriangleAlert />n</Badge>`, and
  groups in a ⋯ menu are split by `{ type: "separator" }` entries; an action with `items` is a
  submenu ("Change status ›", "Assign ›").
- **A task or pipeline board** → `DataList view="board"` (or `Board` directly) with `BoardCard`
  content: `boardCard={(row) => ({ title, context, due, priority, assignee, done, onDoneChange,
source })}` — never a hand-rolled card. The board fills the viewport below the toolbar
  (`boardHeight="fill"`, cards scroll inside lanes, no page scroll); `onAddToSection` adds "+ Add
  {item}" per lane with the lane's status pre-filled; lanes collapse from their header ⋯
  (`collapsedSections` to remember it). `onMove` is optimistic — return a promise and a rejection
  snaps back with a toast, so never re-sort lanes yourself while it is pending. Drag, touch
  long-press, keyboard (Space · arrows · Space · Esc), the Move menu and the phone's one-lane view
  are built in; card actions go in `rowActions`/`getItemActions`, not on the `BoardCard`.
- **A task's status or priority** → `StatusIcon` (todo, progress — static unless `animated`,
  blocked, done, cancelled) and `PriorityIcon` (urgent, high, medium, low, none flags). To change
  them, use the Status menu / Priority menu recipes on their docs pages — a ghost icon-button
  trigger over `DropdownMenu` items with the icon leading and a `DropdownMenuShortcut` (O/P/B/D/C,
  1/2/3/4/0), ⌥/Alt-click on the circle for quick Done with an Undo toast — and the same icons
  leading `Select`/`Combobox` options and filter options. No local badges or picker components.
- **A list that pages by cursor** → `DataList` `loadMore` (or `LoadMore` under your own list), with
  `useAsyncSearch` when the search runs on the server.

## Starter blocks

A block is a page you copy once and then own (`shadcn add @vegastack/<name>`). Start from the
closest one rather than composing the page from nothing:

- **`shell-01`** — the shell: the module rail, a column, the top bar in its fixed order, a list,
  and a record opening in the panel beside it.
- **`list-page-01`** — one kind of record: a `DataList` with a `ListToolbar` (search, a `FilterRow`
  of facets, the Grid | List Layout tool), Mine | Team scope tabs, grouped by industry, Load more and three
  empty tiers.
- **`board-01`** — a `DataList` board of `BoardCard`s under a `ListToolbar`: a backlog that pages as it
  scrolls, "+ Add task" per lane, a locked lane and a submenu in each card's ⋯.
- **`settings-01`** — one settings page: grouped `SettingsRow` sections and a save bar.
- **`settings-02`** — the settings hub: grids of linked tiles, grouped by area.
- **`review-split-01`** — a record reviewed beside a sticky transcript and a docked player; tabs
  when narrow.
- **`notifications-01`** — the inbox sheet: All | Unread, Today and Earlier, Load older.
- **`command-search-01`** — the ⌘K search palette: scopes, recents, grouped results and every
  state.
- **`status-pages-01`** — the 404, 403 and error pages.
- **`login-01`** — a sign-in page.
- **`email-kit`** — server-rendered HTML email into `components/email/`: `NotificationEmail`,
  `DigestEmail` and `ActionEmail` (every string a prop), the `EmailLayout` and its parts, and
  `renderEmail` for the HTML and plain-text parts. Colours come from the tokens as generated hex,
  light and dark; write the copy to the "Writing notifications" rules on its docs page.
