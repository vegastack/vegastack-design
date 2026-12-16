# @vegastack/ui

## 0.174.1

### Patch Changes

- [#1198](https://github.com/vegastack/vegastack-design/pull/1198) [`29b4fbd`](https://github.com/vegastack/vegastack-design/commit/29b4fbde37fe0232a0a682786cbab43c1b9da729) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 The record side panel is back to how it looked before 0.174.0 (Regent operator, 16-12-2026).

  - [Record Layout](/docs/components/record-layout): the panel sits on the page's own ground again
    (not the surface step), its sections parted by hairlines; floating, it keeps that ground with
    `shadow-xl` (COL-26).
  - [Property List](/docs/components/property-list): `inline` and `panel` rows keep each key beside
    its value at every width. 0.174.0 stacked values under their keys below 288px, so every row of
    the 320px side panel stacked. The rows keep 0.174.0's shared key column, wrapping and muted
    "Add …" prompt.
  - The side panel's key and value sit 16px apart (from 12px), so a muted key never runs into a
    muted "Add …" prompt.

## 0.174.0

### Minor Changes

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **One spelling per prop: compatibility aliases removed.** Rename on pull:

  - `MembersStack`: `variant` and the `MembersStackVariant` type are removed. `variant="members"` → `mode="access"` (the default); `variant="viewers"` → `mode="viewers"`, or `RecordViewers`. The trigger's `data-variant` is now `data-mode`.
  - `DataGrid`: `columnDividers` is removed; use `columnLines`.
  - `RecordPanelTrigger` and `RecordPanelTriggerProps` are removed (in `record-layout`). A phone's Details is `RecordPanelToggle` (▥) in `PageActions`' `panelToggle`, which opens the Details sheet.
  - The `use-list-nav` registry item (`useListNav` and its `UseListNav*` types) is removed. Call `useRovingFocus({ orientation: "both", … })` from `use-roving-focus` with the same options (`count`, `columns`, `rowLengths`, `homeEndScope`, `defaultActiveIndex`, `disabled`, `shouldHandle`); the return value is the same shape (`UseRovingFocusReturn`). Delete `components/ui/use-list-nav.ts` from the app.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **One record anatomy** (polish amendment 2, L19–L25; API-51). `RecordBrief` answers a record's one question first: two Geist Serif sentences that stream in on `stream-word` on their first generation and are still on revisit, "Updated …" with regenerate, sources as citation pills on hover or focus, at most two suggested actions, and `changes` — an agent's edit to the record as one quiet line with its face, Undo then Redo, See changes and × (Dismiss this notice). States: `loading` (the bolt, its room held), `generating`, `ready`, `stale`, `failed` (a quiet line and Try again) and `none`. `RecordOverview` lays out the Overview in the reading width — Brief → Up next → related records → People → Recent — settling in once on a first visit, with `RecordOverviewSection` titles; `UpNext` is the next activity and open work as one short timeline (at most five, then "See all"), `PeopleStrip` faces with one quiet four-dot strength meter, and `MoreDetails` the side panel's essentials with the rest under "More details", empty fields left out. Foundations gain Record anatomy (with a before and after of the company page), Density and quiet colour, Choreography, AI in the flow and the Micro-craft checklist.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Polish A micro-craft** (LAY-27). Rows hold one text column: `DataList` columns take `leading` (an icon on the first line; the description and folded values start beside it, never under it), a row of several lines aligns its chevron and counts to the first line, and a list folded to one column drops its column header and row hairlines. `Item` keeps `ItemActions` on the first line of a multi-line row. `NavTree` never cuts a label short: a long one, or a column dragged narrow, wraps to a second line. The page bar draws the divider before ▥ only when a control stands before it, so no bar ends in an orphan "|". New `PageCopyLinkButton` ("Copy link") for a page with only a link to give; "Share" always opens the Share dialog. A change is coloured by its metric's good direction: `StatDelta` takes `goodDirection` and `deltaTone` is exported; "No change" is never red. `KpiCard` takes `range` and `asOf`. `StatusIcon` fills an ordered group's pie by place (`index` and `count`, or `fraction`; `statusFillFraction`), and `StatusPicker` and `StatusGroupEditor` pass it. ⚠ `KpiCardDelta.tone` is now `goodDirection` (default `none`, neutral); `KpiCard`'s `note` is now `asOf` (the time only; the tile writes "As of"); `ChangeLineItem.change` takes `direction` and `goodDirection` in place of `tone`; `StatDelta` no longer colours by `intent` alone.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Polish A design fixes** (L4, L12, L14, L15, ICO-8, COL-31, COL-32). `ChatComposer` rests by default in the `chat` and `comment` variants: one 48px line (placeholder · Send, or Stop) while empty and unfocused; focus or anything to send reveals + · agent · model, its height easing on `duration-layout ease-enter` through CSS `interpolate-size` (no measured height). A draft keeps the card open, and the agent no longer stays on the resting line. `hero` never rests. ⚠ `rest` now defaults to `true` (was `false` for `chat`); a resting draft's first-line preview is gone. `LiveLine`'s bolt hangs in the 16px gutter column with the work log's step glyphs; a running step shows the still bolt instead of ◐. `MiniCalendar`'s now line never crosses an event's words. `MiniFaces` is an ordered cluster: agents at 40px, then a 32px stack of people, then "+n". ⚠ `PreviewCard` drops `eyebrow` and `accent="pixel"`; `live` puts a presence dot beside the title. ⚠ `CreateSheetKind.icon` is required, the dialog form shows each kind's icon, and shortcuts show only when every kind has one. `EmptyHero` draws its grain stronger so it shows on the canvas.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **One part per job for the page frame, sharing and dates** (API-50, BRD-14, TYP-22, API-49). `PageActions` (in `record-layout`) is the page bar's right cluster as typed slots — `members`, `share`, `watch`, `favorite`, `menu`, `panelToggle` — always in the order members · Share · Watch · ☆ · ⋯ · ▥, with the bar's own 28px ghost controls `PageShareButton`, `PageWatchToggle` and `PageFavoriteToggle`. The record side panel opens by default on every type (`RECORD_PANEL_DEFAULT_OPEN`), hands its `storageKey` (`recordPanelStorageKey(type)`) to `onOpenChange` and `onSectionOpenChange`, starts with `RecordPanelDetails`, sits on the surface step with no border (`w-panel`, sections part by space), and on a phone ▥ stays in the bar and opens the Details sheet. `RecordAsideCard` is a tonal card with no border. `MembersStack` derives the M3 form: `everyone` (a workspace-wide place) draws its tile and "Everyone in …", never "Only you"; a list of only the viewer is "Only you" (`deriveAudience`). `ShareDialog` gains `generalAccess.scope: "workspace"` ("Workspace access", Everyone in … / Only members), `agents` ("Add people, groups or agents…"), `levelsFor` (an agent never gets Full access, in its row and the invite batch), `onLeave` and a row `tag`; the invite words are "Add people or groups…" and "Give access", and "Who can see this" is a summary row with Show. `MemberList` gains per-row `roles`, `tag` and `onLeave`; `MemberListAdd` says "Add members". `PersonName` and `AgentName` take `lazy` (the card resolves on hover or focus), an agent may be `archived` (Archived badge), and `LazyPersonName` joins `LazyAgentName`. `DatePicker variant="chip"` is a record property's chip in the RelativeTime ladder's words ("Today", "15 Dec", "No date") with a × that never moves (`formatChipDate`). ⚠ Removed: `RecordHeader`'s `status`, `presence`, `actions`, `meta` and `chips` (R5: facts live in the side panel, actions in the page bar); it gains `description`, `tabs` and `variant="reading"` (the serif title). `onOpenChange`/`onSectionOpenChange` receive the storage key as a new last argument.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **One part per job, extended (API-50, BRD-14, COL-32, MOT-16).** `DataGrid` takes the table's shape: `rowHeight="compact"` (32px rows), `frozenColumns` (a fixed-layout grid freezes its first column by default; the shadow edge shows only while scrolled sideways), `columnLines` (row hairlines only otherwise), `editOn="doubleClick"`, and a `numeric` column aligns to the end in every list and grid (`columnAlignOf`). `CommentList` and `CommentComposer` gain a guest mode (`guest`, `CommentGuest`, `CommentData.guest`, `renderMeta`/`meta`) for public-link comments, and the compact composer rests as the same card at one line instead of a link row. `ChatComposer` is the one composer: `variant` (`chat`, `hero`, `comment`), `onSent` with the text and the card's rect for the `motion-send` hand-off, and a surface that rises to `bg-raised` with grain and `glow-presence` while focused (`composerSurfaceVariants`). `WorkLog` is unindented — rows on the text column, a 16px glyph in the gutter, `renderResult` per step — `WorkSummary` shows a single quick step's own row (`isTrivialWork`), and the live line speaks in Geist Pixel in the presence ink. `ListError` takes `size` (`inline`, `section`, `page`) and `things`, and says Try again. `ResponsiveDialog` is the default dialog: a sheet below `sm` (640px, was 768px) on MOT-16's motion.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Bubble** drops its `secondary` and `tinted` variants, with no alias: on these tokens both drew
  the same grey as `muted`. Use `muted` (or `default`) for a person's own message and `ghost` for an
  agent's plain reply (API-52). 🧩 New **MessageSystemNote**: a note from the system in a
  conversation is one small muted centred line. **MessageBubble** is always the muted filled bubble
  and no longer takes `variant`. **MiniStages** fills its finished segments in the current stage's
  colour: passed segments at 55%, the current one full, the stages ahead a faint track (COL-30).
  **Chart** tooltip values read in Geist with even digits (`tabular-nums`), never monospace (API-43).

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **PropertyList**: `PropertyEmpty` and `PropertyEmptyProps` are removed, with no alias. A
  property with no value is not drawn — never a "—" row; keep rarely used fields under `MoreDetails`,
  and give an editable empty value its editor's muted prompt ("Add a group") (API-51).

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ **Deal stages keep their colour everywhere; the Check-in card drops its violet gradient (R17, R14).** `DataGrid` columns take `groupLabel`, so a client-grouped stage header leads with its `StageDot`. `Board`'s phone lane strip and a collapsed lane carry the lane's `icon`, so a stage keeps its dot when the header gives way. `CheckInCard` is a tile on the normal surface tone (`bg-state-tile`) with ink and muted text. **Removed, no alias:** the `bg-check-in` utility, the six `check-in-*` tokens (`check-in-from`, `check-in-via`, `check-in-to`, `check-in-foreground`, `check-in-muted-foreground`, `check-in-border`) in light and dark, and the Flutter `dist/checkin_gradient.dart` (`DesignCheckinGradient`). COL-32 is amended and COL-28 superseded.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A pipeline stage with no configured hue takes its own ordered list of six clearly distinct stage
  hues, not the chart series (R17; coordinator 16-12-2026: stage colours clearly distinct, decoupled
  from the chart series), so stage 1 (blue) and stage 4 no longer look alike, and a won stage is
  green (coordinator 16-12-2026: Won takes the success green; COL-27's ink stays for check marks).

  - **Tokens** (new): `stage-1` to `stage-6` in both themes, with `bg-stage-*` and `text-stage-*`:
    blue (`chart-1`'s value), orange, teal (`chart-2`'s value), purple, gold and pink. None is green
    (won), red (destructive), neutral (lost) or the presence blue-violet (purple sits 38° off it);
    neighbours sit at least 113° of OKLCH hue apart and every pair at least 33° and ΔE_OK 0.115.
  - **Tokens** (new): `stage-won`, a green at hue 142 (`bg-stage-won`, `text-stage-won`), 43° and
    ΔE_OK 0.124 or more from teal and 42° from gold. Each clears the 3:1 non-text floor on background, card,
    surface and muted in both themes (`contrast-check`), `stage-won` included.
  - **stage-color:** `STAGE_PALETTE` is `stage-1` … `stage-6`, `StagePaletteHue` names them, and a
    stage's `color` is `var(--stage-N)`. A won stage's dot, track and glyph are `stage-won` (were
    `check`); check marks keep `check`. A seventh open stage starts the list again; a configured tag
    hue still wins. The docs' demo pipelines configure Proposal / Quote pink, clear of every stage hue.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **The polish program's design language, foundations L1–L6** (BRD-14, COL-31, COL-32, TYP-22, MOT-16, LAY-27, API-50). Depth from tone, not lines: three tonal steps per theme, `canvas`, `surface` and `raised` (`bg-canvas`, `bg-surface`, `bg-raised`); `card` takes the `surface` value (light oklch 0.982, dark 0.178) and resting surfaces lose their border, with `data-surface` giving the edge back under forced colours. `surface-grain` is the one static noise texture for canvas-level moments. Type roles: `text-hero` and `text-reading-title` in Geist Serif, `prose-reading` (16/1.65 in 720px) and `font-pixel` for Geist Pixel (`--font-family-pixel`; load `geist/font/pixel/square` and bind it, as you bind the serif). Layout measures `max-w-reading`, `w-panel`, `h-page-bar`. Motion helpers on the motion tokens: `motion-check`, `motion-list-insert`, `motion-list-remove`, `motion-number`, `motion-indicator`, `motion-send`. Agent presence (COL-32): `presence`, `presence-text` (AA ink) and `presence-glow` follow the accent (Black: a warm amber), with `glow-presence` for the focused composer and a working agent.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `KpiGrid` tiles are never narrower than 13.75rem (220px): six tiles too wide for one row take three and three, and one long label, value or change no longer stretches its row. Each row of tiles shares only its own lines. `KpiCard` labels keep one line with the full label in a tooltip, and the `unit` stays on the value's line. New `KpiGrid` `note` says what every tile shares once ("Estimated · as of 7:00 AM"); tiles then drop that `basis` and `asOf`. R8 clarified: every tile carries its metric's hue once — the sparkline's line and fill when it has one, else an 8px squircle swatch before the label, never both; a tile with no `metric` or `series` takes the palette by its place in the grid. `formatUsd` (and so `formatChartValue` and `chartChange`) shows a charge under a cent as "< $0.01"; CSV exports keep the exact figure. `chartChange` reads a change below the display precision (in money, bytes, counts, percents and durations) as "No change", neutral with no arrow, and its no-change text is now "No change" (was "–"); `KpiCard` treats such a delta the same way. ⚠ The categorical chart set is retuned so every pair reads apart in both themes (OKLab ΔE ≥ 0.08; the calm six still apart under deuteranopia and protanopia simulation): `--chart-7` is a violet (hue 315, was olive), `--chart-3` a sky blue in both themes (was dark slate in light, amber in dark), `--chart-8` a rose (hue 350, was a second blue), and the dark `--chart-6` a deeper red.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Motion where work happens, and depth from tone** (MOT-16, BRD-14, API-50). Every duration and easing in the registry reads a motion token: menus, popovers, tooltips and dialogs enter on `quick` (scale .98→1, 4px from the trigger) and leave on `quick-exit`; sheets and drawers enter on `layout` and leave on `state-exit`; toasts enter on `layout` and leave on `quick-exit`; the switch knob moves on `instant`; no `transition-all`, numeric `duration-*`, `ease-in-out` or literal `cubic-bezier` remains. `TabsList` and `RouteTabs` draw one sliding indicator (new `TabsIndicator`, `tabsIndicatorVariants`) — the segmented fill or the line glides to the active tab on `motion-indicator`; triggers no longer paint their own active fill. The checkbox's check scales in on `quick`. ⚠ `Card`'s default variant is a borderless `bg-card` surface with `data-surface` (forced colours draw its edge); `variant="outline"` is the bordered, tone-less card; the footer loses its top border. Block views, plan, for-you, board, media and record cards, chart and data-grid cards, confirm boxes, agent panel sections, run usage, status groups, task and work lists drop their container border. `ThreadRow` shows its people with `MembersStack`; the page bar's ▥ stays on phones; `LoadMore`'s retry reads "Try again"; Home's failed list uses `ListError things`. Menu shortcuts (`DropdownMenuShortcut`, `ContextMenuShortcut`, `MenubarShortcut`) draw `Kbd` chips and take `keys` (a registered binding, through `ShortcutKeys`); `CommandShortcutsGroup` lists `useShortcutList()` in ⌘K (OVL-24). `ShellPage` takes `density` (`comfortable` | `airy`, written as `data-density`). `RequestStatusChip` is the quiet `StatusChip` look — the lifecycle's glyph and its words on a tonal capsule, no filled tones. `RouteTabs`' folded trigger names the current tab by its `aria-label` or its text, so a tab whose label carries an icon still reads ("Connections: Everyone").

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Needs you is never amber** (COL-25 amended 2026-12-15): it is the person's turn, not an error,
  so every part shows it as a still ✋ in the body ink with the words in weight.

  - **StatusGlyph**: needs-you is `Hand` in `text-foreground`, no longer ⚠ in the warning ink. It is
    the one needs-you mark the parts below share.
  - **AgentPanel**: `AgentStateBadge`, the state block and `AgentStateRing`'s corner glyph draw the ✋
    in ink, and the Needs you word is medium weight; `AgentStateRing` rings in ink, not amber.
  - **ActivityFeed**: an `agent-needs-you` event's icon is the ✋ in ink.
  - **ThreadRow**: Needs you is ✋ and words in ink, and sits on the summary line's baseline.
  - **Comments**: a `question` shows ✋ and "Needs your reply" in ink after the name, with no amber
    pill and no bar.
  - **AgentFace**: the needs-you cue (its ticks and glow) and the badge dot are ink, not amber.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Seven canonical parts for the polish program (API-50, one component per job). `ListPageHeader` is a list page's head in its one order: the title, an optional one-line description, `ScopeTabs`, then `ListToolbar` with the page's one primary. `ScopeTabs` is the one segmented control for scope and record tabs: links when every item has an `href`, else in-place state, with a sliding indicator, tabular counts and a fold into one menu when the row does not fit. `NewButton` reads `New {thing}`, becomes a split button or one "New" menu only when the page creates more than one kind, and has a compact pill for phones. `ConfirmDialog` asks `{Verb} {name}?` with the consequence and a confirm that repeats the verb; an async `onConfirm` keeps it open and busy, shows a failure in place, and it is a bottom sheet on phones; `useConfirm()` is its imperative form. `RecordMenu` builds a row's ⋯ from a list of actions: nothing with none, an icon button with one, a menu with two or more, destructive actions confirming first, hover-revealed on fine pointers. `EmptyHero` is the immersive tier-1 empty state: a grain canvas, a dot-matrix mark (`EmptyHeroMark`), a serif headline, one sentence, one action and optional starters. `VegaStackMark` is the canonical V (or the wordmark) in `currentColor`, with an optional one-time arrival.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Polish Phase A, one component per job (API-50): `StatusPicker` and `StatusChip` (one status look, the group's glyph and the name, picked from a grouped, searchable list with keys 1–9, as a property chip, an inline cell or card value, or the glyph alone), `RecordFiles` (one files section for any record: list or grid, upload by drop, paste or button with progress, Remove with Undo, open in the viewer), `MessageMedia` (an agent message's image grid with a lightbox, frame strips that play from their moment, inline video, file previews and a streaming skeleton) and `RecordCard` (a `data-resource` or created record as a card that opens it, with a quiet unavailable state). `RelativeTime` now reads one ladder by default — now, 5m, 3h, Yesterday, Mon, 15 Dec, 15 Dec 2025 — with `mode="ago"` for sentences and `formatRelativeLadder` for strings.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Designed cards, Create anywhere and airy settings** (polish amendment 1, L12–L14; BRD-14, TYP-22, API-50). `PreviewCard` is the one designed card: a title, one line, a small living preview drawn with real data and one action, on a borderless tonal surface that lifts its tone on hover; the title is its one link (`href`, `linkRender`), `layout="side"` and `size="lg"` make a featured card, `accent` sets a serif title or a pixel eyebrow. `PreviewCardGrid` (2–4 columns by its own width, 16/24px gaps) and `PreviewCardSkeleton` come with it, and seven mini previews fill it: `MiniCalendar`, `MiniList`, `MiniChart`, `MiniDoc`, `MiniThread`, `MiniRoute` and `MiniFaces` — data in, static, light and dark. `CreateSheet` lists every kind a person can make with its icon and one line plus "Ask an agent": a dialog with type-to-filter and arrow keys from 768px, a bottom sheet with a full-width pill ask on phones. ⚠️ `SettingsCard` and `SettingsMatrix` are resting tonal surfaces now: no border, and `SettingsRow` drops its divider — rows separate by their own spacing (20px side padding); a section's description is 14px.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Scroll, keyboard and density — polish amendment 1 L13, L16, L17** (API-50, MOT-16). `ScrollArea` is the one scroll region: `fade` draws scroll shadows from Base UI's overflow distances (every browser), `overscroll` is `contain` by default, `scrollbars` picks the overlay bars and `snap` adds proximity snapping; `scroll-header` gives a sticky header its edge only once content scrolls under it, and a WebKit build without `scrollbar-color` now gets the same thin themed bar. New `useRovingFocus` (orientation, loop, skip, typeahead, J/K) is the one roving-focus engine. New `shortcuts`: `ShortcutProvider`, `ShortcutLayer`, `useShortcut`, `useShortcutList` and `ShortcutKeys` — one declaration runs a key in the top layer only, never while typing (⌘ chords excepted), lists it in the `?` overlay (which now reads the registry when given no list) and ⌘K, and draws its `Kbd` hint; `CANONICAL_SHORTCUTS` names the shared keys. Densities: `data-density="comfortable" | "airy"` (`pageDensityProps` in `page-layout`) sets `--row-height`, `--row-text`, `--section-gap`, `--card-gap` and `--body-text`, read through `min-h-row`, `h-row`, `text-row`, `gap-section`, `gap-card` and `text-body`; a `ShellPage` with it spaces its sections by the density.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ Relationship strength is signal bars, and a deal stage keeps its one colour everywhere (polish
  R16, R17; operator 15-12-2026).

  - **StrengthBars** (new, `strength-bars`): four ascending bars, `level` 0–4 filled in the ink and
    the rest the new `strength-track` token (the foreground at 22%, gated at 1.5:1 on every surface), sizes `sm` and `default`, one `img` named by the `band` and
    `lastTouch` ("Very strong · last touch 1d ago"). `strengthLevelFromBand` is the one band mapping
    for web and phone: none 0, Very weak 1, Weak 2, Moderate 3, Strong 4, Very strong 4.
  - **Removed, no alias:** `PeopleStripMeter` and `PeopleStripStrength` (the four-dot meter) and
    `PeopleStrip`'s `strengthLabels`; `StrengthMeter`, `StrengthMeterProps` and the 1–5
    `StrengthLevel` from `interaction-summary`, with the `strength` and `levels` labels. Migrate:
    `PeopleStripPerson.strength` and `Connection.strength` now take a `StrengthBand`
    (`"Strong"`, `"none"` …), drawn as `StrengthBars`; a standalone meter is
    `<StrengthBars level={strengthLevelFromBand(band)} band={band} />`.
  - **stage-color** (new lib): `stageColor(stage, { stages, index })` — won is the `stage-won`
    green, lost muted, a configured tag hue itself, anything else the stage hues
    `stage-1` … `stage-6` by the stage's place (see the stage-hues entry); it returns the `hue`, a `fill` class, a
    glyph `ink` class and a CSS `color`. A bare name resolves as the pipeline stores it.
  - **MiniStages**: `stages` take `StageInput`s (name, `hue`, `outcome`, or a name); passed segments in
    their stage's colour, the current one strongest, the ones ahead a faint track. `accent` is
    removed.
  - **StageDot**, **StatusIcon** and **StatusPicker**'s `StatusOption.hue` take a `StageHue` (tag
    hues, the palette hues, `won`, `lost`), so board lanes, list cells, chips, the stage picker and
    the deal header show the stage's colour. **FunnelChart** steps take an optional `color` for a
    stage's series. **EditableCell**'s `select` options take an optional leading `icon` (a stage's
    `StageDot`), shown in the list and the trigger.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Record anatomy to the operator's Amendment 5** (R2–R6; TYP-22, TYP-21 and API-51 amended). R3: AI text reads as ordinary text — `RecordBrief` is two sentences in Geist Sans body text (`text-sm`, the normal ink), `HomeOpening` reads at the airy body size (`text-base`), a thought for the day is `text-lg`, and `EmptyHero`'s headline is Geist Sans 18/600. Geist Serif keeps only `text-reading-title`, for Library documents; `text-hero`, `text-opening` and `text-quote` (and the Flutter `serifHero`, `serifOpening`, `serifQuote` steps) are retired, so replace them with the stock sizes above. R4: `RecordOverviewSection` takes `empty`, `emptyLabel` and `emptyStarter` — an empty section is one quiet line and one starter, or folds away, never a heading over nothing; `UpNext` takes `emptyStarter` and reads "Nothing scheduled"; `PeopleStrip` takes `emptyLabel` and `emptyStarter`. R5: `RecordHeader` gains `actions`, up to two everyday actions before the primary ("Contact ▾" through `ContactMenu`), wrapping under the title on a narrow header; `MoreDetails` guidance puts the handy facts (phones, emails, website, address, domains, tier, tax id, custom fields) up front and only rare fields under "More details". R6: `PeopleStrip` is now small people cards in a wrapping grid — face, name, role, `lastTouch` (relative) and the strength meter — on the surface step, titled by the section ("People at ABC Contractors"). `ContactValue`'s Call, WhatsApp, Email and Copy now float over the value's end on a raised chip, so a phone reads whole at rest in a 320px panel. R2: the company record preview now sits its side panel flush to the top bar.

  `PreviewCard` gains `meta` (one fact at the end of the title's line, R7) and `inline` (a compact living line under the title for a card with no cover); related deals are compact cards — title and amount, the stage track, when it closes — never an empty preview frame. `PersonAvatar` draws the same two initials at every size (`personInitials`: first and last word, or a one-word name's first two letters); the 16 and 20px steps no longer drop to one letter. `RelativeTime`'s tooltip box aligns a short label to its end, so times in a trailing column share one right edge. `PeopleStrip`'s grid is one, two (from 488px) or three (from 736px) columns with an odd last card spanning the row in two, and past `max` it shows `max - 1` people and the "+n more" card.

  `UpNext` holds the owner's slot on every row, before the date, so its dates end on the row's edge like every other list's times. A ghost button last in `SectionHeader`'s action or `RecordHeader`'s actions is pulled out by its own inline padding, so its label ends on the content's edge (optical alignment).

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Polish R-rulings in the parts. Every analytics metric now has its own colour, stable across the app (R8): `metricTone(key)` in chart-tones hashes a metric key onto the calm chart hues, `KpiCard metric`, `StatLabel metric`, the new `MetricSwatch` and `MiniChart metric` take it, and a chart draws each measure in its metric's hue (two that collide in one chart are split). Delta colours still come only from `goodDirection`. Line tabs keep a full-width baseline with the active line on it, and the segmented track is visible on every surface (R9). The work log's status glyphs are neutral (shape, not colour) and every step reads in one size and colour; the live line's words are muted beside the presence bolt (R10, R14). `MultiValueField` puts the kind and the primary state inside the input's end, like the phone field's country (R11): `renderValue(item, end)` hands the host an `end` to pass to `PhoneInput`, `EmailInput` or `DomainInput`, which now take an `end` prop; a host that ignores it shows no kind or Primary. `StatusGroupEditor` drops the indent before each status glyph (the grip hangs in the card's padding) and shows Defaults as a card beside the groups from 42rem. The Elevation foundation now says tone, edge or border, chosen per surface (R1, BRD-14 amended).

  Agent presence is B, periwinkle (operator, "go with B"): one muted blue-violet in every theme and accent — `presence` and `presence-glow` are theme tokens, no longer accent keys, and `presence-text` is removed (agent text is ink or muted).

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Section title parts move onto `SectionHeader` (no aliases).** `SheetSectionHeader` and `SheetSectionTitle` are gone. Use `SheetSection` with `title`, `count` and `action` instead; it draws `SectionHeader`. `DocumentLayoutSectionHeader`, `DocumentLayoutSectionTitle` and `DocumentLayoutSectionTitleProps` are gone. Use `DocumentLayoutSection` with `title`, `count` and `action` instead (its `title` is now required). Its count shows as "Pages inside 3", no longer "Pages inside · 3".

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Sales pages polish: 6px chips, panel values that never truncate, a form dialog, one id chip and one section header.** A tag, badge or value chip in a form, panel or row is now a 6px rounded rectangle: `--corner-chip` is 0.375rem (BRD-12 amended 2026-12-15). Badge, Chip, Tag, `StatusChip variant="chip"`, RecordChip and combobox chips follow it, and a chip's remove × takes the chip's corner. Counts, reactions, citation markers, the filter row's chips, rail counts and floating labels move to `rounded-capsule` and stay pills. `PropertyList` `inline` and `panel` share one key column down the list (80–128px, sized to the longest key), and a long key wraps to two lines before it truncates. Values wrap and never truncate. `PropertyValue` gains `kind="code"` (breaks anywhere) and `copyValue` (a quiet copy button). An empty editable value is the muted prompt alone, with no dashed pill, and that includes ghost RecordChips. `MetaLineItem` centres a dot, an icon or a 20px avatar on the text's line. `RecordHeader` gains `primary` (the record's one primary on the title row) and draws its id chip with the new `RecordKey`. `ResponsiveDialog` gains `FormDialog`, `FormDialogFields` and `FormDialogOptional` for create forms; its body is the one scroller, ends where the footer starts, and shows a hairline scroll edge while there is more below. `MultiValueField` puts each value on one row: value · kind · ⋯. Primary is a state, not a control: a quiet "Primary" tag on the primary row, none when there is one value, and Make primary in the other rows' ⋯. The new `itemLabel` prop names the menu after its value. Below 20rem the value takes its own line. The new `SectionHeader` puts a section's title, count and create action on one row.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **MembersStack** takes `mode="access" | "viewers"` (operator side-panel ruling, 19-11-2026): pages and tasks show who has looked (`RecordViewers`), other records who has access; both draw 24px faces in the same place, and the tooltip says which. **PageShareButton** takes `access` (`private` lock, `shared` no icon, `public` globe), so a shared page never shows a lock.

### Patch Changes

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Every docs preview now passes the accessibility sweep with no serious or critical finding.

  - **Calendar**: a disabled or booked day's button carries `aria-disabled`, so a screen reader hears
    that it can't be picked (A11Y-26). react-day-picker passed an explicit `aria-disabled={undefined}`
    that erased the attribute.
  - **ConfirmRow**: dismissed, replaced and already-confirmed rows read in the muted ink instead of
    fading to 60% opacity, so their text and before → after stay readable (AA); the state's word at
    the end of the row still says how it settled.
  - **PlanCard**: a removed step's effect and what it touches no longer fade; the step stays struck
    through and muted.
  - **ChipInput**: disabled, the chips read in the muted ink instead of the field fading to 50%.
  - **AskCard**, **ChatRequestCard** and **ThreadRequestCard**: the link inside a refusal or saved
    line ("Ask an admin ›", "Agent permissions") is underlined at rest, so it reads as a link in both
    themes.
  - **ChatComposer**: the attachments row is a tab stop while it overflows, so a keyboard can scroll
    to attachments past the edge. The composer's resting edge (and `CommentComposer`'s) is
    `control-boundary`, 3:1 on every surface (FOC-17), stepping up on hover and on focus.
  - **settings-01**: its field ids come from `useId`, so two copies on one screen never point a label
    at the other's control.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Accessibility sweep fixes.** `Slider` sends `aria-valuetext` to its thumbs (it was landing on the group, so Audio Player's seek bar read a bare number). `CommandSeparator` is presentational inside the list, and an empty list drops its name with its role. `SearchableSelect` names its listbox. `RecordPanelToggle` points `aria-controls` only at a panel that is mounted. `Respond`'s menu shows its error without an alert inside the menu and announces it beside the trigger. `CodeBlock`, `ChartTableView` and a read-only `TextEdit` code block are a tab stop while they scroll sideways or down, so a keyboard can reach the rest.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 DelegateRow: an ended row's avatar keeps full strength so its initials meet contrast; the muted name already marks the row as ended.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DatePicker's trigger rests like every other field.** Its outline trigger drops the outline Button's light `bg-background` and dark `border-input`, so at rest it has the same `border` edge (both themes) and the same fill as Input, Select, Combobox, InputGroup and PhoneInput (FOC-17). The Field page gains an "All fields at rest" example showing them side by side.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Parts A to F hold their layout at phone width, and a wrap never strands a separator.

  - **ConfirmRow**: its text keeps at least 12rem; below that Dismiss and Confirm wrap under it at the
    trailing edge instead of squeezing the title to one word a line. The source's "·" rides with the
    word or change before it.
  - **ActivityFeed**: "· 2h" travels with the last word of the sentence, and a short time starts right
    after its dot.
  - **AskCard** and **ChangeLine**: a wrapped line never starts (or, on AskCard, ends) with "·".
  - **Comments**: an author's name keeps about eight characters and ends in an ellipsis; the badge
    and time wrap to their own line when they don't fit. "Resolved by … · 10m" wraps as one sentence.
  - **Field**: an invalid field reds only the control's border and the error. The label and typed
    value keep their ink, and several errors stack as plain lines under the one mark.
  - **InputGroup**: a button inside an invalid group (Combobox's chevron) draws no second red box.
  - **Combobox**: the chips field's clear-all × holds a trailing reserve and never wraps alone.
  - **DataGrid**: an editable column's header, and the merged lines under an editable value on a
    phone, take the editor's inset, so they line up with the values.
  - **Calendar**: a dropdown caption sits on the nav buttons' centre line.
  - **Bubble**: ghost text no longer loses the first glyph of each line to the corner radius.
  - **DataList**: in compact density a cell under 20rem puts its merged values on a line under the
    title instead of collapsing them to slivers beside it.
  - **DatePicker** and **DateTimePicker**: the inline tiers never give their value up to a row's title.
  - **DocumentLayoutBlockTable**: columns need 8rem and 5rem, so a three-column block fits a phone.
  - **ForYouCard**: the agent's name keeps 6rem (the deadline wraps under it), and the row menu opens
    below the title when neither side has room.
  - **FileCard**: an upload error wraps instead of ending in an ellipsis.
  - **Chip**: without a remove control both edges carry the label's padding.
  - **ChatRequestCard**: "Decline ▾" reads as one control.
  - **AgentPanel**: a provider equal to the agent's name is not repeated under it.
  - Docs previews: comment margin, price calendar, context menu sides, dropdown menu, work log, data
    list and empty-state copy fixed for 390px and the copy rules.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Every inline mention leads with one glyph box, centred on its label's cap height.

  - **`inline-glyph`** (new utility): one square for every kind of glyph beside a label in running
    text — 14px at 12–13px text, 16px at 14–15px, 18px at 16px — centred on the label's cap height,
    4px to the label. Avatars, agent faces, tiles and site icons fill 87.5% of it, outline icons and
    status rings all of it, stage and presence dots 37.5%, centred. Avatar initials are half the box
    at weight 600. `inline-glyph-key` sets a record's key in mono at 0.88em, muted.
  - **InlineChip** (and every chip built on it: `LinkChip`, `ResourcePill`, mentions in `MarkdownView`,
    `TextEdit` and `Comments`): avatars, agent faces, tiles and favicons no longer sit low, an agent's
    face no longer draws at 20px whatever the text, and a tile is never larger than an outline icon.
    Measured live at 12, 13, 14 and 16px, light and dark, in wrapped text, table cells and on their
    own: every glyph centre is within 0.01px of its label's cap-height centre.
  - **InlineChip** `recordKey`: a record's key before its title (`#889 Measure lobby ceiling`).
  - Docs: the Inline Chip page shows every kind side by side at each text size, and the phone rule.
  - **`glyph-box`** splits from `inline-glyph`: the box and its fill rule alone, for chips that lay
    out as a flex row. **ChatChip**, **ComposerChip**, **FileChip**, **RecordChip**, **StatusChip**
    (and `RequestStatusChip`), **ToolCallChip** and **SourceMark** lead with it, so a FileChip's photo
    thumbnail (was 20px) and a RecordChip's face (was 20px) are no larger than an icon beside them,
    and ToolCallChip's icon steps with its text. SourceMark sits on the cap height of its text.
  - **Comments**: the author's avatar stays level with the name when the badge and time wrap under it.
  - **Badge** (ICO-10, operator "match the icon box"): a badge's icon, stage dot or avatar takes the
    glyph box (`glyph-lead`): an icon is 14px at the badge's 12px text (was a fixed 12px), a stage
    dot 37.5% of the box centred in its width, an avatar 87.5%.
  - **StrengthBars** — breaking rename: the band `"Moderate"` is now `"Medium"` (`StrengthBand`,
    `strengthLevelFromBand`, the words), matching the app's `connectionBand`. No alias: pass `"Medium"`.
  - **FormDialog** `finalFocus`: where focus goes when it closes (Base UI's `finalFocus`, forwarded
    through `ResponsiveDialogContent`), for a dialog opened without a trigger.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Review fixes for the Phase A foundations.

  - **CommentComposer**: a guest's Send turns the editor read-only while the host asks for a name,
    and posts the editor's text once the name is given, so nothing typed meanwhile is cleared unsent.
  - **ShortcutLayer**: when nested layers mount together, the deepest active one takes the keyboard;
    the parent's shortcuts no longer fire over the inner dialog.
  - **RecordFiles**: two sections removing the same file keep separate pending removals, so undoing
    one never drops the other's commit when the page is hidden.
  - **FileViewer**: a PDF's page scroller is a named tab stop once the document loads, so a keyboard
    can scroll pages that hold nothing focusable.
  - **Design tokens**: `type.dart`, `surfaces.dart` and `motion.dart` are exported subpaths, as
    `charts.dart` is.
  - **SheetBody, DialogBody** (and `ResponsiveDialogBody` through them): a body of text that
    overflows is a tab stop with a focus outline, so a keyboard can scroll it; a body with fields
    gains no extra stop. New hook `useScrollTabStop` in `use-overflow`.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Round 2 polish decisions (operator, 16-12-2026).

  - **Field**: `FieldLegend variant="label"` sits 8px over its group, like every label (FRM-18).
  - **Select**: an option's leading glyph (a status icon) centres on its label (LAY-31).
  - **Dialog, Drawer**: every overlay footer reads Cancel first and the action last (OVL-31).
    `DialogFooter`'s `showCloseButton` close now comes before the footer's actions, and
    `DrawerFooter` stacks in reverse, so a footer written Cancel then the action shows the action on
    top, as a stacked `DialogFooter` does.
  - **Input**: `type="file"` looks like our other fields — the same border, height and corner, never
    read-only styled — and its chooser is a small secondary button (FRM-19).
  - **EditableCell**: `align="end"` for numbers compared down a column (an amount): the value, its
    field and its caret sit at the end in tabular figures, and `flush` hangs the box past its end.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Popups keep an 8px gutter from the window, and lists, menus and tables fade softly where they run past, on their own.

  - **Popup gutter** (OVL-29): every positioner (popover, dropdown and context menus, menubar,
    select, combobox, tooltip, hover card, navigation menu, anchored toast, comment margin, people
    picker) keeps `FLOATING.collisionPadding`, 8px, from the viewport edge.
  - **Built-in fades** (LAY-28): `MessageScrollerViewport` fades both ends, and `ComboboxList` and
    `CommandList` fade where they run past, so call sites no longer add `scroll-fade-y`.
    `CommandList` stops its bottom fade above a sticky `CommandActions` footer.
  - **Menus** (OVL-30): dropdown, context-menu and menubar content scroll in an inner area that
    fades, so a menu taller than the window keeps its border and shadow.
  - **Select** (OVL-32): the popup drops its scroll-arrow bars; its list scrolls inside and fades
    where it runs past.
  - **Tables** (LAY-29): `Table` fades at the edge it overflows, and `DataGrid` fades its trailing
    edge (summary row included) in place of its edge shade.
  - **Slider** (LAY-30): a slider with its own `dir="rtl"` places its thumb on its fill and maps its
    arrow keys for RTL.
  - **Edge fade** (MOT-17): `scroll-fade*`, `scroll-area-fade-*` and `sticky-fade-e` ramp on an
    eased curve, 10% of the box between 12px and 32px, and reach full size within 16px of scroll or
    half the overflow, whichever is less. New `--scroll-fade-b-inset` keeps a sticky footer solid.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Scroll containers fade at exactly the edges where content runs past, on both ends of their axis, and nowhere else (L17), so a cut row always reads as "more".

  - **ScrollArea**: scroll shadows are on by default (`fade="both"`, read from Base UI's overflow
    distances, so only an edge with content past it fades); `fade="none"` opts out.
  - **Transcript**, **StatusPicker** and the **TextEdit** code-language list fade at both ends.
    `MessageScrollerViewport` takes `className="scroll-fade-y"` for a top fade too.
  - **Board** lanes fade where their cards run past; **QuickActions**, **RecentStrip** (and its
    loading skeleton) and board lanes reach the full fade within 16px of scroll, so a short overflow
    never cuts a tile hard.
  - **Timeline**: bars that scroll under the sticky label column fade at its edge once the timeline
    leaves its start, with the new `sticky-fade-e` utility.
  - **cn**: the `scroll-fade-*` and `scroll-area-fade-*` utilities are one merge group, so a later
    fade replaces an earlier one instead of the stylesheet order deciding.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A record's empty values read one way, and the composer's placeholder and idle Send are fixed.

  - **PropertyList**: every editable empty value is one quiet muted "Add …" on the label's edge,
    whatever editor fills the row (API-51, L21). `PropertyValue` draws an empty date picker, select
    or `RecordChip` (ghost or bordered, at any depth) as the text editor's prompt: no calendar glyph,
    no padding-width inset, no dashed chip, and a ▾ only on hover, focus or while open, as on a
    filled ghost value. A filled date hangs into the gutter like a filled select, so it starts where
    plain values do.
  - **EditableCell**: the `date` and `select` editors show `emptyText` while empty (the editor's own
    `placeholder` still wins), so "Add date" replaces "Pick a date"; an empty select trigger carries
    `data-empty`.
  - **ChatComposer**: the open card's placeholder wraps to at most two lines, then ends with an
    ellipsis, inside the text box, and the box keeps two lines while it is empty — so a long one
    ("Message Pune flagship showroom fit-out… type @ to give an agent work") shows its whole @ hint
    on a phone and never spills into the + / @ row. At rest it stays one truncated line. The idle Send is a `muted` button with its edge at full
    strength, instead of an outline faded to 50%, so it reads as a button in dark mode and its ↑
    clears 3:1 against its own fill.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Phase A final read: edge fades and quiet fills.** `Board` drops its own overlay fade (a page-white band that, on a phone, sat over the one full-width lane and cut its cards' edge) for the shared `scroll-fade-x` mask, side-by-side lanes only, so an edge fades only while lanes run past it; the phone's lane strip fades at its overflowing edge. COL-24: the `Slider` and `Progress` track, `Skeleton` (and the `Image` placeholder and `Timeline` loading bar that spell its recipe) and the `QuickActions` card fill with translucent `state-tile` instead of opaque `muted`, which melted into the `surface` tone a card is; `contrast-check` now gates a progress status fill on that track over every resting tone.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Polish fixes from the final preview read, pages G to Q.

  - **WorkCard**: on a narrow card, Snooze and ⋯ move to their own row under the open title, so the
    title keeps the card's width instead of wrapping word by word.
  - **ListError**: the inline form keeps its title and Try again together beside the icon. When the
    line is narrow, Try again wraps under the title and lines up with it.
  - **MarkdownView**: a list that mixes plain items with tasks keeps its bullets. Only an all-task
    list drops them. Read-only task boxes draw at full ink. They no longer fade as if disabled.
  - **MediaCard**: when the title and its badge do not fit side by side, the badge wraps under the
    title. The title is no longer squeezed down to one letter.
  - **MermaidBlock**: translucent tokens are blended over the page background before mermaid gets
    them. A dark-theme node border is now the same hairline as in light. It used to be solid white.
  - **PersonAvatar**: someone who left the workspace (`status: "inactive"`) shows their initials in
    the muted fallback colour, matching their muted name.
  - **PlanCard**: the risk line reads as one sentence. Its reason no longer drops to a line of its
    own.
  - **PropertyList**: a tag group in a value lines its first row up with the label.
  - **QuickActions**: a tile's label wraps to two lines before it truncates. Every tile in a row
    stretches to the tallest, so "Log site visit" shows in full.
  - **Input**: an invalid ghost title's placeholder uses the destructive text colour.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Chat rows keep their subject readable on a phone, a disabled editor keeps its placeholder, and capped editors fade where text runs past.

  - **ChatRow** (thread-block, and ChatCard's copy): the subject comes first. Meta takes only the room
    the subject leaves, never under 4rem, and truncates before the duration; the duration never
    shrinks. At 390px "Couldn't call Slack search" now shows the whole subject.
  - **TextEdit**: a disabled field (and a disabled ChatComposer) still shows its placeholder, like a
    disabled input; a read-only document still shows none, and editing hints (toggle titles and
    bodies) stay off while it can't be edited.
  - **TextEdit**: a `maxHeight` editor and the composer's capped text area fade only at the edge
    where content runs past (`scroll-fade-y`, L17).
  - **PropertyList**: stacked rows (below the `@xs` container width) part by 12px, so each label
    reads as the start of its pair.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Popup and card fixes from the final #1193 read.

  - **Select**: an item-aligned popup is 6px wider than its trigger, so the trigger no longer peeks past
    its right edge (BRD-12).
  - **Command**: `CommandFooter` wraps between hints, never inside one, so a narrow palette keeps each
    hint on one line (API-18).
  - **Home**: a work card's hover fill takes the row corner, so it no longer pokes past the list's
    rounded edge.
  - **QuickActions**: a tile keeps an 8px gap between its icon and a two-line label with a sublabel.
  - **SearchableSelect**: a plain-text value in a trigger that draws a face truncates with an ellipsis
    instead of clipping mid-word.
  - **SourceList**: the closed row's site icons sit side by side with no plate or ring, so they read
    the same on a card as on the page.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Shared parts the Phase 8 screen pass found short of the frames.

  - **CommandSearch**: picking a scope from More closes the menu and puts the caret back at the end
    of the search field, so the next key types instead of being lost. Escape still returns to More.
  - **InteractionSummary**: First interaction, Last interaction and Next activity are hairline tiles,
    each led by its icon tile, side by side from 32rem and stacked below. A count in the 90-day strip
    can read by its type's icon (`byType[].icon`, from `ACTIVITY_TYPE_ICONS`); with none, its name.
  - **TouchpointItem**: the rolled-up badge carries the host's words, "via Nitin Shah" or
    "on Hotel Pune – Job 214"; docs and preview show both.
  - **Switch**: in dark, off is a bare track in a `control-boundary` outline with a muted thumb, so on
    and off no longer read close in tone. `contrast-check` holds on against off at 5:1 in both themes.
  - **Native search clear**: a `type="search"` field's clear button is a muted ×, the ink on hover,
    instead of the browser's accent blue.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Agent presence and a round of craft fixes from the final read (accordion to context menu).

  - **AgentFace**: only a working or thinking agent carries a mark at its face's corner, one 6px dot
    in the presence colour (R14, R15). Needs you, done and failed faces carry no dot; needs you is
    the still Hand and its words in the row. The unused `motion-face-ping` utility is gone.
  - **ChatWorkLog**, **BackgroundWork**: a failed step or partly failed work shows the muted ✗, never
    the needs-you Hand.
  - **Comments**: an agent's comment has no bar at its start (its face and "for Manoj" mark it), the
    agent name reads "Claude Code, for Priya" with no gap before the comma, and a short name no longer
    leaves a gap before its badge.
  - **ActivityFeed**: wrapped event rows use a 20px line instead of 24px (the time's 24px target
    overhangs the line).
  - **AskCard**: the default answer's fill stands off the chat card in light; a receipt wraps with
    its who and when together; a settled line with no glyph keeps the glyph's column; the deadline
    line reads "If nobody answers, it won't send."; inline (inside a ForYouCard) it no longer repeats
    the agent's face and name, and Why? sits on the title's line.
  - **Board**: lanes fade from the translucent tile step, so they read on a light page.
  - **Attachment**: a file name truncates in its middle and keeps its extension ("portrait-ada….png").
  - **ChatRequestCard**: a settled line with no glyph keeps the glyph's column; bundle rows separate
    by spacing until each row carries its own buttons.
  - **BoardCard**: a done card shows no due chip; editable chips sit the row's one gap apart.
  - **ConfirmRow**: the checkbox and icon stay on the title's line at narrow widths; a box inside a
    strip is the nested surface; a borderless last action ends on the row's trailing edge.
  - **ContactValue**: the flag sits on the number's line.
  - **CodeBlock**: a long line fades at the edge it runs past.
  - **Chart**: legend labels truncate at 16rem instead of 10rem.
  - **ChartCard**: the Ask AI sparkle is ink, not tinted.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Fixes from the final read of Data List through Input Group.

  - **DataList**: a status chip on a one-line meta ends in an ellipsis on a tight line ("Suspen…"),
    never a hard cut, and gives up its width after the text beside it. A row's checkbox sits level
    with its title: on a one-line row the title no longer rides 1.5px above the row's centre, and on a
    row of several lines the checkbox joins the title's first line. An empty folded value ("—") is
    dropped in the stacked layout too, so a folder never shows a lone dash under its name.
  - **DatePicker** and **DateTimePicker**: the `ghost` and `chip` triggers have no border at rest in
    dark mode either, as in light mode (`ghost` still shows one on hover).
  - **EditableCell**: `flush` also lines up the `select` and `date` editors' text with the label above.
  - **FieldAction**: centres on the label row, so a button that leads with an icon ("+ Add more") no
    longer sits 2.5px above the label.
  - **UploadCard**: a failure reason wraps instead of ending in an ellipsis, as FileCard's does.
  - **ForYouCard**: an urgent deadline is its words in the body ink and weight, never an amber ⚠ on a
    card that already needs you. A single question that repeats the card's title no longer shows it
    twice.
  - **GlobalBarSearch**: the Ask chip is a button in the body ink; the agent's colour stays on its
    presence marks.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **MultiValueField keeps its kind inside the input at every width (R11).** The narrow-field rule that moved the kind to its own line under the input is gone: the kind stays a compact dropdown at the input's end, tightening in a narrow field where "Primary" becomes a star, and a long value ends in an ellipsis instead of a hard cut.

  **Empty record sections are one quiet line (R4).** A `RecordAsideSection` with `count={0}` shows its muted title and its action only: no "0" and no empty-state line under a heading.

  **Smaller fixes.** Mermaid edge labels back onto the surface the diagram sits on, fully opaque, instead of a box of the page colour. MemberList keeps "(you)" and a member's tag whole and truncates the name with an ellipsis. MediaCard's meta is one line with "·" between its parts ("8 products · 3 sub-families · 2h ago"), wrapping at a word, and its ⋯ shares only the title's line and takes no width until it shows on a fine pointer, so the title and meta keep the card's width. PlanCard's status icon holds the first line beside a wrapping status. RecordFiles puts air between two-line rows. RadioGroup's invalid edge keeps the full destructive colour in dark, so an unchecked radio's sole cue stays at 3:1 (FOC-17).

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Status, needs-you and narrow-row fixes from the fresh-capture read.

  - **TaskList**: a waiting item is the person's turn, not a warning: a still hand in the body ink,
    its action beside it and "Waiting for you · …" in the header. The row's extra "Waiting for you"
    badge is gone (one mark per row). A stopped list marks its unfinished row and header with a
    still, neutral stop in muted ink and says "didn't finish"; nothing turns amber. On a narrow
    column the header wraps instead of cutting the live item mid-phrase, and its count never splits.
  - **PersonAgentLabel**: the "Agent" label is a neutral outline chip like `PersonBadge`, not violet
    text on a violet tint (presence colour is never text or a fill).
  - **BoardCard**: a wrapped title balances its lines, so a lone word ("3") never sits on the last
    line.
  - **ShareDialog**: the space-access hint truncates before the level chip instead of running under
    it.
  - **ThreadRow**: on a phone the faces stack gives its room to the summary, like the produced and
    by lines.
  - **TouchpointItem**: the via badge wraps under the title on a narrow row instead of both cutting
    short.
  - **StatusIcon**, **StatusPicker**: the examples draw In review in its default ink, so it is one
    colour wherever it appears.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Polish fix round 5 (accordion to context-menu).

  - **ChatRequestCard**: a title that asks for you ("William needs your OK", "William needs 4
    answers") leads with the still ✋ in the body ink (COL-25). A settled "Always allowed" line says
    its scope once: a title that already names the address no longer repeats it.
  - **BasisBadge**: "Written by the agent" is the neutral tag in the body ink, never orange (R14).
  - **ChatComposerAgent**: the agent's name stays beside its face on a phone, truncating only when
    long; the docs pass an `AgentFace` as its media.
  - **AvatarPicker**: over initials the hover is a neutral fill with the pencil in ink, so a person's
    hue never tints it; over a photo it stays the shared scrim.
  - **ChatRow**: a short outcome ("12 results", "Running") stays whole and the subject truncates
    instead.
  - **WorkLog**: the turn's summary wraps at a phone's width instead of cutting its counts.
  - **AgentPanel**: the section header keeps "Working · 4 min" whole and cuts only the detail; the
    state word sits on the "Agent" label's baseline. Runs read in the 12px of their View and Undo.
  - **AskCard**: the action's class joins its title with a dot ("· Delete or send"), and a long
    title wraps without leaving one word on its last line.
  - **Board**: on a phone the lane strip lists the hidden lanes too ("Hidden columns 3"); a loading
    lane shows card placeholders.
  - **BoardCard**: editable fields that are set come first, so an empty field waiting for hover no
    longer leaves a gap before the first chip.
  - **ChangeLine**: items wrap in their own column, under the first item rather than under the lead.
  - **ActivityFeed**: `ActivityEvent` takes `time="clock"` for an event under a day divider that
    already names its day; the comment count hides while the filter shows only activity; a folded
    run's disclosure no longer opens a gap before its time; event sentences wrap without orphans.
  - **InputGroup**: a disabled or read-only control no longer draws `Input`'s read-only fill inside
    the group's own (FOC-16), so a locked `ChipInput` is one surface, not a band inside a box.
  - **CodeBlock**: in light the block is a 5% ink wash, a visible step off a white page or a card.
  - **ChatComposer**: turned off, its words ("William is paused") stay at full strength in the muted
    ink; the box's wash says it is off.
  - **AskCard**: "Allow once" sits one clearer step off the card.
  - **Checkbox**: an invalid box keeps the full destructive edge in dark too (FOC-17, 3:1).

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Round 5 craft fixes: fades only where something is hidden, one Won hue, one-tone grids and threads.

  - **scroll-fade** (all axes): the reveal range is a fixed 16px of scroll, no longer capped at half
    the overflow, so a fade is in proportion to what is hidden. A 2px spill shows a ~1px fade, a 7px
    spill about 12px, and 16px or more fades in full, as before; a box that fits shows none.
  - **ConfirmRow**: the proposed value stays in the ink (a stage's one hue is its icon's, R17), so
    "Won" is never green text beside a check-ink dot; settled rows stay muted. The text keeps 15rem
    before the actions wrap under it, so a phone row never squeezes around a status word.
  - **DataGrid**: every sticky layer (frozen columns, header, footer, gutters) and the range tints
    paint `--data-grid-bg`, the page by default; a grid on a card sets
    `[--data-grid-bg:var(--card)]` and reads in one tone. A select cell fills its cell, so every
    row's chevron sits at the column's end.
  - **DataList**: in a merged meta line a status keeps its whole word ("En… · ✓ Active · $1,280") and
    takes the line's small size.
  - **CommentThread**: a comment inside a thread card or a replies list is a row, not a surface, so it
    draws no surface edge; the doubled hairlines between replies are gone.
  - **ComboboxChips**: the chips field takes the `control` corner like the single input (BRD-12); at
    32px `card` read as a capsule.
  - **DateRangePicker** and **DateTimePicker**: the trigger rests like every other field (FOC-17), no
    light fill. The date-time picker's time list fades at the edges it runs past.
  - **DialogBody**: fades at the edge it runs past, so the field cut by the footer reads as "more".
  - **DocumentLayoutBlockRow**: without a leading control the text starts on the header's 12px; the
    section's "Show more" button starts where the page rows' icons do.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Agent presence is one periwinkle dot, and a round of fixes for cards, fields and rows at phone width.

  - **PersonAvatar**, **MembersStack**: an agent never shows a person's green online dot or viewing
    ring; `indicator` is for people, and an agent's face carries its own state (R14).
  - **AgentFace**: the Pebble (40px and up) shows the 6px presence dot while working or thinking, like
    the Mini. Mist and Glass faces take a hairline edge so they hold their shape on a light page.
  - **CommentWorkingRow**: the answering agent's face shows the row's state (working: its presence dot).
  - **PreviewCard**: one presence mark per card, `live` or the preview's working faces, never both.
  - **PlanCard**: a new or changed step says "New" or "Changed" in words instead of a bare dot; a
    settled plan reads "Priya asked for changes".
  - **ForYouCard**: the deadline, unread dot and ⋯ wrap together, so the ⋯ never drops alone; the
    title no longer draws its own fill while its menu is open (and the same for **Inbox** row titles).
  - **MultiValueField**: in a narrow field the in-input pickers drop their chevrons, a phone shows its flag without the dial code, and the input's
    padding tightens, so a phone number reads whole; the primary star sits 4px from its kind.
  - **PropertyList**: inline and panel lists stack label over value below `@2xs` (288px), so an email or a code
    no longer breaks mid-token.
  - **MemberList**: a locked role runs to the row's end, so the owner's name stays whole on a phone.
  - **InputGroup**: a read-only or disabled field is one fill, with no second patch over the input.
  - **Menubar**: a two-line checkbox or radio row keeps its mark on the title's line.
  - **GlobalBar**: the search box takes 48% of the bar, so "Search or ask anything…" fits beside Ask.
  - **FileCard**: a row's thumbnail takes its media box's tile corner (it read as a circle), and the
    `source` icon follows the name, so every row's name starts at one x.
  - **MarkdownCitation**: a citation card inside a `RecordBrief` stays inside the brief's text column.
  - **MiniThread**: Geist Pixel is the running step's voice only; a settled step reads in Geist Sans.
  - **PropertyValue**: a popover-trigger button hangs like any 28px control, centred on the label.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Fix round 5 (record … utilities) and stacked footers (operator, 16-12-2026).

  - **Dialog, AlertDialog, ConfirmDialog, ResponsiveDialog, Drawer**: a footer stacked on a phone keeps
    source order, so Cancel sits above and the action last, at the bottom (OVL-31, amended: "action
    last also when stacked"). `VersionCompare`'s stacked actions follow. A drawer footer written
    action first now shows the action on top: write Cancel first.
  - **ResponsiveDialog**: the phone sheet's quiet Cancel stays borderless in dark mode too.
  - **RecordBrief**: Undo and See changes sit 8px apart and 8px after the summary.
  - **RecordFiles**: 8px between the toolbar and the first file.
  - **Respond**: on a phone, the error line starts where the answers' words do.
  - **ShareDialog**: the Space access hint wraps instead of truncating; on a phone the Share and
    Publish tabs' rule stops at the sheet's inner edge.
  - **TaskList**: a wrapped header never starts a line with "·"; rows after a stop no longer each
    show "not done" (a screen reader still hears it).
  - **ThreadRequestCard**: the Running spinner hangs in the status glyph's column, so "Running" lines
    up with the words above it.
  - **ThreadRow**: a paused automation reads "Paused · Last run …", so a narrow row keeps the state.
  - **StatusChip**: the chip's baseline is its label's, so in a table cell or a line of text it sits
    on the neighbours' baseline (was 1.5px high); the glyph stays centred.
  - **SheetBody**: fades at the edge it scrolls past, as `DialogBody` does.
  - **ChatRow** (thread-block): a short outcome ("12 results") keeps its width and the subject
    truncates instead.
  - **Timeline**: the label column's header cell fades at its end like the rows, so a scrolled
    calendar heading eases out instead of being cut.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Fix round 6 (final read, 16-12-2026).

  - **CommentItem, CommentThread, CommentList**: a new `time` prop (`"relative"` or `"clock"`) like
    `ActivityEvent`'s. Under a day divider that names an earlier day, a comment's header reads its
    clock time ("4:12 PM"), so "Yesterday" is said once. `CommentList` does this itself; a thread's
    replies stay relative.
  - **DropdownMenu**: a checkbox or radio item's check sits on the title's line, so a two-line row
    keeps its mark beside the title (as Menubar's).
  - **CommentThread**: under a day divider, a reply from the same day as the first comment reads its
    clock time too; one from a later day stays relative.
  - **ConfirmRow**: a read-only row with no status no longer leaves an empty line under its text when
    the row wraps on a phone.
  - **MultiValueField**: on a phone, only an input with a picker at its start tightens its start
    padding, so the primary row's text lines up with the rows below.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Fix round 7 (final craft defects, 16-12-2026).

  - **ChartCard**: a provenance group's trigger ("Sources · 3") reads at the card's meta size, not a
    step above it.
  - **DataList**: cards in one grid row share the row's height, whatever their meta wraps to.
  - **Home**: a card's ⋯ menu is as wide as its items, so a one-item menu no longer covers the title.
  - **MediaCard**: at `lg` with an image badge, the fallback glyph centres above the badge instead of
    under it.
  - **PreviewCard (MiniThread)**: a tool step's glyph centres in the agent face's column and its text
    starts where the reply's does.
  - **PropertyList**: a date with its absolute-time tooltip hangs its 24px target like a ghost chip, so
    its text sits on the key's line.
  - **ThreadRow**: an automation's second line drops whole parts from its end when the row is narrow,
    never cutting a time or leaving a trailing "·".
  - **Transcript**: the rename field hangs its padding outside the speaker's name, so the name keeps
    the read-only turn's column and gap after the dot.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Record pages read cleanly at every width: one Details title on a phone, facts on one baseline, values that wrap instead of cutting.

  - **PropertyList**: a `ContactValue` (phone, email, website) hangs its 24px link over the line, so
    its row is as tall as a plain one and its text sits on the key's baseline. Inside a
    `PropertyValue` an email, a link, an address, an `EditableCell` value and a one-line
    `TruncatedText` wrap instead of truncating; a phone number keeps its one line.
  - **RecordPanelSection**: on a phone, where the panel is a sheet titled "Details", the Details
    section drops its own header, so the sheet never says "Details" twice.
  - **PageShareButton**: `access="shared"` shows a people icon where the bar hides the word "Share",
    so it is never a blank button. **ShellTopBarShare** is a 28px square there.
  - **ShellTopBarTitle**: a bar under 320px drops the breadcrumb rather than cut the title to a
    sliver mid-glyph.
  - **RecordHeader**: the description line clamps at a word ("with…"), never after a space.
  - **ContactMenu**: with two or more numbers, a hairline parts each number's group and the email.
  - **RecordOverviewSection**: an empty section's starter reads at the label's size and, when it
    wraps, starts where the label does.
  - **UpNext**: a row's detail wraps to two lines before it clamps, like a touchpoint's.
  - **MembersStack**: the popover opens from the stack's start edge, flipping to end-aligned at the
    page bar's end.
  - **RelativeTime**: a tooltip trigger is as wide as its label (24px tall), so inline after " · " it
    sits right after the separator.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `KpiCard`: a `tone` (success, warning, danger) now draws a status glyph in the family's ink beside the label (before the notice when there is one) and puts its word in the tile's name ("Error rate, Failing: 12%"); it no longer tints the value or the sparkline, which keeps the metric's hue, so a tile shows its metric colour once and the value stays ink. The API is unchanged. A value never wraps or truncates: a tile too narrow for it grows to hold it, and a `KpiGrid` column is never narrower than its widest value. `MultiValueField`: in a field narrower than 20rem the kind (Mobile, Work…) moves to its own line under the input, so a phone number is never cut. `OptionListEditor`: a row's usage count is never cut; its note truncates instead. `InputGroup`: a read-only field and its addons share one read-only fill (no seam at the addon). `TextEdit`: the empty placeholder takes the field placeholder ink (`muted-foreground`). ⚠ Tokens: `--tag-lime` leaves the olive band for a clean leaf lime in both themes (light oklch(0.63 0.16 128), dark oklch(0.78 0.19 128), with its `-text` and `-subtle` steps), and the dark `--chart-2` is the teal it is in light (hue 185, was an emerald that read as the success green).

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Final-read fixes for parts r to z: `SearchableSelect` lays a rendered value (icon and name) on one line and keeps its ghost trigger borderless in dark; `Chip` pads both ends the same when it has no remove control; `StatGroup` top-aligns its cells; `RunUsage` puts a cache-miss reason on its own line and fades the model-calls table's scroll edge; `ShareDialog` draws the space on a tile and lines its level up with the members'; `SideChat` says "Added to the main chat" in words; `Timeline` list dates wrap instead of truncating; `Transcript`'s search row spans the card and its seek time sits like a plain one; a compact `RecordCard` under 24rem keeps its title whole; `ThreadRequestCard` reads "Decline ▾" as one control; `RecordFiles` sets the time right after the size; `Rail` steps a "99+" badge clear of the rail edge; `VideoPlayer` centres its start button above a showing control bar; `SearchInput` ends a long placeholder in "…"; a ghost `RecordChip` wraps its value like other property values instead of truncating.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Toast**: `ToastArrow` now draws its pointer. An anchored toast points back at the element it
  grows from with a 10×5 arrow in the toast's own fill, its hairline edge continuing around the tip,
  on whichever side the toast opens.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Phase A review fixes: keyboard, sharing and async safety.** `ShareDialog` keeps Give access off (and refuses to send) when the chosen people share no access level, saying why (`labels.inviteLevelConflict`); disabled levels never count. Modal `Dialog`, `Sheet`, `Drawer`, `AlertDialog`, `ConfirmDialog` and `FileViewer` popups now carry `aria-modal="true"` (`useModalInert`), so page shortcuts stand down behind them with no `ShortcutLayer`; a sequence begun under a binding that then changes is dropped instead of crashing. `CreateSheet` on phones lists its kinds as native buttons with one tab stop and ↑/↓ (`useResponsiveMobile` is now exported from `responsive-dialog`). `StatusPicker search={false}` focuses a named listbox (`labels.list`) that arrows, Enter and 1–9 work in. A `RecordMenu` item that confirms is a button even with `href`, and opens the page only after the yes. A guest's inline name field stays while they type (`onNameChange` fires on leaving the field or sending), and Send can't post twice while `onRequestName` is pending. `useRovingFocus` keeps its tab stop on a kept item at start, after a shrink and in grid moves (none when every item is skipped). `useConfirm` resolves a displaced ask, and an unmounted owner's ask, with `false`. `UploadCard` shows Try again only with `onRetry` (now optional; RecordFiles passes it only with `onRetryUpload`). `formatRelativeLadder` rounds down: "now" under a minute, never "60m".

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Polish Phase A release blockers from the in-app gate** (TYP-21 and BRD-14 amended). `text-page-title` now carries its weight, 600 (`--text-page-title--font-weight`), so every page title is 26/600 from the one utility: `RecordHeader`'s title rendered at 400 because the step carried no weight, and `PageHeader` drops its now-redundant `font-semibold`. The docked record panel keeps the surface tone and draws one hairline on its inner side only (`border-s`, facing the work), with nothing at the top bar or the frame's edge (R2). A tone step large enough to read alone fails AA in light: 0.968 fails 27 ink gates and 0.979 fails 9. So, per R1, it carries an edge, and `contrast-check` gates it. Floating below its dock width, the panel is a raised layer: `bg-raised`, its hairline and `shadow-lg`. `BreadcrumbTrail compact` shows the parent's name whole or not at all: when its room is too tight for the name, the link drops to ‹ alone, still named "Back to …", never "Projec…". A phone's top bar draws no divider before ▥. `RecordHeader`'s `description` is what the record is for, never a fact the side panel shows (type, place, status, owner, source, dates); the company and lead previews move "Contractor · Pune" and "Inbound from the website" out of the header. Nothing was removed from the API: `meta` and `chips` were already removed in this release.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **SectionHeader** takes `size="lg"` (18/600) for a page-level section that heads a grid of cards, one step above the cards' 16/600 titles; the typography foundation lists the whole scale (page 26, page section 18, record section 16, card 16, panel section 14).

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **SideChat** says "Add to main chat" (the UI says chat, never thread), floats on the raised popup surface with its hairline edge, and drops the header rule and the bordered bottom card (BRD-14).

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Add-row actions, form gaps and the phone placeholder.** New `add-row` lib: `addRowButtonProps` (ghost, `sm`, ink, with a leading `Plus`) and `addRowHangClasses` (`-ms-2.5 -my-1.5 self-start`: the + sits on the fields' edge and the 28px target takes 16px of layout). `MultiValueField`, `FormDialogOptional` ("Add address" is ink now, not muted), `OptionListEditor`'s footer (was outline), `MilestoneList` and `DataGrid`'s new row (were muted) and `StatusGroupEditor`'s "Add status" all use it, so a FormDialog's one 20px section gap is no longer doubled after an "Add …". `PhoneInput`'s number shows the selected country's example as it is typed after the code ("98765 43210" for IN; new `phoneExample` in `contact-values`) unless a `placeholder` is passed.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Phase A: status editor padding, lighter field borders, one-line defaults, no repeated pills.** `StatusGroupEditor`: group and Defaults cards have one inline padding (`px-3`) on both sides — no reserved grip slot — so status glyphs, group names and Defaults words start 24px in and the ⋯ and pickers end 16px in (was 38–40px left, 12–13px right). `SortableList` `handle="hover"` takes no handle column: the grip hangs absolutely in the 16px before the row's content, shows on hover or focus (still a tab stop with the focus tint), and a row that can't move shows none; `OptionListEditor` drops its matching spacer. Defaults labels sit in a max-content column (min 4rem) so none wraps at 390; the review binding reads "On review" (hint "Default on review"). A semantic key is said once in the row's hint line — its word, or "System" when the name already says it, or nothing more when a binding tag already does — never as an outline pill beside the name (`OptionListEditor` drops its semantic-key badge; new `system` label in both parts). FOC-17 amended: a field at rest is identified by its fill, content and chevron, so text inputs, textarea, field groups (and `MultiValueField`, `PhoneInput`), OTP slots, select, native-select and combobox triggers, `TextEdit` `boxed`, the template editor, the questionnaire field and choices, choice cards and the chat composer rest on the standard `border`; `input-hover` returns to `oklch(0.145 0 0 / 0.31)` (`/ 0.25` dark) and `input-focus` to `/ 0.46` (`/ 0.37` dark, still ≥3:1); invalid keeps the destructive border. `control-boundary` stays, now only for the sole-cue marks (unchecked checkbox and radio, off switch), still gated at 3:1; `contrast-check` drops the field rest-step floor and keeps the focus floor and rest < hover < focus order.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Surfaces no longer melt into their parent (BRD-14 amended). `contrast-check` now measures every adjacent tone pair, state fill and ink on them in OKLCH lightness, both themes and all seven accents (`--steps` prints the table). A resting surface with `data-surface` draws a new `--surface-edge` (6% light, 4% dark) as a 1px outline, because light's page-to-card step (ΔL 0.018) cannot grow without status text losing AA. `state-focus` eases to 13% light and 18% dark so every ink holds AA on a focused row. A nested surface is `data-surface="nested"` on `bg-raised`, and nesting stops two deep; design-lint's new `surface-edge` and `surface-depth` rules hold both.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Phase A fix wave 2: control boundaries, rows and narrow layouts.** FOC-17: a new `control-boundary` token (3:1 on every surface, both themes, every accent; gated by `contrast-check`) draws the resting edge of text inputs, textarea, field groups, select/native-select/combobox triggers, OTP slots, the bordered `TextEdit` and template editor, the unchecked `Checkbox` and `RadioGroupItem`, the off `Switch` track and an unselected choice card or questionnaire choice (checked steps up to `ink/70`); text entry's `input-hover` and `input-focus` rise with it so the three steps stay in order. `Tabs`: the dark segmented thumb is tone only, and a segmented list now scrolls with an edge fade by default (`overflow="scroll"`). `ThreadRow` puts the time over the status in one right-aligned meta column, the ⋯ after it; on phones a later wait reads "Until Fri". `FileCard` row actions keep their 24px box at rest (opacity only). `DateTimePicker` on a phone caps its popup at the room available and scrolls the time list inside it. `ResponsiveDialogFooter` on a phone: a full-width primary with the close as a quiet text action below it, 12px under the body. `ChatComposer` under 384px keeps every control whole: the agent shows its face, the context ring its ring, the model its name. `MemberList` rows are 40px. `Kbd` sits on `bg-state-tile`; `CardFooter` on `bg-state-tile`; `Sheet` is a raised popup (`surface-popup`, `border-popover-border`). `MiniCalendar` highlights are a tint and a narrow card shows three days.

- Updated dependencies [[`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3)]:
  - @vegastack/design-tokens@0.42.0
  - @vegastack/design@0.42.0

## 0.173.3

### Patch Changes

- [#1195](https://github.com/vegastack/vegastack-design/pull/1195) [`ec2c2f7`](https://github.com/vegastack/vegastack-design/commit/ec2c2f75255b7713e90f775e0e06b90aa12ab7fa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `formatPhone` shows an Indian mobile number without the trunk 0 (98220 41234); landlines keep their STD code's 0 (020 2612 3456).

## 0.173.2

### Patch Changes

- [#1194](https://github.com/vegastack/vegastack-design/pull/1194) [`f371bb2`](https://github.com/vegastack/vegastack-design/commit/f371bb2002e202a91d748a7c04040931101b18cf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `OptionListEditor` page rows: under 28rem an option's `note` and usage move under its name, so a tag such as "Default on create" never squeezes the name out on a phone (`StatusGroupEditor` at 390).

## 0.173.1

### Patch Changes

- [#1192](https://github.com/vegastack/vegastack-design/pull/1192) [`c595866`](https://github.com/vegastack/vegastack-design/commit/c5958669e9177b6a6567d210602720e886f54107) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `InteractionSummary` and `InteractionTiles`: Next activity's `title` takes a node, so a host can link the activity (a task's peek).

- [#1191](https://github.com/vegastack/vegastack-design/pull/1191) [`a6ca84b`](https://github.com/vegastack/vegastack-design/commit/a6ca84b7e0e3f5a1093e7258b6365a1240e00ff8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `SideChat`: an agent reply with no words (only its `content`, a card or a file) has no Add to thread, which passes a reply's words.

## 0.173.0

### Minor Changes

- [#1190](https://github.com/vegastack/vegastack-design/pull/1190) [`a6869d7`](https://github.com/vegastack/vegastack-design/commit/a6869d79c76dbcf58b032b2fcdbaf697b6eb2a21) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `StatusGroupEditor` matches boards F5 and F6: row tags ("Default on create", "Reserved", the host's `note`), Defaults beside the groups from 48rem (under them when narrower) with each status's glyph in the pickers, and on stages the group glyph plus an outlined colour swatch. `OptionListEditor` gains `note` on an option and `colourAt="end"`. `InboxRow` gains `at`, when the item arrived, shown where no due time is. `SettingsRow` keeps a switch row side by side at every width.

## 0.172.1

### Patch Changes

- [#1189](https://github.com/vegastack/vegastack-design/pull/1189) [`243210c`](https://github.com/vegastack/vegastack-design/commit/243210cefb0c65f8c88a2af654e758efe1822d3d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `Tabs` and `RouteTabs` keep their 44px touch targets when `overflow="menu"` has enough room to show the tabs.

## 0.172.0

### Minor Changes

- [#1188](https://github.com/vegastack/vegastack-design/pull/1188) [`7613c0a`](https://github.com/vegastack/vegastack-design/commit/7613c0a30246e73291f65dfba7580f1958aa2734) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `number-format` adds `formatShortAmount` for compact heading totals in the workspace’s currency and number style.

## 0.171.0

### Minor Changes

- [#1182](https://github.com/vegastack/vegastack-design/pull/1182) [`451e8d2`](https://github.com/vegastack/vegastack-design/commit/451e8d23a8b6792b9b6c5f01fa4888e57f901d21) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FilePreview** adds `madeBy` (`Agent | null`): the header reads "Made by" and the agent's name after the file's size, as on `FileCard`, and the name opens the agent's card on first hover or focus. **MessageParts** (`chat-message-parts`) adds `toolIcon`, passed to `WorkLog`, so each work-log step that used a connected app leads with that app's logo.

- [#1182](https://github.com/vegastack/vegastack-design/pull/1182) [`451e8d2`](https://github.com/vegastack/vegastack-design/commit/451e8d23a8b6792b9b6c5f01fa4888e57f901d21) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **SideChat** adds `SideChatMessage.content`: a message's cards and files (a request, question, Draft or Review card, a `FilePreview`), drawn by the app under its text and held to the panel's width; an agent reply can be `content` alone (`text: ""`). **AgentPromptLine**'s `onStart` is now optional: without it the line is the sentence alone, with no Start side chat, for a reader who can't write in the thread.

## 0.170.0

### Minor Changes

- [#1183](https://github.com/vegastack/vegastack-design/pull/1183) [`adef553`](https://github.com/vegastack/vegastack-design/commit/adef5533ed4460d99083726aaa17db9e258d780c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Confirm Row** — optional parts for a list of suggestions, each off until passed so existing rows render as before: `changes` (several 12px before → after lines, a cleared value as "→ none", an optional × per line), `checked`/`onCheckedChange` (a leading checkbox named by the title) with `ConfirmStrip`'s "Confirm selected (n)" through `onConfirmSelected`, `meta` (a 12px line for the host's own one-click pickers, nodes or a `{ readOnly }` render function), `actionsOnHover` (Dismiss and Confirm on hover or focus from `md` up with a mouse, always below `md` or on touch), `depth` and `confirmLabel`, and `ConfirmBox`, a framed new project or milestone whose own Confirm creates it with its rows; a strip row with `rows` draws as one.
  [docs](https://design.vegastack.com/docs/components/confirm-row)

- [#1181](https://github.com/vegastack/vegastack-design/pull/1181) [`b73b7c9`](https://github.com/vegastack/vegastack-design/commit/b73b7c9a358f14782db1be52507bbf6a95dd1640) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit** adds `sectionHints`, an opt-in mode for a document of fixed `##` sections (the web app's Your memory): the named level-2 headings are read-only (no edit, merge, move or delete reaches them), an empty section shows its hint as a muted line under its heading, and a click there, Enter in the heading or text typed in it starts a line inside that section — never in the next heading. **ThreadRow** adds the `read` row action (the web app's Threads list): it reads Mark read while the row is unread and Mark unread once it is read, through the same `onSelect`, bound to U like `mark-unread`.

## 0.169.0

### Minor Changes

- [#1180](https://github.com/vegastack/vegastack-design/pull/1180) [`df24efb`](https://github.com/vegastack/vegastack-design/commit/df24efb5c22df49a0d17f1a37551d0a6d07dc3d1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **StatusGroupEditor** lines every group's glyphs up: a `single` group (Triage) and a group's only status keep the grip's column, empty, where they used to start 36px further left. The grip shows on hover or focus (always on a touch screen). This is `handle="hover"`, new on **SortableList** and **OptionListEditor**: every row keeps the handle column, a row that can move shows its grip on hover or focus, and one that can't (locked, alone, or in a list that does not reorder) keeps an invisible spacer. **DataList** rows show keyboard focus, and the keys' cursor, with the soft focus tint (`state-focus`) alone: the 2px start-edge bar is gone (FOC-13, no rings or bars on rows). The open row (`activeRowId`) keeps its edge. **RowActionsMenu** adds `alwaysMenu` (also on `rowActionsColumn`): a row with a single icon action keeps the ⋯ menu, the icon inside it, instead of a bare icon button. The default is unchanged.

### Patch Changes

- [#1180](https://github.com/vegastack/vegastack-design/pull/1180) [`df24efb`](https://github.com/vegastack/vegastack-design/commit/df24efb5c22df49a0d17f1a37551d0a6d07dc3d1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **FieldCell**: an address edited in its popover now saves on <kbd>Enter</kbd> (unless the country list is open, where Enter picks the country), and still saves when a press outside closes the popover. Before, Enter did nothing and the edit could be lost. **AddressInput**: the country field shows the country's name. It used to show the whole country object as text, because the name was passed as the value; the name is now the label (`itemToStringLabel`) and the code the value. **DisplayMenu**: in Columns, a column's whole row toggles it. The label and the eye are one button, so a press on the name or <kbd>Enter</kbd>/<kbd>Space</kbd> on the row shows or hides the column. It is named "Hide Due" / "Show Due" and no longer carries `aria-pressed`.

- [#1180](https://github.com/vegastack/vegastack-design/pull/1180) [`df24efb`](https://github.com/vegastack/vegastack-design/commit/df24efb5c22df49a0d17f1a37551d0a6d07dc3d1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **BlockToolbar** and **ListToolbar** have one tooltip each: moving between their buttons with Tab or the pointer moves it, and it closes when focus leaves, so names no longer stack up while their closing copies fade (B-90). **PeoplePicker** in a dialog keeps its popover clear of the dialog's footer, so Add stays reachable: it opens on the side with more room, never sideways, and its list scrolls (A-104). **PopoverContent** passes `collisionAvoidance`, `collisionBoundary` and `collisionPadding` to its positioner. The accent preview reads "Notify the group".

## 0.168.0

### Minor Changes

- [#1179](https://github.com/vegastack/vegastack-design/pull/1179) [`f47dfcc`](https://github.com/vegastack/vegastack-design/commit/f47dfcc5a17810e5892962d7de7ec62a2e3e2148) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **PersonAvatar** draws a project (`kind: "project"`): the team's rounded-square tile with the project icon (`Flag`) on its hue, named by the project's name alone and with no person card; `MembersStack`, `PeoplePicker` and `PersonHoverCard` treat it like a team. **ShareDialog** adds `ShareEntry.levelReadOnly`: the level shows as text with no menu while Remove stays in the row's ⋯ menu (it maps to `MemberListMember.roleReadOnly`), for an item shared with a project's members at Can view.

## 0.167.0

### Minor Changes

- [#1178](https://github.com/vegastack/vegastack-design/pull/1178) [`57e505c`](https://github.com/vegastack/vegastack-design/commit/57e505c269a0f3a87891dbd77716d052bd5471bd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **AgentEditBanner** names the agent through `AgentName`: the agent's name opens its card and "for Manoj" opens Manoj's, in the banner and in each "+N more agents" row. `agent` (and `AgentEditBannerMoreAgent`'s `agent`) now also takes `id` and `status`: without `id` the name has no card, and `status: "inactive"` reads "Claude (Removed)". `labels.edited` and `labels.created` are renamed `labels.editedBy` and `labels.createdBy`, and they receive the name as a node and return a node: rename the key and return JSX, e.g. `editedBy: (agent) => <>Changed by {agent}</>`. The keys were renamed so an old string override (`` edited: (agent) => `Edited by ${agent}` ``) fails to compile rather than render "[object Object]". The accessible names (`viewChangesName`, `approveName`, `undoName`) and `refused` still take plain text.

## 0.166.1

### Patch Changes

- [#1176](https://github.com/vegastack/vegastack-design/pull/1176) [`eb0541b`](https://github.com/vegastack/vegastack-design/commit/eb0541b93e885fcf04b6bb72fc355fe917f25a8c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **AskCard** puts every `never` choice the server offers in Decline's menu (Block in a place and Block of a kind), not only the first.

- [#1175](https://github.com/vegastack/vegastack-design/pull/1175) [`987325d`](https://github.com/vegastack/vegastack-design/commit/987325d377a9b8acc66c13ff08a8289edc9b080a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A primary button shows where the keyboard is. On a solid primary fill the focus tint barely showed (about 1.2:1), so a primary `Button`, a pressed `solid` `Toggle` and a `Badge` link now step to a new `primary-focus` fill on keyboard focus: 3:1 or more against the resting fill, with the label still at AA, and still no ring (FOC-13). Black steps to a lighter grey in light and a darker grey in dark; each colour accent steps to a deep shade of its own hue. The solid Toggle's focus bar is gone; an unpressed solid chip takes the tint like everything else. New token `--primary-focus` (an accent role, authored per accent and mode; contrast-check gates it against `primary` and under the label).

- Updated dependencies [[`987325d`](https://github.com/vegastack/vegastack-design/commit/987325d377a9b8acc66c13ff08a8289edc9b080a)]:
  - @vegastack/design-tokens@0.41.0
  - @vegastack/design@0.41.0

## 0.166.0

### Minor Changes

- [#1153](https://github.com/vegastack/vegastack-design/pull/1153) [`aad0620`](https://github.com/vegastack/vegastack-design/commit/aad062081cbff1a189ca8c1b47bc864fb5f26150) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 The parts of the thread list and the thread view. New **ThreadBlock** (the one frame of a reply's blocks: icon, title, kind badge, "Made by" the agent, actions and one settled line; `ChatRow`, `ChatGroup` and `formatChatDuration` move here from chat-card, and `ChatRow` gains a leading `icon`), **ThreadRow** (two lines, one status — Needs you, Working, Waiting until, unread — an origin mark, an automation row reading "Last run · Next", ⋯ actions in a fixed order; `ThreadRowSkeleton`, `ThreadListEmpty`), **ThreadMessage** (own and other sides, Queued; `ThreadReplyActions`, `QuotedReplyChip`, a sticky `ThreadDayDivider`, `ThreadJumpToLatest` with its count), **ThreadRequestCard** (the server's answers: Allow once, Always allow and Block in two widths, Decline with a note, Save as a draft; `RequestLine` once settled), **DraftBlock** (email, Slack message and calendar event drafts with Send, Save as draft and Discard), **ReviewBlock** (before → after per field, a pickable list, per-row results), **SvgBlock** (`SvgImage`, `svgBlockView`: an svg fence as an image from a blob URL) and **SideChat** (`SideChatLine`, `SideChatButton`, `AgentPromptLine`). Also: new `groupByDayAndMonth` in `@/lib/date-time-months` (month groups for a thread list, apart from `groupByDay`); **FeedbackChoices** in reactions; `RespondStep` takes `noteMaxLength`; **ChatComposer** takes `longPasteOver` and `onLongPaste`; **FileCard** takes `madeBy`; **WorkLog** takes `toolIcon`. The nine chat parts that used chat-card now use thread-block; chat-card, chat-user-bubble and chat-request-card stay until the web app moves to ThreadBlock, ThreadMessage and ThreadRequestCard.

## 0.165.2

### Patch Changes

- [#1170](https://github.com/vegastack/vegastack-design/pull/1170) [`61720dd`](https://github.com/vegastack/vegastack-design/commit/61720dd5fe2e36f46c79404ad88eed4dc2f53a48) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `rail`: the animated icon's error boundary marks `state` and `render` with `override`, so apps that compile with `noImplicitOverride` take the copied file unchanged.

## 0.165.1

### Patch Changes

- [#1167](https://github.com/vegastack/vegastack-design/pull/1167) [`c01f73d`](https://github.com/vegastack/vegastack-design/commit/c01f73dafe0efa8a4151cd2f11b3cbc4fcc03a92) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Smaller pages. **Tooltip** names its Base UI parts once, at module scope, so React Compiler no longer copies the whole tooltip namespace into the component and every bundle stops carrying Base UI's tooltip Arrow and Viewport (about 3.5 KB gz). [`person-hover-card`](/docs/components/person-hover-card) exports **LazyPersonCard** and **LazyAgentCard**, the card bodies loaded the first time they render; **MembersStack** and **BoardCard** draw their cards with them, so a page with a members stack or a board no longer downloads `person-card` up front.

## 0.165.0

### Minor Changes

- [#1154](https://github.com/vegastack/vegastack-design/pull/1154) [`cd9198c`](https://github.com/vegastack/vegastack-design/commit/cd9198ced67ed8fc144d1b9f31aabdbb6b1339ee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New **Home**: Home's parts, built once. `HomeFrame` lays Home out in two columns when its frame is wider than 860px — the opening, the composer and Your work scrolling on the left; the Check-in card, quick actions, Today, My reports and For you today in a 304px column that stays — and one column in that order below, on container queries. `HomeOpening` sets the opening in Geist Serif (`text-opening`), or the greeting in sans. `HomeForYouCount` is the "`{n}` in For you" line. `WorkList` and `WorkCard` are Your work: one list whose cards open in place, with their answers (`AnswerPair` or `RespondMenu`), Snooze, Discuss with your Assistant, Not useful and Don't show this kind, and "You're all caught up" when empty. `CheckInCard` is the one card on `bg-check-in`, with its streak, a moment's question and the Speak or type row. `TodayList`, `ReportsList`, `ForYouTodayList` and `ForYouTodayCard` (A win, Goal, Tip for you, What's new, Thought for the day in `text-quote`) complete it.

- [#1154](https://github.com/vegastack/vegastack-design/pull/1154) [`cd9198c`](https://github.com/vegastack/vegastack-design/commit/cd9198ced67ed8fc144d1b9f31aabdbb6b1339ee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Agents on tasks. **`AgentState` is four states**: `queued`, `working`, `needs-you`, `done` — `none`, `not-started`, `quiet`, `question`, `approval`, `paused`, `failed`, `blocked`, `no-action` and `stopped` are gone (no agent is no badge: render nothing). Working draws the bolt loader; only Needs you rings an avatar; `AgentPanel` shows a Needs you card's reason (a question, an approval, a failure, a missing access, a pause or a stop) from the props given, and drops `lastUpdateAt` with the `noUpdate` labels. New `mostUrgentAgentState`. New **Contributor Row**: `ContributorRow`, one Contributor on a task — a person, or an agent with its state, "After Scout" and Start now while queued, its status line and remove — and `ContributorSummary`, the task's line about its agents. `MessageHandoff` is now `MessageAsk`; `chat-message-parts` exports `ASK_AGENT_TOOL` (`vegastack__ask_agent`), which replaces `vegastack__hand_off`; `RunStepKind` `handoff` is now `ask` ("Asked"), and an `approval` step reads "Asked permission". `CommentThread` gains `owner`, `foldResolved` and `replyNote`, and `resolved.by` may be `null` ("Resolved"). Email kit: `EmailQuote` takes `markdown` and `appUrl` in place of `body`, so a quote keeps bold, lists, links and code; `EmailMarkdown` gains `breaks`.

- [#1154](https://github.com/vegastack/vegastack-design/pull/1154) [`cd9198c`](https://github.com/vegastack/vegastack-design/commit/cd9198ced67ed8fc144d1b9f31aabdbb6b1339ee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ Names and their cards are one part, and phones load on demand. **PersonName**, **AgentName**, **AgentCard**, `Agent` and `agentOf` now live in [`person-hover-card`](/docs/components/person-hover-card), with the cards they open, and the `agent-name` item is removed; **PersonBadge** moves from `searchable-select` to `person-avatar`. The card bodies **PersonCard** and **AgentCard** (with `AgentCardLabels`, `AgentCardProps`, `AgentLanyardProps`) move to a new file in the same item, `person-card`, which loads the first time a card opens, so a page of names never downloads them. `person-avatar` no longer imports any of them, so the four files no longer import each other in a loop. **FieldCell** shows and edits phones, emails, URLs and addresses through a new internal file, `field-cell-contact`, loaded the first time such a value is drawn, so a page with none never loads `libphonenumber-js` or the contact inputs; `isValidFieldText` is replaced by `isValidContactText` there (emails and phones). **Toggle** and **ToggleGroup** gain `variant="solid"`: a chosen item is solid ink (a week's day chips), and keyboard focus is a bar in the label's ink across the item's foot, 12:1 or more against the unfocused item. It is not a ring.

- [#1154](https://github.com/vegastack/vegastack-design/pull/1154) [`cd9198c`](https://github.com/vegastack/vegastack-design/commit/cd9198ced67ed8fc144d1b9f31aabdbb6b1339ee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Dictation parts. `ComposerMic`, the small mic in a composer's actions row before Send: while it listens it is a stop square on the destructive colour with two soft rings that follow the voice, never bars. `ChatComposerHandle` and `TextEditHandle` gain `setInterim`, `commitInterim` and `clearInterim`: words not yet settled show at the caret in muted italic, are never part of the text, a send or the undo history, and become normal text when settled. New **Check-in Mic**: `CheckInMic`, the 64px mic of a check-in with the words above it as they come, "0:07 · Tap to stop and send" under it, and a keyboard switch at rest.

- [#1154](https://github.com/vegastack/vegastack-design/pull/1154) [`cd9198c`](https://github.com/vegastack/vegastack-design/commit/cd9198ced67ed8fc144d1b9f31aabdbb6b1339ee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Record parts for Sales and project pages. New **Source Mark** (`SourceMark`, `SourcePopover`): the ✦ after a value an agent or a source filled, opening who filled it, how sure, and each source with its date and quote. New **Touchpoint Item** (`TouchpointItem`, `TouchpointName`, `TouchpointItemSkeleton`): one Activity entry, with no buttons. New **Activity Filters**: the type chips in the workspace's order, Teammate, the date and the roll-up switch. New **Interaction Summary** (`InteractionTiles`, `InteractionCounts`, `ConnectionsList`, `StrengthMeter`): first, last and next, Interactions (90 days), and Connections from strongest, Very weak → Very strong. New **Confirm Row** (`ConfirmRow`, `ConfirmStrip`): a proposed change with Dismiss and Confirm in every state, read-only for people who may not confirm. New **Contact Menu**: the header's Contact ▾, Do not contact leaving only Copy. `ActivityKind` gains the touchpoint kinds (`TouchpointKind`).

## 0.164.0

### Minor Changes

- [#1147](https://github.com/vegastack/vegastack-design/pull/1147) [`d857be0`](https://github.com/vegastack/vegastack-design/commit/d857be03777e21906fd1aab7483aeae24c8550e2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New contact inputs and the one set of checks behind them. New lib **contact-values**: `parsePhone` (E.164 plus an extension, read in a default country; text around a number is refused), `formatPhone`, `phoneDigits`, `typedCountry`, `normaliseEmail`, `normaliseDomain` (bare, lower-case, punycode; free mail refused for a company), `FREE_MAIL_DOMAINS`, `countries`, `formatAddress` (each country's own order) and `CONTACT_VALUE_MESSAGES` — the same file in the browser and on the server. New **PhoneInput** (country picker with flag and dial code, then the number), **EmailInput**, **DomainInput**, **MultiValueField** (primary first, a label per value, Make primary and Remove), **AddressInput**, **ContactValue** (a stored value as a link with Call, WhatsApp, Email, Open website and Copy on hover, focus or long press; Do not contact; Needs repair) and **CountryFlag**. **FieldCell** gains the `address` type (23 types) and `config.defaultCountry`; phone, email, URL and address values show through `ContactValue`, phones and emails edit through `PhoneInput` and `EmailInput`, and `isValidFieldText` uses the shared checks. New dependencies `libphonenumber-js` 1.13.18 and `country-flag-icons` 1.6.20.

## 0.163.0

### Minor Changes

- [#1146](https://github.com/vegastack/vegastack-design/pull/1146) [`1b8b777`](https://github.com/vegastack/vegastack-design/commit/1b8b77783b1a6cb4c2299118248975a393944e3b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **One name per kind, and its card** (API-49): `PersonName` is the one way a person is named, and the new `AgentName` the one way an agent is. A name underlines on hover and opens its card on hover, keyboard focus or a tap; "agent, for person" is two names, each with its own card. Someone who left reads Inactive, a removed agent Removed; `PersonName` and `AgentName` take `variant` (`sentence` · `compact` · `row`), `showAvatar` and `loading`, and `null` reads "Someone". `PersonCard` is rebuilt: a 40px avatar, the full name, the email (a click copies it), the person's groups ("Sales · Design") and, while away, "Away until Fri 12 Dec" with who to go to instead. `AgentCard` (in `agent-name`) shows the face and name, what it does, its Maintainers and Open agent when the viewer may open it, with a placeholder while its facts load. `NoNameCards` keeps names plain inside a link, a button or an option. `PeoplePicker` rows read "Group · email" (a group's row "Group · N people"), an agent's row is its face, name and what it does, and `PEOPLE_AND_AGENTS_GROUPS` lists agents then people. The new `lib/person-name` writes names as plain text: `plainName` tells two people with the same name apart by group, then email, and `plainAgentName` reads "Scout, for Manoj". `Person` gains `groups`, `status`, `away` and `forPerson`. ⚠ Removed: `Person.for` (use `forPerson`), `personDisplayName` (use `plainName` or `plainAgentName`), `AgentHoverCard` and agent-panel's `AgentCard` (use `AgentCard` from `agent-name`, or `PersonHoverCard`'s `card`), `AgentLanyardProps.owner` (the agent's `maintainers`), `PersonName`'s and `PeoplePicker`'s `agentLabel`, and `PeoplePicker`'s `teamLabel` (now `groupLabel`).

## 0.162.0

### Minor Changes

- [#1148](https://github.com/vegastack/vegastack-design/pull/1148) [`38cdb9f`](https://github.com/vegastack/vegastack-design/commit/38cdb9f115cd0bf54319ee3dc0bd8f6dee221f20) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Inbox, Respond, Snooze, Undo and list errors**: the parts of the new Inbox ([Inbox](/docs/components/inbox), [Respond](/docs/components/respond), [Snooze Menu](/docs/components/snooze-menu), [List Error](/docs/components/list-error)).

  - `InboxRow`: the calm Inbox row — a 28px tile (an agent's face, an actor's avatar or one of the eight labels' icons in `INBOX_LABEL_ICONS`), the served `kindLine` with the due text, the connected app's logo and the unread dot, the title and one `why` line; no button at rest, Unsnooze on a snoozed row, the result and who settled it on a Done row.
  - `InboxUpdateGroup` and `InboxUpdateLine`: the Updates tab's row per record ("3 more", Undo) and the lines of an opened group, Undo on a line that can be undone.
  - `RespondMenu`, `RespondStep` and `AnswerPair`: Respond's answer list with a line per answer, the step for an answer that needs a note, a day, a person, a reason or fields, the button that names the result, and the one- and two-button form; a bottom sheet at phone width.
  - `SnoozeMenu`: the server's Snooze choices with their times, and Pick a time up to a limit.
  - `ListError`: the one failed-load state for a list, with Retry.
  - `UndoToast` and the `undo` lib's `UNDO_MS`: ten seconds of Undo everywhere; a toast action's `shortcut` shows its key in a tooltip.
  - `TooltipContent` takes `shortcut`, drawn after the text as `Kbd`.
  - `INBOX_TABS` reads Done (was Archived).
  - The `InboxRow` type `useInboxRow` returns is now `InboxRowState`.

## 0.161.0

### Minor Changes

- [#1144](https://github.com/vegastack/vegastack-design/pull/1144) [`7f2fb20`](https://github.com/vegastack/vegastack-design/commit/7f2fb20a7528d3d0df74102e06923c0f2608a6c7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New **Quick Actions**: `QuickActionRow`, a person's quick actions as a row of cards that scrolls sideways with Edit last (the Edit card alone when empty); `QuickActionCard`; and `QuickActionsEditor`, the sheet with On Home in order and More alphabetically, a draft saved once on Done. New **Streak Count**: `StreakCount` (inline, cell, row) and `StreakDays`, the four weeks behind the check-in streak. New **Activity Type Chips**: the type chips of Log activity, with `ACTIVITY_TYPE_ICONS`.

## 0.160.0

### Minor Changes

- [#1142](https://github.com/vegastack/vegastack-design/pull/1142) [`8c9c45e`](https://github.com/vegastack/vegastack-design/commit/8c9c45e84457419ef48222e1ed22a6f523d161a6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **StatusIcon** draws a status by its group, in its colour (COL-30): `group` (triage, backlog, unstarted, planned, started, completed, canceled, open, won, lost, new, working, qualified, disqualified, active, inactive), `semanticKey` (`in_review`, `duplicate`, `paused` draw their own glyph) and `hue` (the glyph takes `text-tag-{hue}-text`). The `status` prop and its keys are gone, `blocked` and `cancelled` with them: `todo` is `group="unstarted"`, `progress` `group="started"`, `review` `group="started" semanticKey="in_review"`, `done` `group="completed"`, `duplicate` `group="canceled" semanticKey="duplicate"`, `paused` `group="planned" semanticKey="paused"`. 🧩 **OptionListEditor** is the one editor for every option list: `variant="page"`, `reorderable`, option states (selectable, inactive, retired), usage, semantic-key badges, the row menu (Rename, Colour, Deactivate, Merge into…, See what uses it, Delete) through `onOptionAction`, `locked`, `minOne`, `error`, loading, empty and disabled; today's props render as before. New **OptionMergeDialog**, **StatusGroupEditor** with **StatusDeleteDialog**, and **StageDot** (an 8px stage dot). 🔧 Gray is a hue (COL-29): new `tag-gray`, `tag-gray-subtle` and `tag-gray-text` tokens, `ChipHue` and `HUE_COLORS` gain `gray`.

### Patch Changes

- Updated dependencies [[`8c9c45e`](https://github.com/vegastack/vegastack-design/commit/8c9c45e84457419ef48222e1ed22a6f523d161a6)]:
  - @vegastack/design-tokens@0.40.0
  - @vegastack/design@0.40.0

## 0.159.1

### Patch Changes

- [#1145](https://github.com/vegastack/vegastack-design/pull/1145) [`f9d8107`](https://github.com/vegastack/vegastack-design/commit/f9d8107f0784f938697fde778be6c9c60ee80033) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 **SuggestionChip** docs: the page builds — its `Suggested: {label}` example is code, not an MDX expression.

## 0.159.0

### Minor Changes

- [#1143](https://github.com/vegastack/vegastack-design/pull/1143) [`70243f0`](https://github.com/vegastack/vegastack-design/commit/70243f046eb3e3bea2f33db87a33a3e1f9251d74) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **ConnectionIcon, LinkChip, FileChip, SuggestionChip** and the `site`, `resource-kind` and `number-format` libs: a connected app's logo on a tile that stays light in dark mode (moved from the Regent app, with an `iconUrl` for hosts without `/api/favicon`); an outside page as a chip with its site's icon and title; a file in a row with its icon or thumbnail, size and Google's Docs, Sheets or Slides mark; the one "Suggested: …" chip; and `formatAmount`, the one formatter for an amount in the workspace's currency. `RecordChip` gains `onOpen` (↗ opens the peek, ⌘-click still navigates), `restricted` and `loading`; `MarkdownView` gains `linkChips` and `linkTitle`. ⚠️ `Badge` has two kinds (API-46): `outline` says what a thing is, the tinted variants say its state; its `ghost` and `link` variants are removed (use `outline`). `LoadMore`'s retry button reads "Retry".

## 0.158.7

### Patch Changes

- [#1141](https://github.com/vegastack/vegastack-design/pull/1141) [`167e8d7`](https://github.com/vegastack/vegastack-design/commit/167e8d7339021f05ec9e9e1482b1952b475e03bc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **Geist Serif and the Check-in gradient**: the serif is Geist Serif, with two named steps, `text-opening` (34/40, Home's opening) and `text-quote` (22/30, the thought for the day), each carrying the serif itself (TYP-21 amended). The Check-in card's gradient is `bg-check-in` over six `check-in-*` tokens in light and dark, contrast-gated (COL-28). The Flutter app gets `dist/type.dart` and `dist/checkin_gradient.dart`, and every Dart file's header names `scripts/pull-design-tokens.sh`. `cn` merges the two new steps as font sizes.

- Updated dependencies [[`167e8d7`](https://github.com/vegastack/vegastack-design/commit/167e8d7339021f05ec9e9e1482b1952b475e03bc)]:
  - @vegastack/design-tokens@0.39.0
  - @vegastack/design@0.39.0

## 0.158.6

### Patch Changes

- [#1140](https://github.com/vegastack/vegastack-design/pull/1140) [`f5e7d75`](https://github.com/vegastack/vegastack-design/commit/f5e7d75e25efa0c763034d3f519f884ae9db5db5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **KpiCard / ChartCard**: Measured, the default basis, no longer shows a badge; only another basis (Estimated, Billed…) does. `chartFreshness` says only a snapshot's "As of", never "Since".

## 0.158.5

### Patch Changes

- [#1136](https://github.com/vegastack/vegastack-design/pull/1136) [`da3015e`](https://github.com/vegastack/vegastack-design/commit/da3015ea11beebbfa13f214ebc20e12c713da493) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Button**: `buttonVariants()` returns merged classes, so a link styled with it looks exactly like the Button — an `outline` link keeps its border instead of drawing a transparent one.

## 0.158.4

### Patch Changes

- [#1139](https://github.com/vegastack/vegastack-design/pull/1139) [`4aacfad`](https://github.com/vegastack/vegastack-design/commit/4aacfaddee54a9ad13ae23edd1b05a101273ca33) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Chart Card** on a device with no pointer at all (`pointer: none`, neither fine nor coarse) no longer shows Ask AI, Full screen and the ⋯ menu side by side: the ⋯ menu (and its Ask AI item) is for touch only, keyed on a coarse pointer rather than "not fine", so a narrow card keeps its title and badge on one line there too.

## 0.158.3

### Patch Changes

- [#1138](https://github.com/vegastack/vegastack-design/pull/1138) [`6f5f18c`](https://github.com/vegastack/vegastack-design/commit/6f5f18cc343abc89c2eb92b6bc3b4331de40022d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 KpiCard: no meta line starts with a separator. The dot between the notice and the note ends the notice's line, and a " · " inside a string note keeps its dot on the line before.

## 0.158.2

### Patch Changes

- [#1135](https://github.com/vegastack/vegastack-design/pull/1135) [`e313bd8`](https://github.com/vegastack/vegastack-design/commit/e313bd884dccd2a3e05985fe00aa67e638d1539d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **KPI Card**: the (i) hint follows the label's last word, so a label that fits keeps one line, and nothing on a tile is cut (a long label wraps at its words while the row's values stay on one line). A `notice` beside a value ("Since 3 Dec", "Comparison partly counted") sits after the basis badge on the tile's last line — badge and notice read as one line — and wraps at its words instead of being ellipsised; the `empty` reason stays a chip under the dash. The KPI basis badge (`BasisBadge size="sm"`) is 4px tighter. **Chart Card**: in a card narrower than 28rem Ask AI is its icon alone, so a narrow card's title, (i) and basis badge keep one line; a long title wraps at its words with its (i) after it, and the sub-line wraps instead of being clamped. **Charts**: a duration axis steps in whole time units (`0, 1m, 2m`; `0, 1h, 2h`), never raw seconds; a date axis that can't label every bucket labels days a week apart (weeks two or four, months a quarter); a line shades its area only under three or more points, and a lone point draws a dot; a split into named `series` keeps its legend even with one series left; spec series take the measure tones `tokens` and `cost`, so a one-series cost chart draws in cost's hue. **Data tables**: a cell's squeeze and strain release rules move into the stylesheet (`cell-squeeze`, `cell-strain` in `@vegastack/design-tokens`' utilities), so a cell carries ~150 bytes of classes instead of ~4 KB — a 300-row page's HTML shrinks by about 1 MB, with the same rendering.

- Updated dependencies [[`e313bd8`](https://github.com/vegastack/vegastack-design/commit/e313bd884dccd2a3e05985fe00aa67e638d1539d)]:
  - @vegastack/design-tokens@0.38.3

## 0.158.1

### Patch Changes

- [#1134](https://github.com/vegastack/vegastack-design/pull/1134) [`15064e6`](https://github.com/vegastack/vegastack-design/commit/15064e684e6bd750fee351e3f34075e50d950442) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **KPI Card** keeps its words in a six-tile row: the label wraps to two lines at most (its title holds it whole) and the freshness wraps under the basis badge instead of being cut, and the change line wraps rather than cutting "vs previous". **Chart Full Screen** gains `actions`, a slot in its header row after Ask AI and CSV (Add to page). **Chart Card**'s sub-line keeps its two-line clamp and carries its whole text as its title.

## 0.158.0

### Minor Changes

- [#1133](https://github.com/vegastack/vegastack-design/pull/1133) [`ebf9477`](https://github.com/vegastack/vegastack-design/commit/ebf94772954aea47c74e7afc29407132914325a3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 The analytics chart kit matches the Analytics design board. New: **Stack Bar** (parts of one whole as one segmented bar, with a count and share row per part, coloured by meaning) and **Change Line** (one plain line of a period's figures and their changes, with one action). **KPI Card**: a 30px semibold value with its `unit` muted beside it, the sparkline beside the value, `delta.vs` ("vs previous") in muted ink, a `warning` delta tone, a `notice` chip in place of a change, and the basis badge (Measured included) with the freshness on its own line; 16px padding and a 16px grid gap. **Chart Card**: Measured shows, the freshness ends the sub-line (a "Since" chip beside the title when the range starts before recording), the title stays on one line, the border darkens on hover, `attached` marks the chart the Assistant is asked about, empty and error are centred (error with an icon, Retry with ↻), loading shows text bars over a box, custom content can stand in for the chart while the payload keeps the table, CSV and full screen, `onDownloadCsv` works without a payload, and `layout="chat"` keeps Full screen in view and puts the footer, Sources and the AI line under the card. **Full screen** covers the window with one header row, the chart in its card and a **Data** section (newest first, ten then Show all, a list on a phone). **Charts**: solid lines told apart by hue (only the comparison is dashed), a 0.2 area under one line, hover markers, a hover band on bars, a selected bar underlined with the rest set back, ranked bars without a track in 32px rows (and an optional `marker` column: `lock` draws a lock before the name and a muted bar, for a row the reader can't open), a dashed boundary with a "Since" label where recording starts (only whole buckets before it hatched, a finer hatch), and a Fewer–More key under heatmaps. Legends are muted text with square swatches; the tooltip uses popover colours and sans tabular values; table dates drop the weekday. **Funnel Chart** and **Cohort Grid** follow the board. **Basis Badge** is borderless with a `size="sm"`. **Range Picker** gains `appearance="chips"` (a range pill and a Compare pill) and shows a preset's dates as its tooltip; **List Facet** gains `emptyValue` ("Space All spaces"); **Searchable Select** gains `renderTriggerContent`.

### Patch Changes

- Updated dependencies [[`ebf9477`](https://github.com/vegastack/vegastack-design/commit/ebf94772954aea47c74e7afc29407132914325a3)]:
  - @vegastack/design@0.38.2

## 0.157.2

### Patch Changes

- [#1132](https://github.com/vegastack/vegastack-design/pull/1132) [`c4cf73f`](https://github.com/vegastack/vegastack-design/commit/c4cf73f5a66f4487cadc5148c660cdcfe7e16725) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `formatUsd` reads "$0.00" only for an exact zero: a positive amount under one micro-dollar (a storage cost a month for a small workspace) reads "<$0.0001", never "$0.00".

## 0.157.1

### Patch Changes

- [#1131](https://github.com/vegastack/vegastack-design/pull/1131) [`5a87184`](https://github.com/vegastack/vegastack-design/commit/5a87184db56461452464357479115776104b1244) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `Chart` draws only once it has measured its width: a server render and a page still hydrating keep the plot's height instead of a chart drawn at a guessed width (shrunken text, a donut's legend beside it and clipped in a narrow card).

## 0.157.0

### Minor Changes

- [#1130](https://github.com/vegastack/vegastack-design/pull/1130) [`d143381`](https://github.com/vegastack/vegastack-design/commit/d14338102f71082eb6924f5088f543723b51f963) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Chart Card, Chart and `buildChartScene`/`chartTable` take `valueText`: a host's own words for a value in the tooltip and the table view (a cost exact to the cent, "At least $3.10"), by column, row and row index; `undefined` keeps the format. Axis ticks and in-plot labels stay numeric.

## 0.156.4

### Patch Changes

- [#1129](https://github.com/vegastack/vegastack-design/pull/1129) [`375f3d3`](https://github.com/vegastack/vegastack-design/commit/375f3d3a26c31acdf3c4815bdc4589a6e7867bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Text Edit's `/` menu puts the items whose name the query spells first, so `/chart` then `Enter` picks a host's Chart, not Diagram (whose keywords say "chart"). Range Picker: every choice closes the menu, and Custom range opens the calendar at once (its trigger keeps its own width); Date Range Picker takes `open` to make the calendar's open state the host's.

## 0.156.3

### Patch Changes

- [#1128](https://github.com/vegastack/vegastack-design/pull/1128) [`b5475f1`](https://github.com/vegastack/vegastack-design/commit/b5475f125b6cb0563133f9253271795a951f08ac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A chart's static picture (`renderChartSvg`, used for PDF and Word exports, images and email) shows its whole takeaway: the summary under the title wraps by words onto up to three lines, and the chart, legend and source line move down with it, where it used to be cut to one line with an ellipsis. `wrapText` is exported beside `fitText`.

## 0.156.2

### Patch Changes

- [#1127](https://github.com/vegastack/vegastack-design/pull/1127) [`0201d5f`](https://github.com/vegastack/vegastack-design/commit/0201d5f0222ef2e3aa91bf9c3d98cafb8e4d3b57) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Chart Spec imports Chart Check as `./chart-check.ts`, with its extension, so a consuming app that loads chart-spec unbundled (an agent engine on Node's type stripping) resolves it instead of failing with ENOENT. A consumer that typechecks a copied `lib` file needs `allowImportingTsExtensions` (allowed with `noEmit`). `verify-registry-deps` now rejects a registry `lib` file's relative import that leaves out the extension.

## 0.156.1

### Patch Changes

- [#1126](https://github.com/vegastack/vegastack-design/pull/1126) [`eb0fa00`](https://github.com/vegastack/vegastack-design/commit/eb0fa00421534787fdd69f55a20fa9113b4e171b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Chart Card's full screen on a phone: Ask AI and CSV sit on their own row under the takeaway, so the title and takeaway keep the screen's width instead of a narrow column beside the buttons.

- [#1126](https://github.com/vegastack/vegastack-design/pull/1126) [`eb0fa00`](https://github.com/vegastack/vegastack-design/commit/eb0fa00421534787fdd69f55a20fa9113b4e171b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Chart Spec reaches Chart Check by its relative path (`./chart-check`), so a server or worker that loads chart-spec without the `@/` alias (a consuming app's agent engine, drizzle-kit loading a schema that imports it) still resolves it. `verify-registry-deps` counts a lib's relative sibling import as a registry dependency.

## 0.156.0

### Minor Changes

- [#1124](https://github.com/vegastack/vegastack-design/pull/1124) [`09f9fc7`](https://github.com/vegastack/vegastack-design/commit/09f9fc70eaf41ef80f65b258d3f643a1b1bacdf1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Charts read better at chat width. Chart View's plot takes the soft keyboard-focus tint on its wrapper (FOC-13) and draws no outline rectangle. A chart's stat cards sit two a row from 17rem in a new `KpiGrid density="compact"` (an odd last tile spans the row; three-line tiles, no sparkline, 10px above and below and a 20px value), so two to six cards no longer stack one a row with empty height. Ranked bars give the label column what its longest name needs from the room the value and change columns leave (both now sized to their text, set flush right in tabular figures), keeping at least a third for the bars, so "Tower Fitout 2 — handover…" is no longer cut to "Tower Fitou…"; tooltips and the table name each row in full. `charts.dart` gains `state-focus` and `warning-text`, so the phone's plot takes the same tint.

### Patch Changes

- Updated dependencies [[`09f9fc7`](https://github.com/vegastack/vegastack-design/commit/09f9fc70eaf41ef80f65b258d3f643a1b1bacdf1)]:
  - @vegastack/design-tokens@0.38.1

## 0.155.0

### Minor Changes

- [`01878f4`](https://github.com/vegastack/vegastack-design/commit/01878f468c85e7424e40fabe877bf82dbe66ddfb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `@vegastack/design-tokens/charts.dart`: the chart colours for the Flutter app, generated with the other tokens. `DesignChartColors.light` and `.dark` hold every token a chart draws with (`chart-1…8`, `chart-single`, `chart-muted`, `chart-unknown`, `chart-seq-1…7`, `chart-div-1…7`, the ink, grid, well, card and page, the status inks and the basis badge's tag hues), converted to sRGB like `accents.dart`, alpha kept; `byToken('chart-1')` looks one up by the name `chart-scene` writes, so the phone's port of the scene draws the web's exact values in both themes. The mobile app pulls it with `scripts/pull-design-corners.sh`.

### Patch Changes

- Updated dependencies [[`01878f4`](https://github.com/vegastack/vegastack-design/commit/01878f468c85e7424e40fabe877bf82dbe66ddfb)]:
  - @vegastack/design-tokens@0.38.0
  - @vegastack/design@0.38.0

## 0.154.0

### Minor Changes

- [`918f467`](https://github.com/vegastack/vegastack-design/commit/918f4674d2d299532ca0f5014143d0e5e615a2a8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Chart renderers now check every payload with `chart-check`, a new checker with no Zod in it, so drawing a chart no longer brings Zod into a client bundle. Chart View, Chart Card and the static SVG export call `checkChartPayload`. It applies every rule `validateChartPayload` does (shape, limits, types and the spec's rules) and reports issues at the same paths, though the messages may read differently. `chart-spec` keeps the Zod schemas, `parseChartSpec`, `validateChartPayload`, the JSON Schemas and the fixtures, and still exports everything it exported before, so server and tool code doesn't change.

- [`918f467`](https://github.com/vegastack/vegastack-design/commit/918f4674d2d299532ca0f5014143d0e5e615a2a8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Chart Card's full screen stands on its own: `ChartFullScreen` is exported, so a page opens a chart full screen from an address with no card on screen (a link, a reload), with a `state` for the moment it loads. Full screen now shows the whole takeaway under the title (never cut to one line) and the (i). A new `provenance` prop holds where the values came from beyond the one source line — the pages an agent read for values it wrote itself, a note — under the chart in the card and under the numbers in full screen. In a narrow card (a chat beside a page) the title and the takeaway wrap to two lines instead of being cut to one.

## 0.153.1

### Patch Changes

- [#1122](https://github.com/vegastack/vegastack-design/pull/1122) [`837514c`](https://github.com/vegastack/vegastack-design/commit/837514c4caba02d7f902bd05ba6358b28616000b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 New foundations page **Data visualisation**: which form fits which question, what chart colours mean (the calm order, outcomes, one hue per measure, the comparison, unknown, sequential and diverging scales), how numbers stay exact (micro-USD, percentages rounded once, binary bytes, basis and freshness), what every chart carries, ChartSpec v1 with its published schemas and fixtures, the chat and page widths and the static export, the words charts use, and how a new kind, meaning, measure, unit or range preset is added.

## 0.153.0

### Minor Changes

- [#1121](https://github.com/vegastack/vegastack-design/pull/1121) [`ac87edc`](https://github.com/vegastack/vegastack-design/commit/ac87edcd448482ff46abffe56b9eca5605717182) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New **Range Picker**: the analytics range control — Last 7, 30 and 90 days, This month, Last month, This quarter, Year to date and always **Custom range** (any start and end within the last 365 days), **Compare to previous period**, and the note that days are counted in the workspace's time zone. New lib **analytics-range**: `AnalyticsRange` (`{ preset, from, to, compare }` in calendar days), `resolvePreset`, `previousPeriod`, `clampRange`, `todayIn`, `formatRange` and `defaultRange` — the same object agents’ tools take, so a page, its export and the Assistant read the same days. **DateRangePicker** gains `onOpenChange`.

## 0.152.0

### Minor Changes

- [#1119](https://github.com/vegastack/vegastack-design/pull/1119) [`50a879c`](https://github.com/vegastack/vegastack-design/commit/50a879c385e6ced82122be68bd91d0ba603bc2c2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New **Chart Card**: the frame every chart sits in — title, (i), sub-line, basis badge and freshness ("Since Jan 18" for a first recorded day, "As of 02:10" for a snapshot); **Ask AI** and **Full screen** appear on hover or focus (in the ⋯ menu on touch) with **Show as table** and **Download CSV**; loading at a fixed height, empty with one action, error with Retry; a full-screen dialog with filters, the chart large and its numbers; "Generated by AI · can make mistakes" and `From <source> · <range>` under agent-made charts. New **Meter** (an allowance or quota, `role="meter"`, toned at 80% and 100%, "Over the limit" in words), **Funnel Chart** (steps with the share from the step before), **Cohort Grid** (retention as a captioned table on the sequential scale; periods not reached stay empty) and **Data Cells** (`InlineBar` and `DeltaText` for analytics tables and lists).

## 0.151.0

### Minor Changes

- [#1118](https://github.com/vegastack/vegastack-design/pull/1118) [`80e3c05`](https://github.com/vegastack/vegastack-design/commit/80e3c0526b21e0ef69603f076fbf3bee17f455c1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New **Chart View** (`Chart`): draws a ChartSpec v1 payload — bar, stacked bar, line, area, donut, ranked bars, heatmap, stat cards or a table — with values on hover and tap, the previous period as a dashed grey line, legend items that hide and show a series, keyboard navigation (←/→, Home/End, Enter opens the point via `onSelect`) with each point announced, the summary as its accessible description, `view="table"` for the same numbers as a table, and an invalid payload shown as its summary. A donut of more than six slices draws as ranked bars; days before a number was recorded are hatched with `Not recorded before <date>`. New **Basis Badge**: Measured, Estimated, Billed, Included, Unknown, "Estimated, price missing" and Written by the agent as a 20px tag-hue label. **KpiCard** takes `basis` and `note` (the freshness line, such as "Since 2 Dec" or "As of 02:10"). New lib **chart-scene**: the shared geometry and `renderChartSvg`, one standalone SVG per chart (fixed size, theme colours resolved, no scripts) for PDF and Word exports at chat (560) or page (720) width. New lib **chart-csv**: `chartCsv` with exact dollars from micro-USD, units in the headers and formula-safe `csvCell`.

## 0.150.0

### Minor Changes

- [#1117](https://github.com/vegastack/vegastack-design/pull/1117) [`ad56894`](https://github.com/vegastack/vegastack-design/commit/ad568945eaba350a15b5a633061dca2dd94e3d89) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Chart colour and number foundations for analytics. New tokens `--chart-muted` (the comparison period's dashed grey), `--chart-unknown` (a value with no basis), `--chart-seq-1…7` (sequential, heatmaps and cohort grids) and `--chart-div-1…7` (diverging, change maps); `chart-muted` and `chart-unknown` are gated at 3:1 like the hues. New lib **chart-tones**: `OUTCOME_TONES` and `OUTCOME_LABELS` (Finished, Failed, Stopped, Needs approval), `seriesTone(i)` (the calm order 1, 2, 7, 3, 8, 4, never a red for a plain category), `MEASURE_TONES`, `TOKEN_TONES`, `COST_TONES`, `successTone`, `errorRateTone`, `allowanceTone`, `specSeriesColors` for a ChartSpec's series, and `sequentialStep`/`divergingStep`. New lib **chart-format**: `formatUsd` (micro-USD; never "$0.00" for a charge), `percentOf` and `formatPercent` (rounded once, half up on the decimal written; never 0% for a share or 100% for a part), `formatBytes`, `formatSeconds`, `formatChartDate` (calendar days in the workspace's date order), `formatChartValue` and `chartChange`, plus `BASIS_LABELS` and `BASIS_DESCRIPTIONS` (Measured, Estimated, Billed, Included, Unknown, "Estimated, price missing", Written by the agent).

### Patch Changes

- Updated dependencies [[`ad56894`](https://github.com/vegastack/vegastack-design/commit/ad568945eaba350a15b5a633061dca2dd94e3d89)]:
  - @vegastack/design-tokens@0.37.0
  - @vegastack/design@0.37.0

## 0.149.0

### Minor Changes

- [#1116](https://github.com/vegastack/vegastack-design/pull/1116) [`1075f5f`](https://github.com/vegastack/vegastack-design/commit/1075f5f85b8e3323ffd833173f51314d0cfd754c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New lib **chart-spec**: ChartSpec v1, the one contract for charts, stat cards and tables on web, in the phone app, on the server, in exports and in agents' `create_chart` tool. `ChartSpecSchema` (Zod) is the presentation only — `kind` (`bar`, `stacked-bar`, `line`, `area`, `donut`, `ranked`, `heatmap`, `stats`, `table`), `title`, a required one-line `summary`, `x`/`y`/`series` fields, `format`, `compare`; `stats` takes per-card `unit`, `basis` and `better` columns — with no rows, colours, HTML or styles; a series names a meaning (`tone: "danger"`) or nothing. `ChartPayloadSchema` is what a renderer draws: the spec, declared `columns` (type and unit), bound `rows` and server-derived `meta` (`basis` including `agent`, `source`, `range`, `countsFrom`, `observedAt`). `validateChartPayload` runs a bounded preflight (depth, cycles, reserved keys, size) and then checks every limit in `CHART_LIMITS` (500 rows, 12 columns, 8 series, 6 stat cards, 200-character cells, 256 KB, numbers within ±2^53) and every field against its column: whole micro-USD and bytes by the format each field is read in, real calendar days; it returns field-level `issues`. `parseChartSpec` checks a spec alone. The JSON Schemas and shared verdict fixtures are published at `/schemas/chart-spec.v1.json`, `/schemas/chart-payload.v1.json` and `/schemas/chart-fixtures.v1.json`. `zod` joins the sanctioned dependencies for this one file.

## 0.148.1

### Patch Changes

- [#1115](https://github.com/vegastack/vegastack-design/pull/1115) [`2d73c3b`](https://github.com/vegastack/vegastack-design/commit/2d73c3b268a93253fe9fda04a72b3275f29387c8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 An open fold now shows hover. The `state-layer` hover still skips an open menu, popover or select trigger. An inline disclosure that carries `data-disclosure` now keeps the layer while expanded. This covers `ChatGroup` ("Learned from this chat", "Remembered N things"), the chat plan, task-list and work-log folds, `MessageSteps`, `RecordAside` and record panel sections, `SectionToggle`, `AgentPanel`'s header, `ShareDialog`'s audience toggle, `RecentStrip`, `NavTree` folds, `RunTimeline`, `UploadPanel`, the tool-permission and permission-table chevrons, and the editor's toggle chevron. `disclosureTriggerClasses` is now `aria-expanded:bg-transparent` and goes with `data-disclosure`. A table row that holds an expanded disclosure is no longer painted selected.

- Updated dependencies [[`2d73c3b`](https://github.com/vegastack/vegastack-design/commit/2d73c3b268a93253fe9fda04a72b3275f29387c8)]:
  - @vegastack/design-tokens@0.36.3
  - @vegastack/design@0.36.3

## 0.148.0

### Minor Changes

- [#1114](https://github.com/vegastack/vegastack-design/pull/1114) [`2415a2a`](https://github.com/vegastack/vegastack-design/commit/2415a2a3832268cd25b9e0fb68e765b56c6737b7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `VideoPlayer` and `AudioPlayer` take a `timeline` (`{ toDisplay, toMedia }`): the clock people see when the app plays an edit itself. The scrubber, the readout and the pins show it, seeking maps back through it, and the player skips nothing for it.

## 0.147.4

### Patch Changes

- [#1113](https://github.com/vegastack/vegastack-design/pull/1113) [`ef8dd56`](https://github.com/vegastack/vegastack-design/commit/ef8dd564556f81564f456536ea052d8afd1d7dfc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 VideoPlayer: a code comment calls a paused picture of the video a frame (the products' word), not a still. No behaviour change.

## 0.147.3

### Patch Changes

- [#1112](https://github.com/vegastack/vegastack-design/pull/1112) [`c140f94`](https://github.com/vegastack/vegastack-design/commit/c140f949e166b157e7c99eed3e1bab1d4e14e3a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 VideoPlayer plays an `hls` source through hls.js in every browser but Apple's Safari (and one without Media Source Extensions). Chrome now answers `canPlayType` for HLS, and its own HLS ends playback on one failed segment fetch, which showed "Can’t play this video here"; hls.js retries the segment and recovers. Where hls.js can't run, the browser's own HLS plays instead of the card.

## 0.147.2

### Patch Changes

- [#1111](https://github.com/vegastack/vegastack-design/pull/1111) [`2609179`](https://github.com/vegastack/vegastack-design/commit/2609179c6c20cdff40ddd185904dd96c856a528b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 PlanCard's expired line reads "Plan expired · nobody answered, so nothing was done". A plan lapses when its chat's work ends or after 7 days, so the line no longer names one length of time. Override it with `words.expired`.

## 0.147.1

### Patch Changes

- [#1110](https://github.com/vegastack/vegastack-design/pull/1110) [`2529e5a`](https://github.com/vegastack/vegastack-design/commit/2529e5a4c8e9e3fd4ef98b438a67022e532cf150) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The Permission Table docs page builds: its `Locked by {by}` example sits in inline code, so MDX no longer reads it as an expression.

## 0.147.0

### Minor Changes

- [#1109](https://github.com/vegastack/vegastack-design/pull/1109) [`fca7484`](https://github.com/vegastack/vegastack-design/commit/fca7484fe84efbdb13f0aec787e506096f6096ea) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `PermissionTable` (new): targets in folding groups, each answered with one of the caller's options through a `PermissionMenu` chip — inherited ("From …"), mixed, locked, overridden and lockable rows with a lock column that keeps every answer lined up, a warning on a chosen value, rules under their rows with Lock, Edit and Remove, "Use the default", search past 50 targets and "Show all" past 50 in a group. Every word it draws is rewordable through `labels`, and `actions` puts extra controls on a row. `PermissionTableSkeleton` holds its shape while it loads.

### Patch Changes

- Updated dependencies [[`fca7484`](https://github.com/vegastack/vegastack-design/commit/fca7484fe84efbdb13f0aec787e506096f6096ea)]:
  - @vegastack/design@0.36.2

## 0.146.2

### Patch Changes

- [#1108](https://github.com/vegastack/vegastack-design/pull/1108) [`aa704c6`](https://github.com/vegastack/vegastack-design/commit/aa704c6f9c6121e06dbd3a79e7cbeb431454dfba) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `AudioWaveform` fits its 3px bars inside its padding, so a card's `px-4` keeps its margins instead of filling with bars.

## 0.146.1

### Patch Changes

- [#1107](https://github.com/vegastack/vegastack-design/pull/1107) [`9bfcb35`](https://github.com/vegastack/vegastack-design/commit/9bfcb35cb7233363c7c12e5459d7bf7abd20ee57) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 The `waveform` audio player's bars are 3px wide with 2px between them (one bar per 5px of width) instead of 2px with 1px gaps, so a voice note reads as a waveform rather than a dense barcode. The waveform is 32px tall (was 48px), level with the transport buttons, and its quietest bar is 12% of the height (was 6%), a small rounded dot rather than a hairline. `AudioWaveform` draws the same bars and gaps, so a card and its player still match.

## 0.146.0

### Minor Changes

- [#1106](https://github.com/vegastack/vegastack-design/pull/1106) [`ba597f3`](https://github.com/vegastack/vegastack-design/commit/ba597f3974590083dc94387894a59d85bd677264) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments on the player. `MediaPlayerControls`, `VideoPlayer` and `AudioPlayer` take `onCommentAt`: the scrubber's hover card offers "+ Comment" at the moment under the pointer and <kbd>C</kbd> comments at the playhead (captions keep their button), each with the moment and the spot's box to anchor a composer to. `range` highlights the stretch a comment is about and `onRangeChange` lets a drag on the scrubber choose one. Comment pins show their author's avatar (two at most, then "+N"), reactions their emoji and how many reacted, a resolved thread steps back, a range comment shows its stretch while its pin is hovered, and `onMarkerSelect` also gets the pin's box. Over video, the pins shrink to dots while the controls step aside. Space on a control the pointer pressed plays or pauses instead of pressing it again (a control reached by keyboard keeps Space); `useKeepsSpace` gives a page the same rule, and `playheadAnchor` the playhead's box. `CommentPopover` takes `side`, `align`, `container`, `label`, a live `anchorRect` function, and hands its change details to `onOpenChange`. The waveform draws as many bars as its width holds (each the loudest of its span), so a long recording's stored peaks are never squeezed into bars narrower than their gaps, and unplayed bars are visible in both themes.

## 0.145.0

### Minor Changes

- [#1105](https://github.com/vegastack/vegastack-design/pull/1105) [`3889be5`](https://github.com/vegastack/vegastack-design/commit/3889be5fc9e61cfd6c0852b159ebff6bf4320f1f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `VideoPlayer` offers a play button over the poster before the first play, and a video with no poster and no loaded frame shows the button with its `label` under it, never a bare grey box. The media controls' readout is the elapsed time alone until the length is known (never "0:00 / 0:00"), and the seek rail's spoken value follows. A pin of reactions alone is one press (nothing to choose between) with everyone who reacted in its tooltip, and an emoji marker's emoji shows once in a pin's name and its list, whether or not its label already starts with it.

## 0.144.0

### Minor Changes

- [#1104](https://github.com/vegastack/vegastack-design/pull/1104) [`dde286c`](https://github.com/vegastack/vegastack-design/commit/dde286c6d72a88228145cb53d805ef20a3db6daf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `AudioPlayer` takes `skipRanges` (as `VideoPlayer` does) for previewing an edit before it renders — best effort, not a way to hide content: the player goes silent shortly before a range and jumps past it, playback starting inside a range or ranges added while it plays jump out at once, and the scrubber, readout, keyboard and floating pill run on the time left. The person's own mute and the `muted` prop are kept apart from that silence. A global track takes `skipRanges`, `onTimeChange` and `onPlayStateChange` (told `false` when the recording is closed or replaced while it plays), and opening the same recording again updates them in place. `maxDecodeBytes={0}` never downloads the file to decode it: flat bars until stored `peaks` arrive. Pins too close to draw apart open a list of every comment and reaction they hold, each with its time. New exports: `useMediaSkipRanges`, `isMediaMuted`, `setMediaMuted`.

## 0.143.5

### Patch Changes

- [#1103](https://github.com/vegastack/vegastack-design/pull/1103) [`e6984e1`](https://github.com/vegastack/vegastack-design/commit/e6984e165d02ea52936e7b7ef832778946f1247e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `ChatWorkLog` and `ChatMessageParts` recognise a Subagent call by `vegastack__start_subagent` and the agents a turn waits on by `vegastack__hand_off`, the app's renamed tools (tool naming convention, D1), instead of `subagent` and `delegate`.

## 0.143.4

### Patch Changes

- Updated dependencies [[`a4a5234`](https://github.com/vegastack/vegastack-design/commit/a4a5234c19876ce040e9b2f90df88cb22e8adede)]:
  - @vegastack/design@0.36.1

## 0.143.3

### Patch Changes

- Updated dependencies [[`d8d95a1`](https://github.com/vegastack/vegastack-design/commit/d8d95a16ac888ff1aec6be6acfb3eafb55d3c113)]:
  - @vegastack/design@0.36.0

## 0.143.2

### Patch Changes

- Updated dependencies [[`52abea0`](https://github.com/vegastack/vegastack-design/commit/52abea005bdabda712282f08da1ccb9feec3edd5)]:
  - @vegastack/design@0.35.0

## 0.143.1

### Patch Changes

- Updated dependencies [[`26cd2b0`](https://github.com/vegastack/vegastack-design/commit/26cd2b053d6b54ea563f8ebe7070844b181b7bb5)]:
  - @vegastack/design@0.34.0

## 0.143.0

### Minor Changes

- [#1098](https://github.com/vegastack/vegastack-design/pull/1098) [`b69e644`](https://github.com/vegastack/vegastack-design/commit/b69e644d425bbbdbe307df9d4ee3bf2818b3ba47) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Video Player marks moments: `markers={[{ at_ms, label }]}` draws a small dot above the scrubber at each one (on the edited timeline when ranges are skipped), and hovering the rail near one shows its label in place of the chapter's. `MediaPlayerControls` gains `markers` and exports `MediaMarker`.

## 0.142.0

### Minor Changes

- [#1097](https://github.com/vegastack/vegastack-design/pull/1097) [`1fd91f4`](https://github.com/vegastack/vegastack-design/commit/1fd91f467ee4ddf3681a7218b47a382ee980d00f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 TextEdit and MarkdownView: `appEmbed` — the host app's own embeds. `{ hosts, render }` (`AppEmbed`, from `embed-providers`) makes a link alone on its line to exactly `https://<host>/recordings/<uuid>` on one of `hosts` an `embed` block with provider `app` that the host draws with `render(url)` (its own card and player); no frame, no `frame-src` origin. Matching is strict (`matchAppEmbed`: lowercase UUID, no other path or `/meetings` alias, no query, hash, credentials or port). It writes to Markdown as its URL alone on the line, so any other reader keeps a link; without `appEmbed` it stays a link. `markdownToDoc` and `normalizeMarkdown` take `appEmbedHosts`, `textEditExtensions` takes `appEmbedHosts`, and `MarkdownAppEmbed` wraps the host's card.

## 0.141.0

### Minor Changes

- [#1096](https://github.com/vegastack/vegastack-design/pull/1096) [`8d423a5`](https://github.com/vegastack/vegastack-design/commit/8d423a5863cedb8907e1e955cca4e09d9245ed39) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Video Player plays HLS playlists, with chapters, captions, skip ranges, picture in picture and the full keyboard map.

  - `hls={{ playlistUrl, expiresAt, onExpired }}` in place of `src`: native HLS in Safari and iOS, `hls.js` (1.7.4, loaded with a dynamic `import()` only where needed) elsewhere, with `hlsWorkerPath` for a same-origin worker. `onExpired` runs 60 s before `expiresAt` and on a 403, and the player reloads the new playlist at the same position, playing if it was. `attach` (`visible` or `interaction`) decides when a playlist loads; the poster shows until then.
  - `skipRanges` previews an edit: playback jumps past each range, and the scrubber, readout, chapters and 0–9 jumps use the edited time.
  - `chapters` (ticks on the scrubber, the title on hover, a Chapters menu), `captions` (one WebVTT track, a captions control, remembered per device), picture in picture where supported, and fullscreen with Safari and iOS fallbacks.
  - `onTimeUpdate(ms)` and `controllerRef` (`seekTo`, `play`, `pause`, `currentMs`) for a transcript that follows and seeks.
  - Keys: C captions, P picture in picture, `<` / `>` speed, 0–9 jump, ↑ / ↓ volume; `arrowSkipSeconds` lets ← → move less than J / L. Speeds gain 1.75×. The scrubber reads "1:23 of 4:56". Waits over 400 ms show the loading bolt. While playing, the controls step aside after 2.5 s without pointer movement; paused after playing, they stay up.
  - `src` and `onSourceExpired` are unchanged. `MediaPlayerControls` gains `timeline`, `chapters`, captions and picture-in-picture toggles and `arrowSkipSeconds`.

## 0.140.1

### Patch Changes

- [#1095](https://github.com/vegastack/vegastack-design/pull/1095) [`0558b9f`](https://github.com/vegastack/vegastack-design/commit/0558b9f2e56b55dafa65ab9bd905970fc56cd3b8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Agent faces: Glass fades toward grey when it couldn't finish, is scheduled or is paused, the same way every other palette does, instead of turning see-through.

  - Glass's three colours mix toward the light-to-deep greys by the state's amount (failed 50%, scheduled 35%, paused 86%), so the body stays solid on any surface and no ring or lower layer shows through it.
  - Paused features use a solid softer ink (`--fs`, the ink 40% toward the body) in place of 60% opacity.

## 0.140.0

### Minor Changes

- [#1094](https://github.com/vegastack/vegastack-design/pull/1094) [`c1234d2`](https://github.com/vegastack/vegastack-design/commit/c1234d234ee88868dd4cb772ea9073e2f369c446) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 ChatRequestCard and AskCard: Decline ▾ — Decline declines at once, and its arrow ("More ways to decline") holds "Decline with a note…" and Never, so the answer row fits one line at 390px and an open menu never covers an action. AskCard folds more than one Always choice into "Always…". ToolPermissionList: an inherited row whose rows under it differ can read "Mixed" (`mixed`), through PermissionMenu's new `valueLabel`.

## 0.139.0

### Minor Changes

- [#1093](https://github.com/vegastack/vegastack-design/pull/1093) [`6e5e7e1`](https://github.com/vegastack/vegastack-design/commit/6e5e7e1b4b505a36c0a3ebcd84dcc6075440093e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Ask and request cards carry Auto-check's reason; rule words wrap in the Always menus.

  - `AskCard` and `ChatRequestCard`: new optional `reason` — one muted line in the caller's full words ("Auto-check asked: the recipient isn't one anyone named"), under the title and facts (`AskCard`) or the subject's detail (`ChatRequestCard`) while the ask is open. It wraps and never truncates the title; the card adds no prefix, and a settled `RequestLine` doesn't show it.
  - `AskCard`'s folded Always menu is 18rem wide, so an Always choice's `scopeLabel` can be the sentence the rule will save ("Saves: Inbox helper may post in Slack in #ops without asking.") and still read whole on two lines at 390px.
  - `ChatMenuItem`: a `hint` wraps to two lines at 16rem instead of widening the menu, so `ChatRequestCard`'s Always scopes keep the menu narrow.
  - `ToolPermissionList`: an unconditional rule line reads its answer label alone ("Needs approval"), no longer "Needs approval Always"; its options button is named "Rule options: Needs approval".

## 0.138.0

### Minor Changes

- [#1092](https://github.com/vegastack/vegastack-design/pull/1092) [`272434b`](https://github.com/vegastack/vegastack-design/commit/272434ba45a8820a53dab8acecd404032f381766) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Agent faces are Pebbles only: the Dot family is removed, a Pebble is one colour throughout, and its eyes and mouth stay on its face.

  - 🗑 Removed: `AgentFaceSpec.family`, `FaceFamily`, `FACE_FAMILIES`, the Dot renderer, `data-family` and `data-form="dot"` (`data-form` is now `"pebble"` or `"mini"`), the `face-dot-ink` token and the `motion-face-chase` and `motion-face-wave` utilities. A stored face that still carries `family` draws as a Pebble; drop the field from your types.
  - 🔧 Every part of a Pebble is its own palette: a Stack's lower layers and a Cairn's top stone no longer take a second colour (a blue Stack showed green discs). Lower layers step a little deeper in the same palette so the layers still read. Palettes lose `companion`; the phone's JSON keeps `companion` naming the palette itself, so a phone build draws one colour too.
  - 🔧 The eyes, brows and mouth never leave the face: the generator works out each preset's face area (`pebble.face`: a Stack's or Cairn's top layer, a Prism's lit side, else the body), and each state's look moves the features only as far as that area holds them, eye motion included. Where a face is small, the glance, drift, scan and read travel less (`--face-room`).
  - 🔧 Mist and Glass give the thought cloud a deeper edge on a light page, so it no longer vanishes into white; dark mode is unchanged. Palettes flag the neutrals with `neutral`.

### Patch Changes

- Updated dependencies [[`272434b`](https://github.com/vegastack/vegastack-design/commit/272434ba45a8820a53dab8acecd404032f381766)]:
  - @vegastack/design-tokens@0.33.0
  - @vegastack/design@0.33.0

## 0.137.0

### Minor Changes

- [#1091](https://github.com/vegastack/vegastack-design/pull/1091) [`86b10f9`](https://github.com/vegastack/vegastack-design/commit/86b10f9b8727f0085b11785ab638277d5b94645c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Tool permissions v2: Always allow, Needs approval and Blocked, an All tools row, Use the default and an Applies to switch.

  - `ToolPermissionList`: `ToolAnswer` is `"allow" | "ask" | "block"` (`auto_check` is gone). The menu and the rule lines read Always allow ("Runs without asking."), Needs approval ("Asks a person each time.") and Blocked ("Never runs. The agent isn't offered it."). A followed answer reads `From {inheritedFrom}` (was "Inherited from …").
  - `ToolPermissionRow.kind` gains `"all"`: the whole source's row, drawn first above the classes with its own answer menu and no fold toggle, its label lined up with the class labels. `ToolPermissionRow` is a union on `kind`: class and tool rows require `class`; the `all` row takes none, and its `children` are never drawn. A class row with no tools keeps the › column empty so every label lines up.
  - "Use the default" replaces "Use inherited" in a row's ⋯ and becomes the last item of the answer menu while the row holds its own rule, described `Follows {defaultFrom}.` (new `ToolPermissionRow.defaultFrom`); `onUseInherited` keeps its name. "Add a condition" is always its own quiet icon button.
  - New `note` (one muted line under the header) and `scope` (`{ value, options, onChange }`, a segmented `ToggleGroup` named "Applies to" at the header's end) on `ToolPermissionListProps`; new `ToolPermissionScope` type.
  - `PermissionMenu`: optional `onReset`, `resetLabel` (default "Use the default") and `resetDescription`, a quiet item after the levels and a separator.
  - `RunTimeline`: `decision.answer` is `"allow" | "ask" | "block"`. `AskCard`: `answeredVia: "auto_check"` reads "by Auto-check".

### Patch Changes

- Updated dependencies [[`86b10f9`](https://github.com/vegastack/vegastack-design/commit/86b10f9b8727f0085b11785ab638277d5b94645c)]:
  - @vegastack/design@0.32.1

## 0.136.8

### Patch Changes

- Updated dependencies [[`5dbdd25`](https://github.com/vegastack/vegastack-design/commit/5dbdd2546d408b19819d0fb780d5b4eed1b3dd9a)]:
  - @vegastack/design-tokens@0.32.0
  - @vegastack/design@0.32.0

## 0.136.7

### Patch Changes

- Updated dependencies [[`a9554b7`](https://github.com/vegastack/vegastack-design/commit/a9554b71a0ecb935adc916c00e03b092c687d10c)]:
  - @vegastack/design-tokens@0.31.0
  - @vegastack/design@0.31.0

## 0.136.6

### Patch Changes

- Updated dependencies [[`5868b75`](https://github.com/vegastack/vegastack-design/commit/5868b7539c99f635463360f412bb836225dc6529)]:
  - @vegastack/design-tokens@0.30.2

## 0.136.5

### Patch Changes

- Updated dependencies [[`db1a53e`](https://github.com/vegastack/vegastack-design/commit/db1a53e8dbd467b6e526207ca7651970ab43ea94)]:
  - @vegastack/design-tokens@0.30.1

## 0.136.4

### Patch Changes

- Updated dependencies [[`e48c460`](https://github.com/vegastack/vegastack-design/commit/e48c4607bc38a8fdfdd70dd8e79f60ab33afd121)]:
  - @vegastack/design-tokens@0.30.0
  - @vegastack/design@0.30.0

## 0.136.3

### Patch Changes

- [#1085](https://github.com/vegastack/vegastack-design/pull/1085) [`11cb1a5`](https://github.com/vegastack/vegastack-design/commit/11cb1a5e040652186aede0a0ee4858a494d3602d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `ContextPanel` and `ContextRing` say "context", as agent harnesses do: the panel's title is "Context" (was "Chat memory"), the legend's last row is "Left" (was "Free"), and the ring's accessible name is "Context 26% used". Docs follow; the props are unchanged.

- Updated dependencies [[`11cb1a5`](https://github.com/vegastack/vegastack-design/commit/11cb1a5e040652186aede0a0ee4858a494d3602d)]:
  - @vegastack/design@0.29.5

## 0.136.2

### Patch Changes

- [#1084](https://github.com/vegastack/vegastack-design/pull/1084) [`51bb505`](https://github.com/vegastack/vegastack-design/commit/51bb505343935cc097b093e1ca8484f4439a3c42) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `ContextPanel` speaks the agent harness's words by default: the note under the legend says "Auto-compacts at 90%" (was "Older messages are summarised at 90%."), and the button says "Continue in a new chat", "Starting" while it runs (was "Summarize now" and "Summarizing"). `ContextRing`'s docs and its panel follow; the props are unchanged. `ChatChip`'s doc comment says "partially done".

- Updated dependencies [[`51bb505`](https://github.com/vegastack/vegastack-design/commit/51bb505343935cc097b093e1ca8484f4439a3c42)]:
  - @vegastack/design@0.29.4

## 0.136.1

### Patch Changes

- [#1083](https://github.com/vegastack/vegastack-design/pull/1083) [`56815a9`](https://github.com/vegastack/vegastack-design/commit/56815a9e25ea19b5ad4b7421327195e5bc72d744) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `ChatTaskList` renders its rows without a curried render function, so apps that lint `react/display-name` over registry copies stay clean.

## 0.136.0

### Minor Changes

- [#1082](https://github.com/vegastack/vegastack-design/pull/1082) [`6cd1785`](https://github.com/vegastack/vegastack-design/commit/6cd1785139ed15cd95e791892f84436808ae4327) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `TaskList` and `ChatTaskList` fold long lists: finished items (done and skipped) fold into one "N done" row, the live item and up to eleven to do stay in view, and the rest fold into "+N more"; each fold opens in place with the height motion. A finished group (`members`) counts each member and shows them nested. `TaskList` gains `openFolds`, `defaultOpenFolds` and `onOpenFoldsChange` (`expanded` still opens both; Show less and `labels.showLess` are gone). `SubagentsBlock` rows say how a finished Subagent's part went from `outcome` and `outcomeReason`: Done (the only check), Partially done and Couldn't finish with the reason and Retry, and Finished with "No outcome reported", which is also how a finished output with no `outcome` reads (never as done); the settled line counts "partially done", "couldn't finish" and "no outcome reported". A row or fold row holding focus stays where it is while the list moves on.

### Patch Changes

- Updated dependencies [[`6cd1785`](https://github.com/vegastack/vegastack-design/commit/6cd1785139ed15cd95e791892f84436808ae4327)]:
  - @vegastack/design@0.29.3

## 0.135.2

### Patch Changes

- [#1081](https://github.com/vegastack/vegastack-design/pull/1081) [`3a48c3e`](https://github.com/vegastack/vegastack-design/commit/3a48c3e41f84b55117a137ccad9120c586b08684) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `NavTreeItem` takes `quiet`: the same place listed again (Favourites, Recent) keeps the neutral selected fill, so one row wears the accent. A filled button in `AlertAction` is ink in every accent, and inline chips in prose keep their own colour (COL-27). Black is unchanged.

- Updated dependencies [[`3a48c3e`](https://github.com/vegastack/vegastack-design/commit/3a48c3e41f84b55117a137ccad9120c586b08684)]:
  - @vegastack/design@0.29.2

## 0.135.1

### Patch Changes

- [#1080](https://github.com/vegastack/vegastack-design/pull/1080) [`b128679`](https://github.com/vegastack/vegastack-design/commit/b128679a2283a559692822ab0cd1a605605c1906) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Selected toggles, toggle groups, composer chips, question options, choice fields and picker cells keep a neutral outline around their grey fill in every accent (COL-27); Black is unchanged. `AccentPreview`: the last tile lines up from the top like its neighbours, and the sentence starts at the navigation rows' edge. `InfoHint`'s link takes the colour once the page wears one.

- Updated dependencies [[`b128679`](https://github.com/vegastack/vegastack-design/commit/b128679a2283a559692822ab0cd1a605605c1906)]:
  - @vegastack/design@0.29.1

## 0.135.0

### Minor Changes

- [#1079](https://github.com/vegastack/vegastack-design/pull/1079) [`c5774ef`](https://github.com/vegastack/vegastack-design/commit/c5774ef5490487a5e425c67873027bcfefd15c80) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Accent themes (COL-27): a person picks one of seven colours and Black, the default, changes nothing. New `accent` item (`setAccent`, `useAccent`, `restoreAccent`, `AccentScope`, `AccentPicker`, `AccentPreview`, `AccentScript`), `data-accent` token blocks for Blue, Violet, Pink, Orange, Green and Teal in light and dark, `@vegastack/design-tokens/accents`, `accents.json` and `accents.dart`. New roles `primary-hover`, `primary-pressed`, `primary-text`, `link`, `link-hover`, `unread`, `nav-selected`, `nav-selected-foreground`, `nav-selected-icon`, and `check`, `mark`, `ink`, `ink-foreground`, which no accent changes; every component names its role, and design-lint `accent-role` refuses `text-primary` and opacity hovers of a primary fill. Email kit templates, `EmailLayout` and `EmailButton` take `accent`. An app that overrides `--primary` overrides `--primary-hover`, `--primary-pressed` and `--primary-text` too.

### Patch Changes

- Updated dependencies [[`c5774ef`](https://github.com/vegastack/vegastack-design/commit/c5774ef5490487a5e425c67873027bcfefd15c80)]:
  - @vegastack/design@0.29.0
  - @vegastack/design-tokens@0.29.0

## 0.134.3

### Patch Changes

- [#1078](https://github.com/vegastack/vegastack-design/pull/1078) [`57e48ef`](https://github.com/vegastack/vegastack-design/commit/57e48ef405945ade718846358208e171c438eeb1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `MessageActions` buttons are sized to the answer's text: 24px squares with a 14px icon, side by side, and 28px with a 16px icon on a coarse pointer or below `sm`, where the text is 16px.

## 0.134.2

### Patch Changes

- [#1077](https://github.com/vegastack/vegastack-design/pull/1077) [`dfba0ca`](https://github.com/vegastack/vegastack-design/commit/dfba0ca16ee219e96ac1d4e7675895d3653d3e31) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `NavTree` row actions stay in place while their menu is open (the menu no longer jumps to the window's corner), the row stays lit, and a long label fades out before the action. `FolderTree` and `RecordPanel` section actions stay visible while their menu is open.

## 0.134.1

### Patch Changes

- [#1076](https://github.com/vegastack/vegastack-design/pull/1076) [`f06ea1d`](https://github.com/vegastack/vegastack-design/commit/f06ea1def2731ea59c8638579968c8a929d9efbc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `GlobalBarSearch` is the same 32px, 580px-at-most capsule with or without `ask`, so the top bar's search doesn't change size from page to page.

## 0.134.0

### Minor Changes

- [#1075](https://github.com/vegastack/vegastack-design/pull/1075) [`0dc1f7f`](https://github.com/vegastack/vegastack-design/commit/0dc1f7f03b7bde0ee9bb20510d01716d2245016e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ChatComposer rests at one line.** With `rest`, a card that nothing in it has focus and that holds nothing to keep in view (files, a notice, steers, an error, a menu open from one of its controls, `data-composer-hold`, `holdOpen`) is one 48px capsule: the agent's avatar, the first line of the text (a draft leads with a dot, its Send filled) and Send or Stop. Focus or a click opens it; its height eases between the two (`duration-layout`, instant under reduced motion). `ChatComposerInput` takes `restPlaceholder`. ⚠️ **`ChatComposerHeader` and `ChatComposerHeaderTrigger` are removed**, with no alias: who the message goes to is the new `ChatComposerAgent`, after + in `ChatComposerActionsStart` (the name alone as its child; long names truncate, the whole name stays in its label and hover title; at rest only its avatar shows). Plan moves to the + menu and shows as a pressed `ComposerChip` after the agent while on.

### Patch Changes

- Updated dependencies [[`0dc1f7f`](https://github.com/vegastack/vegastack-design/commit/0dc1f7f03b7bde0ee9bb20510d01716d2245016e)]:
  - @vegastack/design@0.28.5

## 0.133.0

### Minor Changes

- [#1073](https://github.com/vegastack/vegastack-design/pull/1073) [`1d96802`](https://github.com/vegastack/vegastack-design/commit/1d96802a2808f4b7eb64ab969798d25da4e62cfc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Dead-code sweep — items and exports no app uses are removed**, with no compatibility aliases. Replaced in the apps: `suggestion-card` (by `for-you-card`), `request-card` (by `ask-card`), `memory-note` and `chat-details` (by the record side panel). Never pulled by an app: `data-list-skeleton` and `field-type-picker`. Shell Assistant is the frame only now that the chat draws its own header: `AssistantCardHeader`, `AssistantCardContext`, `AssistantCardBody` and `AssistantCardComposer` are removed with `tool-group`, their only consumer, and the card no longer labels itself (name it with `aria-label` or `aria-labelledby`). Also gone: `ShellTopBarLead`, `inlineChipClassName` and `VEGASTACK_MARKDOWN_VERSION`; helpers used only inside their own file stop being exported (`middleEllipsis`, `COLUMN_RESIZE_STEP`, `READ_ONLY_FIELD_TYPES`, `KPI_SPARK_MIN_POINTS`, `splitChipButtonClassName`, `recordPickerKey`, `SHELL_COOKIE_MAX_AGE`, `timeZoneAbbreviation`, `dayGroupKey`, `EMBED_PROVIDER_IDS`, `trackLexer`, `scrollParentOf`, `supportsViewTransitions`, `toolNameOf`, `humanize` and the `PEEK_*` sizes). A consumer that still holds a copy of a removed item deletes it before `ds:pull`.

### Patch Changes

- Updated dependencies [[`1d96802`](https://github.com/vegastack/vegastack-design/commit/1d96802a2808f4b7eb64ab969798d25da4e62cfc)]:
  - @vegastack/design@0.28.4

## 0.132.0

### Minor Changes

- [#1071](https://github.com/vegastack/vegastack-design/pull/1071) [`ad16fac`](https://github.com/vegastack/vegastack-design/commit/ad16fac448642628bd9a88480d4a2c62f135ca1b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ForYouCard** `compact` is a quiet row with no buttons (D16): kind (`kindLabel`) · sender · time, title, one `why` line. The row opens a menu anchored to it — the options numbered 1–9, **Answer here…** for a body to fill (opens in place), **Skip**, the app's `menuActions` with shortcut keys, and **Snooze** — controlled with `menuOpen`/`onMenuOpenChange`. `primary` is removed.

## 0.131.0

### Minor Changes

- [#1072](https://github.com/vegastack/vegastack-design/pull/1072) [`f4fe1f6`](https://github.com/vegastack/vegastack-design/commit/f4fe1f6f9f9a5ea2975aa22e118fdbb4c9199f10) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Shell Assistant is the docked card only** (Regent batch "Home, memory, For you and chats redesign", D11: floating chat mode dropped), with no compatibility code. `AssistantCard` loses `place` (and `data-place`): it is always the second card beside the page, the split view, rendered as `Shell`'s `assistant`, and it is a labelled `region`, never a dialog. Gone with the floating card: dragging by the header, Alt + arrow moves, the corner resize grip (`assistant-card-resize`), the `AssistantPlace` type, and `AssistantCardHeader`'s `place` and `onPlaceChange` with its "Float over the page" / "Dock beside the page" tool. `Shell` shows the card only while open and from 40rem; under 40rem it shows none (a phone puts the parts in a `PeekSheet`). Outside a shell the card fills its container. A consumer drops `place` from `AssistantCard` and `AssistantCardHeader`.

## 0.130.0

### Minor Changes

- [#1068](https://github.com/vegastack/vegastack-design/pull/1068) [`400f525`](https://github.com/vegastack/vegastack-design/commit/400f525af20e75d9720864a7c51c237405bd6e6b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Dialog `size="page"`**. A document-sized sheet between `xl` and `fullscreen` that leaves the page visible around it: from `sm` up it is at most 1200px wide (`min(75rem, 100% − 4rem)`) and the viewport less a 32px inset tall (about 1200 × 836 at 1440 × 900), a flex column with the header and footer pinned while a `DialogBody` scrolls. On a phone it is exactly `fullscreen`: the whole screen, no border or radius, padded clear of the safe areas, the corner × below the status bar (OVL-16).

- [#1069](https://github.com/vegastack/vegastack-design/pull/1069) [`a7cb1f9`](https://github.com/vegastack/vegastack-design/commit/a7cb1f96df606996b53f0f03617f152641a4bda9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Transcript** takes `notes`: lines that are not speech (notes typed while recording, `{ id, time, text, marked? }`) shown among the turns at their time as a quiet, indented row with its time, a pen and `noteLabel` — a star in the warning ink when `marked`. A note has no speaker, is never the current line, is not searched, and seeks from its time with `onSeek`; without `notes` nothing changes.

## 0.129.1

### Patch Changes

- Updated dependencies [[`ed4d23e`](https://github.com/vegastack/vegastack-design/commit/ed4d23e495edcf6aa202c7a4180121ae49625d0a)]:
  - @vegastack/design@0.28.3

## 0.129.0

### Minor Changes

- [#1067](https://github.com/vegastack/vegastack-design/pull/1067) [`49a090f`](https://github.com/vegastack/vegastack-design/commit/49a090f8d9786753e8c6aa60428fad9fb3d3dbd9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ForYouCard** takes `compact`: the calm list row — the verb's tile, verb and sender with the `time`, the title, one `why` line and one main button (`primary`) that opens the facts, body and options in place (`expanded`, `defaultExpanded`, `onExpandedChange`; Less folds it back) or acts on its own (`onPress`, `href`). Settled, a compact card is one line with its outcome and title, and `onUndo`'s Undo. `time` also shows in the full card's header.

## 0.128.0

### Minor Changes

- [#1065](https://github.com/vegastack/vegastack-design/pull/1065) [`55b5a60`](https://github.com/vegastack/vegastack-design/commit/55b5a602517e516878ade5731c275bbd38f6f737) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ `MemoryNote` and `MemoryGroup`: the `notebook` prop (and `MemoryGroup`'s `data.notebook`) is now `memory`, after the product's word: a person's, a space's, the workspace's or an agent's memory. Rename the prop where you pass it; nothing else changes.

## 0.127.0

### Minor Changes

- [#1066](https://github.com/vegastack/vegastack-design/pull/1066) [`4ac7b0f`](https://github.com/vegastack/vegastack-design/commit/4ac7b0f2d8d2042df550d12f5a41a0743c25cf4e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **InlineChip** state takes an `icon`: the record's own glyph in place of its kind's (a meeting's `MeetingIcon` — one person, a group, or the spinner while it records), from `InlineChipProvider`'s `state(kind, id)`; a done target's check still wins and a surface's own state keeps the kind's glyph.

## 0.126.1

### Patch Changes

- [#1064](https://github.com/vegastack/vegastack-design/pull/1064) [`4264f50`](https://github.com/vegastack/vegastack-design/commit/4264f507c7b5cdc879c49b5c18c117bb0381b725) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `Timeline` under 40rem: a long name no longer pushes the sublabel (an initiative's code and owner) out of view. The sublabel keeps its words up to half the line and the name truncates first; it used to shrink three times faster than the name and vanish.

## 0.126.0

### Minor Changes

- [#1063](https://github.com/vegastack/vegastack-design/pull/1063) [`8d963f9`](https://github.com/vegastack/vegastack-design/commit/8d963f9f32464d0dd56927f63a09e6ba5da184ef) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **MeetingIcon** and the recording controls' words. `MeetingIcon` is one rule for a meeting's glyph wherever it shows, mixed lists included: a single person for one speaker, a group for two or more or while unknown, and the loading `Spinner` while it records, uploads or is processed (`meetingIconKind`, `MEETING_LIVE_STATUSES`). `RECORDING_ACTIONS` holds "Start recording", "Pause recording", "Resume recording" and "Stop recording" (Title Case `menuLabel` for macOS menus only), and `RecordingActionIcon` their glyphs: the record dot in the destructive ink for Start, then pause, play and stop.

## 0.125.1

### Patch Changes

- [#1062](https://github.com/vegastack/vegastack-design/pull/1062) [`e29a9ad`](https://github.com/vegastack/vegastack-design/commit/e29a9adfe80507371436fa7192f4cf254728146d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A popup's edge is the standard hairline again in dark (BRD-1, Regent operator 22-11-2026: "border of popovers is darker color, not standard border color"). `popover-border` in dark is now `border` (white at 10%) instead of 0.52 L, so menus, popovers, selects, tooltips and the floating bars no longer draw a heavier line than every other surface. The raised fill (`popover-raised`, through `surface-popup`) still lifts a popup over a dialog; `contrast-check` now holds `popover-border` equal to `border` in both themes in place of the 3:1 edge gate. Light is unchanged.

- Updated dependencies [[`e29a9ad`](https://github.com/vegastack/vegastack-design/commit/e29a9adfe80507371436fa7192f4cf254728146d)]:
  - @vegastack/design-tokens@0.28.2
  - @vegastack/design@0.28.2

## 0.125.0

### Minor Changes

- [#1061](https://github.com/vegastack/vegastack-design/pull/1061) [`221a5d9`](https://github.com/vegastack/vegastack-design/commit/221a5d9f79715211773cec5679ec76fc6557f602) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Timeline**, **HealthIndicator**, **MilestoneList**. `Timeline` lays dated work against the calendar: a sticky label column with a leading glyph slot, bars from `start` to `end` coloured by a closed `status` set (planned, active, paused, completed, canceled; never by health), milestone diamonds, a today line, Month and Quarter zoom (controlled or not), rows without dates under "No dates", a vertical list grouped by month under 40rem, one Tab stop with Enter → `onOpen`, `content-visibility: auto` rows and the shared `loadMore` tail. `HealthIndicator` is a glyph and its words for On track, At risk, Off track and grey No update, with `labelHidden` for a leading slot. `MilestoneList` is ordered milestones (diamond state, truncated name, weight chip when not 1, "3 of 5" tasks, a warning, the date) on `SortableList`: `onMove` gets the new neighbours, plus `onDoneChange`, a ⋯ menu from `getActions` and an "Add milestone" row.

- [#1061](https://github.com/vegastack/vegastack-design/pull/1061) [`221a5d9`](https://github.com/vegastack/vegastack-design/commit/221a5d9f79715211773cec5679ec76fc6557f602) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ListToolbar**, **DisplayMenu** — `ListToolbarLayoutValue` gains `"timeline"` (the Gantt icon, "Timeline"), in the Layout tool and Display's Layout section, so a list switches List ↔ Timeline with the toolbar's own Layout tool.

## 0.124.0

### Minor Changes

- [#1060](https://github.com/vegastack/vegastack-design/pull/1060) [`7705288`](https://github.com/vegastack/vegastack-design/commit/77052889b15751df21fac62f09e5fafd2d08273c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ `DateRangePicker`, `DateRangePickerProps`, `DateRangePreset` and `defaultRangePresets` move to their own file, `@/components/ui/date-range-picker`, installed by the same `date-picker` item. A bundler keeps or drops a module's exports for the whole app, so one range picker anywhere used to ship its code to every page with a `DatePicker` (about 1 KB gzip on every table and list page). Import them from the new path; `DatePicker`, `DateTimePicker` and their presets are unchanged. `date-picker.tsx` now also exports the plumbing the two files share (the lazy calendar engine, popup classes, preset rail, trigger format); it is not part of either picker's API.

## 0.123.6

### Patch Changes

- [#1059](https://github.com/vegastack/vegastack-design/pull/1059) [`27e08df`](https://github.com/vegastack/vegastack-design/commit/27e08dfac78dec1c0576b87d8c816213721acf24) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `ForYouCard` is a full Inbox row: inside an `Inbox` it takes `value` (J / K reach it, the active row selects it with the rows' start bar, Enter or a click opens it through `onOpen`), `unread` (the row's dot and an sr-only "Unread") and `menu` (the row's items after Snooze and Fewer like this, kept on a settled card, opened by a long press on touch). Its outcome says where an answer came from for every K-FY `via`: `app` "on the web", `phone` "in the mobile app", `desktop` "in the desktop app", `slack`, `email`; `system` says nothing. `Inbox` exports the row behaviour it shares with `InboxItem`: `useInboxRow`, `InboxRowTitle` and `InboxRowMenu`. A click on a field or form inside a row no longer opens the row.

## 0.123.5

### Patch Changes

- [#1058](https://github.com/vegastack/vegastack-design/pull/1058) [`709cf54`](https://github.com/vegastack/vegastack-design/commit/709cf549345eaf26ee2683b492188f2a668e6bb6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A popup over a dialog reads as a raised surface in dark (BRD-1, Regent F32). New tokens `popover-raised` (the popup's fill: 0.225 L in dark over the modal's 0.205, white in light) and `popover-border` (its edge: 0.52 L in dark, 3.25:1 on a dialog and 3.59:1 on the page; the `border` hairline in light), and a new `surface-popup` utility that sets `--popover` to `popover-raised` on the popup itself, so the popup and everything inside it that paints the popover surface follow wherever it renders. Every anchored popup and floating bar wears `border-popover-border surface-popup`: `popover`, `select`, `combobox`, the three menus, `hover-card`, `tooltip`, `navigation-menu`, `toast`, and the editor, find, dock, upload, audio, PDF, zoom and drag-preview bars. `contrast-check` gates the dark edge at 3:1 on every surface a popup opens over and the lift's order. Light is unchanged.

- Updated dependencies [[`709cf54`](https://github.com/vegastack/vegastack-design/commit/709cf549345eaf26ee2683b492188f2a668e6bb6)]:
  - @vegastack/design-tokens@0.28.1
  - @vegastack/design@0.28.1

## 0.123.4

### Patch Changes

- [#1057](https://github.com/vegastack/vegastack-design/pull/1057) [`b92c45e`](https://github.com/vegastack/vegastack-design/commit/b92c45ec70b7ebce7948404e6e54508a68379184) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `run-timeline`: a step that is running, waiting or failed never folds away, in a long run of tool steps, past the row budget or inside a subagent; the fold splits around it. `board`: lane counts (header, phone lane strip, the lane's spoken name) move with an optimistic move and snap back with a rejection, instead of staying stale until the host confirms. `searchable-select` (and `ListFacet`): with no search field, a reopened list shows every option after another pick; the hidden query no longer keeps the first selection's label.

## 0.123.3

### Patch Changes

- [#1056](https://github.com/vegastack/vegastack-design/pull/1056) [`5e1df54`](https://github.com/vegastack/vegastack-design/commit/5e1df545191ad3b22d7d64b35b992602e1f692cb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Side panel and top bar tidy. The top bar's and the peek header's controls read one size — 14px labels and 16px icons — so Share, Watch and ☆ match ⋯, ▥ and the breadcrumb. `SpaceChip variant="ghost"` is a space as a property value: the value's ink and size, the ghost Record Chip's capsule and hang, its ▾ only on hover, and `href` for a read-only link; `SpacePicker placement="property"` uses it (dashed while empty) and `onClear` offers "No space". In a panel `PropertyList`, an editable value with nothing in it is the dashed empty capsule (`EditableCell` marks it `data-empty`), and so is an empty `AgentSlot`, whose hover is a capsule too. `RecordPanelItem` takes an `action` that replaces its detail on hover or focus instead of reserving a column. A `FileCard` row shows its source just before the name and its actions take no room until hover where the row has a tab stop before them. `ContextPanel variant="panel"` rows read 14px like every panel row, their count the muted detail. A toast's content pads 12px again (staging's height).

## 0.123.2

### Patch Changes

- Updated dependencies [[`8ef7303`](https://github.com/vegastack/vegastack-design/commit/8ef73039d967d6c05f9a90dab012b5af0cb74669)]:
  - @vegastack/design-tokens@0.28.0
  - @vegastack/design@0.28.0

## 0.123.1

### Patch Changes

- [#1054](https://github.com/vegastack/vegastack-design/pull/1054) [`3a943cc`](https://github.com/vegastack/vegastack-design/commit/3a943cc0f1055f2e577a26c4f5397357593bd781) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `ListToolbar`'s row is one height again: its `primary` and `state` slots hold the button they are given to the row's height (32px; 28px with `size="compact"`), so the primary stands as tall as the search field and the icon tools. The primary is documented as a default `<Button>` (it was `size="sm"`, 28px, four pixels short of everything beside it); `size="sm"` only in a compact toolbar. The filter row stays the 28px tier at every width.

## 0.123.0

### Minor Changes

- [#1053](https://github.com/vegastack/vegastack-design/pull/1053) [`3591b7d`](https://github.com/vegastack/vegastack-design/commit/3591b7de44405bb6f04c991d5f9195ada30887c9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RunTimeline**, **RoutineRow**, **DelegateRow**, **CoverageBanner**. `RunTimeline` shows an agent run's steps in the chat work log's anatomy, adding only what a run page needs: per-step cost, the permission decision with "Why?", Undo, "Delivery unknown · checking before any retry", nested subagent steps, one live bolt for the whole run and folding of long tool runs ("38 more steps"). `RoutineRow` is one routine: name, schedule, next runs, owner, destination, last run, Run now and a ⋯ with Skip next and Pause or Resume. `DelegateRow` is one delegate in `MemberList`'s 36px row anatomy, with what and when, a note, the state and Edit or End. `CoverageBanner` says who covers, as a quiet strip with one action or a muted line under a name.

## 0.122.0

### Minor Changes

- [#1052](https://github.com/vegastack/vegastack-design/pull/1052) [`143c469`](https://github.com/vegastack/vegastack-design/commit/143c46949c02327ff683cc52ac1d778e4314c2fd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **ForYouCard**, **DigestGroup**, **RequestStatusChip**. `ForYouCard` is one thing waiting on a person in For you, laid out for the 26rem Inbox panel and the phone: the verb (Answer, Approve, Review, Fix, Suggest), who asks, the deciding facts, what happens if nobody answers, the source's body (`question_form` renders `AgentQuestionForm`, other kinds go through `renderBody`) and its options in server order with K-FY's kinds — the preferred `primary` drawn secondary, never filled; `sending`, `submit_failed`, `stale`, `withdrawn` (with `access_lost` showing nothing of the source) and the settled outcomes. `DigestGroup` is one composed digest group: title, count, urgent mark, header extra, one group action, the caller's rows and a controlled "Show N more" footer. `RequestStatusChip` shows a request's lifecycle state (Draft · Open · In progress · Awaiting approval · Approved · Declined · Completed · Cancelled) with a tone fixed by state and words the table may rename.

- [#1052](https://github.com/vegastack/vegastack-design/pull/1052) [`143c469`](https://github.com/vegastack/vegastack-design/commit/143c46949c02327ff683cc52ac1d778e4314c2fd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AgentQuestionForm** — `actionVariant="secondary"` draws Send, Next and Submit as secondary, for a host card that holds no filled primary (ForYouCard uses it).

## 0.121.0

### Minor Changes

- [#1051](https://github.com/vegastack/vegastack-design/pull/1051) [`523ad55`](https://github.com/vegastack/vegastack-design/commit/523ad55cecdb0ba19c46fca30fd508ca942f63c3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **AskCard**, **ToolPermissionList**, **AgentDirectoryCard** — the agents' first parts. `AskCard` is the one card an agent uses to ask a person's OK, in a chat (`density="card"`) or inside a host card (`"inline"`): it draws only the server's choices, in its order and with their ids (`once` secondary, the rest outline, `never` in the destructive ink, past two Always choices one "Always…" menu), never a filled primary; a "Delete or send" action shows its preview before the buttons; a `bundle` answers each call on its own and offers "Answer all" only from the server's shared choices and never with a send in it; settled, it reads as one muted line with Undo. `ToolPermissionList` sets Allow, Auto-check, Ask or Block per class and per tool from each row's `answersAllowed`, with inherited answers muted, locks, an admin's lock toggle, the rules at this layer, search past 50 tools and "Show all" past 50 in a class. `AgentDirectoryCard` is one agent in the directory, drawn like the app's directory cards: its name the one link, status and verified mark, place, job, example asks, apps, maintainers and a secondary Chat, as a grid card or a list row. **StatusIcon** gains `planned` (the dashed ring in body ink) and `paused` (a ring with two bars) for plans such as an initiative.

## 0.120.0

### Minor Changes

- [#1050](https://github.com/vegastack/vegastack-design/pull/1050) [`a0acc5f`](https://github.com/vegastack/vegastack-design/commit/a0acc5f5fa8cee600bb994f9122d189332cc7fe0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **ShellAssistant** — two places instead of three (LAY-26). `AssistantPlace` is `"float" | "dock"`: `"popout"` is gone and the floating card takes its job, opening at the page area's corner, dragging by its header to anywhere in the window and resizing from its top-start corner (Alt and an arrow key still move it). `AssistantCardHeader` offers the one other place — docked, "Float over the page"; floating, "Dock beside the page" — and its `places` prop is removed: a host that moves the chat elsewhere (its own window, a phone's sheet) omits `onPlaceChange` and adds its own tool in `actions`. The ↙↗ "Float as a card" button is gone, so nothing in the header reads as minimise next to Open full chat.

## 0.119.0

### Minor Changes

- [#1049](https://github.com/vegastack/vegastack-design/pull/1049) [`328045d`](https://github.com/vegastack/vegastack-design/commit/328045d795bf36d89920d46a4b3d8b289b0d72a7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `CommandSearch` with `placement="bar"` opens on the global bar's search box itself: it measures the box (or the `anchor` you pass), so its field lands exactly on the box (same left edge, width and vertical centre) at every window size, and a box too narrow for results gets a wider palette centred on it. The field takes the box's pill shape, concentric with the palette's 20px corners, and the palette grows out of the box's shape and closes back into it (`duration-state` / `ease-enter`, `duration-state-exit` / `ease-exit`; reduced motion drops it). Before, it was centred on the window, so it opened 40–80px left of the box. `CommandInput` takes `shape="pill"` and `CommandDialog` passes a `style` to its surface.

  `CommandSearchInput`'s loading line is quiet: a 1px line in `muted-foreground` at 80% instead of a 2px `primary` one (3.6:1 on the field in light, 4.5:1 in dark), and it runs under the text only — inside the pill's corners and short of a trailing control such as the Ask chip.

## 0.118.0

### Minor Changes

- [#1047](https://github.com/vegastack/vegastack-design/pull/1047) [`9389129`](https://github.com/vegastack/vegastack-design/commit/93891291b9b5ee7257fb774a2b9a2fae4a96b232) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Side panel polish (Regent side panel and top bar polish A1, A3, A4, C3, C4, D, B4). `RecordPanelSection` puts the fold chevron after the title and count ("Files 4 ⌄"), pointing on while folded and down while open; same 32px trigger and actions. `RecordPanelProvider` takes `dockAt` (`69` · `74` · `75` · `95` rem, default `69`, new `RecordPanelDock` type): the record width from which the panel docks, set per page type so the main column keeps its measure; the panel writes it as `data-dock` and its container queries and measured mode both follow it (the default threshold moves from 68rem to 69rem). `Toggle` gains `variant="bare"` for a page bar's star or bell: no pressed fill, only the icon changes, with the hover layer kept (API-39 amended). `MembersStack` gains `variant="viewers"` — 22px faces overlapped by 8px, who is viewing now first with a 1.5px ring in their hue, three then "+N", a popover grouped "Viewing now" and "Viewed" (new `viewedAt` on `MembersStackPerson`, `groupLabels`) ending in `footer`. `FileCard` gains `variant="row"` — a 44px borderless panel row with a 20px icon or thumbnail, the name, one muted meta line, an optional `source` icon with its tooltip and actions on hover or focus (always on touch), in its own `<li>` for a `RecordPanelList`. `ContextPanel` gains `variant="panel"` — one line "9% · 37.5k / 400k" (the summary note in its tooltip), the bar and compact rows (swatch · label · tokens, the share in a tooltip, Free muted last), with no title or button.

## 0.117.0

### Minor Changes

- [#1045](https://github.com/vegastack/vegastack-design/pull/1045) [`17acb08`](https://github.com/vegastack/vegastack-design/commit/17acb0842e4b2ea3cf1e946a2b7201ccd967fe43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Corners: the shape says what the thing is (BRD-12, round 2), and one scrollbar everywhere (BRD-SCR). Tokens and states are pills (chips, badges, reactions, filter chips, quick-filter toggles); the app frame and anything floating are capsules — `GlobalBar` now carries `capsule-scope`, and its search is a capsule whose search and Ask fills sit 3px in on every side; actions and inputs in the page are rounded rectangles. `--corner-control` and `--corner-icon` move from 8px to 10px (the same corner as a row), `--corner-segment` from 6px to 8px, and the 24px compact tier (Button `xs`, `icon-xs`, inline cell editors) takes `rounded-segment`; touch keeps `segment` at 6px. Table rows (`row-fill`: Table, DataList, DataGrid) fill as a square band, edge to edge and hairline to hairline, instead of an inset rounded shape. New `shape="rect" | "pill"` on `Button`, `Input`, `InputGroup` (`pill` → `rounded-capsule capsule-scope`) and `ToggleGroup` (quick filters that read as chips), for one shape per row. The filter row is one chip tier: every facet, chip, + Filter and Clear is a 28px pill with 12px medium text (new `FILTER_ROW_ACTION` export from `add-filter-menu`); filter chips no longer follow the toolbar's 32px height. Scrolling: `base.css` gives every scroller one thin scrollbar (`--scrollbar-thumb`, `--scrollbar-thumb-hover`); `ScrollArea`'s bar is an overlay and it gains `viewportClassName`, `viewportRender` and `viewportProps`; `ShellColumn` scrolls in a `ScrollArea`; `shell-content` and RecordLayout's main are positioned, ending the task page's double scroll; `Board height="fill"` measures its page's real scroll area and `fillOffset` defaults to `0px`. design-lint gains `scroller-positioned`. New page [Foundations › Scrolling](/docs/foundations/scrolling); [Foundations › Radius](/docs/foundations/radius) leads with "Choosing a shape".

### Patch Changes

- Updated dependencies [[`17acb08`](https://github.com/vegastack/vegastack-design/commit/17acb0842e4b2ea3cf1e946a2b7201ccd967fe43)]:
  - @vegastack/design-tokens@0.27.0
  - @vegastack/design@0.27.0

## 0.116.4

### Patch Changes

- [#1044](https://github.com/vegastack/vegastack-design/pull/1044) [`5f2b6f4`](https://github.com/vegastack/vegastack-design/commit/5f2b6f4affb52a5047d1c77f1adda9e1d459bfbb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Desktop app title row (LAY-24): with `data-desktop-titlebar` on `<html>`, a left, right or top `Sheet`, a side or top `Drawer` and the file viewer start below the window's title row (`--shell-globalbar-height`), so they never sit under the macOS traffic lights or the Windows caption buttons. Backdrops still cover the whole window; browsers are unchanged.

## 0.116.3

### Patch Changes

- [#1043](https://github.com/vegastack/vegastack-design/pull/1043) [`b0e5a6b`](https://github.com/vegastack/vegastack-design/commit/b0e5a6bffe9c7080e1dd1b1b1890890675499e5d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Version Compare: takes `headingHidden` and passes it to its `VersionList`, so a host that already titles the history (a side panel section called "Versions") keeps the list's heading for assistive technology only instead of showing it twice.

## 0.116.2

### Patch Changes

- [#1042](https://github.com/vegastack/vegastack-design/pull/1042) [`3d592a0`](https://github.com/vegastack/vegastack-design/commit/3d592a086c8e6f1e7abf25775d78e23595f5a234) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Version Compare: it goes side by side from its own width, not the window's, so in a 320px side panel on a wide window the list comes first and a picked version pushes in, as on a phone, instead of squeezing the preview and the list into two narrow columns.

## 0.116.1

### Patch Changes

- [#1041](https://github.com/vegastack/vegastack-design/pull/1041) [`d11a67b`](https://github.com/vegastack/vegastack-design/commit/d11a67bfcf52fd8fb458020364d6ffdb0f7b7c85) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Shell: on a phone the module column's sheet paints `--shell-column`, the step it has in the frame, instead of the plain `--sidebar` (0.205 in dark), so the phone follows the frame's steps too (LAY-26). Light is unchanged. The LAY-26 register row now says the record side panel shares the page's ground with a hairline (COL-26, #1039).

## 0.116.0

### Minor Changes

- [#1039](https://github.com/vegastack/vegastack-design/pull/1039) [`e491484`](https://github.com/vegastack/vegastack-design/commit/e491484ff88e4fa40831fc741b9013971dffb7ef) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Shell, Peek and Record Layout: the top bar ends in a hairline (`border-b`), so the record side panel's divider meets it instead of being cut across, and its controls sit 4px apart (an empty slot, or one holding only an empty portal target, now takes no room or gap) (8px either side of the ▥ divider; the phone's Help and avatar keep 8px), the same rhythm as `PeekActions` and the assistant's header. `RecordPanel` now paints the page's own ground (`bg-background`) behind its start-edge hairline, and its phone sheet the same ground (COL-26, revised). **Breaking:** the `--panel` token (`bg-panel`) is removed, with no alias: use `bg-background`.

### Patch Changes

- Updated dependencies [[`e491484`](https://github.com/vegastack/vegastack-design/commit/e491484ff88e4fa40831fc741b9013971dffb7ef)]:
  - @vegastack/design-tokens@0.26.0
  - @vegastack/design@0.26.0

## 0.115.0

### Minor Changes

- [#1038](https://github.com/vegastack/vegastack-design/pull/1038) [`1a7f046`](https://github.com/vegastack/vegastack-design/commit/1a7f046aa915cb7099e8db678a3bc6be32c9829b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Corners: capsule or rounded rectangle (BRD-12, amended). Controls in the page are now rounded rectangles: `--corner-control` and `--corner-icon` are 8px, so Button at every size, icon buttons, Input, Select, InputGroup, search fields, Toggle, ToggleGroup, TabsList and Menubar read as one family with rows and cards. Two new roles: `rounded-segment` (6px, a control inside a control — tab triggers, Menubar items, buttons inside a field, kept concentric with a 2px inset) and `rounded-capsule` (only what floats or stands alone — `ActionBar`, the sticky audio bar, block, image and PDF hover toolbars, floating editor and markdown toolbars, controls over video — and the buttons inside them, which are circles). A new `capsule-scope` utility re-points the control roles to the capsule for everything inside a floating bar, so composed buttons, tooltip and menu triggers become circles; the chat composer takes it too (24px card, controls 7px in: 24 − 7 = 17, round on 32px). A floating panel that wraps or holds a form stays a card. Calendar days, colour swatches, chip and combobox remove buttons, the split chip's icon segment, carousel and file-viewer arrows, scroll-to-latest and floating document buttons are circles or capsules; clear buttons inside fields are `rounded-segment`. `cn()` merges the new roles. design-lint gains `floating-capsule`: a `fixed`, `sticky` or shadowed `absolute` part can't wear `rounded-control` or `rounded-icon`. Foundations › Radius gains "Capsule or rounded rectangle". Concentric to the pixel, counted from the outer edge (border plus padding): bordered menus, Select and Combobox lists, the menubar and navigation menus go from `p-1.5` to `p-1.25` (16 − 1 − 5 = 10, the `item` row); the command palette's rows and search box are `rounded-item` at a 10px inset (20 − 10); the Dialog's close is a circle (24 − 9 = 15 on 28px). `@vegastack/design-tokens` exports `corners.json` (pointer and touch tables) and `corners.dart` (`DesignCorners`, for the Flutter app) from one source, `tokens/corner-platforms.json`. Foundations › Radius gains "The arithmetic" and "One source on every platform".

### Patch Changes

- Updated dependencies [[`1a7f046`](https://github.com/vegastack/vegastack-design/commit/1a7f046aa915cb7099e8db678a3bc6be32c9829b)]:
  - @vegastack/design-tokens@0.25.0
  - @vegastack/design@0.25.0

## 0.114.3

### Patch Changes

- [#1040](https://github.com/vegastack/vegastack-design/pull/1040) [`3f6b4ac`](https://github.com/vegastack/vegastack-design/commit/3f6b4ac8e5df4e6d43d0086725c685da9e4cb930) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Record Layout: on a phone the side panel's bottom sheet paints `--panel`, the side surface it has where it docks, instead of the popover lift (LAY-26, COL-26).

## 0.114.2

### Patch Changes

- Updated dependencies [[`9059856`](https://github.com/vegastack/vegastack-design/commit/9059856f500c78f7138ed5b79fc632fd3c1cf55f)]:
  - @vegastack/design-tokens@0.24.2

## 0.114.1

### Patch Changes

- Updated dependencies [[`3ca59b6`](https://github.com/vegastack/vegastack-design/commit/3ca59b6f8cd31fba83c4b1492812ba2ba38f5f8b)]:
  - @vegastack/design-tokens@0.24.1

## 0.114.0

### Minor Changes

- [#1034](https://github.com/vegastack/vegastack-design/pull/1034) [`2ebda20`](https://github.com/vegastack/vegastack-design/commit/2ebda20c4260a9bfb4c1272f3450064f282bfeac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Shell: the rounded-card frame (LAY-26). From 40rem the global bar and the rail sit on the window's canvas and the column and the page share one rounded card, inset 8px from the window's end and bottom; new tokens `--shell-canvas`, `--shell-card`, `--shell-column`, `--shell-card-inset`, `--shell-card-radius` and `--shell-assistant-width`. `Shell` takes an `assistant`: an `AssistantCard` with `place="dock"` is a second card beside the page. `AssistantCard` gains `place` (`float`, `dock`, `popout`: a window the person drags by its header) and `AssistantCardHeader` offers the other places (`place`, `onPlaceChange`, `places`). The rail's two ends are new: `RailTop` and `RailTile` (the workspace's logo tile; `shape="avatar"` for the person's avatar under Settings). `GlobalBarSearch` gains `ask`, one search-or-ask box with an `Ask {name}` chip (⌘J); `GlobalBarHelp` is "? Help" with the brand-blue dot; `CommandSearch` gains `placement="bar"` and `CommandSearchInput` a `trailing` control. **Breaking:** `GlobalBarAsk` is removed, with no compatibility export: the box's Ask chip replaces it.

### Patch Changes

- Updated dependencies [[`2ebda20`](https://github.com/vegastack/vegastack-design/commit/2ebda20c4260a9bfb4c1272f3450064f282bfeac)]:
  - @vegastack/design-tokens@0.24.0
  - @vegastack/design@0.24.0

## 0.113.0

### Minor Changes

- [#1033](https://github.com/vegastack/vegastack-design/pull/1033) [`2eb58f6`](https://github.com/vegastack/vegastack-design/commit/2eb58f61bc97fc42eb62441486fdf1ea16514b98) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Shell and Breadcrumb Cascade: the phone header, option A. At the top of a module the phone's top bar starts with one button, the workspace's 28px logo, the module's name and ⌄ (`ShellColumnSwitch`, logo as `media`), which opens the module's column as a sheet and replaces the lone ⌄ beside the title. On an inner page `BreadcrumbTrail compact` is now one link back, `‹ <parent>` to the nearest earlier step with an `href`, its name always shown (36px, 44px+ on touch), named "Back to <parent>" (`backLabel`). The new `ShellTopBarAccount` slot ends a phone's bar with Help and the avatar and takes no room above a phone. **Breaking:** `ShellColumnSwitch` takes `media` and its children instead of `label`; `ShellTopBarTitle` no longer renders it, and its `switchLabel` prop is gone; `BreadcrumbTrail`'s compact path menu and its `compactLabel` prop are removed, with no compatibility exports.

## 0.112.0

### Minor Changes

- [#1032](https://github.com/vegastack/vegastack-design/pull/1032) [`4a223a9`](https://github.com/vegastack/vegastack-design/commit/4a223a9be01b027bd0dea6c9081c469bd8178e38) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 A page title is 26/600 (TYP-21). `@vegastack/design-tokens` adds the one named type step, `--text-page-title` (26px, 32px leading, −0.04em), read as `text-page-title`; `PageHeader`'s title wears it with `font-semibold` in place of `text-2xl`. `cn` teaches tailwind-merge the name as a font size, so `cn("text-page-title", "text-foreground")` keeps both. Every other size stays stock.

### Patch Changes

- Updated dependencies [[`4a223a9`](https://github.com/vegastack/vegastack-design/commit/4a223a9be01b027bd0dea6c9081c469bd8178e38)]:
  - @vegastack/design-tokens@0.23.0
  - @vegastack/design@0.23.0

## 0.111.1

### Patch Changes

- [#1031](https://github.com/vegastack/vegastack-design/pull/1031) [`8ab5d6a`](https://github.com/vegastack/vegastack-design/commit/8ab5d6a4b11b97277634ed94a89fbd8ae3ef9ca4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Record Layout: `useRecordPanel().reveal` asked before the record is measured (a `#comment-` link on load) waits for the panel's mode, so on a record too narrow to dock it opens floating instead of a docked panel that never shows.

- Updated dependencies [[`8ab5d6a`](https://github.com/vegastack/vegastack-design/commit/8ab5d6a4b11b97277634ed94a89fbd8ae3ef9ca4)]:
  - @vegastack/design-tokens@0.22.1

## 0.111.0

### Minor Changes

- [#1030](https://github.com/vegastack/vegastack-design/pull/1030) [`46877c8`](https://github.com/vegastack/vegastack-design/commit/46877c803a7ef1578c58dbb2e8172cf9b8e81863) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Record Layout: one side panel of stacked sections replaces the strip of icons (record side panel R1–R5). `RecordPanelProvider`, `RecordPanel`, `RecordPanelSection`, `RecordPanelAction`, `RecordPanelList`, `RecordPanelItem`, `RecordPanelEmpty`, `RecordPanelToggle` (▥, ⌘.) and `RecordPanelTrigger` (the phone's Details button) are new. The panel is 320px, flush to the page's right edge, docked from 1088px (68rem) of record width and open as the person last left it, floating over the page below that, and a bottom sheet on a phone. `RecordLayout` now fills the shell page edge to edge and `RecordLayoutMain` pads and scrolls itself. **Breaking:** `RecordLayoutSide`, `RecordLayoutStrip`, `RecordLayoutStripItem`, `RecordLayoutStripSlot`, `RecordLayoutPanel` and the `RECORD_PANEL_*` width constants are removed, with no compatibility exports (the panel no longer resizes). `PropertyList` gains `variant="panel"` (a 92px key, 30px rows), `ShellTopBarPanel` holds ▥ after ⋯, and the new `--panel` token (`bg-panel`, COL-26) is the panel's surface.

### Patch Changes

- Updated dependencies [[`46877c8`](https://github.com/vegastack/vegastack-design/commit/46877c803a7ef1578c58dbb2e8172cf9b8e81863)]:
  - @vegastack/design-tokens@0.22.0
  - @vegastack/design@0.22.0

## 0.110.1

### Patch Changes

- [#1029](https://github.com/vegastack/vegastack-design/pull/1029) [`b8555f2`](https://github.com/vegastack/vegastack-design/commit/b8555f2dadfa2a3fe90bfc7f1d73a2fb83f75271) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 Docs: the 0.110.0 changelog entry wrote its placeholders as tags, which stopped the docs site building; they are code now, and the docs (with the Members Stack page) deploy again.

## 0.110.0

### Minor Changes

- [#1028](https://github.com/vegastack/vegastack-design/pull/1028) [`e52d551`](https://github.com/vegastack/vegastack-design/commit/e52d551fbca97ed056f74d9c6917891d931e5c7c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 UI ground rules (P1, P1a, P3, M1–M5): the page bar and the members stack. **Breaking:** the top bar's end holds five slots in one fixed order — `ShellTopBarMembers` · `ShellTopBarShare` · `ShellTopBarWatch` · `ShellTopBarFavorite` · `ShellTopBarMore` — and nothing else: `ShellTopBarTools` and `ShellTopBarPrimary` are removed, `ShellTopBarPresence` is now `ShellTopBarMembers`, and the new `ShellTopBarWatch` puts the Watch bell beside ☆. Every bar control is ghost and 28px (Share is a ghost button with its icon and label; the Watch and ☆ toggles share one 28px circle), and ⋯ is documented as rendering only with two or more actions. A list's primary button moves to `ListToolbar`'s new `primary` slot, the row's last control after the tools, measured with the rest so the row never wraps. New `MembersStack` replaces `AvatarStack` (removed from `person-hover-card`): 24px faces overlapped by 6px with a 2px surface ring, at most three, then a "+N" pill of the same 24px height (11px semibold tabular, capped at "99+"); people active now first with a green dot, the viewer never first unless alone (`orderMembers`); "Only you", "Everyone in `space`" and "`team` · `count`" forms; names in a tooltip (ten, then "and N more"), one members popover with a host `footer`, and `count` for a list row's Members cell ("23 members", 8px on).

## 0.109.4

### Patch Changes

- [#1027](https://github.com/vegastack/vegastack-design/pull/1027) [`b096988`](https://github.com/vegastack/vegastack-design/commit/b0969887d889bb372ec86a27479a3e64a71db496) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 NavTree: two levels at most. A child row is text only (its `icon` is no longer drawn), a third level warns in development, and a count over 99 shows "99+".

## 0.109.3

### Patch Changes

- [#1026](https://github.com/vegastack/vegastack-design/pull/1026) [`6f7cea7`](https://github.com/vegastack/vegastack-design/commit/6f7cea71725eb7035a59d272fb7e3752f6d5774e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Command rows no longer keep an empty 24px slot at their end for a checkmark they never show. The slot is now opt-in: a checkable list passes `data-checked` (`"true"` or `"false"`) on its rows, as `PeoplePicker` does, so its checks still line up. A plain row's trailing text, such as the search palette's type and id, now reaches the row's end.

## 0.109.2

### Patch Changes

- [#1025](https://github.com/vegastack/vegastack-design/pull/1025) [`4595cad`](https://github.com/vegastack/vegastack-design/commit/4595cadcbae45a40711952d82785472d4d0bdf9d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 NavTree: children keep their small 12px indent under a parent but no longer hang from thread lines, so Settings, Spaces and Home's column read quieter.

## 0.109.1

### Patch Changes

- [#1024](https://github.com/vegastack/vegastack-design/pull/1024) [`a144404`](https://github.com/vegastack/vegastack-design/commit/a14440463256671cda5a014d7d40dcb6fb8a0c11) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Phone sheets: closing a peek sheet no longer sends focus to the list's search field when iOS Safari had focused the page's `<main>` on the tap (no keyboard pops up), and the shell's column sheet follows a downward drag and closes past a short distance or on a flick, without scrolling the page behind or starting Safari's pull-to-refresh. The assistant's card now stacks above a side peek instead of opening hidden behind it.

## 0.109.0

### Minor Changes

- [#1023](https://github.com/vegastack/vegastack-design/pull/1023) [`9aaf794`](https://github.com/vegastack/vegastack-design/commit/9aaf7941c1a97659de9d756855c8cde7fe21a433) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 `DataList`'s `rowOpenGestures` is removed, with `RowOpenDetails`' `background` and `keep`: they served the retired panel tabs (a ⌘/Ctrl or middle click opened a background tab, a double-click kept a preview tab). With layout v2 a row opens in a peek on a plain click, and ⌘/Ctrl, Shift, Alt and middle clicks are the row link's own, opening the record's page in a new tab or window (D6).

## 0.108.0

### Minor Changes

- [#1022](https://github.com/vegastack/vegastack-design/pull/1022) [`a9a01a0`](https://github.com/vegastack/vegastack-design/commit/a9a01a06cda7571cfe505f6e07cee9070acd3bf1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `DocumentLayout`'s text column is a fixed 720px (45rem) reading width at every tier, the same as a prose page or a settings form (`ShellPage size="prose"`/`"form"`), centred in the room the layout has (operator, 17-11-2026: "Fix at 720 px"). It was fluid between 36rem and 64rem by tier. The text sits centred in the room the comment margin leaves (opening comments slides it to the start by half the margin, instead of holding it in place), and inside a record page whose side panel docks the layout narrows and the text re-centres the same way; the contents rail keeps its fixed gap in the start gutter. `measure="wide"` is unchanged.

## 0.107.0

### Minor Changes

- [#1019](https://github.com/vegastack/vegastack-design/pull/1019) [`058d416`](https://github.com/vegastack/vegastack-design/commit/058d4164dd16a69418af4358f95476c3784a4d5d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 Shell Panel and Panel Tabs are removed (layout v2, D11): `ShellPanel` and its parts (`ShellPanelHeader`, `ShellPanelTabs`, `ShellPanelTab`, `ShellPanelTabMenu`, `ShellPanelOverflow` with Recently closed, `ShellPanelClose`, `ShellPanelBody`, `ShellPanelView`, `ShellPanelSkeleton`, `ShellPanelEmpty`, `usePanelTabs`) and the `panel-tabs` lib (the tab reducer, preview tabs, the cap, auto-close, Recently closed, the saved tabs and the `?panel=` codec), with their docs page, previews and tests. A record opens in `Peek` from a list, or on its page, where `RecordLayout`'s side panel holds the reference material. Record Aside and Document Layout now point at the record page's side panel. `AssistantPill` is removed too (the global bar's Ask opens the card now), and `AssistantCardHeader` loses `onMoveToPanel` and `moveToPanelLabel` (there is no panel tab to move a chat into). The shell's own panel goes with them: `Shell` loses `panel`, `panelOpen`, `panelWidth` and `pageMin` (and `data-panel`, `data-page-min`, `data-panel-mode`, `data-panel-anim`), `ShellPanelToggle` and `requestShellPanelOpen` are removed, `useShellLayout()` reports `tier` and `column` only, `ShellStateScript` reads the `vs_shell_col` cookie alone, and `@/lib/shell-layout` drops `SHELL_PAGE_MIN`, `ShellPageMin`, `ShellPanelMode`, `clampPanelWidth`, the panel sizes and cookie, and the panel branch of `resolveShellLayout`; `parseShellCookie(value)` takes the column cookie's value only. The `--shell-panel-width` tokens (`-min`, `-max`) are deleted. `shell-01` opens a task in a `Peek`.

- [#1019](https://github.com/vegastack/vegastack-design/pull/1019) [`058d416`](https://github.com/vegastack/vegastack-design/commit/058d4164dd16a69418af4358f95476c3784a4d5d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `PeekSheet` and `Peek` take `finalFocus`, Base UI's drawer option for where focus goes when the phone sheet closes. `Peek`'s sheet now hands focus back to the row that opened it, or leaves it where it is, and never returns it to a text field such as the page's search box, which raised a phone's keyboard on close.

### Patch Changes

- Updated dependencies [[`058d416`](https://github.com/vegastack/vegastack-design/commit/058d4164dd16a69418af4358f95476c3784a4d5d)]:
  - @vegastack/design-tokens@0.21.0
  - @vegastack/design@0.21.0

## 0.106.2

### Patch Changes

- [#1020](https://github.com/vegastack/vegastack-design/pull/1020) [`b72b514`](https://github.com/vegastack/vegastack-design/commit/b72b5147a41deb10adeee56780a5fe52bf49f19f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AgentCard** and **AgentHoverCard**: the lanyard `badges` doc comment's example now reads ("Beta"). Nothing else changes.

## 0.106.1

### Patch Changes

- [#1021](https://github.com/vegastack/vegastack-design/pull/1021) [`e187f88`](https://github.com/vegastack/vegastack-design/commit/e187f883933602eff6cf3fccafcf856a5e570fda) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **A column that slid over the page closes when you pick a place in it, again** (`shell`): the controller still looked for the retired column item, so a `NavTreeItem` that is a button (not a link) left the column open. A parent that folds open keeps it open.

## 0.106.0

### Minor Changes

- [#1018](https://github.com/vegastack/vegastack-design/pull/1018) [`84f44f4`](https://github.com/vegastack/vegastack-design/commit/84f44f488e2b9b8a724ed5655664fca6c4940e74) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Layout v2's frame parts** (Regent Layout v2, D1, D2, D9): [`GlobalBar`](/docs/components/global-bar), the 44px bar across the top of every page (column toggle, back and forward, workspace · search with ⌘K · Ask with ⌘J, Help, account), which is also the desktop app's draggable title row and is hidden on phones; [`Rail`](/docs/components/rail), the module rail with a bottom group and `RailBadge`, a compact 14px count of 10px tabular numerals that bites only the icon's corner (TYP-18's one exception, operator 17-11-2026); and [`NavTree`](/docs/components/nav-tree), a column's navigation with titled sections, items level with their title, children one 12px step in and threaded to their parent like the Inbox's events, counts, a fold control at a parent's end, arrow keys and a 44px touch size. New token `--shell-globalbar-height` (2.75rem).

- [#1018](https://github.com/vegastack/vegastack-design/pull/1018) [`84f44f4`](https://github.com/vegastack/vegastack-design/commit/84f44f488e2b9b8a724ed5655664fca6c4940e74) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Removed with no aliases** (Layout v2): `ShellRail`, `ShellRailItem`, `ShellRailMore` (the rail's More menu), `ShellRailFooter`, `ShellRailIcon` and the shell's `lazyAnimatedIcon` (use `Rail`, `RailItem`, `RailBottom` and `lazyAnimatedIcon` from `rail`); `ShellColumnSection`, `ShellColumnItem` and `ShellColumnTree` (use `NavTree`, `NavTreeSection` and `NavTreeItem`); `ShellTitleBarControls` and `ShellHistory` (use `ShellColumnToggle` and `GlobalBarHistory`); `ShellTopBarActions` (Share goes in `ShellTopBarShare`). The `shell-rail-head`, `shell-column-head` and `shell-topbar-lead` slots are gone.

- [#1018](https://github.com/vegastack/vegastack-design/pull/1018) [`84f44f4`](https://github.com/vegastack/vegastack-design/commit/84f44f488e2b9b8a724ed5655664fca6c4940e74) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ **`Shell` is the Layout v2 frame**: `globalBar` on top, then the rail, the column and the page. `railHeader`, `columnHead` and `titleBarControls` are removed; the column toggle is `ShellColumnToggle` (hidden on a screen with no column) in the global bar, and the desktop title row (LAY-24) is the global bar's alone. `ShellColumnHeader` is the column's 48px title row, level with the page's top bar. The page's top bar keeps one order, the title then presence · tools · primary · Share · ☆ · ⋯ (`ShellTopBarShare`, `ShellTopBarFavorite` and `ShellTopBarMore` are new; ⋯ is always last), and its tools, Share, ☆ and ⋯ share one 28px button shape. `HelpMenu` opens under the global bar's Help button (`side` `bottom`, `align` `end`), and `ShellBottomBarItem`'s count is `RailBadge`.

### Patch Changes

- Updated dependencies [[`84f44f4`](https://github.com/vegastack/vegastack-design/commit/84f44f488e2b9b8a724ed5655664fca6c4940e74)]:
  - @vegastack/design-tokens@0.20.0
  - @vegastack/design@0.20.0

## 0.105.0

### Minor Changes

- [#1017](https://github.com/vegastack/vegastack-design/pull/1017) [`b5b040a`](https://github.com/vegastack/vegastack-design/commit/b5b040af662e029b14531ef01a3fa0ce6a6eede4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Peek and the record page's side panel (layout v2). `Peek` shows one record over the right of the page area without leaving its list: a non-modal dialog named by the record's own title (`PeekTitle`), with a 48px `PeekHeader` holding `PeekNav` (↑ ↓ as a joined pair), `PeekPath`, and `PeekActions` (`PeekOpen` ⤢ as a real link, `PeekAction` for ☆ and ⋯, `PeekClose` ✕). It resizes from its start edge between 420px and 70% of the page area (`width`/`onWidthChange`, controlled so the app saves it), moves focus in without scrolling the list, returns it to the row on Escape or ✕, and F6 moves between the two; the slide-in plays only for a person's open. Under 640px it is `PeekSheet`, a bottom sheet on the system's drawer that rests at 55% and 92% of the screen, drags down to close, and never closes on a tap inside. `RecordLayout` gains `RecordLayoutSide`: a strip of icon buttons on the right edge (`RecordLayoutStrip`, `RecordLayoutStripItem` with a tooltip and a count) that opens one `RecordLayoutPanel` at a time — resizable, with a title and a close button, controlled by `panel`/`defaultPanel`/`onPanelChange` so the app applies per-type defaults and remembers them. From 1200px of record width the panel docks and the reading-width content re-centres in the room left; below that it floats over the main column; on a phone the strip becomes a row under the header (`RecordLayoutStripSlot`) and each panel a `PeekSheet`.

## 0.104.0

### Minor Changes

- [#1015](https://github.com/vegastack/vegastack-design/pull/1015) [`6969d0b`](https://github.com/vegastack/vegastack-design/commit/6969d0b175bfbd6f492a65c4ba5ab015d66b7b55) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Phone list rows: Inbox rows keep the page's edge and the title's width; lists drop the header and checkboxes until a long press** (`inbox`, `data-list`). On an Inbox page (`layout="page"`) the page's gutter is the rows' inset, so avatars, day labels and the page share one edge and the hover fill is an inset `rounded-item` shape, never a second gutter (`InboxSkeleton` takes `layout` for a loading state outside the Inbox). On a touch screen a long press opens a row's ⋯ menu; with the new `readInMenu` (the menu carries Mark read / Mark unread) the row shows only the unread dot and the time. A `DataList` on a phone (touch, under 30rem) visually hides its column header (unless it is the only sort control) and checkboxes, which stay reachable by screen readers and keyboards; a long press selects a row, and while anything is selected the header and checkboxes return and a tap toggles a row.

## 0.103.1

### Patch Changes

- [#1016](https://github.com/vegastack/vegastack-design/pull/1016) [`e2c800c`](https://github.com/vegastack/vegastack-design/commit/e2c800ccb9f96dc51378fdd0f20d7a30c024922d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **The docs site deploys again**: an angle-bracketed placeholder in the 0.103.0 changelog entry read as an MDX tag and broke the changelog page's build; it now names an example. No component changes.

## 0.103.0

### Minor Changes

- [#1014](https://github.com/vegastack/vegastack-design/pull/1014) [`732af62`](https://github.com/vegastack/vegastack-design/commit/732af623fe10cd292576cb9472a9825533de8df5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Deprecated props are removed**, with no compatibility aliases (shell layout L22): `RelativeTime`'s `unitStyle` (use `format`), `ActivityEvent`'s and `CommentData`'s `agent` (give the actor or author `kind: "agent"`), `PickerPanel`'s `searchAction`, `SortableList`'s `menuItems` (use `getItemActions`), a board column's `collapsed` (use `defaultCollapsed`), `FilterChip`'s `anyLabel`, `RecordListMore`'s and `LoadMore`'s ignored `label`, `SpacePickerItem`'s `secondary`, the `DataGridLoadMore` type (use `LoadMoreState`), `TranscriptSpeakers` (rename speakers in place), and `PageHeader`'s `favorite` with `FavoriteStar` and `PageHeaderFavorite`.

### Patch Changes

- [#1014](https://github.com/vegastack/vegastack-design/pull/1014) [`732af62`](https://github.com/vegastack/vegastack-design/commit/732af623fe10cd292576cb9472a9825533de8df5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **A rail item keeps the name you give it** (`shell`). `ShellRailItem` used to replace a caller's `aria-label` with its own; an explicit `aria-label` now wins (the account item reads "Asha Kumar, account"), and the label with its count or dot is the name only when none is given.

## 0.102.0

### Minor Changes

- [#1013](https://github.com/vegastack/vegastack-design/pull/1013) [`6b4b34e`](https://github.com/vegastack/vegastack-design/commit/6b4b34eae449e938d48c3ab17ca0aedc9f470d40) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **The shell panel's open motion plays only for a person's open** (`shell`). `ShellPanelToggle`'s click marks itself, and the new `requestShellPanelOpen(element)` marks an open the app makes on someone's behalf (a row, a link, ⌘.). The first paint and opens the app makes by itself — a restored tab, an automatic Details tab — dock at once, without moving the page.

## 0.101.0

### Minor Changes

- [#1012](https://github.com/vegastack/vegastack-design/pull/1012) [`2b463c1`](https://github.com/vegastack/vegastack-design/commit/2b463c1072a258af4ecce7297b77c49ccbef48d8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **The shell's last predecessors are removed**, with no compatibility aliases (shell layout L22). `sidebar` (upstream; now in `excluded.json`, its patch gone) and `page-layout`'s `RAIL_COLLAPSED_QUERY`; `notification-bell`'s bell and its `use-animation-replay` hook (`useAnimationReplay`, `useShakeOnInvalid`); `RecordLayoutRail`, `RecordDetailsSheet`, `useRecordLayoutWide` and `RecordLayout`'s `stack`, so a record page is one column and its details open in the shell panel; `DocumentLayoutAside` and `DocumentLayout`'s `aside`; `SheetContent`'s `beside`; `AudioPlayer`'s `--audio-player-inset-end`, which only cleared a rail. `NotificationDot` moves to its own item, `notification-dot`. `HelpMenu` no longer builds on the sidebar: its `trigger` is required and is the shell's rail item (`ShellRailItem`). No consuming app uses any removed part; a consumer deletes its copies of `sidebar`, `notification-bell` and `use-animation-replay` before `ds:pull`.

### Patch Changes

- Updated dependencies [[`2b463c1`](https://github.com/vegastack/vegastack-design/commit/2b463c1072a258af4ecce7297b77c49ccbef48d8)]:
  - @vegastack/design@0.19.1

## 0.100.0

### Minor Changes

- [#1011](https://github.com/vegastack/vegastack-design/pull/1011) [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **BreadcrumbDropTarget loads its drag code only when one mounts** (`breadcrumb-cascade`). The drop wiring (`useDragInto`) moved to `breadcrumb-drop-target.tsx`, loaded the first time a drop target renders, so a trail without one never ships it; until then, and in the server render, the crumb is the same link without the drop wiring. Import paths are unchanged.

- [#1011](https://github.com/vegastack/vegastack-design/pull/1011) [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **An Inbox row reads as one line when its meta repeats the title** (`inbox`). A `meta` the title already says is dropped, a one-line row is 52px with its text and time centred on the avatar, and with a pointer the read toggle and the menu take the time's place on hover instead of adding a second row.

- [#1011](https://github.com/vegastack/vegastack-design/pull/1011) [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **A text field's rest, hover and focus borders are three even steps in both themes** (FOC-14). New token `input-focus` carries the focus border that `border-ring/50` drew; `input` at rest is firmer in light (1.44:1, was 1.26:1, so the unchecked Switch track and ButtonGroup separators darken with it) and `input-hover` sits between: rest 1.44, hover 2.10, focus 3.26:1 on the page in light and 1.47, 2.10, 3.29:1 in dark. Focus holds 3:1 on every neutral surface, and `contrast-check` now gates the three steps in order. Input, Textarea, InputGroup, Combobox, InputOTP, Questionnaire, TextEdit and the composers use `border-input-focus`.

- [#1011](https://github.com/vegastack/vegastack-design/pull/1011) [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **The shell panel opens in 120 ms** (`shell`). New token `duration-panel` (120ms, on `ease-enter`'s ease-out curve) times the panel sliding in and the page making room; it closes on `duration-quick-exit` with `ease-exit`. Reduced motion still drops both.

- [#1011](https://github.com/vegastack/vegastack-design/pull/1011) [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Toasts and tooltip delays can sit in the layouts that use them** (`provider`). `VegaStackProvider` takes `toasts={false}` and `tooltips={false}` to leave them out of the root, and the new `VegaStackToasts` and `VegaStackTooltips` mount them lower — so a route group that never toasts mounts no toast viewport. The defaults are unchanged.

- [#1011](https://github.com/vegastack/vegastack-design/pull/1011) [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Shell clean-up — the parts the shell replaced, and items no app uses, are removed**, with no compatibility aliases (shell layout L22). Replaced by the shell: `app-shell` (every `AppShell*` part, `pageGutterClasses`) and its block `app-shell-01`, `record-peek` and its `use-record-peek-row` hook, `settings-layout` and `sidebar-menu-flyout`; `page-layout` drops `pageGutterOf`. Never used by a consuming app: `access-chip`, `animated-number`, `announcement-banner`, `country-select`, `region-select` and their `geo-data` lib, `field-type-link-step`, `formula-input`, `level-meter`, `rating-bars`, `timeline`, `upload-dialog` and the `use-optimistic-action` hook; `table` no longer ships the orphaned `table-scroll-region.tsx`. The blocks sit in `ShellPage` (and `notifications-01` in `Shell`), parts that read the old shell's slots (`page-header`, `audio-player`, `auto-save-input`, `upload-panel`) read the shell's, and `vegastack-design doctor` checks `ShellPage`. A consumer that still holds a copy of a removed item deletes it before `ds:pull`.

### Patch Changes

- Updated dependencies [[`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179), [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179), [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179)]:
  - @vegastack/design-tokens@0.19.0
  - @vegastack/design@0.19.0

## 0.99.0

### Minor Changes

- [#1010](https://github.com/vegastack/vegastack-design/pull/1010) [`0bd682e`](https://github.com/vegastack/vegastack-design/commit/0bd682e5318fd21aefbc68b9edf4faf9793551e9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `DataListSkeleton`, a DataList and its ListToolbar while they load, in the list's own geometry (table rows or grid cards), importing only `Table` and `Skeleton`, so a route's loading state never loads the list. `DataList` gains `rowOpenGestures`: a ⌘/Ctrl or middle click opens a row through `onRowOpen` with `background: true`, and a double-click calls it with `keep: true` (off by default; `RowOpenDetails` gains the two optional fields).

### Patch Changes

- [#1010](https://github.com/vegastack/vegastack-design/pull/1010) [`0bd682e`](https://github.com/vegastack/vegastack-design/commit/0bd682e5318fd21aefbc68b9edf4faf9793551e9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 The React Compiler now compiles `DataList` (its default `getRowId` and `dragItemsLabel` moved to module level), and `ListToolbar` measures on a size change only, not on every host render.

## 0.98.1

### Patch Changes

- Updated dependencies [[`9c73406`](https://github.com/vegastack/vegastack-design/commit/9c73406d2762bd808a771c8ea1aa719835b4a43a)]:
  - @vegastack/design@0.18.1

## 0.98.0

### Minor Changes

- [#1007](https://github.com/vegastack/vegastack-design/pull/1007) [`8b85ce1`](https://github.com/vegastack/vegastack-design/commit/8b85ce193501b0774bf67d2cd0ca670413c520cb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `Shell` on phones (L13): the page title opens the module's column as a sheet. `ShellTopBarTitle` renders the new `ShellColumnSwitch` after its `<h1>` (named by `switchLabel`), shown only on a phone with a column; its hit area spans the heading and it reports `aria-expanded`. On phones the title reads at 16px semibold and the column sheet's rows grow to 44px targets.

## 0.97.0

### Minor Changes

- [#1006](https://github.com/vegastack/vegastack-design/pull/1006) [`b389df4`](https://github.com/vegastack/vegastack-design/commit/b389df4b85b5c971f48fb9bdc4db576e0b94877f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `ShellRailItem` takes `animatedIcon` (L23): the static icon paints first, and the animated one — a DS animated icon wrapped in the new `lazyAnimatedIcon`, so its module and Motion load only after the browser is idle — takes its place at the same size and plays on hover and when the item becomes the current module. Reduced motion keeps it still. Additive. `ShellSection` (a region's own measure: `prose`, `default`, `full`, with `align`), `ShellBleed` (past the gutter to the page's edges) and `shellGutterClasses` (the shell's container-based `--page-gutter`) join the shell, so pages move off `AppShellSection` and `AppShellBleed`. The registry's `PageWidth` (`page-layout`) gains `form` (720px, centred), which `ShellPage` spaces wider and `AppShellPage` renders as `prose`.

## 0.96.1

### Patch Changes

- [#1003](https://github.com/vegastack/vegastack-design/pull/1003) [`b221eb0`](https://github.com/vegastack/vegastack-design/commit/b221eb0f8c7a9276c0d6038b6484e3e5cae5203e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `CommandLoading`'s search icon pulses with CSS instead of the animated icon, so `command` no longer depends on `icon-search` and an app's palette pulls in no `motion` runtime. The pulse stops under reduced motion.

## 0.96.0

### Minor Changes

- [#1001](https://github.com/vegastack/vegastack-design/pull/1001) [`1bfa3e5`](https://github.com/vegastack/vegastack-design/commit/1bfa3e52f16f9e3053aaefa78348422c94fc8630) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Shell Panel and Panel Tabs, the shell's one right-hand panel (OVL-27, API-45). `ShellPanel` fills the slot `Shell` gives it — beside the page, over it, or full screen and modal on a phone — with a 48px `ShellPanelHeader`, a start-edge separator that resizes it between 360 and 720px without a render per move, and the Escape rule (menus first, then an overlaying panel, never a docked one). `ShellPanelTabs` and `ShellPanelTab` are a manually activated tablist of real buttons: italic preview tabs, pinned icons, change dots, drag or ⌥⇧← → to reorder, a right-click or ⇧F10 menu (`ShellPanelTabMenu`), and `ShellPanelOverflow`, the ▾ with search and Recently closed. `ShellPanelView` keeps each tab's body alive under `<Activity>` behind `ShellPanelSkeleton`; `ShellPanelEmpty` is the empty panel. The new `panel-tabs` lib holds the rules as a pure reducer — tab references with canonical keys and a back-stack per tab, insert after the current tab, one preview tab, a soft cap of 10 with Undo that never closes a pinned or protected tab, auto-close, Recently closed — plus `serializePanelTabs` / `deserializePanelTabs` (`{ v: 1, … }`) and the `?panel=` codec; `usePanelTabs` binds it to React.

## 0.95.0

### Minor Changes

- [#1005](https://github.com/vegastack/vegastack-design/pull/1005) [`17e6402`](https://github.com/vegastack/vegastack-design/commit/17e64029f7bed0e70634a48babac0607ac09801e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `ShellRailItem` takes `dot` — a dot on the icon for something new with no count, its meaning read after the label — and `HelpMenu` takes `trigger`, your own element in place of the sidebar row (a `ShellRailItem` in the shell's rail). Without `trigger`, `HelpMenu` is unchanged.

## 0.94.0

### Minor Changes

- [#1004](https://github.com/vegastack/vegastack-design/pull/1004) [`b28d952`](https://github.com/vegastack/vegastack-design/commit/b28d952526d986e9ed8f661524249ea8b2854abf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AssistantCardHeader` takes `actions`: the chat's own tools (New chat, Chats) as `ToolGroupItem`s, placed before Move to panel, Open full chat and Close.

## 0.93.0

### Minor Changes

- [#998](https://github.com/vegastack/vegastack-design/pull/998) [`7ff61b5`](https://github.com/vegastack/vegastack-design/commit/7ff61b5b7948b687ab33bc64ece8eb2d90c75049) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `Shell` (LAY-22 to LAY-25): the frame every screen sits in — a 64px module rail with labels and counts, the module's resizable column, a 48px top bar whose slots keep one order (title as the page's `<h1>`, presence, tools, actions, primary, panel toggle), the page (`ShellPage` `prose`, `default`, `full`, `form`), a slot for the panel host, `ShellFloatingArea` for floating items and `ShellBottomBar` for phones. It lays itself out in CSS before hydration: container queries over the shell's own data attributes place the column and the panel — beside the page while it keeps its minimum width, else the column folds, else the panel slides over. ⌘\ folds the column, F6 cycles the regions, a tablet slides the column over the page, a folded column peeks on hover, and the desktop app's first row is one draggable title row. `ShellStateScript` and `TimeZoneScript` come from `shell-scripts`, with no client imports, for the root layout. New lib `shell-layout` (`resolveShellLayout`, sizes, cookies) and block `shell-01`. Additive: `AppShell` and `Sidebar` are unchanged.

## 0.92.0

### Minor Changes

- [#1000](https://github.com/vegastack/vegastack-design/pull/1000) [`2d6d230`](https://github.com/vegastack/vegastack-design/commit/2d6d23037601661eb2e6db2a72b1e223dd2c213c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Inbox: `layout="page"` for an Inbox page — no visible header (its title stays as a visually hidden heading that names it), rows scroll with the page and infinite scroll watches the viewport.

## 0.91.1

### Patch Changes

- [#1002](https://github.com/vegastack/vegastack-design/pull/1002) [`6da8f06`](https://github.com/vegastack/vegastack-design/commit/6da8f06c50bc5e62f7023e4f4e728bd07d35d8dd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 `/llms-full.txt` leaves out the changelog and the shadcn-reset migration guide, its two largest pages (about 840 KB together), so the corpus sits well under its 6 MiB cap with room for new component pages. Both stay on the site, in `/llms.txt`'s page index and as their own `.md` exports; `llms.txt` says so.

## 0.91.0

### Minor Changes

- [#999](https://github.com/vegastack/vegastack-design/pull/999) [`f992471`](https://github.com/vegastack/vegastack-design/commit/f992471d4e908b1f80fc55103128a030f63abb21) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Shell parts for the new top bar and the floating assistant. `ToolGroup`, `ToolGroupItem` and `ToolGroupMore` are a run of icon tools — 28px ghost buttons two pixels apart, each named by its tooltip, a count beside its icon instead of a floating badge, and ⋯ (`MoreHorizontal`) as the one More (ICO-9). `AssistantPill` is the `Ask {name}` pill at the page area's bottom-end corner: it tucks away while the page scrolls down and comes back on scroll up, hover or focus. `AssistantCard` is the compact chat it opens from the same corner, with `AssistantCardHeader` (Move to panel, Open full chat, Close), a removable `AssistantCardContext` chip, `AssistantCardBody` and `AssistantCardComposer`; it renders nothing until first opened, keeps a draft once open, closes on Escape and gives focus back (OVL-26). `AvatarGroup` takes `max` and `total`: past `max` it closes the stack with "+N", and an avatar marked `data-here` gets a primary ring (API-44). Existing groups are unchanged.

## 0.90.0

### Minor Changes

- [#997](https://github.com/vegastack/vegastack-design/pull/997) [`d0aa848`](https://github.com/vegastack/vegastack-design/commit/d0aa848581647c614c5ab3a85d2b5170d6a56496) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Shell tokens (LAY-22): the sizes of the new app shell's regions as `--shell-*` tokens, so the shell, its panel and its assistant read one source. `--shell-rail-width` 4rem, `--shell-column-width` 15rem (`-min` 12.5rem, `-max` 22.5rem), `--shell-topbar-height` 3rem, `--shell-panel-width` 26.25rem (`-min` 22.5rem, `-max` 45rem), `--shell-bottombar-height` 3.5rem, and the desktop app's title-row insets `--shell-titlebar-mac-inset` 4.875rem and `--shell-titlebar-win-inset` 8.625rem. Additive: nothing existing changes.

### Patch Changes

- Updated dependencies [[`d0aa848`](https://github.com/vegastack/vegastack-design/commit/d0aa848581647c614c5ab3a85d2b5170d6a56496)]:
  - @vegastack/design-tokens@0.18.0
  - @vegastack/design@0.18.0

## 0.89.1

### Patch Changes

- [#996](https://github.com/vegastack/vegastack-design/pull/996) [`568199a`](https://github.com/vegastack/vegastack-design/commit/568199acdbc6e8ad19666402c55a6e670f7af78a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Components read the runtime colour tokens inside arbitrary values (`var(--foreground)`, not `var(--color-foreground)`), so they paint the right ink in dark mode and inside scoped themes. The `--color-*` names come from the `@theme inline` bridge, which resolves once on `:root`; the old reads painted the light value inside a `.dark` subtree or a themed portal. Fixed in DataList's and DataTable's keyboard and peek start bar, DataGrid's range fill and header hairlines, Heatmap's ramp, ContextRing, ChatComposer's and UploadPanel's progress rings, InlineChip's inks, PersonAvatar's and AgentPanel's halos, Sidebar's scroll shadow, Drawer's swipe bleed (OVL-13) and ColorPicker's default palette. `design-lint` gains `no-color-bridge`, which rejects a bridge read in registry source.

## 0.89.0

### Minor Changes

- [#995](https://github.com/vegastack/vegastack-design/pull/995) [`4470fba`](https://github.com/vegastack/vegastack-design/commit/4470fba36a3fe6bbba887eaec0aebe68df29c20b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Corners are a role, not a size (BRD-12). Eleven corner tokens (`--corner-*`, read as `rounded-control`, `rounded-icon`, `rounded-chip`, `rounded-inline`, `rounded-mark`, `rounded-item`, `rounded-block`, `rounded-card`, `rounded-bubble`, `rounded-overlay`, `rounded-tile`) replace the size ramp in every component. Single-line controls are pills at every size (Button, Input, Select, InputGroup, Toggle, ToggleGroup, segmented Tabs), icon-only buttons are circles, tokens inside text keep a 6px corner, rows with a fill are 10px inside 16px menus padded 6px, blocks in content 12px, cards, popovers, menus and toasts 16px, bubbles and the command palette 20px, dialogs, drawers and sheets 24px, square media 25%. Table rows take the new `row-fill` utility, so their hover, pressed, selected and focus fills are an inset 10px shape like a select option. The `@vegastack/design` prose recipe follows them too (images, code blocks and tables 12px, inline code 6px, highlights 4px), and so do emails and the docs site. `rounded-chat-card` and `--chat-card-radius` are removed (use `rounded-card`). `design-lint` gains `no-radius-ramp`, and `vegastack-design doctor` reports `rounded-chat-card` and off-role corners (`rounded-sm|md|lg|xl…`, `rounded-[…]`) in app code.

### Patch Changes

- Updated dependencies [[`4470fba`](https://github.com/vegastack/vegastack-design/commit/4470fba36a3fe6bbba887eaec0aebe68df29c20b)]:
  - @vegastack/design-tokens@0.17.0
  - @vegastack/design@0.17.0

## 0.88.1

### Patch Changes

- [#994](https://github.com/vegastack/vegastack-design/pull/994) [`6620ac8`](https://github.com/vegastack/vegastack-design/commit/6620ac8ed81a17c612b70a61d1640f18e5124f2a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `TextSpinner`'s bolt keeps its text size (0.72em × 0.48em) inside containers that size their icons with `[&_svg:not([class*='size-'])]:size-*`: a Button such as Send, `LiveLine`'s trigger and a `ChatComposerNotice` lead. It had grown to 16px there, so a striking bolt looked bigger than the pulsing "Thinking" one. Pulse now steps .75 → .45 → .45 → .75 → 1 → 1 (was .65 → .3 …), so a waiting bolt reads as clearly as a striking one.

- Updated dependencies [[`6620ac8`](https://github.com/vegastack/vegastack-design/commit/6620ac8ed81a17c612b70a61d1640f18e5124f2a)]:
  - @vegastack/design-tokens@0.16.1

## 0.88.0

### Minor Changes

- [#993](https://github.com/vegastack/vegastack-design/pull/993) [`7e9f5a8`](https://github.com/vegastack/vegastack-design/commit/7e9f5a8b900718bc5d7248093625096466fba089) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ `TextSpinner` is now a dot-matrix bolt, the bolt of the VegaStack V in 13 dots, as tall as capital letters (`0.72em`) in a fixed `0.6em` slot, replacing the braille frames. `variant` is `"working" | "waiting"` (default `"working"`), replacing `"braille" | "dots"` with no alias. `working` is Strike: the bolt fills top to bottom, holds and clears. `waiting` is Pulse: the whole bolt fades through six slower frames. Under reduced motion it is a still bolt, not `…`. The design tokens replace `motion-frames` with `motion-strike` (per dot, reading `--vs-row`) and `motion-pulse`. Both keyframes end on the full bolt, so the global reduced-motion reset leaves it still with no override. `LiveLine` gains `waiting`, and `MessageParts` sets it while the turn is still Thinking or is paused on a person or a limit. A `ChatComposerNotice` with `tone="progress"` (Reconnecting, Stopping) now leads with the pulsing bolt. `text-spinner` joins design-lint's inline-SVG graphic allowlist (ICO-8, amended 2026-11-15).

### Patch Changes

- Updated dependencies [[`7e9f5a8`](https://github.com/vegastack/vegastack-design/commit/7e9f5a8b900718bc5d7248093625096466fba089)]:
  - @vegastack/design-tokens@0.16.0
  - @vegastack/design@0.16.0

## 0.87.2

### Patch Changes

- [#992](https://github.com/vegastack/vegastack-design/pull/992) [`23742a1`](https://github.com/vegastack/vegastack-design/commit/23742a15ee71df29ae6c2eca57e40e410a809c74) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 QuestionLine: an answer typed under Other reads "You answered: …", and "You chose" is kept for a picked option. ChatPlanCard: Will change and Won't items written as sentences read as sentences, never "…page. and Changing…".

## 0.87.1

### Patch Changes

- [#991](https://github.com/vegastack/vegastack-design/pull/991) [`031dadb`](https://github.com/vegastack/vegastack-design/commit/031dadb95bab90862d5cac0f0c95328a83462afd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A compact `RequestCard` (Home, Needs you) keeps a send's quote preview, the words it would send, under its title, so Allow once is never pressed blind. A long quote scrolls with its own keyboard stop. Every other preview stays out of the compact row.

## 0.87.0

### Minor Changes

- [#990](https://github.com/vegastack/vegastack-design/pull/990) [`a0b246a`](https://github.com/vegastack/vegastack-design/commit/a0b246a90d95b7b2380e236b74732b8885541d2f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `PlanData.state` adds `changes_requested` and `expired`, both settled. `PlanLine` reads "Changes asked for · v1" when Keep planning was asked and no new version has come yet, and "Plan expired · v1" when no one answered in time, instead of "Replaced by a newer plan". The ✓ stays for an approved plan only. `PlanCard`'s settled words match the chat's: "Changes asked for · by Priya" and "Plan expired · no answer in 7 days".

## 0.86.0

### Minor Changes

- [#989](https://github.com/vegastack/vegastack-design/pull/989) [`9737cc3`](https://github.com/vegastack/vegastack-design/commit/9737cc3605da6bbd673144a5938b06650e7d8c66) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 ChatRequestCard: `data.quote` shows the exact text a step would send, such as a message or an email's To, Subject and body, under its subject.

## 0.85.0

### Minor Changes

- [#988](https://github.com/vegastack/vegastack-design/pull/988) [`93737bc`](https://github.com/vegastack/vegastack-design/commit/93737bccd25d1482e6eb5dfaba79cfbdac62f926) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ The chat composer, rebuilt from the ground up as a compound. `ChatComposer` is now the card and owns the turn (`state`, `onSubmit`, `onStop`, `queues`, `disabled`, `submitDisabled`, `attachments`, `onFiles`, `steers`, `error`, `handleRef` and the rest keep their meaning); its parts lay it out: `ChatComposerNotice` on the top edge, an optional context strip (`ChatComposerHeader` with `ChatComposerHeaderTrigger` — media, words, ▾ and a muted `description`, one button that a menu can render — and trailing chips such as Plan), `ChatComposerAttachments` (the root's files, then its children as chips), `ChatComposerInput` (`placeholder`, `mentions`, `minRows` 2 and `maxRows` 8 in the text's own line height) and `ChatComposerActions` with `ChatComposerActionsStart` / `ChatComposerActionsEnd`, holding `ChatComposerAddButton` (`menu` or `onClick`), `ChatComposerMentionButton` (opens the `@` list), `ChatComposerIconButton` and `ChatComposerSubmit`, a round Send / Sending / Stop the size of the icon buttons. One radius, `rounded-3xl`, with concentric insides. Removed, with no aliases: `ComposerMeta` (`composer-meta`) and `ChatComposer`'s `placeholder`, `mentions`, `mentionHref`, `mentionImage`, `mentionStatus`, `maxHeightRatio`, `addMenu`, `onAttach`, `chips`, `notice` and `meta` props — move each into its part (the chat-composer page has the table); the privacy note has no place in the card. The card is a `data-field-group`, and `TextEdit` gains `framed` (a `document` editor whose focus cue is an ancestor frame's border), which `ChatComposerInput` sets. `ModelEffortMenu`'s trigger and `ContextRing`'s are now 32px and fully round, to sit in the actions row.

## 0.84.4

### Patch Changes

- Updated dependencies [[`32ada8b`](https://github.com/vegastack/vegastack-design/commit/32ada8b937a4ab722851e5e3b90094696cae6a88)]:
  - @vegastack/design-tokens@0.15.3
  - @vegastack/design@0.15.3

## 0.84.3

### Patch Changes

- [#986](https://github.com/vegastack/vegastack-design/pull/986) [`1a1ad2b`](https://github.com/vegastack/vegastack-design/commit/1a1ad2bbff3586b88682004989f1dbab4149c85e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The accessibility foundations page says why a modal keeps Base UI's focus-trap guards: invisible sentinels that screen readers skip, where Tab can pause before focus loops back, but focus never reaches the page behind.

## 0.84.2

### Patch Changes

- [#984](https://github.com/vegastack/vegastack-design/pull/984) [`09b7105`](https://github.com/vegastack/vegastack-design/commit/09b71058cec7822340cdcc84b077913c100f71b5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `ComposerMeta`'s privacy note gives its full sentence on every input: a tap toggles it on a touch screen (a tooltip alone never opened there), keyboard focus and hover show it as before, and a screen reader hears it as the note's description whether or not it shows. The note is a ghost `Button` when it has a detail.

## 0.84.1

### Patch Changes

- [#985](https://github.com/vegastack/vegastack-design/pull/985) [`f1cc190`](https://github.com/vegastack/vegastack-design/commit/f1cc19033f48e8d6afe7fb6656650469cb46c319) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Chat fixes from the live checks. `QuestionCard` puts a single question's title on Skip's row, so no empty band sits above it; several questions keep the pager there. A settled turn whose only work was Subagents says it once: the Subagents line carries the turn's summary ("Worked for 21s · 2 Subagents"), with no second line above it. `ChatPlanCard`'s handlers are optional: without them a waiting plan is read-only ("Plan · v2 · Waiting for approval") for a reader who can't decide, and `PlanLine` reads "Plan waiting for approval · 4 steps" for a waiting plan. `FilePreview`'s header drops its Open icon: the file's name is the one open target, beside Download.

## 0.84.0

### Minor Changes

- [#983](https://github.com/vegastack/vegastack-design/pull/983) [`6c5af56`](https://github.com/vegastack/vegastack-design/commit/6c5af56176ebba6229034c63108530a96b92e31d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 The old chat pieces the new thread replaced are removed, with no aliases: `ApprovalCard` (`approval-card`; an agent asking to act is `RequestCard`, or `ChatRequestCard` in a chat), and from `message-parts` `MessageFold`, `foldLineCut` and `MessageSourceList` (the pages an answer cites are `SourceList`, and an answer never folds; `UserBubble` fades a long message from the person). `MessageActivityResults` now draws its site icons with `source-list`'s `SiteIcon`, so `message-parts` installs `source-list`. `CommandLoading`'s animated search glyph and its motion engine load only once a search runs, with the still search glyph until then, so a command menu's first load no longer carries them.

- [#983](https://github.com/vegastack/vegastack-design/pull/983) [`6c5af56`](https://github.com/vegastack/vegastack-design/commit/6c5af56176ebba6229034c63108530a96b92e31d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `LiveLine` and `MessageParts` take `agentName`, so the live line's screen-reader status says who is working: "William is working: Searching the web". The timer stays out of it.

### Patch Changes

- Updated dependencies [[`6c5af56`](https://github.com/vegastack/vegastack-design/commit/6c5af56176ebba6229034c63108530a96b92e31d)]:
  - @vegastack/design-tokens@0.15.2
  - @vegastack/design@0.15.2

## 0.83.0

### Minor Changes

- [#982](https://github.com/vegastack/vegastack-design/pull/982) [`25dd2a3`](https://github.com/vegastack/vegastack-design/commit/25dd2a3bfe46571640836a48ed090afa15d1f1e9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Chat lines hang and cards offer what the server offers. Work lines, `ChatRow`, `ChatGroup`'s summary, the Subagents line, `BackgroundWork`, error and stuck rows, memory, source, question, request and plan lines now start their text on the answer's own column, and their hover fill reaches 8px into the gutter instead of pushing the words in; the guide line under an open group moves with them. `ChatRequestCard` draws a `never` choice ("Never allow this") as a quiet text button beside Decline, and a request answered with it reads "Never allowed · …". `RequestBundleCard` draws the choices every ask offers from `offer.bundle.choices` (Always as a menu when there are several scopes, Never allow these, Decline) and `onAnswerAll` now gets the chosen choice's id as a `string`. `ChatPlanCard` shows one Approve when no step needs an OK (`onApprove("ask_before_changes")`); the settled line then leaves out "asks before changes".

### Patch Changes

- Updated dependencies [[`25dd2a3`](https://github.com/vegastack/vegastack-design/commit/25dd2a3bfe46571640836a48ed090afa15d1f1e9)]:
  - @vegastack/design-tokens@0.15.1

## 0.82.0

### Minor Changes

- [#981](https://github.com/vegastack/vegastack-design/pull/981) [`ff7b181`](https://github.com/vegastack/vegastack-design/commit/ff7b18135b6d5cf0670028d5b7593c6b96689cc5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Files, sources and the person's own things in a chat answer. `FilePreview` shows a file where the agent made it, on the chat card: Markdown rendered with its formatting and fading after a dozen lines, a CSV's first five rows, a PDF's first page, an image, with Download and Open; a preview that can't load says why, with Retry. `FileViewer` gains `mode="side"`, a sheet at the page's end in the page's theme for reading beside the chat (an image still opens in the lightbox), and every mode now says why a preview couldn't load — "Couldn't load the preview: the file is no longer there." — with Retry and Download instead of falling back to the file card; `readFileHead` and `previewFailureReason` are exported for it. `SourceList` is the web pages an answer cites, as one quiet "Sources · 3 ›" fold of one-line numbered rows with each site's icon on a light tile in dark mode; `SourceCard` is the card a `[[n]]` pill opens and `sourceCitations` wires it into `MarkdownView`. `FilePreview`, `fileViewerItemOf` and `MessageParts` take a file part as-is: its name is `filename`, else the streamed `providerMetadata.vegastack.filename` (`fileNameOf`). `ResourcePill` is a Doc, Meet, Drive file, pull request, Slack message or email the agent touched: an inline chip with its type's icon and real title, never a numbered source; `MarkdownView`'s new `linkResource` turns a link to such a thing into its pill. A citation's card now opens under its pill and stays inside the answer's column, so it never covers the line above. `MessageSourceList` stays unchanged until the app moves over.

## 0.81.1

### Patch Changes

- [#980](https://github.com/vegastack/vegastack-design/pull/980) [`3f112f8`](https://github.com/vegastack/vegastack-design/commit/3f112f88f95beffc54f20e0a1396c17093fda0e1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `MessageParts` and `UserBubble` read a file's name from `providerMetadata.vegastack.filename` when the part has no `filename` (a streamed `file` chunk carries none), and `ChatTurn.waitingOn` accepts `null`, which the chat sends once a turn stops waiting.

## 0.81.0

### Minor Changes

- [#979](https://github.com/vegastack/vegastack-design/pull/979) [`38bb7b0`](https://github.com/vegastack/vegastack-design/commit/38bb7b0bddf87c99a6ddc08b29d9ba6568042da3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Desktop glass, for the VegaStack desktop app's floating windows that sit on the operating system's own glass. `surface-glass` is an opaque `popover` fill everywhere, transparent only when the host sets `<html data-native-glass>`, and opaque again under Reduce Transparency and Increase Contrast (with a 1px `--glass-edge` border). Tokens: `--glass-ink`, `--glass-ink-muted`, `--glass-edge` and a reserved `--glass-dim`; `contrast-check` gates both inks at AA on `popover` and on a worst-case native backdrop. It is not a CSS blur and not a return of the retired frosted glass: `doctor` still flags `backdrop-blur-glass`. See Foundations › Desktop glass.

### Patch Changes

- [#979](https://github.com/vegastack/vegastack-design/pull/979) [`38bb7b0`](https://github.com/vegastack/vegastack-design/commit/38bb7b0bddf87c99a6ddc08b29d9ba6568042da3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The docs site's V mark, favicon and app icons now use the canonical high-precision VegaStack V (the same master as the web and mobile apps), with its `#0A0A0A` ink.

- Updated dependencies [[`38bb7b0`](https://github.com/vegastack/vegastack-design/commit/38bb7b0bddf87c99a6ddc08b29d9ba6568042da3)]:
  - @vegastack/design-tokens@0.15.0
  - @vegastack/design@0.15.0

## 0.80.1

### Patch Changes

- [#978](https://github.com/vegastack/vegastack-design/pull/978) [`9025860`](https://github.com/vegastack/vegastack-design/commit/9025860a41d942dadae504efa13df825e1db1c83) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `QuestionCard` draws a hairline between its option rows, as in the reference card; the rows' own `border-0` had hidden the list's dividers.

## 0.80.0

### Minor Changes

- [#974](https://github.com/vegastack/vegastack-design/pull/974) [`7935076`](https://github.com/vegastack/vegastack-design/commit/7935076b11ca2e0a02cd99a9cb2a936ec4ed111c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Agent chat cards, drawn from the chat's parts. `ChatRequestCard` draws exactly the offer the server stored with a request — Allow once, one "Always allow" menu with each scope, Decline with a note — says why when Always can't be offered, and holds while the answer is in flight; `RequestBundleCard` answers several asks at once or each on its own; `RequestLine` is the muted line an answered or refused ask settles into, with Undo and the way on. `ChatPlanCard` is a plan as a document inside the turn — numbered steps, Will change, Won't, Needs your OK, and what changed since the last version — with Approve and run, Approve, ask before changes and Keep planning ▾, settling into `PlanLine`. `QuestionCard` draws the agent's questions whole — a pager, a close, full-width options with muted descriptions and no radios, Other, number keys and a Next → / Submit pill — settling into `QuestionLine`. `MemoryGroup` shows what a turn remembered as one quiet fold with Undo and Edit. Every check is primary. `RequestCard`, `PlanCard`, `AgentQuestionForm` and `MemoryNote` stay unchanged until the app moves over.

### Patch Changes

- [#974](https://github.com/vegastack/vegastack-design/pull/974) [`7935076`](https://github.com/vegastack/vegastack-design/commit/7935076b11ca2e0a02cd99a9cb2a936ec4ed111c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The `llms.txt` index tripwire is raised to 192 KiB (operator, 13-11-2026: "Raise cap to 192 KB"), so the agent chat cards' pages fit; no package change.

## 0.79.1

### Patch Changes

- [#977](https://github.com/vegastack/vegastack-design/pull/977) [`9dc0ff9`](https://github.com/vegastack/vegastack-design/commit/9dc0ff9938148c433e1d998497a06ba8354addc6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 Shorter summaries and page descriptions for the agent chat thread renderers, so the docs' `llms.txt` index stays under its size tripwire and the docs deploy again.

## 0.79.0

### Minor Changes

- [#976](https://github.com/vegastack/vegastack-design/pull/976) [`1aefbe4`](https://github.com/vegastack/vegastack-design/commit/1aefbe43ddf8237cb5ef63495c90d3752680b9ca) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Agent chat thread renderers, drawn straight from AI SDK `UIMessage` parts. `MessageParts` lays out one agent turn: the task list, one live line (the turn's only moving thing) or its settled sentence over the work log, the Subagents block, the answer never folded, files and the app's cards for data parts, with Summary, Normal and Verbose reader settings and at most one spinner per message. `LiveLine`, `WorkSummary`, `WorkLog`, `ErrorRow`, `StuckRow` and `ChatClock` (`chat-work-log`) read work as sentences; `SubagentsBlock` and `BackgroundWork` (`chat-subagents`) show Subagents and background work in two weights; `ChatTaskList` is the task list as the turn's progress (count-and-time header, reasons inside the row); `UserBubble` renders the person's Markdown and fades a long message into Show more; `ChatSkeleton` and `ScrollToLatest` load and return to the latest message; `ChatDetails` is the details panel beside the chat. The older `MessageActivity`, `MessageFold`, `TaskList` and `Bubble`-based pieces stay until the app moves over.

## 0.78.1

### Patch Changes

- [#975](https://github.com/vegastack/vegastack-design/pull/975) [`b67922b`](https://github.com/vegastack/vegastack-design/commit/b67922b3577e5b3a5712ae64aae1c8ede57d0e77) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `ChatComposer`'s file chips draw their type icon as an element, so apps linting with React's static-components rule accept the copy.

- [#975](https://github.com/vegastack/vegastack-design/pull/975) [`b67922b`](https://github.com/vegastack/vegastack-design/commit/b67922b3577e5b3a5712ae64aae1c8ede57d0e77) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `ChatMenuItem`: the selected row's ✓ takes the one right slot, with no number beside it (its key still picks it), as the model menu's mockup draws it.

## 0.78.0

### Minor Changes

- [#973](https://github.com/vegastack/vegastack-design/pull/973) [`f10a51c`](https://github.com/vegastack/vegastack-design/commit/f10a51c774cf7ce7b674406936a00c72bd6b3b3c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ The chat composer, rebuilt (agent chat ground up, Ph5). `ChatComposer` is two lines at rest with one hairline and only + and Send inside: + opens `addMenu` (ChatMenu items) or calls `onAttach`, and Send morphs in place through `state` — `idle`, `sending` (a braille `TextSpinner` inside the button), `running` (Stop ■, a crossfade and a small scale), `stopping` (Stop held). Files are `attachments` in one row above the text (56px image thumbnails, one-line chips with a middle ellipsis, a progress ring inside the icon, ⚠ with ↻ on failure); `steers` wait above the box (`↳ "…" · read after this step ×`); `ChatComposerNotice` sits on the box's top edge with a new `progress` tone (the braille loader) and no `destructive` tone; `meta` takes the line under the box. Removed: `status` (use `state`; `streaming` is `running`), `hint`, `toolbarStart`, `toolbarEnd`, `hasAttachments`, `onRemoveLastAttachment` (Backspace calls `onRemoveAttachment` with the last id), `submitDisabledReason` and the 📎 and @ buttons (`handleRef.openMentionMenu()` opens the @ list). New: `ComposerMeta` (privacy note, Plan toggle, model, ring as quiet text), `ModelEffortMenu` (models with number shortcuts, an Effort submenu with only the model's levels, Recommended and a warning on Max, More models with unusable ones muted, ⌘⇧I and ⌘⇧E) and `ContextPanel` (share used, a segmented bar and a legend that adds up to the window, Summarize now, busy with the braille loader rather than an icon spinner). `ContextRing` is a still 10px ring with its share beside it — foreground, primary from 75%, the warning ink from 90% — hidden until measured, opening its panel on hover or focus after 150ms and on click; `size` and the string `label` are gone (`label` is a function of the percent), `parts` take an `id`, and `labels` are the panel's. `ChatMenuItem` gains `description` (a tooltip and the accessible description) and `ChatMenuSub` gains `note`, `open` and `onOpenChange`.

## 0.77.1

### Patch Changes

- [#972](https://github.com/vegastack/vegastack-design/pull/972) [`2c7a077`](https://github.com/vegastack/vegastack-design/commit/2c7a077ec78c3a83f88e0225fd212038a308b12d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Checks are `primary`, never green (COL-25, as the operator confirmed): every check that 0.77.0 drew in the blue accent — `StatusGlyph` done, `ChatMenu`'s selected ✓, task lists, plan, request and approval cards, memory notes, uploads, the success toast, `StatusIcon` done, `CopyButton` and `Terminal` copied — is `text-primary` now: a near-black circle-check in light and a white circle with a white check in dark. The lint and doctor messages, the decision register and the foundations pages say so.

- Updated dependencies [[`2c7a077`](https://github.com/vegastack/vegastack-design/commit/2c7a077ec78c3a83f88e0225fd212038a308b12d)]:
  - @vegastack/design@0.14.1

## 0.77.0

### Minor Changes

- [#971](https://github.com/vegastack/vegastack-design/pull/971) [`3927569`](https://github.com/vegastack/vegastack-design/commit/3927569659f85365781d4d746a3b09841213f42a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Agent chat foundations. `TextSpinner` is the one inline text loader: a braille spinner (⠋ ⠙ ⠹ …) or three dots, CSS only, a still `…` under reduced motion. `StatusGlyph` draws the six states with every check in the blue accent and never green. `ChatCard`, `ChatRow` and `ChatGroup` are the chat's one card surface, its line of work and a fold that opens and closes smoothly. `ChatChip` is a pill for background work, and `ChatMenu` is a dense menu with a blue ✓ and number shortcuts. Tokens: the chat motion set (`duration-instant`, `quick`, `quick-exit`, `state`, `state-exit`, `layout`, `stream-word`, `loader-frame`, `loader-dots`, `ease-enter`), the chat surface (`chat-card`, `chat-hairline`, `rounded-chat-card`) and the `motion-frames` utility. `CollapsibleContent` animates its height both ways; the caller's `className` now lands on an inner `collapsible-content-body`, so padding collapses with it. Dialog, AlertDialog, Sheet and Drawer backdrops are a quiet dim with no blur. Every green check in the registry is now the blue accent (task list, plan, request and approval cards, memory notes, uploads, toasts, `StatusIcon` done, `CopyButton`), and agent UI drops its status fills and red failure marks. `design-lint` gains `no-success-check`, `no-status-fill` and `chat-motion-tokens`; `vegastack-design doctor` fails on a check drawn in a success or green ink.

### Patch Changes

- Updated dependencies [[`3927569`](https://github.com/vegastack/vegastack-design/commit/3927569659f85365781d4d746a3b09841213f42a)]:
  - @vegastack/design-tokens@0.14.0
  - @vegastack/design@0.14.0

## 0.76.3

### Patch Changes

- [#970](https://github.com/vegastack/vegastack-design/pull/970) [`0580824`](https://github.com/vegastack/vegastack-design/commit/058082440fadd922a95b96ca0b99bf27bf935124) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `RequestCard` (and `PermissionList` rows) and `PlanCard` draw the asking agent's own face: `CardAgent` and `PlanAgent` take optional `mark` (a glyph node or an image object) and `hue`, passed to its `PersonAvatar`, so an agent without an image shows its glyph on its colour instead of the fallback bot. `avatar` works as before.

## 0.76.2

### Patch Changes

- [#969](https://github.com/vegastack/vegastack-design/pull/969) [`6904820`](https://github.com/vegastack/vegastack-design/commit/69048202c8885bb02097f5c427aab4c0ee36011d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `RunUsagePanel` and `RunUsageTable` render their error announcer as an element, not a component made in render, so apps linting with React's `static-components` rule accept them. No visible change.

## 0.76.1

### Patch Changes

- [#968](https://github.com/vegastack/vegastack-design/pull/968) [`e47b7c9`](https://github.com/vegastack/vegastack-design/commit/e47b7c9b857e5fe8ca41dbc8908d0d48d64ac28c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `PermissionRow`'s button on a paused line reads **Keep** (was Confirm): the line waits because the person who gave it stopped maintaining the agent, and a remaining maintainer keeps it.

## 0.76.0

### Minor Changes

- [#967](https://github.com/vegastack/vegastack-design/pull/967) [`8c92cd4`](https://github.com/vegastack/vegastack-design/commit/8c92cd4ce77c8bb4e7b7a0e1ae5b042be45e6224) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `ContextRing`: how full a chat's working memory is, as a small ring for the composer's toolbar. Blue under 75%, amber from 75%, red from 90%, a grey outline before anything is measured; pressed, the tokens used against the window, the parts that fill it and Summarize now, or the host's own surface with `onOpen`. `ChatComposer` gains `toolbarStart` (after 📎 and @) and `toolbarEnd` (just before Send or Stop) for the ring and composer chips.

## 0.75.0

### Minor Changes

- [#965](https://github.com/vegastack/vegastack-design/pull/965) [`7f00fa9`](https://github.com/vegastack/vegastack-design/commit/7f00fa902184220981424dc9ad2e59478b1cedcf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `PlanCard`, `EffectPill` and `ComposerChip` for agent plan mode. `PlanCard` puts an agent's plan to the person before it acts: goal, numbered steps with an effect pill and what each touches, assumptions, what it won't do, what it will still ask, the risk, a version diff (new, changed, removed), per-step comments, and Accept · Accept and allow these in this chat · Request changes · Reject, closing to one settled line. `EffectPill` names a step's effect (read, draft, change, send, remove, spend). `ComposerChip` is the composer toolbar's chip: the Plan toggle, the model picker's trigger, or a model shown read-only.

## 0.74.0

### Minor Changes

- [#966](https://github.com/vegastack/vegastack-design/pull/966) [`c8a3563`](https://github.com/vegastack/vegastack-design/commit/c8a35632bb0b08ff21bbe1604e3161d864a421ab) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `RunUsage`: what one agent run used, in three parts over one data shape. `RunUsageChip` is one muted line under an answer ("3 steps · 62k context (62 %) · 92 % cached · $0.03"); `RunUsagePanel` shows totals, each model's new, cache read, cache write, 1-hour cache write and output tokens (thinking within it), searches, scripts, Subagents and retries, the cache result per step with why it missed, and the total with Subagents; `RunUsageTable` has one row per model call with a total. Money is optional everywhere, estimates read "~", and the panel and table have empty, loading and error states.

## 0.73.0

### Minor Changes

- [#964](https://github.com/vegastack/vegastack-design/pull/964) [`d314ae2`](https://github.com/vegastack/vegastack-design/commit/d314ae2715b72d5eae338455ffd66968e635d5ae) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `TaskList`: an agent's live checklist for a longer job, above its answer. The live item stays on top with the next two, finished items fold into "✓ N done" and the rest into "+N more"; five or fewer rows never fold, and unfinished or skipped rows never fold. Working, done and stopped states, a "Waiting for you" badge with an action, per-item Subagent progress, a note line, ticks that animate only on a live change, and a polite announcement at most every 3 seconds. Also exports `TaskListProgress`, the sticky "Step 3 of 9" bar.

## 0.72.0

### Minor Changes

- [#963](https://github.com/vegastack/vegastack-design/pull/963) [`977f5af`](https://github.com/vegastack/vegastack-design/commit/977f5afc0f43661b781b55e816b04f40bb6347d7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `MessageActivity` gains the states of an agent's steps row: a `warning` part on the closed line in warning ink ("1 didn't finish") and an `omitted` count that ends the timeline ("+10 more steps"). `MessageActivityStep` takes `verb`, `target`, `summary` and `ms` (shown from half a second), plus `reason` and an `action` for a step that didn't finish; `label`, `detail`, `meta` and `error` keep working. `MessageActivityNote` takes a `label` and `ms` for thinking notes, cut at 1,200 characters with Show more. New: `MessageActivityGroup` (nested steps, such as Subagents, with a count line) and `MessageActivityFold` (consecutive steps of one kind as one row).

## 0.71.0

### Minor Changes

- [#962](https://github.com/vegastack/vegastack-design/pull/962) [`cf9758b`](https://github.com/vegastack/vegastack-design/commit/cf9758b6cf7cdf1474b3448e2d6ef6a856752261) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AgentQuestionForm` takes `recommended` (default `true`). `false` puts the "Recommended" badge on no option, for questions with no right answer such as a person's role; nothing else changes.

## 0.70.0

### Minor Changes

- [#961](https://github.com/vegastack/vegastack-design/pull/961) [`3fa93e1`](https://github.com/vegastack/vegastack-design/commit/3fa93e1fd42db3f833a28732b4b92cb7c5117fca) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `MemoryNote`: one quiet row under a chat message saying what an agent remembered, updated, suggested or forgot in a memory notebook. Seven tones with their own lead words, text actions (Undo · Edit · Why? · Open, Retry), a filled Keep for suggestions only, `busy` and the settled states `undone`, `kept`, `dismissed` and `edited`, a `note` for readers who can't act, and a `compact` form for lists. Also exports `MEMORY_NOTE_TONES`.

## 0.69.0

### Minor Changes

- [#959](https://github.com/vegastack/vegastack-design/pull/959) [`1fd5387`](https://github.com/vegastack/vegastack-design/commit/1fd53878354626242834f51ba52928b4b43f5e37) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `TextEdit` memory mode. `blocks` limits an editor to the kinds it names: the `/` menu, Turn into, the bubble, the block menu, uploads, embeds, bookmarks, mentions and Markdown shortcuts offer nothing else, and a paste or drop is rewritten to fit before it lands (a table becomes "cell · cell" lines, an image a link, a code block plain lines, an H1 an H2), with `onBlockConverted` naming what changed. `toAllowedBlocks(doc, blocks)` in `text-edit-schema` is the same rewrite for a server. `lineAside` shows quiet facts at the end of a list line on hover or focus (a tap on touch), never moving or covering text; `lineMenu` adds a ⋯ menu per list line, its rows also first in the block menu.

## 0.68.0

### Minor Changes

- [#960](https://github.com/vegastack/vegastack-design/pull/960) [`183155a`](https://github.com/vegastack/vegastack-design/commit/183155a4e3df5db4499de24fb4484b00d0acbd07) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 A workspace date and time format. `DateFormat` (`dateStyle` `dmy` "12 Nov 2026" · `mdy` "Nov 12, 2026" · `ymd` "2026-11-12", `hourCycle` `h12` "3:40 PM" · `h23` "15:40"), `DEFAULT_DATE_FORMAT` (today's output, byte for byte) and `dateFormatDefaults(timeZone)` (the zone's regional convention, from a fixed table). Every `@/lib/date-time` formatter takes `dateFormat`; `formatDate` takes `month: "long"`. `TimeZoneProvider` takes `dateFormat` and `useDateFormat()` reads it, so `RelativeTime`, `DateTime`, `DueLabel`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `TimeField`, `FieldCell`, `EditableCell`, `VersionList`, `Comments`, `BoardCard` and `DateRangeFilter` follow it. A comment's "Edited" tooltip now reads in the viewer's zone, like every other tooltip.

## 0.67.2

### Patch Changes

- [#958](https://github.com/vegastack/vegastack-design/pull/958) [`0efb50e`](https://github.com/vegastack/vegastack-design/commit/0efb50efddddc2c03c7ef2fb274d1cd7a58775c4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `MessageActions` sizes every button in the row, so a 👍 or 👎 `Toggle` inside a `TooltipTrigger` or `PopoverTrigger` (which rename its `data-slot`) is the same 28px square as Copy and Retry ([Message parts](/docs/components/message-parts)).

## 0.67.1

### Patch Changes

- [#957](https://github.com/vegastack/vegastack-design/pull/957) [`be8e40f`](https://github.com/vegastack/vegastack-design/commit/be8e40fbadd3a32d34470cad7e77473423ac803b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `MessageActions` makes every button, copy button and toggle in the row one 28px square with a 16px icon, whatever size it was given ([Message parts](/docs/components/message-parts)), so Copy, Retry, 👍 and 👎 always match.

## 0.67.0

### Minor Changes

- [#956](https://github.com/vegastack/vegastack-design/pull/956) [`dc4819c`](https://github.com/vegastack/vegastack-design/commit/dc4819cfc1d6a6a3a630b22674319bf429c5f1cb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `RequestCard`, `PermissionList` and `PermissionRow`: one card for every question an agent asks before it acts, drawn from a data-only `CardSpec` and `CardState` that the web, Slack and the phone share. Allow once · Always allow (the exact place, or one step wider from its menu, or this chat) · Decline (with a note, or Never allow this); a hard-rule card has two answers; a bundle answers a run's requests together; the nudge after three Allow once answers puts Always first; neither Allow once nor Always is primary. Answered, skipped, expired, refused, withdrawn or cancelled, the buttons give way to one line in the same words everywhere ("✓ Always allowed by you · Revoke", "Skipped: no answer in 24 h · Do it now"). `compact` is one row for Home and Inbox. `PermissionList` is What I've allowed: uses, when last used, paused lines with Confirm, Revoke and Undo.

## 0.66.3

### Patch Changes

- [#955](https://github.com/vegastack/vegastack-design/pull/955) [`656eb5a`](https://github.com/vegastack/vegastack-design/commit/656eb5a46c5dcb3781fecc095050e018caf05a02) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **InfoHint**: like a tooltip, it also opens on hover and when the keyboard tabs to it, and closes when the pointer or focus leaves; focus stays on the trigger, and a press while it's open that way keeps it open. Click, tap, Enter and Space still open it.
  [docs](https://design.vegastack.com/docs/components/info-hint)

- [#955](https://github.com/vegastack/vegastack-design/pull/955) [`656eb5a`](https://github.com/vegastack/vegastack-design/commit/656eb5a46c5dcb3781fecc095050e018caf05a02) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **date-time** / **RelativeTime** / **ApprovalCard**: a future time moves up a unit only once it rounds past that unit's size, so a request that expires in 7 days reads "Expires in 7 days" before and after the exact 7-day mark, never "in 1 week" for one of them.
  [docs](https://design.vegastack.com/docs/components/relative-time)

- [#955](https://github.com/vegastack/vegastack-design/pull/955) [`656eb5a`](https://github.com/vegastack/vegastack-design/commit/656eb5a46c5dcb3781fecc095050e018caf05a02) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Tabs / RouteTabs**: a scrolling strip that overflows by only a little shows its full end fade, so its last tab reads as more to scroll, never as clipped (the fade's reveal distance is 16px in a tab list, not the utility's 96px).
  [docs](https://design.vegastack.com/docs/components/tabs)

## 0.66.2

### Patch Changes

- [#954](https://github.com/vegastack/vegastack-design/pull/954) [`7380718`](https://github.com/vegastack/vegastack-design/commit/7380718fe0649aa83b5d2c4576bcf0aabff85b92) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **markdown-as-typed (new lib) + ChatComposer**: `markdownAsTyped(markdown)` turns stored Markdown into the text as the person typed it, for a reader that isn't a Markdown renderer (a model reading a chat message, a bubble): real formatting stays, escapes the writer added only to keep plain text from reading as syntax are dropped (`\_\_init\_\_` → `__init__`), hard breaks become newlines, and code keeps every backslash. The serializer itself is unchanged, so comments, pages and a composer's Edit still round-trip.

## 0.66.1

### Patch Changes

- [#953](https://github.com/vegastack/vegastack-design/pull/953) [`66cc1f7`](https://github.com/vegastack/vegastack-design/commit/66cc1f7e65bf63062ce006a623c1a7f950f6205e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **KpiCard + KpiGrid**: values in a row sit on one line whatever the label length. In a `KpiGrid` each tile's label, value, delta and sparkline share the row's tracks (`grid-rows-subgrid`), so a label that wraps to two lines ("Transcription and other services") no longer pushes its value below its neighbours'.
  [docs](https://design.vegastack.com/docs/components/kpi-card)

## 0.66.0

### Minor Changes

- [#952](https://github.com/vegastack/vegastack-design/pull/952) [`2d62174`](https://github.com/vegastack/vegastack-design/commit/2d62174b87aab36f0d557185125c4fe61dc2d7bf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **KpiCard + KpiGrid + Chart + Progress**: data reads by meaning, and the right layout is the component's own. `KpiCard` shows a muted "—" with an `empty` reason ("Needs 5 ratings") when `value` is `null`, takes a typed `tone` (`neutral` · `success` · `warning` · `danger`) for the value and sparkline and a `series` hue for a measure, and draws a sparkline only with at least three points of data, as a line over a soft area from zero. `KpiGrid` balances: up to six tiles it takes only column counts that fill every row. `ChartConfig` takes a typed `tone` (`series-1`…`8`, `single`, status tones); a tooltip row is a grid with a gap, a truncating label and a right-aligned `tabular-nums` value, so a long name never runs into its number, with `valueFormatter` for the value cell; legends wrap. `Progress` gains `tone="success"` and `size="lg"` (API-42, API-43).
  [docs](https://design.vegastack.com/docs/components/kpi-card)

## 0.65.0

### Minor Changes

- [#951](https://github.com/vegastack/vegastack-design/pull/951) [`9c9220d`](https://github.com/vegastack/vegastack-design/commit/9c9220d8abac844244709fcf3fd5bcd04f60a90a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **RouteTabs** takes `variant="line"`: underlined tabs on a transparent strip, for a page's sub-pages under its own pill tabs, so two strips never read as one row repeated.
  [docs](https://design.vegastack.com/docs/components/route-tabs)

### Patch Changes

- [#951](https://github.com/vegastack/vegastack-design/pull/951) [`9c9220d`](https://github.com/vegastack/vegastack-design/commit/9c9220d8abac844244709fcf3fd5bcd04f60a90a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **SettingsSection** `layout="split"` splits by the section's own width (`@container/settings-section`, 48rem) instead of the viewport, so a page narrowed by a side panel stacks rather than squeezing its fields; the left column is 14rem, 18rem from 64rem. **SettingsRow** keeps a sized control to at most half the row, so a description never squeezes into a sliver beside a wide field. **VersionList** with `headingHidden` and no Named only switch no longer leaves an empty header row above the list.
  [docs](https://design.vegastack.com/docs/components/settings-row)

## 0.64.0

### Minor Changes

- [#950](https://github.com/vegastack/vegastack-design/pull/950) [`b059b13`](https://github.com/vegastack/vegastack-design/commit/b059b133bbdd726e8ff406e552156f3182e85dc2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **useStickToBottom + MessageFold + Heatmap**: a full-page chat can scroll with the page — `useStickToBottom({ scroller: "page" })` follows the nearest scrolling ancestor instead of an inset pane and returns `atBottom` for the page's own Jump to latest button. Opening something in the thread (Show more, an activity block) no longer jumps the view to the bottom: the hook holds the view, and the browser's scroll anchoring, for that growth. `MessageFold` ends its fold between two lines of text instead of through one (`foldLineCut`). `Heatmap` thins its column names by measuring its own width (every 2nd, 3rd, 4th, 6th… name, each whole) instead of truncating them to "0…" in a half-width card.
  [docs](https://design.vegastack.com/docs/components/message-scroller)

## 0.63.1

### Patch Changes

- [#949](https://github.com/vegastack/vegastack-design/pull/949) [`1f9403c`](https://github.com/vegastack/vegastack-design/commit/1f9403c4445d2865f35eab68c7617b5a3dedddee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **KpiCard + KpiGrid**: labels and text values now wrap instead of truncating ("Not enough ratings" no longer reads "Not e…"), with the `hint` kept on the label's first line. `KpiGrid` sizes tiles to its own width rather than the viewport — as many 10rem-or-wider tiles per row as fit, two on a phone — so it works inside a settings column instead of squeezing 7 tiles into it.
  [docs](https://design.vegastack.com/docs/components/kpi-card)
- Updated dependencies [[`1f9403c`](https://github.com/vegastack/vegastack-design/commit/1f9403c4445d2865f35eab68c7617b5a3dedddee)]:
  - @vegastack/design@0.13.1

## 0.63.0

### Minor Changes

- [#948](https://github.com/vegastack/vegastack-design/pull/948) [`c72b471`](https://github.com/vegastack/vegastack-design/commit/c72b471f5519c9afd39377eb10d3ac45ad79cb89) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **KpiCard + KpiGrid** (new): a dashboard KPI tile — the `lg` `Stat` in `Card` chrome, with an optional `hint` (an `InfoHint` beside the label), a `delta` whose `tone` (`positive`/`negative`/`neutral`) sets the ink separately from its `direction`, a 24px aria-hidden `spark` line in `--chart-single`, and `linkRender`, which stretches your router's link over the whole tile. The tile is named "label: value, delta"; `value={null}` reads "No data"; `loading` shows the `lg` `StatSkeleton`. `KpiGrid` lays tiles out 2 / 3 (`sm`) / 4 (`lg`) / 7 (`xl`) across. **Heatmap** (new): counts over two dimensions as an ARIA grid with row and column headers, five quintile steps of `--chart-single` over `--card` (45–100%, the lowest 3:1 from the `muted` zero cell in both themes), roving focus with arrows and Home/End, a `Tooltip` with each cell's `cellLabel`, an optional legend and an `empty` state.
  [docs](https://design.vegastack.com/docs/components/kpi-card) · [docs](https://design.vegastack.com/docs/components/heatmap)

## 0.62.1

### Patch Changes

- [#947](https://github.com/vegastack/vegastack-design/pull/947) [`a7f253d`](https://github.com/vegastack/vegastack-design/commit/a7f253d1d5862775f13d8390b37bdd67491fe945) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RatingBars** (new): a short qualitative rating — a label, a row of `max` segments (default 5) of which the first `value` are lit, and a word after them (`valueText`). The root is one `role="meter"` named by `label` with `aria-valuetext` set to `valueText`; the segments are `aria-hidden`. Lit segments take `bg-primary`, unlit ones the `bg-muted` track that `Progress` uses; `value={null}` lights none. `size` is `default` (12×8px segments) or `sm` (10×6px). Server-safe, no motion.

## 0.62.0

### Minor Changes

- [#946](https://github.com/vegastack/vegastack-design/pull/946) [`5d77cef`](https://github.com/vegastack/vegastack-design/commit/5d77cef400e9e611477e3f81705be1ae265dcbb8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **SettingsSection** `layout`: `"split"` puts the title, description and actions in a sticky left column (18rem at most, `top-20`) beside the children from 768px, and stacks like the default `"stacked"` below it. `"stacked"` is unchanged.
  [docs](https://design.vegastack.com/docs/components/settings-row)

### Patch Changes

- [#946](https://github.com/vegastack/vegastack-design/pull/946) [`5d77cef`](https://github.com/vegastack/vegastack-design/commit/5d77cef400e9e611477e3f81705be1ae265dcbb8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AgentPanel** and **AgentStateBadge**: the `no-action` state now reads "Nothing to do" (was "No action needed").
  [docs](https://design.vegastack.com/docs/components/agent-panel)

## 0.61.1

### Patch Changes

- [#945](https://github.com/vegastack/vegastack-design/pull/945) [`4455d83`](https://github.com/vegastack/vegastack-design/commit/4455d8300a214853d0fc8cfe588d90bd57f01da0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **SearchableSelect** `selectAll`: the select-all row's box is now a drawn, decorative mark in `Checkbox`'s look (a `border-input` square, `primary` fill with a check when all are selected, a minus when some are) instead of a `Checkbox`, so `searchable-select` no longer imports the checkbox engine into every picker's first load. Behaviour, `aria-selected` and `data-state` are unchanged.
  [docs](https://design.vegastack.com/docs/components/searchable-select)

## 0.61.0

### Minor Changes

- [#944](https://github.com/vegastack/vegastack-design/pull/944) [`2a833c9`](https://github.com/vegastack/vegastack-design/commit/2a833c97ba09901056f162377b36b30dfc50c0ac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `LinkProvider`: one rule for every link, set once at the app root — a plain click on an in-app link (a path, or a full address on the app's origin) is the router's navigation in the same tab, a modified or middle click stays the browser's, another origin opens a new tab. `MarkdownView`, `InlineChip`, `RecordChip`, `DataList`, `TextEdit` (read-only links and the link card's Open) and every `linkRender` default (`AppLink`) read it; their own props still win. `useStickToBottom`: a chat thread stays on its newest line while the reader is there (streamed words, an activity block opening, an image loading), lets go only when the view really moves up, re-pins at the bottom or on Jump to latest, and always shows a send — use it with `MessageScroller`'s `autoScroll` off, whose engine stops following after a wheel or key at the bottom.

## 0.60.3

### Patch Changes

- [#943](https://github.com/vegastack/vegastack-design/pull/943) [`122e2c3`](https://github.com/vegastack/vegastack-design/commit/122e2c3ee32deb457b97c53cdbc45cada1970e58) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **BrandLogo** (new): a provider, tool or channel's mark in a small monochrome tile — the `muted` fill with the `foreground` ink in both themes, never brand colours. Fourteen brands (`anthropic`, `openai`, `google`, `openrouter`, `claude`, `claude-code`, `chatgpt`, `codex`, `cursor`, `copilot`, `gemini`, `slack`, `gmail`, `mcp`): Simple Icons 16.37.0 paths (CC0) drawn through `BrandIcon`'s `mono` variant, or the brand's first letter where Simple Icons has no CC0 mark (`openai`, `chatgpt`, `codex`, `slack`; `copilot` is MIT there). `size` is `default` (`size-5`) or `sm` (`size-4`); without `label` it is decorative (`aria-hidden`), with it `role="img"`. Server-safe.
  [docs](https://design.vegastack.com/docs/components/brand-logo)

- [#943](https://github.com/vegastack/vegastack-design/pull/943) [`122e2c3`](https://github.com/vegastack/vegastack-design/commit/122e2c3ee32deb457b97c53cdbc45cada1970e58) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **SearchableSelect** `selectAll` (with `multiple`): a first "select all" row, `selectAll.label(total)`, whose checkbox is checked, mixed or empty with the selection. Choosing it (click, Enter or Space) selects every enabled option or clears them all, through `onValueChange`; it is an `option` with `aria-selected`, first in arrow order, and hidden while the search field has text. Without `multiple` it is ignored with a development warning.
  [docs](https://design.vegastack.com/docs/components/searchable-select)

## 0.60.2

### Patch Changes

- [#942](https://github.com/vegastack/vegastack-design/pull/942) [`d85401f`](https://github.com/vegastack/vegastack-design/commit/d85401f6a3d395bb6ef9c0ad94576171743b176f) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 `FieldCellDisplay variant="cell"`: a person cell no longer shrinks its people as the column narrows. Every person keeps their avatar and whole name, one after another, and the line clips at the cell's edge, like the file cell.

## 0.60.1

### Patch Changes

- [#941](https://github.com/vegastack/vegastack-design/pull/941) [`470df2a`](https://github.com/vegastack/vegastack-design/commit/470df2a300a70471509b34ce6da1a0edd14a7d2f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Citation pills hold their place.

  - `MarkdownView` `streaming`: a whole `[[n]]` marker in the block still arriving renders as its pill straight away (a list answer no longer shows raw `[[1]]` until it ends); a half-written marker still waits.
  - `MarkdownView` citations: the word before a pill and the pill sit in one `citation-run` that never wraps (`data-slot="markdown-citation-run"`), so a pill never starts a line alone; a no-break space couldn't hold a button.

## 0.60.0

### Minor Changes

- [#940](https://github.com/vegastack/vegastack-design/pull/940) [`cc850e8`](https://github.com/vegastack/vegastack-design/commit/cc850e8574a57b51f837666b2660c9188ae6710f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Agent chat, ground up: a reading type scale, a citation pill, and the parts a conversation needs.

  - `@vegastack/design`: `proseReading` and `proseReadingClassName`, the reading overlay on `prose` (TYP-20): the document's 14/24 body (16/26 on a coarse pointer or a narrow window) under the compact headings, 12px between paragraphs and lists, 4px between list items.
  - `MarkdownView`: `typeScale="reading"` for long-form agent and AI text; `streaming` completes the last block of a stream (open code fence, code span, `**`, `*`, `~~`; a half-written link shows its words, a half-written `[[n]]` waits) and renders citations in settled blocks only; `completeStreamingMarkdown` is exported.
  - Citations: a `[[n]]` marker is now a numbered pill on the text's middle line instead of a superscript, so it keeps the line's height; adjacent markers group into one pill ("1 +2") whose card lists every source (`MarkdownCitationMarker` gains `more`). Without `onSelect`, a click or tap opens the card and never navigates.
  - `message-parts`: `MessageBubble` (a person's message on the muted surface, line breaks kept, reading metrics), `MessageTime` (`RelativeTime` for a message, `reveal` `always` or `hover`), `MessageSourceList` (a rounded "Sources · N" pill with site icons that opens to numbered link rows; `MessageSource`), and `MessageActivity` with `MessageActivityNote`, `MessageActivityStep` and `MessageActivityResults` (the turn's thinking and steps: a shimmer and live timer while running, a summary and `ms` when done, opens while running and closes once a second after, a timeline with nested results). `MessageStepStatus` gains `pending`. `MessageActions` sizes every `Toggle` to the 28px square of `Button size="icon-sm"`.
  - `ChatComposer`: `notice` with the new `ChatComposerNotice` (icon by `tone`, an action, ✕ through `onDismiss`, `live`), attached to the top of the box; `onRemoveLastAttachment` for Backspace in an empty box; the box takes the larger radius and a light shadow in light mode.

### Patch Changes

- Updated dependencies [[`cc850e8`](https://github.com/vegastack/vegastack-design/commit/cc850e8574a57b51f837666b2660c9188ae6710f)]:
  - @vegastack/design@0.13.0

## 0.59.2

### Patch Changes

- [#939](https://github.com/vegastack/vegastack-design/pull/939) [`cc8c3f1`](https://github.com/vegastack/vegastack-design/commit/cc8c3f147616ba7b24227911ab4efec191634c29) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **DataGrid**: the frozen edge's scroll shadow ends at the summary row when the grid is scrolled to its end, instead of running down the `endSpacer` band below it. The strip now sits in the scrolled content, sticky at the frozen columns' end, and is exactly as tall as the table.

## 0.59.1

### Patch Changes

- [#938](https://github.com/vegastack/vegastack-design/pull/938) [`0a3852d`](https://github.com/vegastack/vegastack-design/commit/0a3852deeab17b9f591ac255e60515aff22399ee) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **DataGrid**: once the grid scrolls sideways, the frozen columns' edge shows a soft 4px shadow from the header through the summary row (light theme). The old per-cell shadow never painted: a table that collapses its borders draws no outer shadow on its cells. In dark theme there is no shadow; the frozen edge's `columnDividers` line brightens instead. The frozen edge's divider now also runs through the summary row.

## 0.59.0

### Minor Changes

- [#937](https://github.com/vegastack/vegastack-design/pull/937) [`31abc8a`](https://github.com/vegastack/vegastack-design/commit/31abc8a876436f603931e4c97894722d8de05aca) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `AgentQuestionForm` and `AgentQuestionAnswers`: an agent asks one to five questions at once. Every option shows its description, the first is marked Recommended, and the person can answer in their own words and add a note. One single-choice question is compact (picking an option sends it); a batch steps through header chips, radio or checkbox choices with number keys, option previews in a monospace panel, Back and Next, and a review before "Submit answers". `AgentQuestionAnswers` lists what was answered, in full.

## 0.58.0

### Minor Changes

- [#936](https://github.com/vegastack/vegastack-design/pull/936) [`ec88d7e`](https://github.com/vegastack/vegastack-design/commit/ec88d7e31ba3b6ba0d45851bd11d3600999767fa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `TextEdit`'s `@` menu keeps its answers for the whole tab under `mentions.cacheKey`, shared by every editor with that key; a focus prefetches the bare `@` answer (`prefetchMentions`, `clearMentionCache`), so the menu opens on rows that typing filters until the answer comes. A query starting with a kind (`@task `) or <kbd>Tab</kbd> asks for that kind only (`search`'s `only`), shown as a chip in the menu's header. A failed search offers Retry. `mentions.order: "answer"` keeps the source's group order. `SuggestionMenu` takes `header` and `statusAction`.

## 0.57.4

### Patch Changes

- [#934](https://github.com/vegastack/vegastack-design/pull/934) [`fef0ca4`](https://github.com/vegastack/vegastack-design/commit/fef0ca435549081e064b6d05083e53f54ac132b6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `MarkdownView` takes `linkOrigin` and `onNavigate`. A link on the app's own origin renders as its in-app path (no new tab, no domain after it), and a plain click on an in-app link calls `onNavigate`, so a host's router changes the page without a reload and a side panel around the view stays open. Modified clicks stay the browser's; external links still open a new tab.

## 0.57.3

### Patch Changes

- [#935](https://github.com/vegastack/vegastack-design/pull/935) [`4358c6d`](https://github.com/vegastack/vegastack-design/commit/4358c6d89d748493d5053329cd152b0394c63a1b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AgentPanel` takes `questionWait`: for a viewer who may not answer the agent's question, whom it waits on ("Waiting on Priya to answer."), as a plain sentence after the question's quoted words, or alone when the viewer isn't shown them.

## 0.57.2

### Patch Changes

- [#933](https://github.com/vegastack/vegastack-design/pull/933) [`a53ecf4`](https://github.com/vegastack/vegastack-design/commit/a53ecf4300573e809937d712f9e77187ef52f9b3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Fixes from a viewport sweep at 1440 and 390 px:

  - `AppShellAside`: a closed panel lays out no resize handle. The handle's hit area reached 12px past a closed docked panel at the window's edge, so every page without the panel open scrolled sideways.
  - `ActivityValue`: a field's own display inside it (a status chip, a number a cell right-aligns) reads inline at its own width, so "Quote value to ₹5,88,000.00" stays one phrase instead of breaking onto a line of its own with the value at the far edge.
  - `DocumentLayoutDecisionBarActions`: on a phone a lone answer (Cancel review) stays at the end of the text's line; two or more still take a full row. A one-answer bar is about 58px tall instead of 80.
  - `ActivityEvent`: the dot before the time travels with it, so a wrapped line never ends on "·".
  - `AgentPanel` takes `reasonHelp` (a Learn more link): it follows a paused, failed or blocked card's reason, outside a failure's quotes, instead of inside them.

## 0.57.1

### Patch Changes

- [#932](https://github.com/vegastack/vegastack-design/pull/932) [`ebac4b7`](https://github.com/vegastack/vegastack-design/commit/ebac4b754ef110a8f9e492191b83d9a564fefd01) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `FieldCellDisplay` `variant="cell"`: a person's name that doesn't fit its cell ends in an ellipsis, and the whole name shows on hover, focus or tap (`TruncatedText`), instead of being cut off mid-letter. The avatar keeps its size; every person still shows as avatar and name.

- [#931](https://github.com/vegastack/vegastack-design/pull/931) [`f7ac482`](https://github.com/vegastack/vegastack-design/commit/f7ac4824223a40ebf38347b51ec2ae4fc95b115c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `text-edit-markdown` escapes a `[`, a backtick, `*`, `_` or `~` only where Markdown could read it as syntax. A `[` is escaped at a line's start, inside link text, or in a block that holds a `](`, `][` or `]:`; a backtick, `*`, `_` or `~` is escaped only when its block holds another one, the writer's own delimiters included. Plain text such as `["a", "b"]`, `see [1]`, `~5 min` or `a*b` is now written as typed, so a chat message or comment reaches its reader unchanged instead of with `\[` and `\~`.

## 0.57.0

### Minor Changes

- [#930](https://github.com/vegastack/vegastack-design/pull/930) [`76bf898`](https://github.com/vegastack/vegastack-design/commit/76bf89809d8a7b211f6d9d7416f73cf15e3538b5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `DocumentLayoutDecisionBar` sticks at the top of the scroll container (`--document-layout-bar-top`, 0 unless a host sets it) instead of 56px down it, where text showed above the bar in a peek or an app shell's scroll area. `AgentPanel` runs take `summary`, what the run changed ("1 change · Status, Lines · 12:11"), cut short before the count or the buttons are.

## 0.56.0

### Minor Changes

- [#929](https://github.com/vegastack/vegastack-design/pull/929) [`7f67dfe`](https://github.com/vegastack/vegastack-design/commit/7f67dfe80f0865bf935da5923d9e8e1e2e9cd70f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `DelegatePopover` takes `error` and `onRetry`: when the agents couldn't be read it says so with Try again, instead of skeletons forever or the connect state (which would claim there are none). `AgentStateRing` takes `glyph`, which badges a ringed state's icon (needs you, failed) on the avatar's corner, so a narrow cell never tells the state by colour alone.

## 0.55.0

### Minor Changes

- [#928](https://github.com/vegastack/vegastack-design/pull/928) [`300a2dc`](https://github.com/vegastack/vegastack-design/commit/300a2dcb9f29f184a541d91520053f2a819376a0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `PopoverContent` takes `anchor` (an element, or a virtual element with `getBoundingClientRect`), forwarded to the positioner: a popover pointing at a point in the window lands right inside a transformed panel such as a side peek. `MakeTaskPopover` anchors to its line through it instead of a fixed 0×0 box, and follows the line as the page scrolls.

### Patch Changes

- [#928](https://github.com/vegastack/vegastack-design/pull/928) [`300a2dc`](https://github.com/vegastack/vegastack-design/commit/300a2dcb9f29f184a541d91520053f2a819376a0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `DelegatePopover`'s agent list takes the window's height it can (at least 6rem, at most 20rem) instead of a fixed 12rem, so a short window still shows more than two agents.

## 0.54.1

### Patch Changes

- [#927](https://github.com/vegastack/vegastack-design/pull/927) [`12cd8ba`](https://github.com/vegastack/vegastack-design/commit/12cd8ba7d971bacad0c7a9d576420af3c5e5dbc6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `FieldCellDisplay` and `FieldInput` group a rupee amount in lakhs and crores wherever it is read: `INR` 588000 reads ₹5,88,000.00, not ₹588,000.00. A small currency-to-locale map (`INR` → `en-IN`) sets a currency's own grouping; every other currency and `config.decimals` are unchanged.

## 0.54.0

### Minor Changes

- [#926](https://github.com/vegastack/vegastack-design/pull/926) [`6b592b0`](https://github.com/vegastack/vegastack-design/commit/6b592b0a4c65622586a397142e4fd5a26093171e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `InlineChip` takes any leading avatar: an `avatar` prop (a `Person`, drawn by `PersonAvatar` in its kind's shape) and the provider's `avatar(kind, id)`, so a chip can lead with the same face its `@` menu row shows instead of the kind's glyph.

## 0.53.3

### Patch Changes

- [#925](https://github.com/vegastack/vegastack-design/pull/925) [`bd56bf0`](https://github.com/vegastack/vegastack-design/commit/bd56bf0fe5a0608637dfd84b57c615d2cfc2d544) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🔧 `DataGrid`'s summary row has no line under it now, framed or not; the rule above it stays. A chosen `GridSummaryCell` function shows its chevron last, after the result: "Max 5,400 ⌄".

## 0.53.2

### Patch Changes

- [#924](https://github.com/vegastack/vegastack-design/pull/924) [`04c16fd`](https://github.com/vegastack/vegastack-design/commit/04c16fda1bd869f1caacf9aee77c94d5b2c04d7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 `DataGrid`'s sticky header and summary row keep their rules. The header's bottom line and the summary row's top line vanished while the grid scrolled, and the summary row's bottom line showed under some cells only: in the collapsed table model a row border stays with the table, and opaque sticky cells painted over it. Both rows now draw their rules in their own cells (the summary row above and below; in an embedded grid with nothing after the table, the frame's border is the line below), drawn once with no double line against the body. `GridSummaryCell`'s result truncates in a narrow column instead of overflowing into the next one; the function's name gives way first.

## 0.53.1

### Patch Changes

- [#923](https://github.com/vegastack/vegastack-design/pull/923) [`718faa3`](https://github.com/vegastack/vegastack-design/commit/718faa3e67bfea21c5dd35c7a409072cf7d4483b) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 Grid rows, single choices and the summary row. `FieldCellDisplay variant="cell"` lays every value out on the 20px text line (`h-5`): a choice chip's 24px target, an avatar or a link made a cell 36px, which with the row's 1px rule grew a `DataGrid` `short` row to 37px whenever such a column scrolled into view, so rows changed height while scrolling sideways (most visibly when zoomed in). A single choice can now be cleared: _Clear selection_ ends its list in a cell, and the field takes a clear control. `GridSummaryCell` fills its cell edge to edge with a square hover wash and no border, the summary row has no fill, the Σ is fainter at rest and always starts the cell, a chosen function reads "⌄ Max 5,400" in the column's alignment, and choosing _None_ no longer leaves "Summarize" showing until another cell is clicked.

## 0.53.0

### Minor Changes

- [#921](https://github.com/vegastack/vegastack-design/pull/921) [`db2ff9a`](https://github.com/vegastack/vegastack-design/commit/db2ff9ae29f803f132cefbd78efb4d2d9400eac8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `ApprovalCard` takes `decisions` and `link`, for a request with more than two answers. `linkPreview` and `fetchPreview` get `asked`: rendering asks for what the host holds, and contacts nothing until a person pastes the link or presses Show preview.

- [#921](https://github.com/vegastack/vegastack-design/pull/921) [`db2ff9a`](https://github.com/vegastack/vegastack-design/commit/db2ff9ae29f803f132cefbd78efb4d2d9400eac8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `Comments` take `editHint`, a line under the edit box read from what it holds. `TextEdit`'s `mentions` take `onPick`, called after a person picks from the `@` menu, with where the chip sits on screen.

## 0.52.2

### Patch Changes

- [#920](https://github.com/vegastack/vegastack-design/pull/920) [`2196e0d`](https://github.com/vegastack/vegastack-design/commit/2196e0d1fafbe867e09ffc0f6cb22a052295b326) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🔧 `DataGrid`'s summary row reads as a row of controls instead of an empty row. It sits on a `bg-muted` band, like a group row. Each `GridSummaryCell` picker now spans its column, so hovering anywhere in the cell washes it and a click there opens the picker. An unsummarised cell shows a Σ at rest and adds "Summarize" and its chevron on hover or focus (always on a touch screen). A chosen function shows its name, its value and the chevron ("Max 5,400 ⌄"), aligned with the column.

## 0.52.1

### Patch Changes

- [#919](https://github.com/vegastack/vegastack-design/pull/919) [`96ab742`](https://github.com/vegastack/vegastack-design/commit/96ab742c9f8a29d38d20e8d689fbf3c38164ff11) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 Pickers and the grid's summary row: `DateTimePicker` marks the chosen time with a check instead of a `primary` fill, and a chosen day in any popover calendar keeps its `primary-foreground` label on hover in the dark theme. A `FieldChoiceBadge` keeps its hue inside a highlighted Select, Combobox or Command row (`data-icon-tone`). In `DataGrid`, the summary row keeps one height before and after its picker mounts, and choosing a function there no longer scrolls the rows. `DataGrid`'s `short` rows are 36px (`h-9`, `py-1.5` cells) instead of the list's 32px compact step; `medium` (40px) and `tall` (80px) are unchanged. A filled `FieldCellDisplay variant="cell"` is now as tall as an empty one: its `TruncatedText` keeps the 24px target but lays out on the text line, so every row of a fixed-height grid is the same height.

## 0.52.0

### Minor Changes

- [#917](https://github.com/vegastack/vegastack-design/pull/917) [`21cd0a3`](https://github.com/vegastack/vegastack-design/commit/21cd0a3d52dd258b1159d4ca1a07ce34c00e0d44) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `Progress` and `ProgressIndicator` take `tone` (`default`, `warning`, `danger`), so a bar nearing or past a limit says so in the bar.

## 0.51.1

### Patch Changes

- [#915](https://github.com/vegastack/vegastack-design/pull/915) [`db111a2`](https://github.com/vegastack/vegastack-design/commit/db111a23832823438b2f2c9df0875a0a7fbce374) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `MarkdownView`: an image that fails after Show returns to its box with "Couldn't load this image" and Try again (`imageFailedLabel`, `retryImageLabel`), and a proxied image with no alt text is named by its source's file name in the `FileViewer`, not by the proxy's address.

## 0.51.0

### Minor Changes

- [#916](https://github.com/vegastack/vegastack-design/pull/916) [`06bd8cf`](https://github.com/vegastack/vegastack-design/commit/06bd8cf443a3bad05a92d43439343b9862d5a7d8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `ChatComposer` takes `queues`: the next message sends while the agent answers, for a host that holds it until the answer ends; Send stands beside Stop.

## 0.50.0

### Minor Changes

- [#914](https://github.com/vegastack/vegastack-design/pull/914) [`b74cfea`](https://github.com/vegastack/vegastack-design/commit/b74cfea6b7c73b229f143af6dbdcd7d68f8afe29) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `DelegatePopover` agents take a `note` and `noteTone`, and the popover takes a `beforeInstructions` row; `PeoplePicker` options take the same `note` and `noteTone`.

## 0.49.0

### Minor Changes

- [#913](https://github.com/vegastack/vegastack-design/pull/913) [`05aa8dc`](https://github.com/vegastack/vegastack-design/commit/05aa8dc76ecb990b7029596ebbd72a268ea51eb1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `CommentData` takes `agentWritten`: a body an agent wrote renders as `untrusted` with link domains and the item's `agentMarkdown` even while its author shows as a person, as when the app hides agents.

## 0.48.1

### Patch Changes

- [#912](https://github.com/vegastack/vegastack-design/pull/912) [`5bbeaf0`](https://github.com/vegastack/vegastack-design/commit/5bbeaf0029c4bbc27c83ea197ccd8deb1ad177e7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **`CommentPopover` has a surface.** It drew no fill, so a comment thread shown as a popover let the page read through it. It now draws `PopoverContent`'s floating surface, in light and dark. A `CommentThread` inside gives up its own border, fill and shadow, so nothing doubles, and looks as it did in the margin everywhere else. A `CommentComposer` keeps its border, its focus cue, and the popover draws none, with its hint, error and count kept off the popover's edge. A host that drops the rect and the content in the same render as `open` no longer flashes an empty box at the viewport's corner: the popover keeps the last of each for its exit.

## 0.48.0

### Minor Changes

- [#911](https://github.com/vegastack/vegastack-design/pull/911) [`1b0149e`](https://github.com/vegastack/vegastack-design/commit/1b0149e2a7a3697267ed2da7233b85dc5197894b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `MarkdownView` takes `untrusted`, for content an agent or an outsider wrote, so safety no longer depends on having a proxy: nothing loads or fetches by itself, images and media on this site need `allowedImagePaths`, bookmarks fetch no preview, and a blocked image's box names its real origin. `imageProxy` implies it. A `mailto:` shows its address under `showLinkDomains`. An agent's comment always renders this way with link domains; `CommentItem`, `CommentThread` and `CommentList` take `agentMarkdown` for its image paths and proxy.

## 0.47.0

### Minor Changes

- [#910](https://github.com/vegastack/vegastack-design/pull/910) [`1cbfcc3`](https://github.com/vegastack/vegastack-design/commit/1cbfcc3f1da0481cd613223e2e6c940dbedb400d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `MarkdownView` for content an agent or an outsider wrote: `imageProxy` turns a blocked image's box into "Image from acme.com" with Show, which loads through the host's proxy and fetches nothing before that (`blockedImageLabel`, `showImageLabel`), and `showLinkDomains` says where each external link goes, after its text. With `imageProxy` set, `*` in `allowedImageOrigins` no longer applies, the proxy's own address never loads by itself, and bookmarks fetch no preview. Links that leave the page without an `https://` prefix, such as `//host/path`, now open as external links.

## 0.46.0

### Minor Changes

- [#909](https://github.com/vegastack/vegastack-design/pull/909) [`f37ff46`](https://github.com/vegastack/vegastack-design/commit/f37ff461a8658b6d2d4d245f835e09a6d78f637b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `CommentWorkingRow`, for something still answering in a thread: `CommentThread` takes it in `working`, under the last reply, with what it is doing and a Stop, or the failure and a Retry. `CommentThread`'s `composer` takes `hint`, a line under the reply box that also describes it.

## 0.45.0

### Minor Changes

- [#908](https://github.com/vegastack/vegastack-design/pull/908) [`ebe4537`](https://github.com/vegastack/vegastack-design/commit/ebe4537937fd8ff00053ad21b95cb66b1ca9cd1e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `AppShellAside` and `AppShellAsideHeader`: a panel at the shell's end that stays across routes. Docked from 1280px, over the content below that, and a full-screen modal dialog on a phone, above the on-screen keyboard. It resizes from its start edge by pointer or keyboard, its children stay mounted through closing and breakpoints, and `AppShellAsideStateScript` with `useAppShellAsideCookie` makes a static shell paint it right the first time. `UploadPanel` stays clear of it through `--app-shell-aside-inset`.

## 0.44.0

### Minor Changes

- [#907](https://github.com/vegastack/vegastack-design/pull/907) [`788a0c8`](https://github.com/vegastack/vegastack-design/commit/788a0c8a57ee9411d14d9159e20906ec66869bcf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `SuggestionCard`: an agent offers one person a next step, in a card only they see. Items with optional ticks, the host's own buttons, a ⋯ menu, a footnote, the states `open`, `busy`, `accepted`, `expired` and `failed`, and a compact `variant="row"` for lists.

## 0.43.0

### Minor Changes

- [#906](https://github.com/vegastack/vegastack-design/pull/906) [`7cc9ea5`](https://github.com/vegastack/vegastack-design/commit/7cc9ea50a403afe782ba6c0b25fdbc1ac5e48007) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `ChatComposer`, the box a person talks to an agent in: `chips` above the text, `@` mentions, `onAttach` and `onFiles`, Enter to send, and Send that turns into Stop while `status` is `streaming`. `TextEdit` takes `submitOnEnter`, `header` (above the text in a boxed editor) and a handle's `openMentionMenu`, and its placeholder now follows the prop while the document is empty.

## 0.42.0

### Minor Changes

- [#904](https://github.com/vegastack/vegastack-design/pull/904) [`9433c12`](https://github.com/vegastack/vegastack-design/commit/9433c125f0dc999ecd64f8da5552a1e8a59349a8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **`ChipInput`, `FieldCellDisplay`, `FieldProperty`, `EditableCell` and `DataGrid` columns gain small props.** `ChipInput`'s `validate` may return a string: the entry is invalid, still added and marked, and the string is the message announced, read with the chip and the field, and shown under the box for as long as such a chip stays. `true`, `null` and `undefined` are valid; `false` keeps today's wording, so boolean validators work unchanged. `FieldCellDisplay` and `FieldProperty` take `mark` (`FieldCellMark`: `content`, `label`, `side`): a 12px adornment at either end of a displayed value with its own accessible name, shown on hover, keyboard focus and tap, and no tab stop in a grid. `readOnlyHint` on `FieldProperty`, `EditableCell`, `EditableCellRest` and a `DataGrid` column is for a value normally filled by something else: a mouse click opens nothing and there is no text cursor, while a double-click or a tap still opens the editor and the keyboard is unchanged. `EditableCell` also gains `leading` and `trailing`, beside the value and outside its edit button.

## 0.41.1

### Patch Changes

- [#905](https://github.com/vegastack/vegastack-design/pull/905) [`2d2a0a4`](https://github.com/vegastack/vegastack-design/commit/2d2a0a4e45bf816ecf1adddffa77bbe7395ddbc3) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **Grid cells and headers: file chips open the file, header menus hold the grid still, and a frozen primary header stays in its cell.** `FieldFile` gains an optional `href` (the host's file link): a grid cell's file chip opens it through the chip provider's `onOpen` (a file viewer) instead of the provider's record link, and an image thumbnail opens the same way. While a `DataGrid` header menu is open the grid is locked like an editing cell (the lock layer is exported as `CellLock`), so the grid can't scroll the menu away from its header. A frozen primary column's header label no longer reaches past its cell into the next column when the rows open (`onRowOpen`).

- Updated dependencies [[`2d2a0a4`](https://github.com/vegastack/vegastack-design/commit/2d2a0a4e45bf816ecf1adddffa77bbe7395ddbc3)]:
  - @vegastack/design@0.12.4

## 0.41.0

### Minor Changes

- [#903](https://github.com/vegastack/vegastack-design/pull/903) [`673fc20`](https://github.com/vegastack/vegastack-design/commit/673fc2018cd458c48cc37816618c22a847aeeab7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Message parts, for an agent's turn in a chat or thread: `MessageSteps` and `MessageStep` (one quiet line that opens to what the agent did), `MessagePlan` (a checklist edited in place), `MessageStatus` and `MessageNotice`, `MessageChange` (what changed, with Undo at the end of the row), `MessageHandoff`, `MessageSources`, `MessageDisclaimer`, `MessageActions`, `MessageVersionSwitch` and `MessageFold`. `StatusLine` takes `live`, on by default; these parts turn it off, since a conversation is a `role="log"`.

## 0.40.0

### Minor Changes

- [#899](https://github.com/vegastack/vegastack-design/pull/899) [`65e9d85`](https://github.com/vegastack/vegastack-design/commit/65e9d85c66e5d711e4f590118edd4e28d2e9e6f6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Agent identity and attribution. `PersonAvatar` takes `actingFor`: the member an agent works for as a small offset circle at the hexagon's corner, from `sm` up. An image mark takes `srcDark` (a dark-theme variant; either stands in when the other fails) and `small` (a glyph for the 16 and 20px steps, or `false` for the bot there). `PersonName` takes `variant="compact"` ("Claude Code · Manoj") for pickers. `AgentState` adds `not-started`, `quiet`, `paused` and `no-action`, and `approval` now reads "Needs approval"; `AgentPanel` gives each its sentence and one action (`lastUpdateAt`, `pausedReason` with `onResume`, `onReview`, `onGiveAccess`), and `AgentStateRing` rings only the states that need someone. `AgentHoverCard` and `AgentCard` become the agent's lanyard: a 40px hexagon, `kindLabel`, `owner`, `description`, `badges`, a muted technical `footer`, and Open agent as a link (`href`, `linkRender`). `PeoplePicker` options take `group` (with `groupOrder`) and `hint`, and agent rows read compact with the "Agent" label (`agentLabel={false}` to turn it off). `DelegatePopover` agents take `mark`, `hue` and `hint`; `renderPicked` shows the host's step for a picked agent; `connectHref` makes the connect link a real link; its heading reads "Agents you can use" and its link "Connect an app". `AgentPanelAgent` takes `hue`. `agentShapeTarget` with `AgentShapeLayer` replaces the mask on an agent's hover-card trigger: its tints sit on a hexagon layer behind the avatar, so `actingFor` and `indicator` are not clipped, and the trigger hugs avatars of any size. Enter on a focused hover-card trigger steps into the card. `personDisplayName` reads "Claude Code for Manoj" (was "Claude Code (for Manoj)"), and so does `AgentEditBanner`. ⚠️ Renamed: `Person.via`, `AgentPanelAgent.via` and `DelegatePopoverAgent.via` → `for` (the `person-name-via` slot → `person-name-for`); `onViewAgent` → `onOpenAgent` and `labels.viewAgent` → `labels.open` ("Open agent"); `labels.wantsApproval` is gone (the approval's word is `stateLabels.approval`).

### Patch Changes

- Updated dependencies [[`65e9d85`](https://github.com/vegastack/vegastack-design/commit/65e9d85c66e5d711e4f590118edd4e28d2e9e6f6)]:
  - @vegastack/design@0.12.3

## 0.39.1

### Patch Changes

- [#902](https://github.com/vegastack/vegastack-design/pull/902) [`6e001aa`](https://github.com/vegastack/vegastack-design/commit/6e001aac58a7328b1bf1b825fe0305f4861365d0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `InboxItem`'s thread rail is one unbroken line past a middle event. The rail runs that event's full height and the connector masks off the rail's pixel column, leaving only the curve, which removes the small gap where the curve left the rail before the rail resumed. The last event has no rail and keeps its whole connector.

- [#901](https://github.com/vegastack/vegastack-design/pull/901) [`396a39b`](https://github.com/vegastack/vegastack-design/commit/396a39b890393062da8a53c1336b6df8003c49d9) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **Grid cells: files show as chips, and the date, date-time and link triggers sit flat.** `FieldCellDisplay variant="cell"` shows every file as its `InlineChip` (type icon and name, as a page shows it), or a small `Thumbnail` when the file carries the new optional `FieldFile.thumbnailUrl`, on one line that clips like the person cell — no "+N", no scroll bar. `DatePicker`, `DateTimePicker` and `SearchableSelect` gain `flat` (off by default): no border, fill or shadow, and no open tint while the popup is open. `FieldCellEditor variant="cell"` turns it on for its date, date-time and link editors, so only grid cells change.

- Updated dependencies [[`396a39b`](https://github.com/vegastack/vegastack-design/commit/396a39b890393062da8a53c1336b6df8003c49d9)]:
  - @vegastack/design@0.12.2

## 0.39.0

### Minor Changes

- [#898](https://github.com/vegastack/vegastack-design/pull/898) [`0f57b83`](https://github.com/vegastack/vegastack-design/commit/0f57b83b239a0f5666bc70379bac5685c93518a7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **NumberField** takes `decrementLabel` and `incrementLabel` for its steppers' accessible names, which were fixed English. The defaults are unchanged ("Decrease", "Increase").

- [#898](https://github.com/vegastack/vegastack-design/pull/898) [`0f57b83`](https://github.com/vegastack/vegastack-design/commit/0f57b83b239a0f5666bc70379bac5685c93518a7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **New: `RecurrencePicker` (item `recurrence-picker`) and `TimeField` (item `time-field`).** `RecurrencePicker` is the body of a repeat popover: presets as a radio group (an optional `noneLabel` row, then the host's presets, then "Custom…"), and a custom editor — Every [n] [day/week/month/year], the weekdays (a multiple toggle group named in full), the month day ("day [n]", "the [second] [Monday]", "the last day", with the 29–31 hint), an optional time, Ends (Never / On a date / After n times) and the host's `extra` fields — over the host's next dates as chips in a polite live region (`preview`, `previewLoading`, `previewError`, `timeZoneLabel`). It edits a plain `RecurrenceValue` (exported with `Weekday`, `RecurrenceFrequency`, `RecurrenceOrdinal`, `RecurrenceMonthRule`, `RecurrenceEnds`, `RecurrencePreset`, `RecurrencePickerView` and `RecurrenceLabels`), computes no dates and ships no RRULE engine; `view`/`onViewChange` let the host grow its popover for the custom editor, and every string is in `labels`. `TimeField` is a typed time of day, `"HH:mm"` in and out, on the locale's or a chosen 12/24-hour clock, stepped by the arrow keys (`step`, default 15 minutes) within `min` and `max`.

### Patch Changes

- [#898](https://github.com/vegastack/vegastack-design/pull/898) [`0f57b83`](https://github.com/vegastack/vegastack-design/commit/0f57b83b239a0f5666bc70379bac5685c93518a7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **NumberField** no longer looks disabled at its `min` or `max`. Base UI disables the stepper at a bound, and `InputGroup` dimmed the whole field for any disabled descendant, so a field holding its minimum showed at half opacity and failed text contrast. Only a disabled input dims the field now; the stepper at its bound is still muted on its own.

- [#898](https://github.com/vegastack/vegastack-design/pull/898) [`0f57b83`](https://github.com/vegastack/vegastack-design/commit/0f57b83b239a0f5666bc70379bac5685c93518a7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `parseTimeOfDay` (`date-time`) reads back what `formatTimeValue` writes in every locale: the locale's own digits ("٩:٣٠ ص") and a day word before the time ("오전 9:30"). A `DateTimePicker` or `TimeField` in those locales marked its own display invalid when one digit was edited.

## 0.38.2

### Patch Changes

- [#900](https://github.com/vegastack/vegastack-design/pull/900) [`de6fdb4`](https://github.com/vegastack/vegastack-design/commit/de6fdb41803f3b47da7593ed71b130ace778d3a4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `InboxItem`'s thread rail no longer doubles up beside a middle event's curve. `--border` is translucent, so the rail and the connector's own start border read as a brighter stretch where they overlapped; the rail now takes over from the curve 6px down, where the curve leaves its pixel column, so each height draws one line.

## 0.38.1

### Patch Changes

- [#897](https://github.com/vegastack/vegastack-design/pull/897) [`69ed8e3`](https://github.com/vegastack/vegastack-design/commit/69ed8e33fdb30c566477d1ebd47b88fe0dd62aef) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Two-letter initials are no longer cut by the next avatar in a stack ("MK", not "MI"): an avatar the next one overlaps centres its initials on the part still showing. `PERSON_AVATAR_STACK_RING` carries the rule for avatars that are the stack's own children, and the new `PERSON_AVATAR_STACK_ITEM` for an item that wraps its avatar (`AvatarStack`'s hover-card triggers). `InboxItem`'s 28px avatar steps its initials down to 10px and up a pixel when it wears a corner badge, so the letters sit clear of it.

  `InboxItem`'s thread rail drops from under the avatar's centre and each expanded event curves into its own avatar with a 10px radius, like a thread's connectors; the rail runs on past middle events and stops at the last one's curve.
  Every vertical of the thread (the rail and each connector) is a 1px start border at the same whole-pixel offset, so the rail and a connector never show as two lines side by side at any zoom.

## 0.38.0

### Minor Changes

- [#896](https://github.com/vegastack/vegastack-design/pull/896) [`993d9e7`](https://github.com/vegastack/vegastack-design/commit/993d9e737d4123a6116afca44d3d04013e515972) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Agents read agent-first, with no label in rows and feeds. `PersonName`, `personDisplayName` and `personAccessibleName` say "Claude Code for Manoj" (was "via"). `PersonName`'s `agentLabel` now defaults to `false`, since the hexagon already says agent. `ActivityEvent` and `Comments` no longer add the purple "Agent" label; hover cards keep it. `AgentSlot` (the Delegate property) gives the agent's name the room: its state is the icon alone, with the word in a tooltip and for screen readers. `AgentPanelAgent` takes `mark`, which the panel, slot, chip and hover card pass to the avatar. The hover card's facts read "For Priya · claude.ai · Read & write", with `provider`. ⚠️ Hosts that relied on the default label pass `agentLabel`.

### Patch Changes

- Updated dependencies [[`993d9e7`](https://github.com/vegastack/vegastack-design/commit/993d9e737d4123a6116afca44d3d04013e515972)]:
  - @vegastack/design@0.12.1

## 0.37.0

### Minor Changes

- [#895](https://github.com/vegastack/vegastack-design/pull/895) [`cdb026c`](https://github.com/vegastack/vegastack-design/commit/cdb026cb8a3e7a284cd709fba1c8a79e1c09d090) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Sidebar: a list that scrolls now says so (LAY-21). `SidebarContent` fades only the edge with more to show (`scroll-fade-y`), `SidebarFooter` casts a soft top shadow while items sit under it, and on a fine pointer's hover a small ⌃/⌄ button pages about a screenful beside a thin scrollbar. Nothing shows when the list fits or in the icon rail; the phone drawer keeps only the fades and the shadow. New `scrollUpLabel` / `scrollDownLabel` props name the buttons.

## 0.36.0

### Minor Changes

- [#891](https://github.com/vegastack/vegastack-design/pull/891) [`11db94d`](https://github.com/vegastack/vegastack-design/commit/11db94db1a7174f9aac0aa41a79d64217fc29797) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `PersonAvatar` gives agents their own look: a soft hexagon (circles stay for people, rounded squares for teams and workspaces) with the same hairline, a `mark` slot for the provider's logo or the workspace's own assistant (an image `{ src, alt, fit, tile }` or a node, inset on a neutral tile or full-bleed, falling back to the bot when the image fails), an agent's own `hue` (purple when none) and `agentFallback="initials"`. `size` gains `2xs` (16px), `xs` (20px) and `xl` (64px), and the initials, icons (about 60% of the shape) and marks scale with every step, so no caller resizes an avatar with a `className`. A new `indicator` slot puts a presence dot or state icon at the corner of a circle or a hexagon. In stacks, a hexagon's gap follows its shape, and `AgentStateRing` rings the hexagon. An agent with an image no longer carries the corner bot badge, because the hexagon already marks it as an agent. `AgentStateBadge` now truncates its word and gains `iconOnly`, which shows the state icon with the word in a tooltip, for dense rows.

## 0.35.2

### Patch Changes

- [#894](https://github.com/vegastack/vegastack-design/pull/894) [`7eeee1c`](https://github.com/vegastack/vegastack-design/commit/7eeee1cfa63a330982b5db2d1bef9f92a546bd9b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AppShellHeader` lines its edge controls up with the page: the sidebar trigger's icon now starts at the page gutter, where the content below starts, and on a phone the Search and Inbox icons end where the content ends. An actions slot with nothing in it (an unfilled portal target) no longer leaves a gap at the end of the bar. `RecentStrip`'s scroll buttons move into their own column at the strip's end, so they never sit over a half-visible card; the list fades where a card is cut. A card's icon tile now sits 8px from the card's edge on every side, which gives the title 8px more room.

## 0.35.1

### Patch Changes

- [#892](https://github.com/vegastack/vegastack-design/pull/892) [`62c9fb2`](https://github.com/vegastack/vegastack-design/commit/62c9fb29be735d295ef3bce99f415e3d31821472) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 Comments, docs and examples name the VegaStack web app instead of a customer: the review references in `Board`, `DataGrid`, `DataListPager`, `DataList`/`DataGrid` row states, `FieldProperty`, `InlineChip` and `TextEdit`'s `group` example, plus the public docs pages and previews. No behaviour change.

## 0.35.0

### Minor Changes

- [#893](https://github.com/vegastack/vegastack-design/pull/893) [`bb98551`](https://github.com/vegastack/vegastack-design/commit/bb98551a5bc5667c60f9791276ec4c416792411c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `InboxItem`'s expanded events leave the indented text column: they run across the row's full width under a thread rail that drops from the row's avatar, each event on a short elbow to its own 16px avatar, which lines up with the title and sits on the event's first line however the text wraps (an event without an actor gets a small dot). An event line is now one paragraph, so a long one wraps as a sentence. The unread dot moves from the start gutter to just before the time (6px, 6px gap), so the row keeps its normal start inset; the time column is 64px at least instead of exactly. `PersonAvatar`'s initials fit the size it is drawn at: 10px under 24px, one 9px initial under 18px, and 10px in a stack, where the next avatar covers the circle's edge ("MK", not "MI"). The new `PERSON_AVATAR_STACK_RING` gives a stack's ring the colour of the surface beneath it (card, popover, dialog or sheet, else the page), and `AvatarStack`, `PeoplePicker`'s chosen avatars and the Inbox's actors use it, so a stack on a card no longer wears dark halos. `AvatarStack`'s trigger has no fill at rest, on hover or while its list is open, so no box shows behind the avatars.

## 0.34.0

### Minor Changes

- [#890](https://github.com/vegastack/vegastack-design/pull/890) [`05c71c4`](https://github.com/vegastack/vegastack-design/commit/05c71c45f2112932c971bd275d0c2554900d3cda) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AgentPanel`'s rail card drops the "Agent" title and label. Its header is the agent's avatar, its name (which gets the room and truncates last) and one muted line, "For Priya · claude.ai", built from the new `agent.provider` and `labels.forOwner`. The state is one status block: the icon and word with short facts, then one sentence and at most one action, all at the word's inset. A queued hint no longer starts at a different inset from the line above it. A finished card's disconnect joins its sentence ("… has since been disconnected.", with Reconnect when `onReconnect` is set) instead of floating under the action. Failed shows Retry only (Remove stays in ⋯). Blocked reads "Can't start" with Reconnect, or else Remove. Only a question or an approval sits on the warning tint, now the subtle translucent tint `Alert` uses, in both themes. Row actions are secondary or outline, never primary. `queuedHint` takes the host's own words, and the default no longer says "your machine" (`labels.waiting` now reads "Waiting to start."). `showLatest={false}` drops Latest where the page has its own Activity feed. `runsLayout="line"` shows one compact Runs line ("Runs · 3 changes · 2h ago · View · Undo"). Runs read the same everywhere: the heading is "Runs", and a row reads "3 changes · 10:42" with no "Run ·" prefix. The count never truncates, and the time drops out whole when there's no room. ⚠️ `labels.disconnected` is now a function of the agent's name, `labels.run` is the bare count, and the `blocked` state word is "Can't start".

## 0.33.1

### Patch Changes

- [#889](https://github.com/vegastack/vegastack-design/pull/889) [`f8c6c8f`](https://github.com/vegastack/vegastack-design/commit/f8c6c8fac2e501e794c4076c80d07df842c4a8f1) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🔧 `DataGrid` takes `fill="flex"`: the grid fills the room its flex-column parent leaves by layout instead of measuring it, so a filter row or banner that comes or goes above it resizes the viewport in the same frame and the horizontal scroll bar stays at the bottom instead of jumping and settling back. The host gives it a bounded column (`AppShellPage size="full"`, `AppShellBleed className="flex-1"`); `fill` (measured) is unchanged.

## 0.33.0

### Minor Changes

- [#888](https://github.com/vegastack/vegastack-design/pull/888) [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🧩 `AgentEditBanner` takes `onApprove`: an Approve button beside Undo (outline, like every banner action) for "these changes are fine", named `labels.approveName(agent)` ("Approve Claude (via Manoj)'s changes"). A new `status="approving"` spins it; it and `undoing` each disable every action, so an approval and an undo never race. Each `moreAgents` row takes `onApprove` too. The banner stores nothing: the host keeps the approval and stops rendering the banner.

- [#888](https://github.com/vegastack/vegastack-design/pull/888) [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🧩 **New: `DateTimePicker`, a date and a time in one picker.** One trigger ("Nov 3, 2026, 9:00 AM") opens one popup with the calendar and, beside it, the time: a field to type one ("930", "9:30 pm", "21:30") over the day's times every `step` minutes. Picking a day keeps the popup open for the time (a day alone takes `defaultTime`, 09:00); picking or entering a time closes it. The value is an instant, shown and edited on the reader's clock (`timeZone`, else `TimeZoneProvider`); a skipped wall time moves past the DST gap and a repeated one keeps its offset. It ships in the `date-picker` item beside `DatePicker` and `DateRangePicker`, with their sizes, `ghost` tier, clear control and `Field` wiring. `FieldInput type="datetime"` and the grid's date-time cell editor use it in place of the browser's native time input: the cell's popup opens with the editor, <kbd>Tab</kbd> steps inside it, a time commits (Enter moves down) and closing it with nothing changed cancels. The `date-time` lib exports `zonedParts`, `fromZoned`, `parseTimeOfDay`, `formatTimeValue` and `localeHourCycle`.

### Patch Changes

- [#888](https://github.com/vegastack/vegastack-design/pull/888) [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **An invalid outline button keeps its red border in dark.** Outline's `dark:border-input` outranked `aria-invalid:border-destructive`, so an invalid `DatePicker` trigger (and any invalid outline `Button`) showed a plain border in dark mode. `Button` keeps upstream's own `dark:aria-invalid:border-destructive/50`, the same dark invalid border an `Input` has.

- [#888](https://github.com/vegastack/vegastack-design/pull/888) [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **A disabled button no longer presses.** `Button` keeps pointer events while disabled (FRM-4), so a click still matched `:active` and shifted it 1px; inside a scroll container such as `PopoverBody` that transform counted toward overflow and grew a scroll bar on Windows. The press translate and the default/destructive press fills now skip a disabled or loading button.

- [#888](https://github.com/vegastack/vegastack-design/pull/888) [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **The selection bar paints above the grid.** `DataGrid` rendered its selection `ActionBar` inside the stacking context it creates for its sticky layers, so the summary row (`z-20`) and frozen columns (`z-30`) drew over the bar (`z-10`) wherever they met, as with 152 rows selected. The isolation now sits on `data-grid-viewport-frame`, round the layers it holds, and the bar, its end band and spacer, the `inert` exit and the `--dock-inset-bottom` docking are unchanged; dialogs and popovers opened from the bar still paint above it.

- Updated dependencies [[`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c), [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c), [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c), [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c), [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c)]:
  - @vegastack/design@0.12.0

## 0.32.1

### Patch Changes

- [#887](https://github.com/vegastack/vegastack-design/pull/887) [`4e693ea`](https://github.com/vegastack/vegastack-design/commit/4e693eae390f8399ed2abf0ee2f6c8bc881eeba6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 No more lost input. `ChipInput` gains `onPendingChange(pending)`: the text still in the input (`null` when empty) and whether a commit refused it (too long, past `max`), with the input `aria-invalid` while refused, and entries a paste could not add past `max` back in the input — so a form can hold its submit instead of dropping what was typed (all opt-in with the prop). A percent cell editor scales by 100 on the digits instead of in floats (`toPrecision(12)` rounded `1234567.890123` to `1234567.89012`), and a number, currency or percent edit left untouched writes back the exact value it opened with.

## 0.32.0

### Minor Changes

- [#886](https://github.com/vegastack/vegastack-design/pull/886) [`8b88717`](https://github.com/vegastack/vegastack-design/commit/8b887175d97fb0f4f212c2c1826598aa316229a9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `RecordHeader` takes `leading`: a control before the title (a status circle that opens a menu). Unlike the decorative `icon` it is not `aria-hidden`, it comes before the title in focus order, and it is centred on the title's first line (`data-slot="record-header-leading"`). Optional; without it nothing changes.

## 0.31.0

### Minor Changes

- [#885](https://github.com/vegastack/vegastack-design/pull/885) [`76e57a7`](https://github.com/vegastack/vegastack-design/commit/76e57a795d4c003697e7f42497e08d544e9937db) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Text limits that never cut what a person typed or pasted, counted like a server (`String.length`; trimmed where the server trims). Each shows a count near the limit, turns it destructive past it with the host's message (a function of how many characters are over, e.g. "Remove 400 to send"), marks the field `aria-invalid` and described by that message, and holds the component's own save or send until the text is shorter. `RecordHeader` `titleMaxLength`/`titleMaxLengthMessage` and `Transcript` `speakerNameMaxLength`/`speakerNameMaxLengthMessage` (through `EditableCell`'s new text `overflow: "allow"` with `maxLengthMessage`; the default `"truncate"` is unchanged, and now never commits a value already past `maxLength`); `ShareDialog` `messageMaxLength`/`messageMaxLengthMessage`; `AgentPanel` `instructionsMaxLength`/`replyMaxLength` with their messages; `CommentComposer`, `CommentItem`, `CommentList` and a `CommentThread`'s `composer` take `maxLength`/`maxLengthMessage`; a long text's `FieldConfig.maxLength`/`maxLengthMessage` in `FieldInput`, the cell editor and `FieldProperty`. `ChipInput` takes `maxLength` per chip with `maxLengthLabel`: a longer entry is not added and stays in (or a pasted one comes back into) the input as typed. `AddFilterMenu` takes `ai.maxLength`/`ai.maxLengthMessage`, and no longer swallows a failed request: a thrown `Error`'s message shows (`labels.unavailable` when it has none), or `AiFilterResult.error` shows the host's words. `DropdownMenuInput` gains an `error` slot under the field (`aria-invalid`, described by it) for a refused autosave. Every prop is optional; without them nothing changes.

## 0.30.0

### Minor Changes

- [#884](https://github.com/vegastack/vegastack-design/pull/884) [`ad2d4b3`](https://github.com/vegastack/vegastack-design/commit/ad2d4b3ff4820d4df57573755f52c0b3f5366982) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `InboxItem` events can link to their own record: an event with `href` (and `onOpen` to open it in place) renders as a link above the row's overlay, so each of a batch's records opens on its own.

## 0.29.3

### Patch Changes

- [#883](https://github.com/vegastack/vegastack-design/pull/883) [`9f93d4d`](https://github.com/vegastack/vegastack-design/commit/9f93d4d587537ed3c5556b946d8493037328f5b4) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 Table grid QA (Regent, 2 November). `DataGrid fill` re-measures when a banner or filter row above the grid comes or goes (it watched only the grid's own wrapper, which does not resize), so the viewport and its horizontal scroll bar return to the bottom. The docked selection bar no longer lifts a filling grid: its room is a band after the last row, inside the scroll, instead of an in-flow spacer that `fill` subtracted from the viewport (`DataList` and a grid that does not fill keep `SelectionBarSpacer`). A date cell's calendar opens from the first render and closing it with no day cancels the edit, so the floating editor and the page lock go with it (a double-click's second press no longer closes it, pressing the chosen day keeps it, and the × clears). Currency and percent cell editors are the plain editor Number has (no group border, steppers or symbol; a percent is typed as points). `DatePicker` gains `open` and `onOpenChange(open, details)`.

## 0.29.2

### Patch Changes

- [#882](https://github.com/vegastack/vegastack-design/pull/882) [`e89046c`](https://github.com/vegastack/vegastack-design/commit/e89046c05b1975f7f594727344781e884d61104e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 An invalid `Input` or `Textarea` keeps its destructive border while hovered (FOC-16), instead of swapping it for the grey `input-hover` border under the pointer. `InputGroup` and the `Combobox` chips field already held it; a test now pins that.

## 0.29.1

### Patch Changes

- [#880](https://github.com/vegastack/vegastack-design/pull/880) [`dd4697a`](https://github.com/vegastack/vegastack-design/commit/dd4697af3c24894cb755d25625c1049d17d38504) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 Text fields no longer draw a focus ring (FOC-16 amended; Regent operator, 2026-11-01). `Input`, `Textarea`, `InputGroup` and the `Combobox` chips field show focus as the `ring/50` border alone, and an invalid field keeps only its destructive border. The `field-halo` and `field-halo-destructive` utilities and the `--input-halo` token are removed; re-pull those components and drop any direct use.

- Updated dependencies [[`dd4697a`](https://github.com/vegastack/vegastack-design/commit/dd4697af3c24894cb755d25625c1049d17d38504)]:
  - @vegastack/design@0.11.0
  - @vegastack/design-tokens@0.11.0

## 0.29.0

### Minor Changes

- [#881](https://github.com/vegastack/vegastack-design/pull/881) [`cb01718`](https://github.com/vegastack/vegastack-design/commit/cb017185aae8d1b56d817fd5264e9af373016a9e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ `FilterRow`: nothing opens by itself and chips carry no ×. Opening the toolbar's filter row focuses its first control instead of opening `+ Filter`; a filter added from `+ Filter` mounts closed (`FilterRowChip.defaultEditorOpen` and `FilterChip.defaultEditorOpen` are removed). `ListFacet`, `PeopleFacet` and `DateRangeFilter` lose their × and their `removable` / `onRemove` / `removeLabel` props; each clears from its own dropdown ("Clear Status" at the foot of the list, while set), and a row chip's popover ends with its Clear option. `Clear` now matches `+ Filter` exactly (with an icon), shows while a filter differs from the defaults (`activeCount`), and closes the toolbar's filter row (new `closeFilterRow` on the toolbar context). `SearchableSelect` gains `clearOption`, an in-list clear row.

## 0.28.0

### Minor Changes

- [#879](https://github.com/vegastack/vegastack-design/pull/879) [`73fb6a7`](https://github.com/vegastack/vegastack-design/commit/73fb6a70e9815c5ee4d420b6e5bddfddbd9d8115) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `PersonAvatar` gains `kind: "workspace"`: a rounded-square tile with the workspace's logo shown whole (`object-contain` on the plain background, never cropped into a circle), else its initials on its hue. Use it for workspace switchers and headers.

## 0.27.0

### Minor Changes

- [#878](https://github.com/vegastack/vegastack-design/pull/878) [`99ea692`](https://github.com/vegastack/vegastack-design/commit/99ea6922891dd3b5c85f65eb34256390031209ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 One interaction state formula (COL-24, INT-4, FOC-15, FOC-16, OVL-24, LAY-20; operator, Regent, 2026-10-31). Hover, press, selected/current, open and highlighted fills are translucent foreground layers — new tokens `--state-hover` (5% / 4%), `--state-selected` (8% / 7%), `--state-pressed` (10% / 9%) and `--state-tile` (6% / 7%), applied through the new `state-layer` utility (plus `layer-selected`, `layer-hover`, `layer-focus`) — so the step reads the same on page, card, popover, sidebar and muted in both themes (dark hover drops from +0.124 to +0.04 lightness on the page). Every component's opaque `hover:bg-muted`/`bg-accent`/`bg-sidebar-accent` recipe is replaced, every clickable surface gets a pressed step, selected never equals hover, and inner tiles (Inbox, RecentStrip) use `bg-state-tile` and never turn dark on hover. Keyboard focus is a soft info-hue tint (`--state-focus`, no ring). Text entry shows a darker border on hover, a `ring/50` border with a soft `field-halo` on focus, and a faint `readonly` fill when read-only. Tooltips sit on the Popover surface with no arrow, and Kbd keeps one recipe inside them. `ItemGroup variant="flush"` and the Inbox list inset their rows 8px from the container edge. Light `muted-foreground` darkens to 0.50 so secondary text holds AA on a selected or pressed row. A new `design-lint` rule, `opaque-state-fill`, keeps the old recipes out.

### Patch Changes

- Updated dependencies [[`99ea692`](https://github.com/vegastack/vegastack-design/commit/99ea6922891dd3b5c85f65eb34256390031209ff)]:
  - @vegastack/design-tokens@0.10.0
  - @vegastack/design@0.10.0

## 0.26.11

### Patch Changes

- [#877](https://github.com/vegastack/vegastack-design/pull/877) [`2479f53`](https://github.com/vegastack/vegastack-design/commit/2479f53c16a02e967f3fed26ed4628f0bb1c9d96) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **A large rail row centres safely** (`sidebar` LAY-19): `SidebarMenuButton size="lg"` centres with `justify-center-safe`, so a row whose content overflows the collapsed rail (an avatar beside a name) keeps its avatar at the start instead of being pushed off the edge.

- Updated dependencies [[`2479f53`](https://github.com/vegastack/vegastack-design/commit/2479f53c16a02e967f3fed26ed4628f0bb1c9d96)]:
  - @vegastack/design@0.9.9

## 0.26.10

### Patch Changes

- [#876](https://github.com/vegastack/vegastack-design/pull/876) [`74dbf88`](https://github.com/vegastack/vegastack-design/commit/74dbf88ad653f805ac12d2155078f245a8e63b9a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Menu rows shrink; large rail rows centre** (`dropdown-menu` LAY-18, `sidebar` LAY-19): menu items, sub-triggers and checkbox/radio items take `min-w-0`, so a row in a grid or narrow column truncates its label; `SidebarMenuButton size="lg"` centres its content in the collapsed rail, so a 24px avatar sits centred. Two deliberate deviations from shadcn (MK, 31-10-2026), recorded in the register so a shadcn refresh keeps them.

- Updated dependencies [[`74dbf88`](https://github.com/vegastack/vegastack-design/commit/74dbf88ad653f805ac12d2155078f245a8e63b9a)]:
  - @vegastack/design@0.9.8

## 0.26.9

### Patch Changes

- [#873](https://github.com/vegastack/vegastack-design/pull/873) [`f6dd313`](https://github.com/vegastack/vegastack-design/commit/f6dd3134d3304e0aa9ddd528e5ba13e57cf084a9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 **Docs site on Fumadocs 16.17**: the agent export (each page's `.md`, `llms.txt`, `llms-full.txt`) now renders MDX components through Fumadocs' `output: "function"` markdown API instead of the removed `stringify` hook; the exported content is unchanged. The real `shadcn add` consume proof installs public npm deps through the runner LAN cache (npmjs fallback) and reads shadcn's own registry JSON from the pinned `vendor/shadcn` snapshot instead of ui.shadcn.com.

## 0.26.8

### Patch Changes

- [#872](https://github.com/vegastack/vegastack-design/pull/872) [`32b5272`](https://github.com/vegastack/vegastack-design/commit/32b5272ccec4c6ca5b209ec0df084cc4ab41eade) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FilterRow marks AI-set facets by label** (`filter-row`): `aiFacets` lists the pinned facets the last AI filter run set — each leads with the ✦ until the member changes it, which `onAiFacetEdit` reports — so a list passes the run's labels once instead of wiring every facet.

- Updated dependencies [[`32b5272`](https://github.com/vegastack/vegastack-design/commit/32b5272ccec4c6ca5b209ec0df084cc4ab41eade)]:
  - @vegastack/design@0.9.7

## 0.26.7

### Patch Changes

- [#871](https://github.com/vegastack/vegastack-design/pull/871) [`063812d`](https://github.com/vegastack/vegastack-design/commit/063812df693f5ce2db64d5cffdf7bb073cbf9afa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **AI-set facets carry the ✦** (`filter-row`): `ListFacet`, `PeopleFacet` and `DateRangeFilter` take `ai` and lead with the same ✦ as an AI `FilterChip` until the member changes them.

- [#871](https://github.com/vegastack/vegastack-design/pull/871) [`063812d`](https://github.com/vegastack/vegastack-design/commit/063812df693f5ce2db64d5cffdf7bb073cbf9afa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Menu identity header and note** (`dropdown-menu-form`): `DropdownMenuIdentity` (avatar, name, a quieter line, and the menu's 224px minimum width) and `DropdownMenuNote` (a quiet centred foot line with an optional menuitem link), so an account menu needs no app-side sizing or type.

- [#871](https://github.com/vegastack/vegastack-design/pull/871) [`063812d`](https://github.com/vegastack/vegastack-design/commit/063812df693f5ce2db64d5cffdf7bb073cbf9afa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Folded view tabs and menu editors size themselves** (`view-tabs`, `option-list-editor`): folded `ViewTabs` keep the pill row's 32px so the toolbar stays 12px below on a phone; an `inMenu` `OptionListEditor` brings its own 280px width.

- Updated dependencies [[`063812d`](https://github.com/vegastack/vegastack-design/commit/063812df693f5ce2db64d5cffdf7bb073cbf9afa), [`063812d`](https://github.com/vegastack/vegastack-design/commit/063812df693f5ce2db64d5cffdf7bb073cbf9afa), [`063812d`](https://github.com/vegastack/vegastack-design/commit/063812df693f5ce2db64d5cffdf7bb073cbf9afa)]:
  - @vegastack/design@0.9.6

## 0.26.6

### Patch Changes

- [#870](https://github.com/vegastack/vegastack-design/pull/870) [`6728ed2`](https://github.com/vegastack/vegastack-design/commit/6728ed2f524c86cb59c0eab86521c44006f80221) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Settings page tabs keep the list page rhythm** (`page-header`): a header with `tabs` placed directly in a `SettingsLayoutContent` sits 12px above the settings below, as it already does in an `AppShellPage`.

- Updated dependencies [[`6728ed2`](https://github.com/vegastack/vegastack-design/commit/6728ed2f524c86cb59c0eab86521c44006f80221)]:
  - @vegastack/design@0.9.5

## 0.26.5

### Patch Changes

- [#864](https://github.com/vegastack/vegastack-design/pull/864) [`4edd4ef`](https://github.com/vegastack/vegastack-design/commit/4edd4ef447a24fe51a6894370f4b3e345a506884) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 Registry items carry their own version: the release in which their content last changed. A release now restamps only the items that changed, so `check-updates` reports only real updates.

## 0.26.4

### Patch Changes

- [#866](https://github.com/vegastack/vegastack-design/pull/866) [`50e16e6`](https://github.com/vegastack/vegastack-design/commit/50e16e68be9df496709567f5a836fc796fb22526) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **+ Filter with every field already a facet** (`add-filter-menu`): with nothing typed and no field left to add, the menu offers just "Advanced filter" instead of "No field matches" above it.

- [#866](https://github.com/vegastack/vegastack-design/pull/866) [`50e16e6`](https://github.com/vegastack/vegastack-design/commit/50e16e68be9df496709567f5a836fc796fb22526) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Page header tabs keep the list page rhythm** (`page-header`): the `tabs` row sits 24px under the title and, in an `AppShellPage`, 12px above the page below — the same title → tabs → toolbar spacing as a `ListToolbar`'s tabs row — instead of 8px under the title and 24px above the page below. No prop change.

- Updated dependencies [[`50e16e6`](https://github.com/vegastack/vegastack-design/commit/50e16e68be9df496709567f5a836fc796fb22526), [`50e16e6`](https://github.com/vegastack/vegastack-design/commit/50e16e68be9df496709567f5a836fc796fb22526)]:
  - @vegastack/design@0.9.4

## 0.26.3

### Patch Changes

- [#863](https://github.com/vegastack/vegastack-design/pull/863) [`928adf8`](https://github.com/vegastack/vegastack-design/commit/928adf8b73e2cbf852af1ed0c321c6938b9605bc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The `vegastack-consume` skill updates a component with the full verify → overwrite → verify flow and lockfile-pinned `pnpm exec shadcn`; the internal Runbook page documents the release flow.

- Updated dependencies [[`928adf8`](https://github.com/vegastack/vegastack-design/commit/928adf8b73e2cbf852af1ed0c321c6938b9605bc)]:
  - @vegastack/design@0.9.3

## 0.26.2

### Patch Changes

- [#862](https://github.com/vegastack/vegastack-design/pull/862) [`0a51593`](https://github.com/vegastack/vegastack-design/commit/0a51593e811901f8628170fe071f5f45f456b862) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Filter chips: hover and open fill the whole chip** (`filter-row`): an unset `ListFacet`, `PeopleFacet`, `DateRangeFilter` or `unset` `FilterChip` drops its dashed line while hovered or open, so the fill reaches the chip's edge like a chip with a value instead of sitting inside the dashes. `DateRangeFilterValue` takes an optional `label` the chip reads in place of a custom range's dates ("Due: Last 2 days"), for relative ranges a host keeps as one token.

- [#857](https://github.com/vegastack/vegastack-design/pull/857) [`45a8890`](https://github.com/vegastack/vegastack-design/commit/45a88905091260792a32c27c81cdc0f9563e3953) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Collapsed sidebar: every icon clickable, neutral counts** (`sidebar`, INT-15): in icon mode a `SidebarGroupLabel` (faded and pulled up over the item above it) no longer takes the click meant for that item, so every rail icon opens and shows its tooltip; the rail's count pill and dot use the app header's count ink (`bg-primary` / `text-primary-foreground`) in both themes instead of the blue `sidebar-primary` accent.

- Updated dependencies [[`0a51593`](https://github.com/vegastack/vegastack-design/commit/0a51593e811901f8628170fe071f5f45f456b862), [`45a8890`](https://github.com/vegastack/vegastack-design/commit/45a88905091260792a32c27c81cdc0f9563e3953)]:
  - @vegastack/design@0.9.2

## 0.26.1

### Patch Changes

- [#854](https://github.com/vegastack/vegastack-design/pull/854) [`91ff3d3`](https://github.com/vegastack/vegastack-design/commit/91ff3d338475f0f00c2460c1aa67206d22c7ca18) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **New: `CitedList`, `CitedListItem`, `Citation` (item `cited-list`)** — an answer as numbered points, each a sentence followed by its sources as small muted chips after a real space; `Citation` is a link by default and takes `render` (a router link, a play-from-here button) and an optional `icon`. **ActivityFeed** takes `actions`: extra header controls placed before the filter menu. Additive — nothing changes until a consumer opts in.

- [#855](https://github.com/vegastack/vegastack-design/pull/855) [`4827db3`](https://github.com/vegastack/vegastack-design/commit/4827db37daee6bbedd63d871b100d054ad31b5f7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **List toolbar, round 3** — no compatibility aliases. **`ListToolbarPopover`** is one layout for every toolbar menu: on a phone the bottom sheet's rows sit on the title's 16px edge, 8px under it (no empty band); a `size="lg"` (576px) for a condition builder; **`ListToolbarDrillHeader`** (new) is the one ‹ back row for every drill-in (Display › Sort / Columns, + Filter › a field / Advanced filter, a date's Custom range). **`ListToolbar`**: the search grows to 320px; `search.collapsible` is removed (a table's search is the same full field as every list); the tab row keeps 12px to the toolbar row. **`FilterRow`**: `+ Filter` and `Clear` sit right after the last chip inside the scrolling line, and opening a chip's picker scrolls that chip into view; `aiNote` (+ `FilterRowAiNote`, the `aiAdded`/`undo`/`unmatched`/`dismiss` labels) is removed — `useAiFilterApplied()` toasts what an AI run added, with Undo. **`DateRangeFilter`** is the one date filter: presets add Overdue, Tomorrow, This/Last/Next week, Next 7 days and No date (`weekStartsOn`), shown as the menus' 28px rows with a tick; Custom range drills into the calendar (one month on a phone); a value's `from`/`to` are `Date | null` (open-ended ranges). **`AddFilterMenu`**: `onAdvanced` → `advanced` (the condition builder drilled into in the same, wider popover — never a dialog); `ai.onApplied(result, text)` fires after a run that added filters. **`SortBuilder` / `GroupByPicker`**: fields and directions are 28px menu rows (ghost selects), "Add sort" / "Group by" are 14px rows. **`ViewTabs`** use the same pill tabs as every page's scope tabs. **`RouteTabs`**: no pending bar under a clicked tab (it flashed). **`DataList`**: "N columns hidden" is screen-reader only. **`Inbox`**: `InboxFilters` loses the Unread toggle (`unreadOnly`, `onUnreadOnlyChange`, `unreadCount`, `unreadLabel`); `InboxItemAction` `variant: "primary"` (the row's main action) now draws `secondary`, the rest `outline` — a row action is never the filled button (also `ApprovalCard`'s Approve; the rule is in Button's docs). **`useAiFilterApplied`** takes `labels.note` (the AI disclaimer line). **`FileViewer`**'s backdrop dims and blurs like every modal (Dialog, AlertDialog, Sheet, Drawer); popovers and menus keep none. [docs](https://design.vegastack.com/docs/components/list-toolbar)

- [#854](https://github.com/vegastack/vegastack-design/pull/854) [`91ff3d3`](https://github.com/vegastack/vegastack-design/commit/91ff3d338475f0f00c2460c1aa67206d22c7ca18) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Nested modals keep the backdrop** (`dialog`, `alert-dialog`; OVL-23): a `Dialog` or `AlertDialog` opened from inside another dialog or a sheet now dims and blurs the page like any other modal — the overlay sets Base UI's `forceRender`, which otherwise skips a nested backdrop. Popovers and menus are unchanged.

- Updated dependencies [[`4827db3`](https://github.com/vegastack/vegastack-design/commit/4827db37daee6bbedd63d871b100d054ad31b5f7)]:
  - @vegastack/design@0.9.1

## 0.26.0

### Minor Changes

- [#852](https://github.com/vegastack/vegastack-design/pull/852) [`55d70fb`](https://github.com/vegastack/vegastack-design/commit/55d70fbd4916b54a31f1e9eafd61a1de5aaefbe2) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🧩 **New: `FloatingCellEditor`, `DropdownMenuInput` / `DropdownMenuSwitchItem` / `DropdownMenuAtPoint` (item `dropdown-menu-form`), `OptionListEditor`.** `FloatingCellEditor` opens a grid cell's editor over the cell, with the page locked behind it and pinch-zoom still passing; `DataGrid` takes `editing="floating"` to use it for its `custom` editors. The dropdown-menu form parts hold a small form in a menu: an input that keeps its keys, a switch row with a hint, and a menu that opens at a point. `OptionListEditor` edits a choice field's options as rows (hue, name, remove, add). `FieldTypeIcon`, `FIELD_TYPE_ICONS` and `FIELD_TYPE_LABELS` in `field-cell` give every field type one icon and one name. Additive — nothing changes until a consumer opts in.

### Patch Changes

- [#852](https://github.com/vegastack/vegastack-design/pull/852) [`55d70fb`](https://github.com/vegastack/vegastack-design/commit/55d70fbd4916b54a31f1e9eafd61a1de5aaefbe2) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🔧 **Grid cell editors that sit on the cell** (`field-cell`, `data-grid`): with `FieldCellEditor variant="cell"`, long text edits in place on the cell's own surface instead of a second popover that missed the cell; a person is the chosen people as removable chips over the people list, which leaves them out; a date and a date-time's date take the inline picker (`FieldInput` takes `variant="cell"` for it). `DataGrid`'s fill handle now sits under frozen cells, so it no longer draws over a frozen column when the grid scrolls sideways.

- [#852](https://github.com/vegastack/vegastack-design/pull/852) [`55d70fb`](https://github.com/vegastack/vegastack-design/commit/55d70fbd4916b54a31f1e9eafd61a1de5aaefbe2) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🔧 **Grid cells without app-side hacks** (`field-cell`, `data-grid`, `app-shell`; additive — nothing changes until a consumer opts in): `FieldCellDisplay` and `FieldCellEditor` take `variant="cell"` — the display is plain (no digit grouping except currency, links without scheme, dates clipped on one line, every person named) and the editor is borderless, with a growing one-paragraph text box and a number typed as written (decimal mark of the reader, no steppers, arrows step by 1). `DataGrid` takes `fill` (viewport height to the bottom of its scroller, ≥240px), `endSpacer`, `columnDividers` (frozen columns too), `editingTint`, and `headerAlign` (grid-wide or per column) so a numeric column's header can lead while its values stay end-aligned. New `AppShellBleed` lets a grid reach the page's edges without a gutter wrapper.

- Updated dependencies [[`55d70fb`](https://github.com/vegastack/vegastack-design/commit/55d70fbd4916b54a31f1e9eafd61a1de5aaefbe2), [`55d70fb`](https://github.com/vegastack/vegastack-design/commit/55d70fbd4916b54a31f1e9eafd61a1de5aaefbe2), [`55d70fb`](https://github.com/vegastack/vegastack-design/commit/55d70fbd4916b54a31f1e9eafd61a1de5aaefbe2)]:
  - @vegastack/design@0.9.0

## 0.25.105

### Patch Changes

- [#850](https://github.com/vegastack/vegastack-design/pull/850) [`451329b`](https://github.com/vegastack/vegastack-design/commit/451329be2c30c07d5ebd45aec9aa3ad6b2a3de10) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Display's Group by spacing**: a `flush` `SortableList` with no rows draws its footer as the list's first row — no top margin, padding, border or gutters — so an empty `GroupByPicker`'s "+ Group by" sits on the menu's inset under its heading like the rows around it. `DisplayMenu`'s Group by heading keeps a 4px step from the row above it.

- Updated dependencies [[`451329b`](https://github.com/vegastack/vegastack-design/commit/451329be2c30c07d5ebd45aec9aa3ad6b2a3de10)]:
  - @vegastack/design@0.8.53

## 0.25.104

### Patch Changes

- [#848](https://github.com/vegastack/vegastack-design/pull/848) [`040c968`](https://github.com/vegastack/vegastack-design/commit/040c9683052ba74fa5a3fd7f3a162facd3510a98) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Segmented controls, popup search rows and empty lists**: a joined outline `ToggleGroup` (`spacing={0}`) keeps a pressed item's whole outline at every position — each item draws its four borders and overlaps its neighbour by a pixel, and the pressed one sits on top (Display's Row height, two or three options). `PanelSearch`'s hairline is a divider in the default `border` colour in every state; its field is caret-only. A `SortableList` with `handle="auto"` and fewer than two movable rows keeps no handle column, so a one-key `SortBuilder` or one-level `GroupByPicker` starts at the menu's inset (no big gap left of Group by); `SortBuilder`'s header takes the menu rhythm. A `DataList` with no rows never says "N columns hidden" or how its rows are sorted.

- [#848](https://github.com/vegastack/vegastack-design/pull/848) [`040c968`](https://github.com/vegastack/vegastack-design/commit/040c9683052ba74fa5a3fd7f3a162facd3510a98) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **List toolbar, round 2** — no compatibility aliases. **`ListToolbar`**: the search sits at the start (left) and the tools at the end; `tabs` render in their own row above the toolbar (they fold by themselves); the `action` prop and `ListToolbarAction` are removed — a page's main button lives at the right end of the app's top bar on every page type; `layout` is one icon button that shows, and switches to, the other layout (three layouts step in order; Display's Layout section still picks any); the collapse order is search 240→144, Layout → Display, Sort → Display, search → icon, edit and state → ⋯. **`ListToolbarPopover`**, `SortMenu`, `DisplayMenu` and `AddFilterMenu` take the `DropdownMenu`'s rhythm: a 4px inset, 28px rows at a 6px inset, 24px labels, edge-to-edge hairlines; Display's Reset is a menu row. **`FilterRow`**: facets and chips are one line that scrolls sideways and never wraps, with `+ Filter` and then `Clear` at the right end; every control on it is the toolbar's tool height (32px, 28px in a compact toolbar). **`AddFilterMenu`**: one "Filter by…" input (the people dropdown's filled field) for field names and plain language; with `ai`, "✦ Filter with AI: “…”" shows first only for a phrase (two or more words, or a word no field matches). `AiFilterInput` (+ `AiFilterInputProps`) and `AddFilterAi.placeholder` are removed. [docs](https://design.vegastack.com/docs/foundations/list-toolbar)

- [#848](https://github.com/vegastack/vegastack-design/pull/848) [`040c968`](https://github.com/vegastack/vegastack-design/commit/040c9683052ba74fa5a3fd7f3a162facd3510a98) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ListToolbar search suggestion**: `search.suggestion` offers one action under the toolbar's search once the query reads as a phrase (`minWords`, default 3) — a page's plain-language filter. Nothing runs while typing; Enter still searches, ↓ then Enter (or a click) picks the row and hands `onSelect` the query, and Escape hides it until the query changes. `opensFilter` opens the filter row once `onSelect` settles. The field becomes a `combobox` pointing at a `SuggestionMenu` listbox.

- Updated dependencies [[`040c968`](https://github.com/vegastack/vegastack-design/commit/040c9683052ba74fa5a3fd7f3a162facd3510a98), [`040c968`](https://github.com/vegastack/vegastack-design/commit/040c9683052ba74fa5a3fd7f3a162facd3510a98), [`040c968`](https://github.com/vegastack/vegastack-design/commit/040c9683052ba74fa5a3fd7f3a162facd3510a98)]:
  - @vegastack/design@0.8.52

## 0.25.103

### Patch Changes

- [#845](https://github.com/vegastack/vegastack-design/pull/845) [`8a67a7e`](https://github.com/vegastack/vegastack-design/commit/8a67a7effec1e77a34aaf3c2cc3e955b6e565579) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **List toolbar release 2 — `FilterBar`, `ViewToggle` and `DensityToggle` are removed**, with no compatibility aliases: a list's toolbar is `ListToolbar` with a `FilterRow` (its Filter tool), the Layout tool (`ListToolbar.layout`) and a `DisplayMenu` (row height). The `filter-bar` and `view-toggle` registry items are gone. The facet pieces move into `filter-row`, renamed: `FilterBarFacet` → `ListFacet` (`FilterBarFacetProps` → `ListFacetProps`, `FilterBarFacetOwnProps` → `ListFacetOwnProps`), `FilterBarPeopleFacet` → `PeopleFacet` (`FilterBarPeopleFacetProps` → `PeopleFacetProps`), `FilterBarFilter` → `ListFilter`; `FilterChip`, `FilterChipProps`, `FilterFacetReporter`, `FilterFacetReport`, `DateRangeFilter` (+ `DateRangeFilterProps`, `DateRangeFilterValue`, `DateRangeFilterPreset`) and `dateRangeForPreset` keep their names — import them all from `@/components/ui/filter-row`. A facet's `data-slot` is now `list-facet*` (was `filter-bar-facet*`). `ListView` → `DataListView` and `Density` → `DataListDensity` (from `data-list`). **DataList** no longer mounts a view or density switch: `onViewChange` / `onDensityChange` fill a `ListToolbar` toolbar's Layout tool and Display row height; any other toolbar renders as it is. Blocks `list-page-01` and `board-01` compose `ListToolbar` + `FilterRow` + `ListFacet`. [docs](https://design.vegastack.com/docs/components/filter-row)

- Updated dependencies [[`8a67a7e`](https://github.com/vegastack/vegastack-design/commit/8a67a7effec1e77a34aaf3c2cc3e955b6e565579)]:
  - @vegastack/design@0.8.51

## 0.25.102

### Patch Changes

- [#843](https://github.com/vegastack/vegastack-design/pull/843) [`126da08`](https://github.com/vegastack/vegastack-design/commit/126da08846b7b70aaecb708005eb3378578760db) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **List toolbar fixes**: `DisplayMenu`'s Columns/Fields drill-in scrolls inside the menu (a 24-field table no longer runs off the screen). `ViewTabs` folded on a phone merges its `+` and the view's ⋯ into one ⋯, and `ListToolbar` now counts those buttons and keeps a folded tab dropdown at a readable width, so the view name no longer collapses to "All re…". `SortMenu` fields take `fixedDirection` (`"asc"`, `"desc"` or `"none"`) for a field the list sorts only one way: the direction shows beside the name and the direction group hides while it is chosen.

- Updated dependencies [[`126da08`](https://github.com/vegastack/vegastack-design/commit/126da08846b7b70aaecb708005eb3378578760db)]:
  - @vegastack/design@0.8.50

## 0.25.101

### Patch Changes

- [#841](https://github.com/vegastack/vegastack-design/pull/841) [`5cef805`](https://github.com/vegastack/vegastack-design/commit/5cef8059101a8eeecd18d22a815cec16090271ae) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **InboxFilters**: the Unread toggle no longer sits on top of the last tab. The tabs were an unshrinkable pill list inside a `min-w-0` box, so with four tabs (For you · Updates · Snoozed · Archived) in the 384px Inbox sheet the list ran under the toggle and hid most of Archived. The row now wraps: the tabs keep their natural width and Unread drops under them, end-aligned, when both do not fit one line. The tabs use `TabsList overflow="menu"`, so they fold into one dropdown only when they alone do not fit.

- Updated dependencies [[`5cef805`](https://github.com/vegastack/vegastack-design/commit/5cef8059101a8eeecd18d22a815cec16090271ae)]:
  - @vegastack/design@0.8.49

## 0.25.100

### Patch Changes

- [#837](https://github.com/vegastack/vegastack-design/pull/837) [`4825a99`](https://github.com/vegastack/vegastack-design/commit/4825a99a11556a9e7ce8978b94c8f138de2fcb69) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **List toolbar** (release 1 of the list and table toolbar redesign): one header row for every list and table. **ListToolbar** (new) — tabs left; search, a tight cluster of 32px borderless icon tools (Filter · Sort · Layout · Display · ⋯, 4px apart, tooltips, counts and dots, names that carry state) and the page's main button (`action`, a `ListToolbarAction`: filled, labelled on a wide toolbar, an icon `+` on a narrow one) right; the filter row under it. It measures its own width and collapses in a fixed order — search 240 → 144, tabs fold to a dropdown, Layout then Sort move into Display, search becomes an icon, undo/redo move into ⋯ — and never wraps; every toolbar popover is a bottom sheet on a phone (`ListToolbarPopover`); `/` focuses search and `F` opens the filter row. Also `ListToolbarButton`, `ListToolbarMenu` (⋯, renders nothing when empty) and `useListToolbar`. **FilterRow** (new): `+ Filter`, pinned facets, chips, Clear in a fixed order, wrapping from `@3xl` and one scrolling line below it, with an AI note line (count · Undo · words it could not match); it reports its count to the Filter tool. **AddFilterMenu** + **AiFilterInput** (new): one input that narrows the fields or, when the page passes `ai.onSubmit`, sends a plain-language request (no AI code in the DS; no ✦ without `ai`); fields drill into their pickers in the same popover. **SortMenu** (new): the one-key sort as two radio groups, directions worded by field type, Reset away from the default; `sortSummary()`. **DisplayMenu** (new): Layout and Sort once folded in, row height, group by, a Columns/Fields drill-in with eye toggles and reorder, Show switches, Reset — one surface, no fills. **useOverflowFold** (new hook). Changed: **Tabs** `TabsList overflow="menu"` folds into one dropdown when it does not fit (LAY-14 widened); **RouteTabs** `overflow="menu"`; **ViewTabs** folds through `useOverflowFold` and takes `dirty` per view (a dot); **SortBuilder** rows carry no fill or hover wash, the grip shows only from two keys, "Add sort" sits on the field column and is replaced by "Up to N sorts" at `max`, a header with Clear (`header`, `labels`); **GroupByPicker** the same row grid; **SortableList** `handle="auto"`; **FilterChip** `ai` and `unset`, and unset facets are dashed; **SearchInput** `collapsible` and `onExpandedChange`; **DataList** fills a `ListToolbar` toolbar's Layout and Display row height, drops the column header when empty, `noResults.onEditFilters`; **ActionBar** docks full width with icon-only actions on a phone; **PanelSearch** `icon`; **InboxFilters** use the small pill tabs. **Deprecated** (removed in release 2): `FilterBar`, `ViewToggle`, `DensityToggle`. [docs](https://design.vegastack.com/docs/foundations/list-toolbar)

- Updated dependencies [[`4825a99`](https://github.com/vegastack/vegastack-design/commit/4825a99a11556a9e7ce8978b94c8f138de2fcb69)]:
  - @vegastack/design@0.8.48

## 0.25.99

### Patch Changes

- [#838](https://github.com/vegastack/vegastack-design/pull/838) [`0561c7e`](https://github.com/vegastack/vegastack-design/commit/0561c7e47547fe5641a9520116ebca1dfa3dcef8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **RecentStrip**'s ‹ › scroll buttons and the **DocumentLayoutJumpCue** pill no longer jump down when pressed. Both positioned their Button with a y-translate (`-translate-y-1/2`, `-translate-y-full`), and Button's press nudge (`active:translate-y-px`) sets the same `translate` property, so a press replaced the positioning and dropped the control by half (or all) of its height. The strip's buttons now centre with `inset-y-0 my-auto` (the idiom DatePicker, SearchableSelect and Carousel already use) and the jump cue's band aligns the pill with `items-end`; no other registry Button positions itself with a y-translate.

- Updated dependencies [[`0561c7e`](https://github.com/vegastack/vegastack-design/commit/0561c7e47547fe5641a9520116ebca1dfa3dcef8)]:
  - @vegastack/design@0.8.47

## 0.25.98

### Patch Changes

- [#833](https://github.com/vegastack/vegastack-design/pull/833) [`007d163`](https://github.com/vegastack/vegastack-design/commit/007d1632a0e41097d953bd39747c0f32047397ad) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **StatGroup** and **RecentStrip** cells are transparent with a border in both themes (they were `bg-card`: filled in dark, invisible on a white page in light; StatGroup now draws its dividers with borders instead of a `bg-border` grid). A **RecentStrip** card's hover is `bg-muted` and its icon tile turns `bg-background` on hover, so the tile no longer disappears into the hover fill (same pairing in **Inbox** item icons); the strip's scroll buttons keep a visible border and foreground chevron in dark.

- Updated dependencies [[`007d163`](https://github.com/vegastack/vegastack-design/commit/007d1632a0e41097d953bd39747c0f32047397ad)]:
  - @vegastack/design@0.8.46

## 0.25.97

### Patch Changes

- [#831](https://github.com/vegastack/vegastack-design/pull/831) [`ba95612`](https://github.com/vegastack/vegastack-design/commit/ba956125b67bb3d6241abbbc62947af5df7dffff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit** highlights text: the bubble menu's **Highlight**, <kbd>Mod</kbd> <kbd>Shift</kbd> <kbd>H</kbd> or typing `==text==`. VegaStack Markdown stores it as `==text==`, with an optional colour right after it (`==text=={green}`: yellow, green, blue, purple, pink or red — every colour reads, renders and round-trips; the editor makes yellow). **MarkdownView** renders it as `<mark data-color>` on the colour's `tag-*-subtle` fill (the prose recipe's new `mark` rule, kept in print), and `typedFirstLine` and the new `highlightText` read it as plain text. `text-edit-grammar` adds `readHighlight`, `highlightMarkdown`, `HIGHLIGHT_COLORS` and `HIGHLIGHT_SUFFIX_SQL`. A literal `==` run that could open or close a highlight is now written `\=\=`. [docs](https://design.vegastack.com/docs/guides/markdown)

- Updated dependencies [[`ba95612`](https://github.com/vegastack/vegastack-design/commit/ba956125b67bb3d6241abbbc62947af5df7dffff)]:
  - @vegastack/design@0.8.45

## 0.25.96

### Patch Changes

- [#828](https://github.com/vegastack/vegastack-design/pull/828) [`0530a15`](https://github.com/vegastack/vegastack-design/commit/0530a152f8c03a2f9f365900fbbde320f1139782) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AgentHoverCard** shows the agent's `lastAction` (its latest progress line, under the state), and its body ships on its own as **AgentCard**. **PersonHoverCard** takes a host's card through `PersonHoverCardProvider` (keyed by the new optional `Person.id`), so an agent's name in comments and activity opens the same agent card. [docs](https://design.vegastack.com/docs/components/agent-panel)

- [#829](https://github.com/vegastack/vegastack-design/pull/829) [`5725c61`](https://github.com/vegastack/vegastack-design/commit/5725c611f2b1d68cbfe4593fb96981ab441f3bc8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RecordPicker** browses folders: pass a `browse` loader (one folder's contents, `null` for the top) and mark folder rows `folder: true`, and the empty search box walks the app's folders — a folder opens instead of being picked, a breadcrumb (or Backspace in the empty box) climbs back, and typing still searches everything. With `multiple`, `selectAll` adds a "Select all" for the rows on screen; `kindFilter={false}` hides the kind filter. **RecordPickerDialog** takes a counting `confirmLabel` ("Add 3"), a `cancelLabel`, and an async `onConfirm` that keeps the dialog open and busy until it settles (`false` keeps it open); its confirm is off while nothing is picked. [docs](https://design.vegastack.com/docs/components/record-picker)

- Updated dependencies [[`0530a15`](https://github.com/vegastack/vegastack-design/commit/0530a152f8c03a2f9f365900fbbde320f1139782), [`5725c61`](https://github.com/vegastack/vegastack-design/commit/5725c611f2b1d68cbfe4593fb96981ab441f3bc8)]:
  - @vegastack/design@0.8.44

## 0.25.95

### Patch Changes

- [#825](https://github.com/vegastack/vegastack-design/pull/825) [`025f625`](https://github.com/vegastack/vegastack-design/commit/025f62579c63ec109d858cb9d40cebc3f68c39a8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DataGrid** keeps a long primary value readable beside the row's Open button. The button and an editable value sat side by side as inline boxes, so a value long enough to fill the column overflowed the cell by the button's width, and the cell's ellipsis then replaced the whole value — its ref or leading content included — with a lone "…". The button and the value now share one flex row (`data-grid-cell-lead`), the value takes the width that is left, and a long value ends in its own ellipsis. [docs](https://design.vegastack.com/docs/components/data-grid)

- [#826](https://github.com/vegastack/vegastack-design/pull/826) [`78b59e3`](https://github.com/vegastack/vegastack-design/commit/78b59e32db3d47196cb836db78533efa8c0ff3ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A **DataList** `numeric` column (a date, a count) keeps its whole width on a narrow list's `line` meta line, like an end-aligned or `mono` one: the text values beside it truncate first, so "1w ago" never clips to "w ag". [docs](https://design.vegastack.com/docs/components/data-list)

- Updated dependencies [[`025f625`](https://github.com/vegastack/vegastack-design/commit/025f62579c63ec109d858cb9d40cebc3f68c39a8), [`78b59e3`](https://github.com/vegastack/vegastack-design/commit/78b59e32db3d47196cb836db78533efa8c0ff3ff)]:
  - @vegastack/design@0.8.43

## 0.25.94

### Patch Changes

- [#823](https://github.com/vegastack/vegastack-design/pull/823) [`61dc419`](https://github.com/vegastack/vegastack-design/commit/61dc4191ef17e9aa0617a100bcc356fc029ba9a0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A long text whose first line ends in a hard break (<kbd>Shift</kbd>+<kbd>Enter</kbd>) no longer shows a trailing backslash at rest in a grid cell or a **FieldProperty** row: `typedFirstLine` drops the break's marker (`\` or two trailing spaces) when it takes the first line. [docs](https://design.vegastack.com/docs/components/field-cell)

- Updated dependencies [[`61dc419`](https://github.com/vegastack/vegastack-design/commit/61dc4191ef17e9aa0617a100bcc356fc029ba9a0)]:
  - @vegastack/design@0.8.42

## 0.25.93

### Patch Changes

- [#822](https://github.com/vegastack/vegastack-design/pull/822) [`3b7eea8`](https://github.com/vegastack/vegastack-design/commit/3b7eea80e4eb07c02c542ee98f9c800dbc1bb9ac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **FieldProperty** values sit where a property's value starts. A read-only number, currency, percent or calculated value no longer slides to the far end of the row: `FieldCellDisplay` takes a new `align` prop (`"start" | "end"`; by default a number keeps the grid column's end alignment), and FieldProperty passes `align="start"`. An open editor now fills the value column instead of shrinking to the value, and its box hangs over the line as the resting value's does, so the row keeps its height entering and leaving edit and the text stays put. A long text shows its first line as typed — the editor's Markdown escapes (`\#`, `1\.`) undone and mentions by name — at rest, in a grid cell and in a property row alike; only the editor shows the source. The new `typedFirstLine` and `mentionLabels` helpers in `text-edit-grammar` do it. A date-time editor keeps its date and time on one line where they fit, and the time no longer clips "PM". [docs](https://design.vegastack.com/docs/components/field-cell)

- [#822](https://github.com/vegastack/vegastack-design/pull/822) [`3b7eea8`](https://github.com/vegastack/vegastack-design/commit/3b7eea80e4eb07c02c542ee98f9c800dbc1bb9ac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **MarkdownView**'s find tint is a plain hoisted style instead of Tailwind `::highlight()` variants, so a consuming app's Tailwind build no longer warns "'highlight' is not recognized as a valid pseudo-element" (Turbopack's "1 Issue" badge). The matches paint exactly as before. [docs](https://design.vegastack.com/docs/components/markdown-view)

- [#820](https://github.com/vegastack/vegastack-design/pull/820) [`b75815b`](https://github.com/vegastack/vegastack-design/commit/b75815bf72e843728cbfa07a43df11e03abf5608) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 An embedded **DataGrid** inside a **TextEdit** page (a live table block) keeps its pinned column pinned while it scrolls sideways. The editor's column-resize rule set `position: relative` on every `td`/`th` beneath it, which beat the frozen cells' `sticky`. It now reaches only the editor's own table cells, as does its `table-fixed`. The prose recipe's table rules (borders, padding, header ground) also leave alone anything under `[data-prose="off"]`, which DataGrid's root now carries, so a grid in a page's prose draws exactly as it does on a table page: its pinned header stays opaque and its cells keep their own padding. The read view's pinned column already stayed put. [docs](https://design.vegastack.com/docs/components/data-grid)

- Updated dependencies [[`3b7eea8`](https://github.com/vegastack/vegastack-design/commit/3b7eea80e4eb07c02c542ee98f9c800dbc1bb9ac), [`3b7eea8`](https://github.com/vegastack/vegastack-design/commit/3b7eea80e4eb07c02c542ee98f9c800dbc1bb9ac), [`b75815b`](https://github.com/vegastack/vegastack-design/commit/b75815bf72e843728cbfa07a43df11e03abf5608)]:
  - @vegastack/design@0.8.41

## 0.25.92

### Patch Changes

- [#818](https://github.com/vegastack/vegastack-design/pull/818) [`1fc6977`](https://github.com/vegastack/vegastack-design/commit/1fc69770a1f7ba7180a85275cc1f6325533da89e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FieldProperty** (in `field-cell`): one field as an editable property row inside a **PropertyList**, for a row peek, a row page, or a customer's or project's custom fields. The name sits on the left. The value sits on the right, drawn exactly as the grid draws it (`FieldCellDisplay`), with no box at rest and a quiet wash on hover. A click, Enter or a typed character opens the grid cell's own editor (`FieldCellEditor`) in place: text, numbers, URLs, emails and phones inline, long text growing in place, choices on the in-cell option list, dates on the calendar, and a link on the record picker. A checkbox toggles where it is. A value that is itself a link (URL, email, phone, record chips) stays followable, and an Edit pencil beside it opens the editor. Files show and never edit here. Read-only types, `readOnly` and `disabled` never edit and show no hover. `focusMode="managed"` with `editing` and `onEditingChange` lets a host's roving focus own reachability and open the editor. `onSave` returns a promise: the value shows at once, a spinner follows after 300ms, and a rejection rolls back with a Retry toast, as **EditableCell** does. `conflict` shows "Someone changed this field." under the value. An empty value reads "Empty" (`emptyText`). On a phone the value goes full width under its label. **FieldCellDisplay** takes a `label` that names a checkbox. [docs](https://design.vegastack.com/docs/components/field-cell)

- [#819](https://github.com/vegastack/vegastack-design/pull/819) [`c140a1d`](https://github.com/vegastack/vegastack-design/commit/c140a1d263cb247605b39c8558a911324b0022f7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **ViewTabs** stays as tabs while they fit. It used to switch to its narrow `Select` below a fixed `@3xl` container width, so in a **FilterBar** `leading` slot a table page's two short tabs ("Grid", "Board") collapsed to "Grid ▾", with the `+` floating far right, once the facet row opened. Now it measures its tab row against the room it has: it collapses only when the tabs don't fit, and goes back to tabs as soon as they do. The collapsed select keeps its `+` and ⋯ beside it. The root is no longer a size container. **DataGrid** shows a quiet trailing edge shade while more columns sit past the end of a sideways-scrolling viewport (an `embedded` block on a phone, for one), and the viewport uses `overscroll-x-contain`, so a sideways pan stops at the grid instead of moving the page. [docs](https://design.vegastack.com/docs/components/view-tabs)

- [#815](https://github.com/vegastack/vegastack-design/pull/815) [`507578d`](https://github.com/vegastack/vegastack-design/commit/507578dc2af7e79d02fe75d007202274105abbf7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **TextEdit** takes `inset="none"` so it can sit flush with a ghost **Input** or **Textarea** title above it. Inside a Dialog, Sheet, Drawer, Popover or Card whose padding is narrower than the block grip needs, TextEdit adds start padding (about 10px in a Dialog) so the ⋮⋮ grip sits before the text. That pushed a New task dialog's "Add a description…" right of its title. With `inset="none"` the text, placeholder and caret start at the editor's own edge, and the block grip is not shown. The block menu still opens from ⌘/ or ⇧F10, and on touch from a long-press (implied, whatever `touchBlockMenu` says); ⌘⇧↑ and ⌘⇧↓ still move blocks, and tables keep their grips. The default, `inset="auto"`, is unchanged. [docs](https://design.vegastack.com/docs/components/text-edit)

- Updated dependencies [[`103f084`](https://github.com/vegastack/vegastack-design/commit/103f084c5f8a9a8b7a2d5443d53fec46713edc12)]:
  - @vegastack/design@0.8.40

## 0.25.91

### Patch Changes

- [#812](https://github.com/vegastack/vegastack-design/pull/812) [`4f98ad7`](https://github.com/vegastack/vegastack-design/commit/4f98ad70e57c3bd2ebfff715a0790c3f66c08713) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **CommentThread**, **CommentItem**: Resolve moves from the thread header to the first comment's action row — a ✓ hover action before add-reaction, shown on hover or focus and always on a touch screen — through `CommentItem`'s new `onResolve`. The header now shows only when it has something to say: the quote, "Original text was removed", or "Resolved by …" with Reopen; a page-level thread (no quote) no longer opens with an empty band above the author line. [docs](https://design.vegastack.com/docs/components/comments)

- [#809](https://github.com/vegastack/vegastack-design/pull/809) [`1d94395`](https://github.com/vegastack/vegastack-design/commit/1d94395257da5a1fb5e494f57b7607f1e2248406) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Row states, empty values, phone board lanes and inline chips (Regent polish audit).

  - **DataList** and **DataGrid** use one set of row states. Hover is a faint `muted`/30 wash with no start edge. A ticked row keeps the stronger `muted`/50 wash. The open row (`activeRowId`) gets the `accent` wash and the 2px start edge. The edge used to follow the mouse, because DataList's pointer-driven cursor drew it; now only the keyboard cursor and keyboard focus draw it.
  - **DataGrid** pinned (frozen) cells now take a ticked row's wash. They checked `data-selected="true"`, but rows set `data-selected=""`. The phone card view has the same fix.
  - **DataGrid** shows an empty primary value as a muted "Untitled" in the primary cell and in a card's title. The new `untitledLabel` prop overrides the word. Cards leave out fields that have no value, label included.
  - **Board** on a phone with lane tabs: each lane header drops the title and count that its tab already shows, and keeps only its actions.
  - **InlineChip** (mentions, file and record chips) never wraps. Its icon and label stay on one line, and a chip wider than its line ends in an ellipsis.
  - **DataList** and **DataGrid** can show a sort set somewhere else, such as a toolbar. Pass `sort` without `onSortChange` and the headers are no longer sort buttons. The sorted column still shows a read-only ↑/↓ (with its position number in a multi-sort) and keeps `aria-sort`. `SortableHead` also draws the read-only glyph when it gets a `direction` and no `onSort`.
  - **Board** card and lane menus and **SortableList** item menus use ⋯, the same as table rows. The app-shell header's actions menu keeps ⋮.
  - **SortableList** takes `handle="fine"`: the drag grip ⠿ shows only on a mouse or pen. On a touch screen there is no grip, and a long-press still lifts the row or tile. The handle stays in the tab order and comes back into view while it has keyboard focus. The default, `handle="always"`, is unchanged.

- [#808](https://github.com/vegastack/vegastack-design/pull/808) [`9d6ec9a`](https://github.com/vegastack/vegastack-design/commit/9d6ec9a298383fc66977b8a266f0715ef3d5748d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FieldCellDisplay**, **FieldCellEditor**, **FieldInput**, **DataGrid**: a choice value is drawn as a `Badge` filled in its option's hue — no outlined pill — in a cell, a phone card, the editor's list and a form trigger, through the new exported `FieldChoiceBadge` (`hue` + Badge's props), still two then "+N" with every name on hover and keyboard focus. A choice cell's editor no longer puts a field with a pill and a chevron inside the cell: the cell keeps its badges where they were, and the option list opens under it at once with the search field first, each option a badge with a check on the chosen ones and "Add “…”" when `onCreateOption` is given. A single choice commits on the pick; a multiple choice now toggles with the list open (it used to commit and close on the first pick) and commits on Tab, on Enter with no option highlighted, or when the list closes; Escape cancels. `DataGrid` no longer shows the fill handle on a cell being edited. [docs](https://design.vegastack.com/docs/components/field-cell)

- [#811](https://github.com/vegastack/vegastack-design/pull/811) [`0d6a462`](https://github.com/vegastack/vegastack-design/commit/0d6a4624d3f8f4af00ce1522fd374f50288ee33b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **FieldCellEditor**: a choice cell's list puts focus in its search field as soon as the list is there, so the first keys typed after opening the editor search and choose instead of landing nowhere. [docs](https://design.vegastack.com/docs/components/field-cell)

- [#811](https://github.com/vegastack/vegastack-design/pull/811) [`0d6a462`](https://github.com/vegastack/vegastack-design/commit/0d6a4624d3f8f4af00ce1522fd374f50288ee33b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **FilterBuilder**, **GroupByPicker**: "Add group" no longer means two things. `FilterBuilder`'s nested-condition button reads "Add condition group" (new `labels.addGroup`), and `GroupByPicker`'s add button reads "Group by" while no level is set and "Add level" once one is (new `labels` prop, `GroupByPickerLabels`: `groupBy`, `addLevel`). [docs](https://design.vegastack.com/docs/components/filter-bar-managed)

- [#813](https://github.com/vegastack/vegastack-design/pull/813) [`4f4da52`](https://github.com/vegastack/vegastack-design/commit/4f4da5242f319f63b74c4c99655daf110ad98790) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Enter that confirms an input-method (IME) candidate no longer submits or commits early. The Enter that ends an IME composition can arrive with `isComposing` already false and `keyCode` 229, and Enter-to-submit only checked `isComposing`. It now checks both, in **Textarea** `submitOnEnter`, **ChipInput**, **PickerPanel** search, **TaskInline**, **EditableCell**, `useInlineEdit`, **SearchInput** `onValueCommitted`, **DocumentLayout** find, **Transcript** search and speaker rename, the **AgentPanel** reply and instructions and the **DelegatePopover** ⌘Enter send, **TextEdit** (⌘Enter submit, block exits, the bookmark field, find and replace), the editor suggestion menus (`suggestionMenuKeyDown`, used by TextEdit and TemplateEditor), **BlockView**'s ⌘Enter, and the search-palette block's ⌘Enter. DataGrid, FieldCell and InlineChip already checked both.

- [#814](https://github.com/vegastack/vegastack-design/pull/814) [`5497cf6`](https://github.com/vegastack/vegastack-design/commit/5497cf625e450a6de17554294e20b2d57687311e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **VersionCompare**: the host can choose the side a phone shows — `defaultPhoneView` (`"list"` by default) or controlled `phoneView` with `onPhoneViewChange`, which reports `"preview"` on a pick and `"list"` from the back button. A "View changes" link to one checkpoint passes `defaultPhoneView="preview"` with `selectedId` and `showChanges`, so a phone opens on that version's changes instead of the list. Nothing changes when none is passed. [docs](https://design.vegastack.com/docs/components/version-compare)

- [#808](https://github.com/vegastack/vegastack-design/pull/808) [`9d6ec9a`](https://github.com/vegastack/vegastack-design/commit/9d6ec9a298383fc66977b8a266f0715ef3d5748d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **ViewTabs**: the `+` menu offers just **Grid view** and **Board view**, each with its icon, instead of "Shared" and "Personal" groups of both. `onCreate` is now `(kind) => void` — it takes the kind alone; the host's own create step names the new view and decides who sees it (an "Only visible to me" switch). `canCreateShared` and the `createShared` / `createPersonal` labels are removed. Migrate `onCreate={(kind, scope) => …}` to `onCreate={(kind) => …}` and drop `canCreateShared`. The tab row's shared and personal grouping ("Mine") is unchanged. [docs](https://design.vegastack.com/docs/components/view-tabs)

- Updated dependencies [[`4f98ad7`](https://github.com/vegastack/vegastack-design/commit/4f98ad70e57c3bd2ebfff715a0790c3f66c08713), [`9d6ec9a`](https://github.com/vegastack/vegastack-design/commit/9d6ec9a298383fc66977b8a266f0715ef3d5748d), [`0d6a462`](https://github.com/vegastack/vegastack-design/commit/0d6a4624d3f8f4af00ce1522fd374f50288ee33b), [`0d6a462`](https://github.com/vegastack/vegastack-design/commit/0d6a4624d3f8f4af00ce1522fd374f50288ee33b), [`9d6ec9a`](https://github.com/vegastack/vegastack-design/commit/9d6ec9a298383fc66977b8a266f0715ef3d5748d)]:
  - @vegastack/design@0.8.39

## 0.25.90

### Patch Changes

- [#799](https://github.com/vegastack/vegastack-design/pull/799) [`be76d4a`](https://github.com/vegastack/vegastack-design/commit/be76d4a9f4a47c13bae48c02482c473ce4be4a60) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Board**, **DataList** and **SectionRow**: a lane, section or hidden-lane count above 99 shows "99+" (the cap the notification bell and the Inbox already use), while its spoken label keeps the number the host passed (`countLabel`, `sectionCountLabel`); `displayCount(n)` in `data-table-parts` formats it. **DataList** nests rows one level deep with `getRowParentId` (a sub-task under its task, in its parent's section, stepped in), folded through `collapsedParents` / `onCollapsedParentsChange`, with the toggle left to the host through the cell context's `nesting`. [docs](https://design.vegastack.com/docs/components/data-list)

- [#805](https://github.com/vegastack/vegastack-design/pull/805) [`33b06d4`](https://github.com/vegastack/vegastack-design/commit/33b06d40e8c3cc2bfd5ae3e42f18be4dcc2a4cf7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Calendar** makes today easy to see (decision A11Y-25). Today used to be `bg-muted`, the same grey as hover and the range middle, so it was almost invisible in the neutral theme, dark mode most of all. An unselected today now has no fill: a thin `border-foreground/40` outline and medium weight. A selected today keeps the normal filled selection, and range start, end and middle look as before. Today's day button also carries `aria-current="date"`. Every date picker built on Calendar picks this up. [docs](https://design.vegastack.com/docs/components/calendar)

- [#790](https://github.com/vegastack/vegastack-design/pull/790) [`f88c403`](https://github.com/vegastack/vegastack-design/commit/f88c403b09a54a8b55a83fde8be20260cd35a1b0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RecordPicker** and **RecordPickerDialog**: pick one or several records of the kinds the app passes in — a search over the app's loader (debounced, abortable, paged), a kind filter, recents while the box is empty, results grouped by kind, rows refused with a reason; `value` holds records so earlier picks survive any search, Enter never picks a row from a superseded search, and the dialog starts from `value` each time it opens. **DestinationPicker**: choose where something goes — spaces at the top of a folders-only `FolderTree`, folders loaded as they open, recent places, a folder search, and destinations refused with a reason that is shown and announced. **FieldTypePicker**: a searchable, grouped list of field types with their icons; a type with `next` opens a second step (`renderStep(type, { back, setTitle })`) under a back header. **FolderTree** picker mode: a node's `disabledReason` keeps the row visible and openable but `aria-disabled` with the reason as its description. **SearchableSelect** `renderTrigger`: your own trigger element (a `RecordChip`) over the same picker. **SelectContent** and **ComboboxContent** take `loading`, `error` and `onRetry` (API-38). **ItemGroup** `variant="flush"` for rows in a card (API-37). **Input** `credential={false}` keeps password managers off a name field (FRM-17). **TabsTrigger**, **Checkbox**, **RadioGroupItem** and **Switch** reach a 44px hit area on a coarse pointer (A11Y-24 widened). **PersonAvatar**: an agent with a photo keeps a purple bot badge. [docs](https://design.vegastack.com/docs/components/record-picker)

- [#800](https://github.com/vegastack/vegastack-design/pull/800) [`ec6227e`](https://github.com/vegastack/vegastack-design/commit/ec6227edfb67939fb2ec6f68bbae971be158e269) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RecentStrip**: one row of the records a person opened last — up to `max` (6) compact cards (icon tile · title · one meta line) in a sideways strip with edge fades, ◂ ▸ buttons on a mouse and one Tab stop with ←/→/Home/End; a single line of chips under 28rem of its width (a phone). `collapsible` (with `open`/`defaultOpen`/`onOpenChange`), `loading` (same-shape skeleton), `emptyState` (otherwise an empty strip renders nothing), `linkRender` for the router's link and `headingRender` for the heading level. **SidebarMenuFlyout**: a sidebar row whose entries open in a menu beside it on hover or press — Spaces in the collapsed icon rail; `railOnly` keeps the expanded sidebar's inline group, and `badge`/`badgeLabel` work as on `SidebarMenuButton`. **AppShellHeader** `mobileActions`: the phone bar's own tools (Search, the Inbox with its count) before `actions`, below 768px only, with a 40px sidebar trigger beside them; **AppShellHeaderMobileAction** is one such 40px button with a count pill (`count`, `countMax` 99, `countLabel`) or a `dot`. **AppShellFold** `place="sidebar" | "menu"` folds the drawer's footer entries into the profile menu on a phone. **AppShellSidebar** `railSeparators` rules a hairline between groups in the collapsed rail. All additive: without the new props the shell renders as before. [docs](https://design.vegastack.com/docs/components/recent-strip)

- [#792](https://github.com/vegastack/vegastack-design/pull/792) [`774e258`](https://github.com/vegastack/vegastack-design/commit/774e258d4d7103372cc6aca36d4c45ec9e6acaac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AppShellProgress**: a 2px indeterminate bar along the top of `AppShellContent`, shown at once while a page loads. **`motion-reveal`** (design-tokens utility): a loading placeholder that waits `--reveal-delay` (150ms) before it fades in — a fast load never flashes a skeleton, and with `AppShellProgress` a slow one is never a blank page.

- [#806](https://github.com/vegastack/vegastack-design/pull/806) [`14fb0d4`](https://github.com/vegastack/vegastack-design/commit/14fb0d4c9053f451343d5bf57989bd2c65aabcac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **RecordAsideSection**, **SectionToggle**, **AgentPanel** and **ShareDialog** no longer paint an expanded section's header grey. A ghost Button paints `aria-expanded:bg-muted` to say a menu or popover is open, but on a section that expands in place, expanded is the resting state, so every open section (the task page's "Subtasks 3" header, for example) looked pressed. The fix lives in a new lib, `@vegastack/disclosure-trigger`. Put its `disclosureTriggerClasses` on any ghost Button that toggles a section in place. It clears the fill while the pointer is elsewhere, and hover still shows. [docs](https://design.vegastack.com/docs/guides/components)

- [#802](https://github.com/vegastack/vegastack-design/pull/802) [`4c4d25c`](https://github.com/vegastack/vegastack-design/commit/4c4d25c9d0be9b3e217aed284eee1f610cd2ef58) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DocumentLayout aside**: `DocumentLayout aside="discussion" | "outline" | null` gives a page one non-modal rail after the text, and `DocumentLayoutAside` is the rail — a heading with its `count`, a × (`onClose`), and `tabs` (`{ value, label, count?, content }`: Open · Resolved · Page, Review while a review is open), the panel scrolling inside a rail as tall as the window. Any `aside`, even `null`, keeps the end track from the L tier, so opening the rail never moves or narrows the text (in `measure="wide"` the text and an open aside share wide's `min(100%, 1200px)` block, the text keeping its start edge). Below the L tier the discussion is a bottom `Sheet`, the whole screen below 640px; `kind="outline"` pins the contents from the XL tier, where the contents rail's hover ticks step aside. An open discussion takes the margin's place. Without `aside` nothing changes. Type rename: the native `aside` props type of `DocumentLayoutContents`/`DocumentLayoutMargin` is now `DocumentLayoutColumnProps` (`DocumentLayoutAsideProps` is the new part's props). `useDocumentLayoutTier` also accepts a ref to a part inside the layout. **CommentMargin** `quote={false}` hides each card's quote beside its highlight (default unchanged). **VersionList** `groupBy="day"` groups the rows under a heading per day. **VersionCompare** (new): a document's history at full size — the selected version or its changes (`DiffView`) beside the day-grouped list on resizable panels, with `actions` (Restore this version, Copy) pinned; on a phone the list first and the preview pushed in. **Dialog** `DialogContent size="fullscreen"`: the viewport less a 16px inset (none on a phone), header and footer pinned, body scrolling (OVL-16 widened). [docs](https://design.vegastack.com/docs/components/version-compare)

- [#798](https://github.com/vegastack/vegastack-design/pull/798) [`264ec0e`](https://github.com/vegastack/vegastack-design/commit/264ec0ec3bc363f791b1137e2f60e4aa8819b0d1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FieldTypeLinkStep** (new): the "Links to" step of `FieldTypePicker`, rendered from its `renderStep` for the link type. `kinds` (`FieldLinkKind[]` — `{ id, label, icon?, group?, description?, keywords?, disabledReason?, table? }`) list in their groups (`groupOrder`), each with one line on what a link to it does; a kind marked `table` (Rows) asks which table (`tables`, `FieldLinkTable[]`; `tablesLoading`) in a third view and retitles the picker's step header through `controls.setTitle` (`tableTitle`, "Which table's rows?"). The choice comes back through `onSelect` as `{ kind, table? }` (`FieldLinkChoice`); `value` checks the current one. Backspace in an empty search goes up one view. **DataGrid**: with `phoneLayout="cards"`, a `summaryRow` shows above the cards as one read-only line — its `label`, then "Column · Function result" for each summarised column, wrapping on a narrow screen (no change for grids without one).

- [#791](https://github.com/vegastack/vegastack-design/pull/791) [`c482b50`](https://github.com/vegastack/vegastack-design/commit/c482b502ac6858f6b850afcdcb278361f5e2c211) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FilterBar**: `leading` puts content before the search on the tools' row — a table's `ViewTabs` — taking the room the tools leave and scrolling sideways when squeezed; on a phone-width bar it keeps the first row with the tools and a search field moves below them. `searchMode="icon"` (default `"field"`) shows the search as a Search button that expands into the field when pressed; the field stays while it holds a query, and an empty one folds back when focus leaves it or on Escape, with focus back on the button. On a phone-width window (below the `tablet` layout tier) the View menu opens as a bottom `Sheet` instead of a popover. [docs](https://design.vegastack.com/docs/components/filter-bar)

- [#803](https://github.com/vegastack/vegastack-design/pull/803) [`ed5ecda`](https://github.com/vegastack/vegastack-design/commit/ed5ecda73b83a6d6eb04e704a7792268faf3de59) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **MakeTaskPopover** fits the window: it is never taller than the room the window leaves (`--available-height`), the lines scroll between the heading and the actions, and Create and Cancel stay in view however many lines there are (up to 50). Its title inputs stop at `titleMaxLength` characters (new, default 500), so an over-long title can't be typed. [docs](https://design.vegastack.com/docs/components/task-inline)

- [#801](https://github.com/vegastack/vegastack-design/pull/801) [`e0b3bd2`](https://github.com/vegastack/vegastack-design/commit/e0b3bd2426103812ffe9853f7509bd4e2777d6a1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 RecordPeek: the "2 of 3" position stays on one line and never shrinks, so it no longer wraps beside the arrows on a phone.

- [#804](https://github.com/vegastack/vegastack-design/pull/804) [`58a6452`](https://github.com/vegastack/vegastack-design/commit/58a64521722e6ee26076a37c25e3f1ba6087f8a9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Textarea** takes `variant` (`"default" | "ghost"`) and `size` (`"default" | "lg"`), as **Input** does, and `submitOnEnter` (decision API-40). `variant="ghost"` is borderless and transparent, starts at one row and grows with its text; `size="lg"` is the heading size — `<Textarea variant="ghost" size="lg" submitOnEnter />` is a big title that wraps. With `submitOnEnter`, Enter submits the form (`requestSubmit`) and Shift+Enter adds a line; IME composition is left alone. Existing textareas are unchanged. [docs](https://design.vegastack.com/docs/components/textarea)

- Updated dependencies [[`be76d4a`](https://github.com/vegastack/vegastack-design/commit/be76d4a9f4a47c13bae48c02482c473ce4be4a60), [`f88c403`](https://github.com/vegastack/vegastack-design/commit/f88c403b09a54a8b55a83fde8be20260cd35a1b0), [`ec6227e`](https://github.com/vegastack/vegastack-design/commit/ec6227edfb67939fb2ec6f68bbae971be158e269), [`774e258`](https://github.com/vegastack/vegastack-design/commit/774e258d4d7103372cc6aca36d4c45ec9e6acaac), [`264ec0e`](https://github.com/vegastack/vegastack-design/commit/264ec0ec3bc363f791b1137e2f60e4aa8819b0d1), [`c482b50`](https://github.com/vegastack/vegastack-design/commit/c482b502ac6858f6b850afcdcb278361f5e2c211), [`e0b3bd2`](https://github.com/vegastack/vegastack-design/commit/e0b3bd2426103812ffe9853f7509bd4e2777d6a1)]:
  - @vegastack/design@0.8.38
  - @vegastack/design-tokens@0.8.38

## 0.25.89

### Patch Changes

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **AgentPanel** and **DelegatePopover** (new): agents as collaborators on a record. `AgentPanel` is the agent's rail card (`variant="card"`) or a peek's collapsible section (`variant="section"`, open unless done or stopped, its header a one-line summary): the agent's bot, name and "Agent" label, "Acting for Priya · Read & write", a ⋯ menu (View agent · Change agent · Stop · Remove, each only when its handler is passed), and a `state` of `none`, `queued`, `working`, `question`, `approval`, `failed`, `blocked`, `done` or `stopped` with that state's line and actions (Stop; one-tap answers and Reply…; Approve/Decline; Retry/Remove; Reconnect; Mark task done; Delegate again), the live progress line with elapsed time, the queued hint, and a muted "Agent since disconnected" that never turns a finished card back into Needs you. Below: Instructions with ✎ edit in place, Latest (up to three messages and changes, Show all), a Reply box (Cmd/Ctrl+Enter, a disabled reason) and History (runs with View and Undo, Undo disabled with its reason). State changes are announced politely. The same file adds `AgentSlot` (the one-line Delegate property, its "Delegate to an agent…" ghost and its muted can't-delegate reason), `AgentChip` (the pill for a peek or phone), `AgentStateBadge` (icon and word), `AgentStateRing` (amber while it needs you, red when it failed) and `AgentHoverCard` (acting for, access, state, View agent). `DelegatePopover` is the one Delegate popover for tasks and rows: search the viewer's agents (arrow keys and Enter; an agent that can't take it is disabled with its reason), optional instructions, a "When finished" choice for tasks, "Connect an agent ›" and Delegate — with a bulk `title`, the no-agents empty state and loading rows. Every string comes in through `labels`, with English defaults.
  [docs](https://design.vegastack.com/docs/components/agent-panel)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **BlockHeader** (new): the one header row of a live block inside a page — a table view, a task list. `BlockHeader` lays out `icon` · `title` · its controls (children: `BlockHeaderButton`s, small quiet buttons to use as the `render` of the host's View ▾ and Filter triggers) · a ⋯ menu (`menu` items, `menuLabel`) · `open` (a `BlockHeaderOpen`: ↗ Open, a real link via `href` or a router link as `render`, with a `label`). Before the block has a source, `picker` takes the title's place ("Pick a table…") so a block inserts at once and is configured where it sits. On a narrow block the controls wrap under the title and Open folds to its icon. [docs](https://design.vegastack.com/docs/components/block-header)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **CommandSearch** (new): the search palette, results first. `CommandSearch` (a `CommandDialog` + non-filtering `Command`) with `pending` and `preview`; `CommandSearchInput` runs a thin progress bar under the input while `pending`; `CommandSearchScopes` keeps the scope chips on one line — what does not fit (or past `maxVisible`) goes into a `More ▾` menu, with "Include archived" (`includeArchived`, `onIncludeArchivedChange`); `CommandSearchResults` caps the results at `min(60dvh, 520px)`, dims and marks them busy while `pending`, and shows `preview` beside them from 1280px; `CommandSearchSections` renders Recent · Create · Places in that order. Pair with `useAsyncSearch`, which drops out-of-order answers. The `command-search-01` block now builds on it (its palette is renamed `SearchPalette`, and its `search` call gets `{ includeArchived }`). [docs](https://design.vegastack.com/docs/components/command-search)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit** ergonomics and **BlockToolbar** (new). `BlockToolbar` (`aria-label`, `reveal: "always" | "hover"`, `placement: "corner" | "inline"`), `BlockToolbarButton` (`label` + `Button` props, 28px, tooltip) and `BlockToolbarMenu` (`label`, items) are the one place a block's controls sit — top-right, four at most, the rest in ⋯; the code block (TextEdit and `CodeBlock`), the image toolbar (Replace, Caption, Alt text, Open; Download and Copy link now in ⋯) and the diagram header use it, all at 28px. `TextEdit` gains `bubbleActions` (`(context: TextEditBubbleContext) => ReactNode`), `toolbar` (`"bubble" | "dock"` — a 44px bottom bar on a coarse pointer) and `touchBlockMenu` (`"handle" | "longPress"` — no grip on touch, a long press opens the block menu sheet); the bubble also offers **Make task(s)** for selected checklist lines with `onMakeTask`, and stays inside the text column (wrapping onto a second row when narrower). `onImageUpload` / `onFileUpload` get `onProgress` (`TextEditUploadOptions`): a bar on the image placeholder, a ring on the file chip. ⌘↵ or ↓ on the last line leaves a code block or a diagram's source for the line below, with a footer hint; a new Diagram starts with one comment and draws "Nothing to draw yet" (`MermaidBlock` `emptyMessage`). The block grip keeps its 16×20 glyph with a 24×28 hit area, and the find bar floats over the text instead of pushing it down. Breaking: `codeBlockActionsClassName` is removed (use `BlockToolbar`). [docs](https://design.vegastack.com/docs/components/text-edit)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FileViewer** carries a file's discussion: `rail={{ details, comments, activity }}` adds a column beside the stage with a tab per slot given (a bottom sheet below 768px), opened by a header Details toggle — `railOpen` / `defaultRailOpen` / `onRailOpenChange`, `railTab` / `defaultRailTab` / `onRailTabChange`, `railLabels`. `header={{ share, watch, menu }}` puts Share and Watch before Download and the ⋯ menu after it. Every slot is a node or a function of the open file. `mode="page"` renders the same viewer in place as a file's page (no dialog or Close, the page's theme, the name as its `h1`). `onOpenChange` is now optional (needed only for the overlay). Existing overlay usage is unchanged. [docs](https://design.vegastack.com/docs/components/file-viewer)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FormulaInput** (new): a calculated field's formula on one line. `fields` (`FormulaInputField[]` — `{ key, label, type? }`) are offered when you type `{` and inserted as chips; `*` and `/` read as × and ÷ (`operators`); the value is text with `{{key}}` tokens. Under the input, `preview` shows the first row's result ("First row = 1,240", `previewLabel`) and `error` takes its place, marks the input invalid and is announced politely; `invalidFields` marks a chip invalid. Built on **TemplateEditor**, which gains `triggers` (`"@" | "{{" | "{"`, default `["@", "{{"]`) and `pickerLabel` (default "Insert placeholder").

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataGrid**, **Board**, **BoardCard** and **DataList**: table blocks in pages and calmer lanes and rows — every change is opt-in except where noted. **DataGrid** `embedded` frames the grid as one block in a page (the `toolbar` — a `BlockHeader` — on top, `footer` under the rows): its height comes from its rows, at most `maxRows` (25 by default when embedded; the first rows in display order), it scrolls sideways in the fixed layout with no column cap, its column picker is off unless `columnPicker` asks, and `virtualize`/`maxHeight` do not apply. `footer` also takes a `DataGridBlockFooter` object — `{ onNewRow, newRowLabel, shown, total, countLabel }` — for "+ New row" and "25 of 117". `readOnly` turns off every write path (cell editors, paste, clear, cut, fill, undo keys, `headerTrailing`, + New row) while rows still open, sort and select. **Board** `emptyLane="compact"` draws an empty lane as its header over a 48px drop target with "+"; `emptyLane="collapse"` moves empty lanes into the Hidden columns list (choose one to bring it back; drop a card on it there; a lane a move empties stays). `noValueLane="last"` moves the lane marked `noValue` (a new `BoardColumn` field) to the end and lets it collapse on any board. `loading` (with `loadingLanes`, 4) shows lane shells only — one skeleton per load. Always on: a lane loading its first cards shows no count (never "0" over skeletons), and the edge fades carry a soft scroll shadow. **BoardCardChip** `empty` keeps a no-value chip off the card at rest (shown on card hover and focus, while its menu is open, and on touch). **DataList** `density="compact"` is now one line per row: merged values join the primary value's line, a plain primary value clamps to one line and a thumbnail steps down to 24px. A column `render`'s context carries `density`, `useDataListDensity()` reads it deeper down, and `DataListSecondary` wraps a custom cell's second line so compact leaves it out. [docs](https://design.vegastack.com/docs/components/data-grid)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **HelpMenu** (new): the sidebar-footer Help item — one menu with What's new, Docs, Keyboard shortcuts and Contact support, in that order, and the build version at its foot (`version`). Each entry in `links` is a link (`href`, rendered through `linkRender`, `external` for a new tab) or an action (`onSelect`); omit one to hide it. `whatsNewUnread` puts the unread dot on What's new and on the trigger and adds "(new updates)" to both names. In the collapsed rail it is the help icon with a tooltip, the dot on the icon. [docs](https://design.vegastack.com/docs/components/help-menu)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **SuggestionMenu** and **TextEdit**: roomy slash and `@` menus, and phone sheets. `SuggestionMenu` gains `size` (`"default" | "lg"` — `lg` is 320px wide, up to `min(60vh, 440px)` tall, with the description as a second line under the label and a 28px icon box) and `presentation` (`"popover" | "auto"` — `auto` opens a bottom `Sheet` with its own search field on a coarse pointer or a window under 640px, driven by `query`, `onQueryChange`, `onClose` and `searchPlaceholder`); `useSuggestionMenuSheet(presentation)` says when it does, and an option's `descriptionShown: "active"` shows its description on the highlighted row only. `TextEdit` gains `menuSize` and `menuPresentation` for its slash and mention menus: on `lg` each built-in block says what it is ("Big section heading") and the full slash menu is grouped Basic · the host's items · Media · Advanced, with `TextEditSlashAction.group` naming a host item's heading ("Insert" by default). `TextEditMentions.sections` (`MentionSection[]` — `"people" | "agents" | "records"`) fixes the `@` menu's order: People, Agents (with the agent avatar), then each record kind, the nearest match first; a person's email shows only on the highlighted row unless two people share the name (`MentionOption.descriptionShown` overrides it). Every new prop is opt-in: without them the menus are unchanged. [docs](https://design.vegastack.com/docs/components/text-edit)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RouteTabs** (new): tabs whose panels are pages — a named `nav` (`label`) of links drawn as the pill tabs, one URL per tab, the current one from `currentHref` (or a tab's `also` paths) with `aria-current="page"`, counts, and `overflow="scroll"` keeping the current tab in view. A clicked tab is current at once with a pending bar until `currentHref` moves (or drive it with `pendingHref` / `onPendingHrefChange`); links render through `linkRender`. **RouteTabsPanel** dims and is `aria-busy` while a page loads (`pending`, or from a **RouteTabsProvider** shared with the tabs). [docs](https://design.vegastack.com/docs/components/route-tabs)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **ShortcutOverlay** takes page-scoped `groups={[{ id, label, active, items }]}` as an alternative to `shortcuts`: groups with `active: true` (this page) come first, groups without `active` (General, Go to) follow, and `active: false` groups (other pages) appear only with the new **All shortcuts** switch (`allShortcutsLabel`), which resets at every opening. A filter query searches every group. The line under the title is now `description` (default unchanged). `shortcuts` is optional; existing callers are unchanged. [docs](https://design.vegastack.com/docs/components/shortcut-overlay)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **StatGroup** in `stat`: a hairline-divided row of inline stats (`items={[{ label, value, href }]}`), one row from 24rem of its own width and a 2×2 grid below. A cell with an `href` is a link through `linkRender`; `value: undefined` is loading (a skeleton, `aria-busy`), `null` a failed read ("—" and `errorLabel`); `hideWhenAllZero` renders nothing when every value is 0. [docs](https://design.vegastack.com/docs/components/stat)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TaskInline** (new) and **Bookmark** cards: one box per task, Make task in place, and a link shown as a card. `TaskInline` (`title`, `done`, `struck`, `status`, `assignee`, `due`, `overdue`, `checkbox`, `onToggle`, `onOpen`, `href`, label props) draws a task in running text — one round box, the title that opens it (a peek), the assignee's avatar, a due chip and ↗ on hover — and `MakeTaskPopover` (`open`, `onOpenChange`, `anchor`, `lines`, `onCreate`, `assignee`, `due`, `space` slots, labels) makes tasks from checklist lines in a popover anchored to the line instead of a modal. `TextEdit` and `MarkdownView` gain `onTaskOpen`: a linked checklist line draws as a `TaskInline` (its own box, round, is the task's; the chip's task glyph — the "second box" — is gone), with `mentionStatus` (and `InlineChipState` through the provider) answering `assignee`, `due` and `overdue`; Alt+Enter on the line opens it. `onMakeTask` now also receives `{ anchor }` (the first line's element), and an unlinked checklist line under the pointer shows **→ Task**. `TextEdit` gains `bookmarks`: **Bookmark** in the slash menu and **Link · Bookmark** in the paste popover, a card with the page's title, blurb, icon and site from the `InlineChipProvider`'s `linkPreview` (which gains optional `siteName`, `description` and `image`), stored as `[url](url "bookmark")` on its own line; `MarkdownView` draws it as `MarkdownBookmark` (also usable directly with `preview` or `fetchPreview`). New grammar helpers `BOOKMARK_TITLE`, `bookmarkMarkdown` and `bookmarkOfParagraph`. Every new behaviour is opt-in except that a bookmark line already in a document renders as a card. [docs](https://design.vegastack.com/docs/components/task-inline)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Toggle** (and every **ToggleGroup** item): a pressed toggle is now filled with `bg-primary/10` instead of upstream's `bg-muted` — which was also its hover fill, so pressed read as hover — deepening to `bg-primary/15` on hover, with the outline variant's pressed border at `border-primary/30` (decision API-39). Unpressed toggles are unchanged. [docs](https://design.vegastack.com/docs/components/toggle)

- Updated dependencies [[`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2), [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2), [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2), [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2), [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2), [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2), [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2), [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2)]:
  - @vegastack/design@0.8.37

## 0.25.88

### Patch Changes

- [#783](https://github.com/vegastack/vegastack-design/pull/783) [`caccebb`](https://github.com/vegastack/vegastack-design/commit/caccebb546196882dca9e2067e8db30df0f2e71b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RecordPeek**: a record opened beside its list — a non-modal side panel, resizable by its start edge (480px to 90% of the window, remembered with `storageKey`), whose header walks the list (↑/↓ and J/K, "n of N" from `position`, disabled at the ends), opens the full page (⌘↵ / Ctrl+↵ through `fullLink`, `fullHref` or `onOpenFull`), holds the record's `actions` and closes with Esc, returning focus to the row (`returnFocus`). Full-screen below the tablet tier. **useRecordPeekRow**: `data-peek-active` on the open row of a hand-rolled list, scrolled into view as the peek walks (`DataList`, `DataGrid` and `Board` take `activeRowId`). **RecordHeader**: one head for every record on its page and in a peek — eyebrow (where it lives) and key chip, icon and title renamed in place, status, meta line, chips, presence and actions — with `RecordHeaderSkeleton`. **RecordAsideSection**: `collapsible` (the title folds the section; an empty one is its header alone), `open`/`defaultOpen`/`onOpenChange`, `notice` and `headingLevel`; its count is read as a separate word.

- Updated dependencies [[`caccebb`](https://github.com/vegastack/vegastack-design/commit/caccebb546196882dca9e2067e8db30df0f2e71b)]:
  - @vegastack/design@0.8.36

## 0.25.87

### Patch Changes

- [#772](https://github.com/vegastack/vegastack-design/pull/772) [`6b445b6`](https://github.com/vegastack/vegastack-design/commit/6b445b69b2b1726d7d3aafae9b6c7268957ffe60) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **AutoSaveIndicator** no longer shows "Saved" beside a field's own error: `invalid` replaces the tick (and the spinner) with a visible "Not saved" in the warning ink, in both variants (`labels.invalid`). New `useInvalidRevert({ invalid, onRevert, delay = 1000 })` returns `onBlur`/`onFocus` for the field: leaving it while invalid puts the last saved value back a second later through `onRevert`, which shows the host's message; returning to the field or fixing the value cancels it. `AutoSaveInput` reads a value `validate` rejects as "Not saved" rather than "Save failed", and `onInvalidRevert(savedValue)` (with `revertDelay`) turns on the revert. [docs](https://design.vegastack.com/docs/components/auto-save-input)

- [#770](https://github.com/vegastack/vegastack-design/pull/770) [`c7a1a33`](https://github.com/vegastack/vegastack-design/commit/c7a1a33d93c13a7716390abb91867aaf6b79bfae) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Layout tiers**: one width vocabulary for every surface — `phone` below 40rem, `tablet` 40–64rem, `laptop` 64–90rem, `wide` from 90rem — as Tailwind container sizes and breakpoints (`@max-tablet/app-shell-content:`, `max-tablet:`) in `utilities.css` and as `LAYOUT_TIERS`, `layoutTierOf`, `layoutTierQuery`, `RAIL_COLLAPSED_QUERY` and `pageGutterOf` in `page-layout`. **AppShell**: the page gutter steps to 48px from 1920px; `AppShellSection measure="default"` holds a list at a default page's content width, centred, inside a `full` frame (width follows the content, not the route); `AppShellHeaderActions` moves a page's top-bar actions into one ⋮ menu by the bar's own width and drops labels to icons below 40rem; an open sidebar folds to its rail when the window narrows into the tablet span and reopens on the way out (`collapseRail`). **DocumentLayout**: the text stays centred when the comment margin shows (the start track mirrors the margin while there is room) its tiers start at the layout tiers (L from 64rem), and `measure="wide"` stops at 75rem (1200px). **Sidebar**: `SidebarStateScript` starts an icon rail collapsed on a tablet by default (LAY-13 amended; `collapsedWhen={null}` opts out), and a collapsed icon rail keeps a menu count in sight at the icon's corner — a pill up to two characters, a dot beyond (A11Y-17 widened). **Sheet**: below the tablet tier a side sheet drops its side border and pads the safe areas (OVL-22).

- [#774](https://github.com/vegastack/vegastack-design/pull/774) [`e052ff2`](https://github.com/vegastack/vegastack-design/commit/e052ff2c7977848299ff55043540d628f880c176) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Comments**, **Activity Feed**: quieter record history. `CommentThread` takes `density="compact"`: no reply row at rest — Reply is a hover action on the first comment (on focus too, always on a touch screen; `CommentItem`'s new `replyAction`) that opens the row with the caret in it, and the row folds away once its reply posts or is left empty. A trailing lone "@" (a mention started and left) is dropped as a comment, reply or edit posts, in every density. `ActivityFeed`'s heading count now says what it counts — `countLabel`, "2 comments" by default. `ActivityEvent` props take `change` (`ActivityChange` — `{ field, verb?, from?, to }`), so an `ActivityEventGroup` run that changes one field reads as one chain ("moved it Todo → In progress → In review"); `summarizeAt` folds a longer run of different changes into "made 3 changes" (`changesLabel`, or the host's `summarizeRun`), a disclosure listing them. `groupActivityRuns(items, { actorKey, date, isBreak?, breakBefore?, runWindowMs? })` splits a chronological list into those runs — one actor, within 10 minutes of the run's first event by default, broken by comments and the host's own boundaries. [docs](https://design.vegastack.com/docs/components/activity-feed)

- [#774](https://github.com/vegastack/vegastack-design/pull/774) [`e052ff2`](https://github.com/vegastack/vegastack-design/commit/e052ff2c7977848299ff55043540d628f880c176) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Inbox**: one row per record, tabs, and J / K triage. `InboxItem` gains `actors` (stacked 20px avatars, three then "+n", names read out), `events` (`InboxItemEvent[]` — `{ id?, actor?, text, time? }` — listed under the row behind a disclosure), `status` (`"pending" | "answered"`) with `answeredLabel` (the line that replaces Allow / Decline once answered), `value` (the row's identity for triage) and `menuLabel`; `count` now reads after the actors, on its own line under `meta`, through `countLabel` ("9 updates") and becomes the events disclosure, instead of a pill after the title. `InboxFilters` is now tabs — `tabs?: InboxTab[]`, For you · Updates · Archived by default (`INBOX_TABS`) — plus a separate Unread toggle (`unreadOnly`, `onUnreadOnlyChange`, `unreadCount`, `unreadLabel`); `value` / `onValueChange` take the tab's value. `Inbox` gains `activeId`, `onActiveChange` and `onOpen`: J / K (and ↓ / ↑) walk the rows with focus, the active row gets a start bar and `aria-current` and scrolls into view, and Enter or a plain click calls `onOpen` without navigating (a modified click still opens `href`). Breaking: `InboxFilters`' `extra` prop and its built-in All / Unread chips are gone (pass `tabs`, and the Unread toggle's props), and the `InboxFilter` and `InboxFilterOption` types are removed (use `string` and `InboxTab`). The `notifications-01` block follows. [docs](https://design.vegastack.com/docs/components/inbox)

- [#772](https://github.com/vegastack/vegastack-design/pull/772) [`6b445b6`](https://github.com/vegastack/vegastack-design/commit/6b445b69b2b1726d7d3aafae9b6c7268957ffe60) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **MemberList** (new): one list for every "people in X" — a team, a space, a share list, an invite list. `MemberListAdd` is the add row (a `picker` slot · an optional role from `roles` · Add, stacking below 28rem); `MemberList` rows are 36px — avatar · name over a muted `description` sub line ("2 people", "Creator") · the role as a `PermissionMenu` chip (or plain text without `roles`, or read-only without `canManage`) · a ⋯ menu with Remove (`onRemove`) and the host's `menuItems`. `locked` rows show the role with a lock and `lockedReason` and no ⋯, while the ⋯ column keeps its width so the chips line up; past `maxRows` (8) the list scrolls inside itself; `loading`, `empty` and every string (`labels`) are props. [docs](https://design.vegastack.com/docs/components/member-list)

- [#772](https://github.com/vegastack/vegastack-design/pull/772) [`6b445b6`](https://github.com/vegastack/vegastack-design/commit/6b445b69b2b1726d7d3aafae9b6c7268957ffe60) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **SettingsLayout** (new): the two-pane Settings frame. `SettingsLayout nav={…}` puts a `SettingsNav` in a 220px column that sticks below the page's top edge and the page in one column of up to 960px; `SettingsLayoutContent kind="form"` caps a page at 720px and `kind="list"` fills the column, both on the same left edge. Below 42rem of its own width it shows one pane at a time: `view="nav"` makes the nav the screen (44px rows with a chevron), `view="content"` shows the page with a "‹ Settings" link to `backHref` (`backLabel`). `SettingsNav sections={[{ label, items: [{ href, label, badge }] }]}` marks the current page from `activeHref` (a nested path marks its section) or `isActive`, with `aria-current="page"`; links render through `linkRender` (your router's `Link`).

- [#772](https://github.com/vegastack/vegastack-design/pull/772) [`6b445b6`](https://github.com/vegastack/vegastack-design/commit/6b445b69b2b1726d7d3aafae9b6c7268957ffe60) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **SettingsRow** `controlSize` (`sm` 160px · `md` 256px · `lg` 320px · `auto`): every row's control shares one measure and one right edge once the row is side by side; the slot's first child fills it and a trailing status icon keeps its size. Left unset, a row holding a field control (input, input group, textarea, select, combobox, date or people picker) takes `md`, and a switch, button or read-only value keeps its own width — so a width class on a control inside a row (`w-64`, `@sm/settings-row:w-72`) is no longer needed and is overridden; delete it. New **SettingsMatrix** (`columns`, `rows: [{ label, description, values, onChange(column, checked), disabled }]`, `label`): settings × channels with the column names once in a sticky header and each switch named by its row and column; below 28rem the switches stack under their label with the column name beside each. [docs](https://design.vegastack.com/docs/components/settings-row)

- [#772](https://github.com/vegastack/vegastack-design/pull/772) [`6b445b6`](https://github.com/vegastack/vegastack-design/commit/6b445b69b2b1726d7d3aafae9b6c7268957ffe60) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ShareDialog** is built on `MemberList`: the invite row is a `MemberListAdd` and People with access are 36px `MemberList` rows (avatar · name over its reason · level chip), with **Remove access** moved from the level menu into each row's ⋯ menu (`More for {name}`; new `labels.removeAccess` and `labels.moreFor`). The "Who can see this" summary (`audience`) is now the first thing on the Share tab, above the invite row. The props are unchanged. [docs](https://design.vegastack.com/docs/components/share-dialog)

- Updated dependencies [[`c7a1a33`](https://github.com/vegastack/vegastack-design/commit/c7a1a33d93c13a7716390abb91867aaf6b79bfae), [`e052ff2`](https://github.com/vegastack/vegastack-design/commit/e052ff2c7977848299ff55043540d628f880c176), [`bd4f239`](https://github.com/vegastack/vegastack-design/commit/bd4f239ec0d61cc6c81a2c5e2f2ffec9cba9315e), [`e052ff2`](https://github.com/vegastack/vegastack-design/commit/e052ff2c7977848299ff55043540d628f880c176), [`6b445b6`](https://github.com/vegastack/vegastack-design/commit/6b445b69b2b1726d7d3aafae9b6c7268957ffe60), [`6b445b6`](https://github.com/vegastack/vegastack-design/commit/6b445b69b2b1726d7d3aafae9b6c7268957ffe60)]:
  - @vegastack/design-tokens@0.8.35
  - @vegastack/design@0.8.35

## 0.25.86

### Patch Changes

- [#775](https://github.com/vegastack/vegastack-design/pull/775) [`913f987`](https://github.com/vegastack/vegastack-design/commit/913f98746b7bebd9d774b9bec8c458cb860e22b9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **QrCode** (new): a QR code for a `value`, drawn as one SVG path (`shape-rendering="crispEdges"`) — dark modules on a light, rounded tile in both themes so it always scans, with the standard 4-module quiet zone inside the drawing (`quietZone` to change it). `errorCorrection` takes `L`, `M` (default), `Q` or `H`; size it with a `size-*` class (default `size-40`). The root is `role="img"` named by the required `label`. Server-safe: the matrix is encoded during render by `uqr` (zero dependencies, MIT), a new sanctioned encoder dependency imported only by `qr-code.tsx`. An empty or unencodable value draws the empty tile (`data-state="invalid"`) instead of throwing.
  [docs](https://design.vegastack.com/docs/components/qr-code)

## 0.25.85

### Patch Changes

- [#768](https://github.com/vegastack/vegastack-design/pull/768) [`c0169da`](https://github.com/vegastack/vegastack-design/commit/c0169daa2e7b5569f277f6eaec5f8e7fda39565d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FilterBar**: grid slots for a spreadsheet-like list with saved views. `filterBuilder` makes the Filters toggle open a `FilterBuilder` in a popover (the applied `filters` chips stay in the chip row whenever there are any); `sort` (with `sortLabel`, default "Sort", and `sortCount`) adds a Sort button that opens a `SortBuilder`; `group`, `fields`, `density` and `viewActions` share one View menu (`viewMenuLabel`, default "View") with labelled sections in the order Group, Fields, Row height, then the view's own actions (`groupLabel`, `fieldsLabel`, `densityLabel`). The three controls sit after the Filters toggle and go icon-only below `@3xl`, keeping their words as accessible names. A saved view's "View changed · Save · Reset" goes in `trailing`, in the chip row. [docs](https://design.vegastack.com/docs/components/filter-bar)

- [#771](https://github.com/vegastack/vegastack-design/pull/771) [`fb85832`](https://github.com/vegastack/vegastack-design/commit/fb858320ac978789be65823291ec29b43b04ea06) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataGrid, DataList, Board and the shared table parts**: one way to open a record from a list, and a grid that fills its box. **DataGrid**'s fixed layout is never narrower than its viewport: a filler track takes what the columns leave, so the header band, row borders, washes, summary row and footer reach the end, and the "+" column stays beside the last real column. `onRowOpen(rowId, { event, index })` adds a 24×24 **Open** button at the start of each row's primary cell (shown on hover and keyboard focus, always on touch), with Space on a cell and Enter on the row header opening it (F2 still edits). `activeRowId` marks and scrolls to the open row (`data-peek-active`), and `actionsRef` exposes `focusCell(rowId, key)` and `getRowOrder()`. The active cell is a 2px inset `info` outline for pointer and keyboard alike, and the rest of a range takes a blue tint that never reads as hover. Empty cells are blank: the placeholder shows only while editing. A header with a `headerMenu` is one button that opens the menu (sort lives there), columns take an `icon`, and a `numeric` column aligns its values and header to the end. The empty or error state is held to the viewport, `loadingRows` sizes the skeleton, `selectionActions` docks the same selection bar as `DataList`, and `phoneLayout="cards"` shows cards on a container under 40rem (`cardFields`, default 3). In cells mode, dragging a range never selects text. **DataList** adds `onRowOpen` for the whole row: a link row stays a real link for ⌘ and middle clicks, while a plain click opens the row in place. It also adds `activeRowId`, `actionsRef.getRowOrder()`, and `hiddenSections`/`onShowSection`/`onHideSection` with a section's `hideable` for its board. Rows follow one density scale (comfortable 40px, compact 32px, the grid's `medium` and `short`). **Board** adds `activeItemId` and a built-in "Hidden columns" list (`hiddenColumns`, `onShowColumn`, `onHideColumn`, a column's `hideable`). `onCardOpen` opens every card in place, so a link card's plain click (or Enter) opens it while modified and middle clicks still follow the link. `onCardActivate` keeps its link-free meaning and now receives the event. Row and card ⋯ menus mount on demand. **Shared parts**: a squeezed list clamps a `truncate` element to one line instead of wrapping it over its neighbours. New exports: `SelectionActionBar`, `SelectionBarSpacer`, `RowOpenDetails`, `PEEK_ACTIVE_ROW_CLASS`, `LIST_ROW_HEIGHT_PX` and `LIST_ROW_HEIGHT_CLASS`. `EmptyRow` takes `viewportWidth`, and `EditableCell`/`EditableCellRest` take `emptyText`. [docs](https://design.vegastack.com/docs/components/data-grid)

- Updated dependencies [[`c0169da`](https://github.com/vegastack/vegastack-design/commit/c0169daa2e7b5569f277f6eaec5f8e7fda39565d)]:
  - @vegastack/design@0.8.34

## 0.25.84

### Patch Changes

- [#766](https://github.com/vegastack/vegastack-design/pull/766) [`3805287`](https://github.com/vegastack/vegastack-design/commit/38052870ecec14cf3e86305474b0ed7e872ef729) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **FieldCellEditor**: Enter, F2 or a click on a long-text cell that holds a value opens the editor with the caret at the end of the text, nothing selected, so writing goes on from it; typing on the cell still replaces the value with the typed key. **TextEdit**: with a query, the `@` menu's kind groups sit by their best match on the name — the whole name, then its start, then a word's start, then anywhere — and only then in `order`, so "@Arc" lists the customer named "Arcadia Architects" ahead of tasks that only mention it; each group keeps its results in the order the search returns them. [docs](https://design.vegastack.com/docs/components/field-cell)

- Updated dependencies [[`3805287`](https://github.com/vegastack/vegastack-design/commit/38052870ecec14cf3e86305474b0ed7e872ef729)]:
  - @vegastack/design@0.8.33

## 0.25.83

### Patch Changes

- [#763](https://github.com/vegastack/vegastack-design/pull/763) [`9862b44`](https://github.com/vegastack/vegastack-design/commit/9862b44c5bc8f24cbe0e41bb6d0b11b0bd16aa77) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DataGrid**: a horizontal scroll tick at 150 columns now stays under 8 ms of main-thread time. A cell whose column has a `custom` editor rests as `EditableCellRest` — the same button, name, description, box and activation as `EditableCell`'s display, in one element with no state or effects — and becomes the full `EditableCell` once it edits or the host reports a save status (and stays one while mounted, so a save in flight keeps its optimistic value). A header's menu mounts its machinery once the header is pointed at, focused or opened. The row window overscans two rows. The observer that keeps cell content out of the tab order looks only at what each change added instead of searching the whole table. [docs](https://design.vegastack.com/docs/components/editable-cell)

- Updated dependencies [[`9862b44`](https://github.com/vegastack/vegastack-design/commit/9862b44c5bc8f24cbe0e41bb6d0b11b0bd16aa77)]:
  - @vegastack/design@0.8.32

## 0.25.82

### Patch Changes

- [#759](https://github.com/vegastack/vegastack-design/pull/759) [`5c5d4e0`](https://github.com/vegastack/vegastack-design/commit/5c5d4e061d28f1431ea03077e7b5712577cd6536) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DataGrid**: a scroll tick at 150 columns costs about a quarter to a third less main-thread time. A body cell is no longer `position: relative` unless it holds the remote-change cue or the fill handle (each positioned cell was a paint layer of its own, so paint and layerize were most of a tick), and `EditableCell`'s display is positioned only while it edits. The row window overscans three rows and the column window one column. The frozen edge's `data-scrolled-x` is set once a frame from the offset the column virtualiser already read, so no grid scroll handler forces a layout. Header and summary cells are memoised behind stable actions, so a column-window move renders the entering column alone, and a remote change's cue (and its timer) mounts only on the cell it marks. A managed `EditableCell`'s text leaf that measures on contact keeps its element in a ref, so a newly mounted cell renders once instead of twice. [docs](https://design.vegastack.com/docs/components/data-grid)

- Updated dependencies [[`5c5d4e0`](https://github.com/vegastack/vegastack-design/commit/5c5d4e061d28f1431ea03077e7b5712577cd6536)]:
  - @vegastack/design@0.8.31

## 0.25.81

### Patch Changes

- [#760](https://github.com/vegastack/vegastack-design/pull/760) [`e472b76`](https://github.com/vegastack/vegastack-design/commit/e472b76aa6a5886bd8fd12e03c606761c3d2717c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **field-cell**, **version-list**: a long-text field takes `@` mentions. `FieldConfig` gains `mentions`, `mentionHref` and `mentionImage`, passed to the long-text `TextEdit` in both `FieldInput` (a row panel) and `FieldCellEditor`'s popover (a grid cell), where choosing in the mention menu keeps the popover open. `VersionList` gains `heading` (default "Version history"), so a host can call the list "History". [docs](https://design.vegastack.com/docs/components/field-cell)

- Updated dependencies [[`e472b76`](https://github.com/vegastack/vegastack-design/commit/e472b76aa6a5886bd8fd12e03c606761c3d2717c)]:
  - @vegastack/design@0.8.30

## 0.25.80

### Patch Changes

- [#757](https://github.com/vegastack/vegastack-design/pull/757) [`8de8175`](https://github.com/vegastack/vegastack-design/commit/8de8175f1127a26d361817a062e0957700a4118e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **data-grid**, **editable-cell**, **field-cell**, **inline-chip**, **filter-bar-managed**, **text-edit**: the grid's final acceptance fixes. `GroupByPicker` and `SortBuilder` no longer crash when every field is already used (a compiled memo read `free[0].key` while rendering); Add stays disabled. Typing on a long-text cell opens its editor holding every typed key in place of the value (a `#` or `-` is the character, not Markdown), and typing on a date cell opens a field that takes a typed date ("12/3", "Mar 12", "today") seeded with the key. Links and chips inside grid cells leave the tab order, so <kbd>Tab</kbd> leaves the grid from any cell: <kbd>Alt</kbd>+<kbd>Enter</kbd> (or <kbd>Enter</kbd> on a read-only cell) moves into its first chip, arrows step, <kbd>Escape</kbd> returns; a key or click on a chip inside an editable value is the chip's (it follows the link), never an edit. `TextEditHandle.focus` takes an optional `"start"` or `"end"`, and focuses the read view while the editor loads so early keys are kept. [docs](https://design.vegastack.com/docs/components/data-grid)

- Updated dependencies [[`8de8175`](https://github.com/vegastack/vegastack-design/commit/8de8175f1127a26d361817a062e0957700a4118e)]:
  - @vegastack/design@0.8.29

## 0.25.79

### Patch Changes

- [#755](https://github.com/vegastack/vegastack-design/pull/755) [`9fdae8d`](https://github.com/vegastack/vegastack-design/commit/9fdae8d00e02f387b68826b1c3ce3dab3c77964b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DataGrid**: scrolling a wide grid costs much less per frame, and a fast fling through clipped values no longer stops the grid with "Maximum update depth exceeded". A cell the grid mounts no longer measures its own overflow: `TruncatedText`, `IconText` and a managed `EditableCell` under a grid or list host measure when the pointer reaches them (the full text still opens on hover), and every other `useOverflow` shares one `ResizeObserver` that reads sizes after layout instead of forcing a layout on mount (`measureOverflow` is the one-shot read). `useMediaQuery` keeps one `matchMedia` list and listener per query, which `TruncatedText` now uses for `(hover: none)`. Inside `DataGrid`, an `EditableCell` speaks through the grid's one live region (`AnnouncerScope`, joined with `useAnnouncer({ scoped: true })`) instead of a `role="status"` region per cell, a row's selection checkbox no longer re-renders when the column window moves, and `EditableCell` runs only the mode half of the edit machine (`useInlineEditMode`). [docs](https://design.vegastack.com/docs/components/data-grid)

- Updated dependencies [[`9fdae8d`](https://github.com/vegastack/vegastack-design/commit/9fdae8d00e02f387b68826b1c3ce3dab3c77964b)]:
  - @vegastack/design@0.8.28

## 0.25.78

### Patch Changes

- [#753](https://github.com/vegastack/vegastack-design/pull/753) [`4e13ad8`](https://github.com/vegastack/vegastack-design/commit/4e13ad8db25a510551fec76fc9367671e5fcd131) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **field-cell**: a link cell's chips no longer break inside a name. A chip's first word may wrap in running text, and inside a host's prose (`overflow-wrap: break-word`, an editor's embedded table) a narrow column split its letters ("Merid / ian"). Each chip in `FieldCellDisplay` now stays on one line, cut with an ellipsis and its full name on hover; a host that lets the cell grow (`className="flex-wrap"`) wraps whole chips onto new lines. [docs](https://design.vegastack.com/docs/components/field-cell)

- Updated dependencies [[`4e13ad8`](https://github.com/vegastack/vegastack-design/commit/4e13ad8db25a510551fec76fc9367671e5fcd131)]:
  - @vegastack/design@0.8.27

## 0.25.77

### Patch Changes

- [#751](https://github.com/vegastack/vegastack-design/pull/751) [`67a3c27`](https://github.com/vegastack/vegastack-design/commit/67a3c270c710adcfb47cce91c866b829b109b776) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DataGrid**: Tab back into the grid returns to the cell that was active, even after its row or column was windowed out by scrolling (it scrolls back in), instead of landing on whichever cell stood in as the tab stop. The grid is its own stacking context, so its sticky summary row no longer covers an `ActionBar` and its buttons can be pressed. **FieldCellEditor**: opened from the keyboard, a choice or link picker focuses a usable control (never the picker's hidden form input, where keys went nowhere), a choice, person, link or date picker opens its list or calendar with the editor, and long text's editor takes the caret when opened with Enter too. **DataList**: a press on a clickable grid card's text opens its row; only the card's own controls (its checkbox, a menu, an `interactive` column) keep a press to themselves.

## 0.25.76

### Patch Changes

- [#749](https://github.com/vegastack/vegastack-design/pull/749) [`9c91680`](https://github.com/vegastack/vegastack-design/commit/9c916809d42855fb011716da10ec1a2193e40c16) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **text-edit-grammar**: `escapeMentionLabel` (and so `mentionMarkdown` and every mention `TextEdit` writes) now escapes a backtick in a mention's label too. A bare backtick in one label could pair with one in another label, or in the text, into a code span, which Markdown reads before links, so the mentions it crossed rendered as code. `parseMentionLink` reads the escaped label back unchanged. Image alt text keeps its own escaping. [docs](https://design.vegastack.com/docs/components/markdown-view)

- Updated dependencies [[`9c91680`](https://github.com/vegastack/vegastack-design/commit/9c916809d42855fb011716da10ec1a2193e40c16)]:
  - @vegastack/design@0.8.26

## 0.25.75

### Patch Changes

- [#747](https://github.com/vegastack/vegastack-design/pull/747) [`41328dd`](https://github.com/vegastack/vegastack-design/commit/41328dd6ec57fc8988f2bdc2aae92579d8f660c4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **EditableCell**, **DataGrid**, **FieldCellEditor**: a `custom` editor now receives the `seed` (the key that opened it by type-to-edit, which was lost) and `commit(next, move?)`, where `move` (`down`, `up`, `right`, `left` — the new `EditableCellMove` type) steps the grid on through `onNavigate`. `FieldCellEditor` follows the spreadsheet keys — Enter commits and moves down, Shift+Enter up, Tab right, Shift+Tab left (after a date-time's own controls), Escape cancels, and IME composition never commits — through `onCommit(value, move)`, and starts from `seed`: it replaces a text, URL, email, phone or number value and opens a choice, person or link picker searching for it (the new `defaultSearch` on `SearchableSelect`, `PeoplePicker` and `FieldInput`). **ViewTabs**: a cut view name shows in full in a tooltip on its tab and the narrow select's trigger, and the select's list wraps it. [docs](https://design.vegastack.com/docs/components/field-cell)

- Updated dependencies [[`41328dd`](https://github.com/vegastack/vegastack-design/commit/41328dd6ec57fc8988f2bdc2aae92579d8f660c4)]:
  - @vegastack/design@0.8.25

## 0.25.74

### Patch Changes

- [#745](https://github.com/vegastack/vegastack-design/pull/745) [`0305052`](https://github.com/vegastack/vegastack-design/commit/0305052de2f028adb514e3a374f1bd7e05a34c4a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **MarkdownView, TextEdit, DocumentLayout**: live blocks of any kind show their stored snapshot generically. `liveBlockKinds` now takes the host's kinds as `LiveBlockKind` objects (`{ name, rowKind, label, empty? }`, default `DEFAULT_LIVE_BLOCK_KINDS`, the live task list) instead of bare names, in `MarkdownView`, `TextEdit`, `markdownToDoc` and `textEditExtensions`; `MarkdownTaskList` becomes `MarkdownLiveBlock` (the kind's heading, its rows' chips, a box only on rows that have one) and `parseTaskListRows` becomes `parseLiveBlockRows(snapshot, rowKind)`, whose rows carry `checked: null` when they have no box. A live block's rows may be plain list items (`- [@Row](mention://row/<id>)`). New `DocumentLayoutBlockTable` parts (`Head`, `Body`, `Row`, `Column`, `Cell`): a quiet read-only table for a block of a table's records, its name column first, keyboard-reachable while it scrolls sideways. [docs](https://design.vegastack.com/docs/components/markdown-view)

- Updated dependencies [[`0305052`](https://github.com/vegastack/vegastack-design/commit/0305052de2f028adb514e3a374f1bd7e05a34c4a)]:
  - @vegastack/design@0.8.24

## 0.25.73

### Patch Changes

- [#743](https://github.com/vegastack/vegastack-design/pull/743) [`143cb17`](https://github.com/vegastack/vegastack-design/commit/143cb17f68381261927ac3af6365d9e89d9a26bd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataGrid**: an `editable` column with a `render` keeps it as the cell's display while not editing (a `FieldCellDisplay`'s tags, chips or avatars), instead of the value as plain text; and a `custom` editor's `render` now receives the `row` with `value`, `commit` and `cancel` (the new `DataGridEditor<T>` type). [docs](https://design.vegastack.com/docs/components/data-grid)

- Updated dependencies [[`143cb17`](https://github.com/vegastack/vegastack-design/commit/143cb17f68381261927ac3af6365d9e89d9a26bd)]:
  - @vegastack/design@0.8.23

## 0.25.72

### Patch Changes

- [#739](https://github.com/vegastack/vegastack-design/pull/739) [`17550e2`](https://github.com/vegastack/vegastack-design/commit/17550e2d034df204a72d99b924c8e599438c834b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FieldCell** (new, Regent R5): one display and one editor per field type — `FieldCellDisplay` (text, long text, number, currency, percent, date, date-time, single and multiple choice as coloured tags with "+N", checkbox that toggles in place, person, link as `InlineChip`s in their four states, file as kind tiles, URL / email / phone as links out, calculated with its missing inputs, auto-number, created/updated; `filling` and `recalculating` states), `FieldCellEditor` (for `EditableCell`'s `custom` slot; commits a typed value, Enter / Escape, pickers commit on choosing) and `FieldInput` (the same editors as form controls: `NumberField` for numbers so a comma-decimal locale reads "1,5" as 1.5, `DatePicker` and a time field, `SearchableSelect` with `onCreateOption`, `PeoplePicker`, an async record search, checked URL / email / phone fields, the `TextEdit` editor for long text). Locale and time zone come from the reader. [docs](https://design.vegastack.com/docs/components/field-cell)

- Updated dependencies [[`17550e2`](https://github.com/vegastack/vegastack-design/commit/17550e2d034df204a72d99b924c8e599438c834b)]:
  - @vegastack/design@0.8.22

## 0.25.71

### Patch Changes

- [#738](https://github.com/vegastack/vegastack-design/pull/738) [`737a604`](https://github.com/vegastack/vegastack-design/commit/737a604a2170d276f1e48f28a8c9b670b30b364b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Views and filters** (Regent R4). **ViewTabs** (new): a table's saved views as a line tab row — shared views, a divider, then the reader's own under "Mine"; a lock on a locked view; `onCreate(kind, scope)` adds a + menu for a grid or board view, shared or personal; `getViewActions(view)` fills the open view's ⋯ menu; below `@3xl` of its own container the row is one `Select` with the same groups. **filter-bar-managed**: `SortBuilder` (up to three `{ key, dir }` keys on `SortableList`, read-only chips) and `GroupByPicker` (up to two levels); value editors `DateValueEditor` (exact day, Today, This week, Last N days, and `{ from, to }` for a range), `PersonValueEditor` (on `PeoplePicker`, with Me as `FILTER_ME`, several for a list operator), `CheckboxValueEditor` and `LinkValueEditor` (async record search through the field's `search`, stores `{ id, label }`); `FilterField` takes `people` and `search`; an `editors` key `<type>:range` or `<type>:list` wins for that type alone; `describeFilter` and the chips read the new values. [docs](https://design.vegastack.com/docs/components/view-tabs)

- Updated dependencies [[`737a604`](https://github.com/vegastack/vegastack-design/commit/737a604a2170d276f1e48f28a8c9b670b30b364b)]:
  - @vegastack/design@0.8.21

## 0.25.70

### Patch Changes

- [#735](https://github.com/vegastack/vegastack-design/pull/735) [`f7f9449`](https://github.com/vegastack/vegastack-design/commit/f7f9449597b939ba77456ec723050fd6bcd908a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DataGrid cells mode** (Regent R3): `selectionMode="cells"` adds spreadsheet ranges kept by row id and column key — <kbd>Shift</kbd>+arrows, <kbd>Shift</kbd>+click and drag extend; <kbd>Shift</kbd>+<kbd>Space</kbd>, <kbd>Ctrl</kbd>+<kbd>Space</kbd> and <kbd>⌘</kbd>/<kbd>Ctrl</kbd>+<kbd>A</kbd> take a row, a column and everything; copy, cut and paste through the clipboard events as TSV and HTML; <kbd>Delete</kbd> clears; a paste, clear or cut is one `onCellsCommit(changes)` batch answered per cell (`CellChange`, `CellCommitResult`) and announced ("Pasted 120 cells · 4 skipped"); rows past the last loaded row go to `onPasteOverflow`; the fill handle and <kbd>⌘</kbd>/<kbd>Ctrl</kbd>+<kbd>D</kbd> call `onFill({ source, target, series })`; undo and redo keys reach `onUndo` / `onRedo`; `remoteChanges` (keyed by `gridCellKey`) pulses a cell with `motion-flash`, shows its author for 1.5s and announces it only on the focused cell. Columns gain `parse(cell, row)` and `format(row)`. **useGridSelection** (new hook): the range model. **grid-clipboard** (new lib): `parseTsv`, `serializeTsv`, `parseHtmlTable`, `serializeHtmlTable`, `parseClipboard` (Google Sheets' compact-table typed values, Excel's `x:num`) and `expandPaste`, tested against the recorded G3 clipboards. [docs](https://design.vegastack.com/docs/components/data-grid)

- Updated dependencies [[`f7f9449`](https://github.com/vegastack/vegastack-design/commit/f7f9449597b939ba77456ec723050fd6bcd908a2)]:
  - @vegastack/design@0.8.20

## 0.25.69

### Patch Changes

- [#733](https://github.com/vegastack/vegastack-design/pull/733) [`1273a5a`](https://github.com/vegastack/vegastack-design/commit/1273a5a79c3847629b364b1fadbac70b4b763519) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DataGrid grid core** (Regent R2): the grid now hosts a 50,000-row, 150-column, server-sorted grid. **DataGrid**: `sortMode="manual"` renders `data` in the host's order and only signals sorts; a FIXED layout (any column `width`, `frozen` or `resizable`, or `onColumnResize` / `virtualizeColumns`) sizes columns from a `<colgroup>`, keeps every cell to one line and scrolls sideways; a leading run of `frozen` columns sticks to the inline start with a scroll-edge shadow; `onColumnResize` adds the header resize handle (drag, double-click to fit, <kbd>Alt</kbd>+arrows); `onColumnReorder` makes the scrolling headers draggable; `virtualizeColumns` windows the columns; `rowHeight` (`short` / `medium` / `tall`) fixes row heights; client `group` columns and the new host `sections` (each with its own `loadMore`) are flattened into the one row virtualiser, so grouping and `virtualize` combine; `summaryRow` adds a sticky footer of per-column functions (`summaryOptions`) with host-computed values; `cellMenu` and column `headerMenu` open from a right click or <kbd>Shift</kbd>+<kbd>F10</kbd>; `headerTrailing` (a render function handed `DataGridFocusProps`) adds a control after the last column on the header row's roving path; `pagedMode` turns row windowing off and shows a `CursorPager`; `ariaRowCount`, `ariaColCount` and `ariaRowIndexOffset` keep the ARIA totals true. Focus is kept by row id and column key and roves over the header, group, body and summary rows (one tab stop); primary cells are `rowheader`s; <kbd>PageUp</kbd>/<kbd>PageDown</kbd>, <kbd>⌘</kbd>/<kbd>Ctrl</kbd>+arrows, type-to-edit and Enter/Tab commit-and-move are new, and an IME composition never moves or commits. The grid renders its own `<table>` in one scroll viewport (`data-slot="grid-viewport"`, formerly `data-grid-scroll`). **CursorPager** (new): Previous / Next for keyset paging, with no page numbers or total. **data-table-parts**: `ColumnResizeHandle`, `columnResizeKeyWidth`, `GridSummaryCell` (with `leading` and `onOpenChange`); `useRowSelection` memoises its all/some scan; `SortHeaderButton` and `SectionToggle` take `tabIndex` (and `SectionToggle` a `ref`); `SelectAllHead` and `SelectionCell` take `controlTabIndex` / `controlRef`. **EditableCell**: `editSeed` starts a host-opened text or number edit from the typed key, and `onNavigate` receives which key moved (`"tab" | "enter"`); **useInlineEdit** takes the matching `seed`. [docs](https://design.vegastack.com/docs/components/data-grid)

- Updated dependencies [[`1273a5a`](https://github.com/vegastack/vegastack-design/commit/1273a5a79c3847629b364b1fadbac70b4b763519)]:
  - @vegastack/design@0.8.19

## 0.25.68

### Patch Changes

- [#731](https://github.com/vegastack/vegastack-design/pull/731) [`453a08c`](https://github.com/vegastack/vegastack-design/commit/453a08c3cdb56ab95a3cf3dbc1809c9bb2e1cfc8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Open references** (Regent R1): the design system no longer lists an app's record kinds. **text-edit-grammar**: a mention kind is any `[a-z][a-z0-9_]{1,31}` (`MENTION_KIND_PATTERN`, `isMentionKind`); `MentionKind` is `"user" | "agent"` (`BUILT_IN_MENTION_KINDS`) or any host kind, and `MENTION_LINK_SOURCE` / `MENTION_LINK_SQL` are built from the pattern, both with groups 1 label, 2 kind, 3 id (`MENTION_KINDS` is gone). Live blocks are `:::<name>{…}` … `:::` for the names a host reads: `readLiveBlock(source, { names })` and `liveBlockMarkdown({ kind, … })` replace `readTasksDirective` / `tasksDirectiveMarkdown`, and `:::tasks` reads and writes byte for byte as before; **text-edit-markdown**'s `markdownToDoc` and `normalizeMarkdown` take `liveBlockKinds`. **TextEdit**: `mentions.kinds` is `MentionKindConfig[]` (`{ id, noun, plural, icon?, order }`: the group heading, its icon, its order); a `MentionOption.group` ("Recent") shows under its own heading, first; `liveBlockKinds` and `renderLiveBlock(kind, props)` read and draw any live block, stored as the `taskQuery` node with a new `kind` attribute (`null` for `tasks`, so a task list's Markdown, HTML and shared state are unchanged; `renderTaskQuery` still draws `tasks`). **MarkdownView**: the same `liveBlockKinds` and `renderLiveBlock`; a mention of any well-formed kind renders as a chip. **InlineChip**: `InlineChipResolver.kinds` names each host kind's icon and noun; an unnamed kind shows a link glyph and "Item"; `done` shows the check on any kind (`INLINE_CHIP_KINDS` and `INLINE_CHIP_KIND_LABEL` are gone). **date-time**: `formatCalendarDate(day, { locale, format })`, `parseCalendarDay` and `toCalendarDay` — a stored day never shifts with the reader's zone; **EditableCell**'s date editor uses them. **SearchableSelect**: `onCreateOption(query)` adds an "Add “query”" row while no option matches exactly, and selects the option it resolves with (`createLabel`). [docs](https://design.vegastack.com/docs/components/text-edit)

- Updated dependencies [[`453a08c`](https://github.com/vegastack/vegastack-design/commit/453a08c3cdb56ab95a3cf3dbc1809c9bb2e1cfc8)]:
  - @vegastack/design@0.8.18

## 0.25.67

### Patch Changes

- [#729](https://github.com/vegastack/vegastack-design/pull/729) [`70a2787`](https://github.com/vegastack/vegastack-design/commit/70a278729e1a9d0779428011af9203ba7e382f31) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **TextEdit**: a table column's width is its own (Notion) — the first resize, and every column added (160px), stores each column's width, so widening or adding a column no longer squeezes the others and a wide table scrolls inside its box. A document ending in a table, audio, video or image keeps room below it: clicking there, ↓ from the table's last row, or ↓ / → on the selected block adds an empty paragraph to type in. A `variant="composer"` comment box no longer shows a scrollbar after a mention (the chip's hit area overflowed its last line). (Regent operator, 23-10-2026.)

## 0.25.66

### Patch Changes

- [#725](https://github.com/vegastack/vegastack-design/pull/725) [`d896e40`](https://github.com/vegastack/vegastack-design/commit/d896e407467951b8dace13cc2f82fd94642af826) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 DocumentLayout's `margin` guidance: show the comment margin only while it holds threads or a draft, decided with the text, so a page without threads is centred (Regent operator, 21-10-2026).

- [#728](https://github.com/vegastack/vegastack-design/pull/728) [`db39dee`](https://github.com/vegastack/vegastack-design/commit/db39deec9578ea1d16444cbaac49e15e8e4883fc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DocumentLayout** sections, pages and live blocks: `DocumentLayoutSection` (named by `DocumentLayoutSectionTitle`, with `count`), `DocumentLayoutSectionHeader`, `DocumentLayoutSectionButton` (`more` · `add`), `DocumentLayoutSectionSkeleton`; `DocumentLayoutPageList`, `DocumentLayoutPageItem` and `DocumentLayoutPageLink` (icon, name, excerpt, meta); `DocumentLayoutBlock` with its header, title, rows (`DocumentLayoutBlockRow`, `…RowMain`, `…RowRef`, `…RowMeta`), note, skeleton, footer and `DocumentLayoutBlockAction`. `DocumentLayoutDecisionBar` keeps 24px between itself and the text it leads. **TableOfContents**: a scroller that overflows by only 2px no longer marks its last heading at its top. **DataList / DataGrid**: a column's `numeric` sets its body values in tabular figures.

## 0.25.65

### Patch Changes

- [#723](https://github.com/vegastack/vegastack-design/pull/723) [`8044584`](https://github.com/vegastack/vegastack-design/commit/8044584936819923fa0fad543cf7a288b6b89de9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **EntryList** (new): a short, compact list of plain entries in a sheet, dialog or popover — `EntryList`, `Entry` (`row` · `stack`), `EntryMeta`, `EntryActions`. **Sheet**: `SheetSection`, `SheetSectionHeader`, `SheetSectionTitle`, `SheetSectionLabel`, `SheetSectionDescription`. **Popover**: `PopoverContent size` (`default` · `md` · `lg` · `fit`), `PopoverBody` (scrolls from 70% of the window), `PopoverAnchor` (an invisible trigger to point an opened-from-elsewhere popover), and `PopoverDescription` keeps line breaks and inks a `strong`. **Skeleton**: `SkeletonText` (`text` · `rows`). **Attachment**: `AttachmentSkeletons`, and `AttachmentDescription` sets numbers in tabular figures. **VersionList**: `headingHidden`. **Comments**: `CommentThreadSkeleton`. **DocumentLayout**: `DocumentLayoutDecisionBar` with its text and actions. **Badge**: a badge rendered as a button or link shows the pointer.

## 0.25.64

### Patch Changes

- [#724](https://github.com/vegastack/vegastack-design/pull/724) [`aeb74b1`](https://github.com/vegastack/vegastack-design/commit/aeb74b17b45b71eb06493e1ff0778aefa43c3817) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **InlineChip**: `InlineChipResolver.state(kind, id)` gives every chip without state of its own its record's state — a done task's check, a canceled or duplicate task struck through with its status — so one `InlineChipProvider` shows a record alike in an editor, a rendered body and a comment. A surface's own `mentionStatus` still wins. `TextEdit` and `MarkdownView` pass no state when theirs answers none.

- [#721](https://github.com/vegastack/vegastack-design/pull/721) [`c959fa9`](https://github.com/vegastack/vegastack-design/commit/c959fa97bf86ea1cfadea0584364820c6aeb1d8e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DocumentLayout**: page tools without app styling — `DocumentLayoutFindBar` (a docked find field with status, Previous, Next, Close and optional match highlights), `DocumentLayoutJumpCue`, `DocumentLayoutFloatingButton`, `DocumentLayoutStarters` / `DocumentLayoutStarter`, `DocumentLayoutNote`, and `focusable` on `DocumentLayout`. **AppShell**: `AppShellHeaderSlot` (a fixed 32px place in the top bar) and `AppShellHeaderShow` (`narrow` · `wide`, by the bar's own width). **AutoSaveIndicator**: `compact="narrow"` shows the icon alone in a narrow bar. **CommentComposer**: `hint`, a quiet line under the box.

## 0.25.63

### Patch Changes

- [#705](https://github.com/vegastack/vegastack-design/pull/705) [`a6f4201`](https://github.com/vegastack/vegastack-design/commit/a6f4201bbe137f3a79a18d067947f7ccdf8c711d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit** turns a lone pasted link into what it names, as Notion and Google Docs do. The URL lands as text, then becomes a mention of the app's own record (the new `mentions.fromUrl`), a YouTube or Loom embed (where it can stand in for an empty paragraph), or a link. With **InlineChip**'s new `linkPreview` resolver, a link's text is the page's title when it answers within 1.5 seconds (link and title land as one step), and the link card shows the page's icon and title. A small paste popover offers the other choice (**Mention · Link**, **Embed · Link**) until the next keystroke, click or Escape; Tab moves into it. Each step is its own undo step, so ⌘Z right after a paste leaves the URL as text, in shared documents too. Pasting over a selection, in code or with ⌘⇧V never converts. The "Embedded" toast and its Undo are gone: the popover and ⌘Z replace them. Escape with a chip's card open (a click on a person shows it) closes only the card, and the caret stays beside the chip, so typing goes on there instead of being dropped. **InlineChip**'s card closes when a key is typed anywhere, so a person's card never stays over a comment box (or the text) being typed in.

- [#719](https://github.com/vegastack/vegastack-design/pull/719) [`bfce471`](https://github.com/vegastack/vegastack-design/commit/bfce4719f055645e3c74ba1c8fc83c0d8913b842) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ShareDialog**: the publish hint ("Anyone with the link can view, without signing in", "Off — only people with access can open it") wraps instead of being cut off on a narrow sheet; checked at 320 and 375px, published or not, on both tabs. **Empty**: a long unbroken word in `EmptyTitle` or `EmptyDescription` (a quoted search) breaks inside the empty state instead of running past it (LAY-17). **MermaidBlock**: the error's **Details** toggle is a full 24px target.

## 0.25.62

### Patch Changes

- [#714](https://github.com/vegastack/vegastack-design/pull/714) [`fd223e2`](https://github.com/vegastack/vegastack-design/commit/fd223e2fa82db8f77bf853929364d8c3c7219292) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DocumentLayout**: meta lines under the title. `DocumentLayoutMeta` (a dotted line whose wrapped lines never start with a `·`; `variant="status"` reserves one line from `sm` and two on a phone and fits its chips — full words, then short forms longest first, then wrapping), with `DocumentLayoutMetaItem` (`icon`, `yields`), `DocumentLayoutMetaGroup` (`unit` · `flow`), `DocumentLayoutMetaField`, `DocumentLayoutMetaBadge` (`label` · `short`), `DocumentLayoutMetaWords`, `DocumentLayoutMetaButton`, `DocumentLayoutMetaLink` and `DocumentLayoutMetaSkeleton`. `DocumentLayoutContentsButton` is the floating "On this page" trigger below the M tier, and `DocumentLayoutTitle` takes `editable` (the text cursor over the row). An Add icon text button sits flush with the title.

- [#713](https://github.com/vegastack/vegastack-design/pull/713) [`a4dfb45`](https://github.com/vegastack/vegastack-design/commit/a4dfb45d94f1a52d5570862904669009a9bb3f3c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **TextEdit**: stepping through Find matches no longer pops the selection toolbar over the find bar; a regular expression that doesn't compile says "Invalid pattern" (the field marked invalid) instead of "No results"; a pasted Notion callout whose icon is a lone emoji keeps no stray emoji line, and the emoji picks the tone (💡 a tip, ⚠️ a warning, ❗ important, 🚫 caution, any other a note); inserting an embed, image, video or audio from its panel puts the caret on a line after it, so typing never replaces the block. **ShareDialog**: at 320px its rows wrap inside the sheet instead of running past its edge (the panels' grid track may shrink below its widest line).

- [#708](https://github.com/vegastack/vegastack-design/pull/708) [`0289f34`](https://github.com/vegastack/vegastack-design/commit/0289f348e42a8eacb23766ca5e1b47b1ed2d9dab) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TextEdit**: a heading's `#` link stays on its own heading. While it shows it follows the heading wherever the page moves it (content arriving above the editor, a resize), instead of staying at the coordinates it was drawn at — where it could sit beside a meta line or a paragraph that had moved into the heading's place. It hides while the page scrolls and returns a beat after, and a collaborator's edit drops a hovered position until the pointer moves again.

- [#715](https://github.com/vegastack/vegastack-design/pull/715) [`ad344d8`](https://github.com/vegastack/vegastack-design/commit/ad344d8a2ccc76f2c0b252b58054addc50e81c80) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DocumentLayout**: a `DocumentLayoutMeta` line prints (a public page's "Approved version · date" belongs on paper; hide a line with your own print rules where it doesn't), and `DocumentLayoutMetaItem` takes `nowrap`: a fact built around a `DocumentLayoutMetaLink` keeps its words on one line ("From meeting" and its date never wrap beside a long meeting name) while the link truncates. Plain facts still wrap.

- [#702](https://github.com/vegastack/vegastack-design/pull/702) [`9911375`](https://github.com/vegastack/vegastack-design/commit/991137543ee624098af782641da9e78b385344cf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **InlineChip**: a person is the one coloured chip (the tag blue); every record — page, file, task, meeting, customer, project, product, family and agent — wears the same neutral page chip and is told apart by its icon alone. Done, closed and restricted states are unchanged. A new `family` kind (a product family, the `layers` icon) joins `INLINE_CHIP_KINDS` and the Markdown grammar's `MENTION_KINDS`. **TextEdit**'s `@` menu opens on placeholder rows in its own row geometry instead of "Searching…", at the height its answer usually takes, and holds that height while a search is in flight, so rows never shift under the caret; the opening query is asked at once, later keystrokes after 120ms, and answers are kept per query so a query asked before shows instantly. Its row icons are neutral, as the chips are, and it offers "Families". **SuggestionMenu** shows placeholder rows while `loading` with nothing to show yet.

- [#712](https://github.com/vegastack/vegastack-design/pull/712) [`30a4535`](https://github.com/vegastack/vegastack-design/commit/30a453501af33e88c5eb22c392596c34b6eb8279) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ShareDialog**: Reset link asks first ("Reset the public link?"), as Stop publishing does, since the current link stops working at once. `publicLink.expiresAt` (the instant the link lapses) shows under Expires as "Until Oct 22 · 2:30 PM" in the viewer's zone, so a link opened again later says when it ends, not only the preset that was chosen.

- [#716](https://github.com/vegastack/vegastack-design/pull/716) [`b5a4f3b`](https://github.com/vegastack/vegastack-design/commit/b5a4f3b59d50bc2bef6b0e96cc5863e058ce262d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TextEdit**: a key acts at the caret the reader sees. ProseMirror read a caret the browser had just moved (a click, an arrow key) only on `selectionchange`, which the browser queues behind input already waiting, so Enter, Backspace or a shortcut pressed right after a click acted at the selection from before. In a shared page opened a moment ago, that was the document's start: Enter split the first line and what followed was typed into it, and it was saved that way. Every key now reads a pending caret first. New `TextEditHandle.clearHistory()` for a shared document: the host calls it when it replaced the text under the reader (a version restored), so ⌘Z doesn't undo the reader's earlier changes onto the new text and splice the old text into it letter by letter.

- [#709](https://github.com/vegastack/vegastack-design/pull/709) [`30391d7`](https://github.com/vegastack/vegastack-design/commit/30391d7fae82c0abbe162750b606caff99550db6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Sidebar**: `SidebarStateScript` takes `collapsedWhen`, a media query. With no `sidebar_state` cookie yet, a window it matches starts the panel collapsed before the first paint, and the cookie records it. A width-dependent default no longer has to collapse the panel after hydration, which slid it shut and shifted the page. A cookie (a person's own choice) always wins.

- Updated dependencies [[`454506c`](https://github.com/vegastack/vegastack-design/commit/454506c7e5ddcaa5efc2583dd41acc72cb362f88), [`4e6a569`](https://github.com/vegastack/vegastack-design/commit/4e6a569f3e45ef927e64862e8ef03d5aac7c11e6)]:
  - @vegastack/design-tokens@0.8.17
  - @vegastack/design@0.8.17

## 0.25.61

### Patch Changes

- [#701](https://github.com/vegastack/vegastack-design/pull/701) [`82def75`](https://github.com/vegastack/vegastack-design/commit/82def75b9956e51c5a65595828640b3b309f013a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DocumentLayout**: a fluid text column on five tiers by the layout's own width — S < 40rem (full width), M 40–60rem (max(36rem, 75%)), L 60–90rem (clamp(40rem, 75%, 52rem)), XL 90–120rem (60rem), 2XL ≥ 120rem (64rem) — replacing the 47ch measure; Wide is the whole width less the gutters and the margin. The contents rail moves to the gutter before the text (`TableOfContents side="start"`) and stacks above the text and the comment margin, so its open panel takes the pointer over both. A comment margin (20rem, 24rem from XL) keeps the text's width and shifts the centred block to the start; the text gives way only when text, margin and gutters can't all fit. `DocumentLayoutTier` adds `2xl`. New `DocumentLayoutTitleGroup`, `DocumentLayoutIcon` (`reveal` for an Add icon control) and `DocumentLayoutTitle` (30/36, one step above the text's `#`). **TableOfContents**: the rail's panel sits in a frame that bridges the gap to the rail, with 300ms of grace before it closes, and marks the reached heading with a bar. **CommentComposer**: `size="sm"` pads the card 12/8 for a comment margin or popover, where the composer is the card.

- Updated dependencies [[`82def75`](https://github.com/vegastack/vegastack-design/commit/82def75b9956e51c5a65595828640b3b309f013a)]:
  - @vegastack/design@0.8.16

## 0.25.60

### Patch Changes

- [#704](https://github.com/vegastack/vegastack-design/pull/704) [`a32b576`](https://github.com/vegastack/vegastack-design/commit/a32b57651572a14067278edff317e17de19621c2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **TextEdit**: choosing a type in the block menu's **Turn into** closes the menu, and a menu whose block left the page closes with it, so the block grip never disappears for the rest of the page. ⌘/ (Ctrl+/) opens the block menu for the caret's block, as ⇧F10 does. ⌘K and the image, video, audio and file panels refuse text that isn't a link, inline: they take a web address, a bare domain, `mailto:`/`tel:` (links only) or a path, never saving "https://not a url". Replacing an image, by upload, import or link, keeps its alt text and caption. Choosing an insert panel's **Link** tab puts the caret in its field. **FileViewer**: a small image opens at its own size, never upscaled. **MermaidBlock**: a diagram that can't be drawn says "Couldn't draw this diagram — check line 2." with the parser's words behind **Details**.

- [#698](https://github.com/vegastack/vegastack-design/pull/698) [`1d83aca`](https://github.com/vegastack/vegastack-design/commit/1d83aca03c9d1a75ca5837178c4f18e498286e76) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **TextEdit** pads a table's columns only up to 200 characters, so one very long cell no longer pads every row and a table's Markdown grows only with its content (ordinary tables are written exactly as before); writing a code span's edge spaces never changes another character the document holds; repeated headings never share an id. **MarkdownView** turns heading ids on when only `headingLinkHref` is passed, and reads Markdown with the same bounded rules as the editor, so long runs of unmatched `*`, `_`, `~`, unclosed links or unclosed toggles render in linear time; an empty checklist item (`- [x]`) is a checked task, as in the editor; a code block's final newline is kept when shown, copied and anchored; HTML read mode renders the editor's videos, toggles, mentions and callouts; a comment highlight over a mention or link never hides it from assistive technology or puts it inside a button; find keeps its matches when highlights reshape the text, folds the query exactly as the text (`ΟΣ`, `İ`) and covers a whole character a match ends inside; and the highlight layout is reported again when a highlight moves without the view resizing.

## 0.25.59

### Patch Changes

- [#703](https://github.com/vegastack/vegastack-design/pull/703) [`1dee53c`](https://github.com/vegastack/vegastack-design/commit/1dee53c26a06a82dfe0bf3d947c2315ab71e2c11) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **EditableCell**: the `text` editor takes `maxLength`, the field's `maxlength`. Typing stops at the limit; a paste keeps the characters that fit, and when the limit cut it short the count says "Only the first N characters fit" and the cell announces it; from 90% of the limit a quiet `n/max` count shows under the field (its description), as wide as the field and laid over what follows, so nothing moves. What is typed or pasted in place can no longer run past what the store accepts and then be lost to a failed save.

- [#697](https://github.com/vegastack/vegastack-design/pull/697) [`3b2ae3d`](https://github.com/vegastack/vegastack-design/commit/3b2ae3db5500437a60c6fbd2cc388a2ce5157ed1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **TextEdit**: what you act on stays the thing you meant while others edit, and nothing you type, paste or upload is lost. The block menu, a block or table-row drag, the file picker and an image's Replace hold their block through a collaborator's edits — acting on it where it is now, never on the block that took its place (a table changed mid-drag moves nothing, with a toast). Replacing an image by Upload keeps the original until the upload lands, and a failed upload leaves it. Pasted images import each in its own place among the pasted blocks, every pasted `data:` image uploads (past the import limit too), and a file name that is not valid percent-encoding no longer stops an import. Typing, Enter, Backspace, a paste or a drop while the editor loads all reach it; `flush()` waits for files handed over before it loaded; the handle's `focus()` follows editability. A read-only document can open Find, folds toggles for its reader without changing the document, offers Comment on a selection with `onCreateAnnotation`, shows heading links with `headingLinkHref`, and renders an HTML body holding only a live task list. Find's Replace field shows what Replace all will insert, and Escape in the text closes Find. An upload whose placeholder is deleted stops at once, and an upload's `signal.reason` says why it aborted — `TEXT_EDIT_UPLOAD_ABORT.removed` (the placeholder was deleted) or `.unmounted` (the editor went away with it still in the text), so a host can keep the file as an attachment. **ImageViewerScope**: turned off, its images are plain pictures again.

## 0.25.58

### Patch Changes

- [#699](https://github.com/vegastack/vegastack-design/pull/699) [`81fc154`](https://github.com/vegastack/vegastack-design/commit/81fc154914c896d838ea334389e073c77beaadc3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **MultiStepForm**: a pinned (`sticky`) actions row keeps a gap above its buttons in its own surface colour, so content scrolling under it stops short of the buttons instead of running into them, and while it is stuck over content a hairline marks its top edge. Resting at the end of the step, the row sits exactly where it did.

- [#695](https://github.com/vegastack/vegastack-design/pull/695) [`53e2f3e`](https://github.com/vegastack/vegastack-design/commit/53e2f3e8f63e4c8fdbba49b0e55c99a62179efed) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Comments**: a comment, reply or edit holds still while it sends (read-only, attaching paused), so text typed meanwhile is never lost, and the caret comes back if sending fails. Send and Cmd/Ctrl+Enter wait until files uploading into the text have landed, so a comment never posts without them. Escape keeps an unsent comment or reply; only editing a posted comment reverts. **ShareDialog** shows the Share tab whenever public links are unavailable, instead of an empty dialog. **SortableList** drops a touch drag exactly where the finger lifts. **DataList** grid cards tell their renderers when they are selected, never wrap an `interactive` first column in their link, and the board keeps every row in its one lane when `getRowSection` comes without `sections`. **MermaidBlock** never prints an older diagram's drawing in place of the current one, and a diagram not yet drawn prints its source instead of a placeholder. **BlockView** prints the source when Code is chosen without a split preview, and the expanded view fits its canvas inside the screen in right-to-left layouts. **InlineChip** passes keys to `onKeyDown` on linked chips too.

## 0.25.57

### Patch Changes

- [#693](https://github.com/vegastack/vegastack-design/pull/693) [`b390bb3`](https://github.com/vegastack/vegastack-design/commit/b390bb3781c7a111178e575715b425424a31efb0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataList**: a reorder seam is the row's only cue — while `data-drop-edge` shows, the row drops its hover, keyboard-cursor and selection washes, and the 2px line paints above the next row's cells, so a place between rows never reads as the "into this row" wash.

## 0.25.56

### Patch Changes

- [#691](https://github.com/vegastack/vegastack-design/pull/691) [`05b58bc`](https://github.com/vegastack/vegastack-design/commit/05b58bcd3b4725babad0e605ab98c85bd6072277) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TextEdit**, **MarkdownView**: an image stores its size (`![alt|320x180](src)`; `parseImageAlt` and `imageMarkdown` read and write the height), read from the file on upload and from the image on import, so the read view and the editor reserve its box before it loads; an image on a line of its own is a `figure` in `MarkdownView`, laid out as `TextEdit`'s image block (16px apart at the document scale in both), a diagram's block view sits 16 from its neighbours in the read view as in the editor and its server fallback no longer takes the `pre` margins, and the content box keeps its blocks' margins (`flow-root`) — the swap from the read view into the editor moves nothing. A failed upload stays in the text as "Couldn't upload" with Retry and Remove (new `onFailedUploadsChange` counts them) instead of vanishing. The link card truncates a long link in the middle (the full URL on hover and in its accessible name) and never overflows its card.

## 0.25.55

### Patch Changes

- [#689](https://github.com/vegastack/vegastack-design/pull/689) [`03d02e5`](https://github.com/vegastack/vegastack-design/commit/03d02e5ee8bd4040927fdccc4bf56fac7575424a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataList**, **SortableList**: a `DataList` list row that takes drops (`canDropOnRow`) takes them in its middle half only — its top and bottom quarters never nest, so a drag aimed between two rows can't land inside one (a grid card still takes a drop anywhere); `SortableList` `columns="cards"` lays a grid on `DataList`'s dense card grid, column for column and 12px apart, and a grid's gap no longer shrinks when a tile holds a small (`xs`/`sm`) control.

## 0.25.54

### Patch Changes

- [#687](https://github.com/vegastack/vegastack-design/pull/687) [`19da478`](https://github.com/vegastack/vegastack-design/commit/19da4789ac9c84d31cb6cbbf08d20a54f6b13332) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **StatSkeleton**: each bar sits in the line box of the text it stands in for (the label's 16px, the value's 20px or 32px), so a loading stat is exactly as tall as a loaded one — dashboard tiles no longer grow 8px when their counts arrive.

## 0.25.53

### Patch Changes

- [#683](https://github.com/vegastack/vegastack-design/pull/683) [`ac4dd66`](https://github.com/vegastack/vegastack-design/commit/ac4dd66a242760e50798720462a970fe21c1a10f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TextEdit**, **MarkdownView**: an image's caption is its Markdown title (`![alt](src "caption")`) — the toolbar's **Caption** edits it, `TextEdit` shows it under the image and `MarkdownView` renders a `figure` with a `figcaption` (no tooltip); Notion paste maps its to-do lists to checklists and its callouts (`figure.callout`, `aside`, and Markdown's `<aside>`) to callouts; the editor hands Tiptap stable `editorProps`, so inserting a callout or a code block no longer logs React's "flushSync was called from inside a lifecycle method" (and the view is no longer re-propped on every render).

## 0.25.52

### Patch Changes

- [#684](https://github.com/vegastack/vegastack-design/pull/684) [`8868fc1`](https://github.com/vegastack/vegastack-design/commit/8868fc1dfeaaa7959a754d24cfdd83bf1dc2b791) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DocumentLayout**: with a comment margin, the text column moves as near the middle of the canvas as the room allows (fully centred from about 72rem, where the last release waited for 74rem), never squeezing its measure — at 1440 with a sidebar it now sits within 18px of the middle instead of a margin's width to the left.

## 0.25.51

### Patch Changes

- [#681](https://github.com/vegastack/vegastack-design/pull/681) [`3df6c23`](https://github.com/vegastack/vegastack-design/commit/3df6c23193fc249038ca1afd46519b10050b7f29) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DocumentLayout**: with room for a comment margin on both sides (74rem), the text column sits in the middle of the canvas and the margin hangs to its right, instead of the pair being centred with the text off to the left. **ShareDialog**: the Publish tab lays the link's settings out as one grid (Expires and the host's `publicLinkOptions` rows, label beside control), and while published its own footer says what stays private and holds Stop publishing, in the same box as the Share tab's footer. **TextEdit**: behind a modal Dialog or Sheet (the editor inert) the bubble toolbar and every floating part hide, so nothing floats over the backdrop; an editor inside a modal keeps its own floating parts live.

## 0.25.50

### Patch Changes

- [#678](https://github.com/vegastack/vegastack-design/pull/678) [`87d445b`](https://github.com/vegastack/vegastack-design/commit/87d445b0a9e5c07d3b67b49f23e8ea7cdd19c9da) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TextEdit** and **MarkdownView**: section marks are a flat partition. A marked `#`–`###` heading's bar now stops at the next `#`–`###` heading of any level, instead of running on through its sub-headings; a `####` and deeper stays a block of its section. `sectionHeading(level)` (exported from `markdown-view`) is the shared rule.

## 0.25.49

### Patch Changes

- [#676](https://github.com/vegastack/vegastack-design/pull/676) [`9e9294e`](https://github.com/vegastack/vegastack-design/commit/9e9294ee2a782e694f22e9ff3d132b65563188ea) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TextEdit**, **CodeBlock**, **EmojiPicker**: the image panel's Link imports another site's image through `onExternalImage` (it no longer inserts a hotlink the page can't show), and an image that can't load keeps a visible frame; the image toolbar is Replace, Alt text, Open, Download and Copy link (no ⋯ menu; Delete stays in the block menu and on Backspace), and the new `imageDownloadHref` gives Download (toolbar and viewer) a link that saves the file; link and media panels open under the caret instead of over the text above; the caret in a link shows a link card (destination, Edit, Remove); the slash menu shows group headings (Text, Lists, Blocks, Media, Insert) and Divider sits with the blocks; the bubble toolbar puts Comment last; a toggle's chevron no longer looks pressed while open, and the toggle's own ⋯ menu is gone ("Open by default" is in the block menu); ⌘A in a code block selects its code first; code block controls are not printed; Enter in the emoji search picks the first result.

## 0.25.48

### Patch Changes

- [#673](https://github.com/vegastack/vegastack-design/pull/673) [`59132c2`](https://github.com/vegastack/vegastack-design/commit/59132c2ddb2c642d993c39b53d0ca71e1f8b4527) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataList**, **ActionBar**, **PageHeader**: `DataList` `onReorderRow` / `canReorderRow` drag list rows to a place between others — a drop on a row's top or bottom edge lands before or after it under a 2px drop-indicator seam (`data-drop-edge`), while a folder row's middle still takes `onDropInto` (`useDragInto` gains `reorder`, `onReorder` and `canReorder`); `ActionBar` `end` closes the set after `secondaryActions`, so the selection bar's Clear no longer sits between the primary action and the secondary ones; `PageHeader`'s actions wrap, end-aligned, instead of running off a phone screen.

## 0.25.47

### Patch Changes

- [#674](https://github.com/vegastack/vegastack-design/pull/674) [`f27cf47`](https://github.com/vegastack/vegastack-design/commit/f27cf479167bcb8a5900558f37bba80aac47a363) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TableOfContents**: the rail is a slim column of dashes (a button with `aria-expanded`) that opens a floating panel of the headings on hover, keyboard focus or a tap — `side="end"` anchors it to a page's inline-end edge — and Escape closes it with focus back on the rail. `open` / `onOpenChange` open the sheet from a menu item, and an item's `blockId` lets the scroll spy find a shared document's headings. **MarkdownView** puts the `#` heading link in the gutter before the heading (after it on touch, shown on a tap) and copies with a toast, and draws `sectionMarks` (with `onSectionMark`) as `TextEdit` does, inside a phone's gutter too. **TextEdit**'s `#` heading link moves to the same gutter place, the block grip stepping out beside it. **CommentComposer** `compact` rests as one quiet "Add a comment…" line that opens the card on demand.

- [#674](https://github.com/vegastack/vegastack-design/pull/674) [`f27cf47`](https://github.com/vegastack/vegastack-design/commit/f27cf479167bcb8a5900558f37bba80aac47a363) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **DocumentLayout**: the contents take no column. `DocumentLayoutContents` floats at the layout's inline-end edge, in a 2.5rem gutter the grid keeps from the M tier whether or not a page has headings, so a contents list that arrives never moves the text. `DocumentLayoutContentsRail`, `DocumentLayoutContentsList` and the `contents` prop (on `DocumentLayout` and `DocumentLayoutSkeleton`) are gone: put a `TableOfContents variant="rail" side="end"` in `DocumentLayoutContents`, and offer "On this page" from a menu below M.

## 0.25.46

### Patch Changes

- [#671](https://github.com/vegastack/vegastack-design/pull/671) [`bf6a775`](https://github.com/vegastack/vegastack-design/commit/bf6a775e56127b2161efccfe76631d16d42b136e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **InlineChip**, **MermaidBlock**, **SortableList**: a task chip shows the task glyph and only a finished task its check (`done`, set by `TextEdit` and `MarkdownView` from `mentionStatus`'s new `done`); a chip's icon and its label's first word never part on a wrap; a mermaid diagram scales down to fit its column (never above its drawn size) and scrolls sideways only below 0.6 of that size; `SortableList`'s `minTileWidth` raises a tile grid's 8.5rem floor so wider cards sit one a row on a phone.

## 0.25.45

### Patch Changes

- [#669](https://github.com/vegastack/vegastack-design/pull/669) [`9c5f045`](https://github.com/vegastack/vegastack-design/commit/9c5f045a35af2ee8ef555b8057da4f34f2c88f1e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DataList**: on a tight `mergedLayout="line"`, a figure (an end-aligned or mono column: a size, a count, an id) keeps its whole width and the text values beside it truncate first — "Produ… · 1w ago · K Manoj… · 25 MB", never "25 M…".

## 0.25.44

### Patch Changes

- [#666](https://github.com/vegastack/vegastack-design/pull/666) [`f47cb07`](https://github.com/vegastack/vegastack-design/commit/f47cb07a5a462a5448467f032c41491f786f9833) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DataList**: a `mergedLayout="line"` meta line stays ONE line in a squeezed phone row. The squeeze released every descendant of the fill cell, so a folder row's space, time, person and size each wrapped inside its own box ("Produc" / "t", "25" / "MB"). The line is now kept out of the release and contains its inline size, so it truncates and never widens the table.

- [#667](https://github.com/vegastack/vegastack-design/pull/667) [`ca55b16`](https://github.com/vegastack/vegastack-design/commit/ca55b165430518fc3449b7291bdae4fb04a9e01b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TextEdit**: node views follow the editor's editability. Checklist boxes, live task lists (`renderTaskQuery`'s `editable` and `setQuery`), callouts, toggles and code blocks redraw when `setEditable` runs, so an editor that mounts read-only and turns editable (a collaborative page whose room becomes ready) no longer keeps disabled checkboxes and a read-only task list.

## 0.25.43

### Patch Changes

- [#664](https://github.com/vegastack/vegastack-design/pull/664) [`1813d14`](https://github.com/vegastack/vegastack-design/commit/1813d14c413fa61f96659adca24913510fb466ee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **MermaidBlock and TextEdit find**:

  - **MermaidBlock prints from dark mode:** each diagram is laid out in its own off-screen box with real layout, so a print stylesheet that hides the rest of the page no longer draws its labels at `translate(NaN, NaN)` (a blank diagram on paper), and a drawing that couldn't be measured is never cached. A diagram first drawn while printing takes its colours from the design tokens, not the print-time CSS.
  - **No `flushSync`:** the dark drawing's light copy is swapped in by CSS for print; React no longer warns "flushSync was called from inside a lifecycle method".
  - **Wide diagrams:** the diagram scrolls sideways in its own box with the table scroll cue (the overflowing edge fades) and is a named, focusable region ("Diagram, scrolls sideways") while it scrolls.
  - **Find bar:** the find field gives way first, so the bar stays on one row in a 27rem text column.

- [#659](https://github.com/vegastack/vegastack-design/pull/659) [`c1f2fd2`](https://github.com/vegastack/vegastack-design/commit/c1f2fd2afb7b9aecd542fbeada20e5126585743b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit**, **InlineChip**, **MarkdownView**: linked task lines, Make task, closed-target chips, product mentions and section marks.

  - **Linked task lines:** `linkedTaskId(node)` returns the task id of a checklist line whose first inline is a task mention (`- [x] [@Order glass](mention://task/t1)`). `onTaskItemToggle(taskId, checked)` reports only this person's own ticks. It never reports a collaborator's tick, a `value` change or `setTaskItemChecked`.
  - **Make task:** with `onMakeTask`, the block menu of an unlinked checklist line offers **Make task**, or **Make N tasks** for the lines the selection reaches. `onMakeTask` gives each line a `key` (its `blockId`); `handleRef.linkTaskItems([{ key, id, label }])` turns each still-unchanged line into a leading task chip. Text after a matching plain-text title stays after the chip; otherwise the whole line stays, mentions included. `handleRef.setTaskItemChecked(taskId, checked)` ticks or unticks every line linked to a task that changed elsewhere.
  - **Closed targets:** `mentionStatus(kind, id)` on `TextEdit` and `MarkdownView` strikes a chip's label through and adds a small status tag ("Canceled"). The props behind it are `InlineChip`'s new `struck` and `status`.
  - **Products:** a new `product` mention kind with the package icon on a magenta tint. The `@` menu has a **Products** group after Projects.
  - **Section marks:** `sectionMarks` (`{ key, tone, label }`, keyed by a heading's `blockId`) draws a gutter dot and a `warning` or `info` bar along each marked section. They are decorations only: nothing is written to the document and no text moves. Clicking the dot calls `onSectionMark(key)`.
  - **`renderTaskQuery` `setQuery`:** in an editable editor the live task list gets `setQuery(query)`, which replaces its filter as one local edit; read views get none.

- [#660](https://github.com/vegastack/vegastack-design/pull/660) [`7e846d1`](https://github.com/vegastack/vegastack-design/commit/7e846d15c55434e4d415d9a27da62f31a9b0c07b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DataList** `mergedLayout="line"`: every value sits on the line's centre. A person (a flex row of avatar and name) no longer drops to a second line under its dot, and a chip or a time with its 24px tooltip target lines up with the plain text and the dots. A `"—"` wrapped in a plain element (`<span className="tabular-nums">—</span>`) now drops with its dot, like a bare one.

- [#663](https://github.com/vegastack/vegastack-design/pull/663) [`3b00157`](https://github.com/vegastack/vegastack-design/commit/3b001579b67324e796f1495b408d74114d82fbfa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 Test lanes: `geometry.css` reads `hover:` as plain `:hover` (`@custom-variant hover`). Headless Chromium in the Linux runner image reports `(hover: hover)` as false, so every `hover:` style vanished in CI while desktop hosts applied it (`ghost-chip-align` failed in CI only).

- [#665](https://github.com/vegastack/vegastack-design/pull/665) [`9612b82`](https://github.com/vegastack/vegastack-design/commit/9612b82f38252b9f090a4d8b7607ec051cc15c52) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **ShareDialog**: `publicLinkOptions` — the host's own settings for a published link (what it shows, say), rendered in the Publish tab under the link and its expiry for a viewer who can publish. Additive; nothing changes without it.

- [#661](https://github.com/vegastack/vegastack-design/pull/661) [`5d1f4f3`](https://github.com/vegastack/vegastack-design/commit/5d1f4f351bfd46f5b75c28276c5e9ddb257f1e8f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit and MarkdownView: live task lists.**

  - **`taskQuery` block:** an atom `{ blockId, query, snapshot }`, selectable and draggable, and in `BLOCK_ID_TYPES`. Its Markdown is the `:::tasks{id="…" …}` container directive: the task mention rows (`- [ ] [@Title](mention://task/<id>) — <status>`), then `:::`. It round-trips byte for byte. `id` is its `blockId`, the one block id Markdown carries. The other attributes are its `query`, unknown keys included. Lines that do not make a whole block stay text and a list.
  - **`renderTaskQuery`:** a new TextEdit prop. It draws the list with the host's own component, in the editor and in the read view. Without it the stored snapshot shows as a quiet card.
  - **MarkdownView:** renders `:::tasks` as that card (`MarkdownTaskList`: "Task list", task chips with their status labels, or "No matching tasks"). It is server-safe and takes the same optional `renderTaskQuery`.
  - **`text-edit-grammar`:** adds `readTasksDirective`, `tasksDirectiveMarkdown`, `parseDirectiveAttrs` and `parseTaskListRows`.
    [docs](https://design.vegastack.com/docs/components/text-edit)

## 0.25.42

### Patch Changes

- [#657](https://github.com/vegastack/vegastack-design/pull/657) [`09a3866`](https://github.com/vegastack/vegastack-design/commit/09a3866ca60622f3c9c1578fb419e1995bba0766) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TextEdit**:

  - **Find:** ⌘F with words selected now searches for them and typing replaces the term. It used to append to it, and a whole selected block was taken as the term.
  - **Heading links:** the `#` copy link follows its heading when the text above it changes, instead of staying where the heading was.
  - **MermaidBlock:** printing from dark mode prints the light diagram (drawn while the page is idle), not dark shapes on white paper.
  - **`slashActions`:** `onSelect` also gets `insertContent(json)` to put a block at the caret.
  - **Block views:** a new Diagram (or any block view) holding its starter opens in Code, as documented, instead of Preview.
    [docs](https://design.vegastack.com/docs/components/text-edit)

## 0.25.41

### Patch Changes

- [#654](https://github.com/vegastack/vegastack-design/pull/654) [`9798291`](https://github.com/vegastack/vegastack-design/commit/9798291c78b829f55970088d8b50582d270559fc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ChipInput**: a refused entry (a duplicate, or one past `max`) and an invalid entry now also show as one short line under the field, cleared by the next keystroke, so a sighted user sees why the typed text stayed put. The polite announcement is unchanged. The field now renders inside a `data-slot="chip-input-root"` column that takes `className`, so layout classes (`flex-1`, `col-span-*`, a min width) keep placing it; `ref` and the `data-invalid`/`data-disabled` state stay on the box (`data-slot="chip-input"`).
  [docs](https://design.vegastack.com/docs/components/chip-input)

## 0.25.40

### Patch Changes

- [#653](https://github.com/vegastack/vegastack-design/pull/653) [`0c31e06`](https://github.com/vegastack/vegastack-design/commit/0c31e06eabce032461b8c89f48af35dfc1c5c497) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AgentEditBanner` shows the full "Undo this agent's changes" from a 24rem banner (was 28rem), so a banner in a desktop page column reads the long label; a phone-width banner keeps "Undo changes".

## 0.25.39

### Patch Changes

- [#652](https://github.com/vegastack/vegastack-design/pull/652) [`0f856e3`](https://github.com/vegastack/vegastack-design/commit/0f856e311719abafc6c7ce530162b18c1ec18af6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **MermaidBlock** (new): a `mermaid` fence drawn as a diagram in the browser — `mermaid` 12.1.0 loaded lazily the first time a diagram nears the viewport, every render pinned to strict security, SVG labels and the dagre layout inside one queue, token colours for light and dark (the other scheme pre-drawn on idle, so theme switches and print are instant), an LRU of 50 SVGs, the measured height reserved on the next visit, and the last diagram that worked kept, dimmed, with a `role="status"` line when the source stops parsing. Exports `MermaidBlock`, `renderMermaid(source, { theme })`, `useMermaidSvg(source, { debounce })` and `mermaidBlockView`. **TextEdit** and **MarkdownView**: `blockViews` maps a fence's language to a renderer — `blockViews={{ mermaid: mermaidBlockView }}` makes those fences **Diagram** blocks with Preview / Code (split beside a live preview on a block at least 720px wide), Expand (full screen, pan and pinch) and a ⋯ menu (Copy source, plus the view's own actions); the mode is per viewer and never saved; ⌘/Ctrl+Enter and Escape return to the preview; the slash menu and Turn into offer **Diagram** while `blockViews.mermaid` is set. MarkdownView shows the source in the same frame on the server and before hydration. New shared internal: `block-view`.
  [docs](https://design.vegastack.com/docs/components/mermaid-block)

- [#647](https://github.com/vegastack/vegastack-design/pull/647) [`5358739`](https://github.com/vegastack/vegastack-design/commit/5358739b3bf60970727c8e3025d75b0fd9ab2e42) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit** editor tools (B.2):

  - **Block menu:** a click on the ⋮⋮ handle, or ⇧F10 / the context-menu key, opens Turn into ▸ (Callout ▸ by tone, Toggle), Duplicate (⌘D), Copy link, Copy as Markdown, Move up / down, Open by default and Delete. On touch it is a bottom sheet, the handle follows the caret, and a drag needs a 350ms hold. Drags auto-scroll at the window's edge, and in a shared document a drop re-resolves the block by its Yjs position.
  - **Find and replace:** `findReplace` adds a docked bar (⌘F, ⌘G, RE2 regex, Replace all as one undo step) and `handleRef.openFind()`.
  - **Emoji:** `emoji` adds a `:` menu.
  - **Heading links:** `headingLinkHref` adds a `#` copy link on the hovered or caret heading. `scrollToHeading` now takes `<slug>~<blockId>`, opens toggles and returns whether it found the heading.
  - **Word count:** `onStatsChange` / `getStats()`, counted when idle.
  - **Toggles:** `toggleState` persists each viewer's toggles. Find results, links, comments and the caret open the toggles around them for the moment.
  - **Host slash items:** `slashActions` adds host `/` items after the built-in ones, and `insertMention` inserts a mention chip.
  - **Outline:** items carry `blockId`, and a shared document no longer rebuilds heading decorations on every change.

  **SuggestionMenu**: an option can be `disabled`.
  [docs](https://design.vegastack.com/docs/components/text-edit)

- [#650](https://github.com/vegastack/vegastack-design/pull/650) [`37b51ca`](https://github.com/vegastack/vegastack-design/commit/37b51ca772896ad52d2747a4c1a6ebf5a5b9ca9c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit**: YouTube and Loom embeds, opt-in with `embeds={EMBED_PROVIDERS}` (without it an embed shows as a link and a pasted link stays one) — a new `embed` block (`{ provider, url }`, with a `blockId`) whose Markdown is the URL as written, alone on its line; a paragraph holding only a link to its own URL on an allowlisted host parses back to an embed, any other lone URL stays a link, and existing documents serialize unchanged. It draws a facade (16:9 card, provider glyph, "YouTube video" / "Loom video", **Play**) that requests nothing from the provider until Play, then a lazy, sandboxed frame whose `src` is rebuilt from the video id (`youtube-nocookie.com`, `t=` as `?start=`) with its own referrer policy; printed, it is the URL. A lone link pasted into an empty paragraph embeds, with an "Embedded" toast and Undo back to a link; the slash menu's **Video** link tab embeds YouTube and Loom links. New `onExternalImage(url, { signal })`: images pasted or dropped from another site leave the paste, show an upload placeholder and land as your stored copy — or as a link with "Couldn't import that image. A link was added instead." — and pasted `data:` images upload through `onImageUpload` (20 a paste, 3 at a time). **MarkdownView** renders the same facade (`MarkdownEmbed`) with the same `embeds` prop. New lib **embed-providers**: `matchEmbed`, `EMBED_PROVIDERS`, `EmbedProviders`, `EMBED_FRAME_ORIGINS` (the `frame-src` allowlist) and `EMBED_FRAME_ATTRIBUTES`. Corpus cases `extensions/embed-*`, `editor-json/embed-*`.
  [docs](https://design.vegastack.com/docs/components/text-edit)
- Updated dependencies [[`37b51ca`](https://github.com/vegastack/vegastack-design/commit/37b51ca772896ad52d2747a4c1a6ebf5a5b9ca9c)]:
  - @vegastack/design@0.8.15

## 0.25.38

### Patch Changes

- [#648](https://github.com/vegastack/vegastack-design/pull/648) [`9d1edc8`](https://github.com/vegastack/vegastack-design/commit/9d1edc888053e9cc82f660bb5b53e31dacb550bd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `AgentEditBanner` is new, and `VersionList` writes an agent author as everywhere else.

  - `AgentEditBanner` (`shadcn add @vegastack/agent-edit-banner`) is the strip under a document's header after an agent changed it: the agent's purple bot, "Edited by Claude (via Manoj) · 3 changes · 2m ago", View changes, "Undo this agent's changes" and a ✕. `status="undoing"` spins Undo and disables both buttons; `refused` adds "Couldn't undo only Claude's changes because people edited the page since." (or your `refusedReason`) and swaps Undo for Open versions; `kind="created"` reads "Created by Claude (via Manoj) · 5m ago". The callbacks passed decide which buttons show, so a read-only viewer sees the words and the ✕. `moreAgents` ends the line with "+1 more agent", a popover listing the rest, each with its own Undo. Under a 42rem container the buttons take their own row. It is a polite status region, the buttons are named "Undo Claude (via Manoj)'s changes" and "View Claude (via Manoj)'s changes", and every string can be replaced through `labels`.
  - `VersionList`: an author with `kind: "agent"` reads "Claude via Manoj" with the purple "Agent" label after the bot, as in comments and activity. A row's `name` can be any title the host writes ("Before Claude (via Manoj)'s edits"), with `summary` as its second line ("Claude edited 3 blocks").

- Updated dependencies [[`9d1edc8`](https://github.com/vegastack/vegastack-design/commit/9d1edc888053e9cc82f660bb5b53e31dacb550bd)]:
  - @vegastack/design@0.8.14

## 0.25.37

### Patch Changes

- [#644](https://github.com/vegastack/vegastack-design/pull/644) [`2eba8c1`](https://github.com/vegastack/vegastack-design/commit/2eba8c1cafee9e625b21b7f7168df1a75689f7f3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **MarkdownView**: comment on a selection in read mode — `onCreateAnnotation(anchor)` shows a floating **Comment** button over a selection inside the view (`TextEdit`'s read-only selection bubble; `commentLabel` renames it) and hands over `{ quote, prefix, suffix, start, end }` computed over the same text `annotations` resolve against, so the anchor passed straight back highlights exactly the selected words. Mentions and images count whole; whitespace, atoms or code alone show nothing. It flips and slides into view, hides while the selection is scrolled out, opens below the selection on a coarse pointer, closes on Escape, and Tab reaches it from a keyboard selection; the view stays server-safe. **TextEdit**, **MarkdownView** and **SuggestionMenu**: `floatingSafeArea` (`{ top, bottom }` px) keeps every floating part — selection bubble, link panel, slash and mention menus — clear of a sticky header or a bottom bar; TextEdit's selection bubble opens below the selection on a coarse pointer.
  [docs](https://design.vegastack.com/docs/components/markdown-view)

## 0.25.36

### Patch Changes

- [#641](https://github.com/vegastack/vegastack-design/pull/641) [`61d4d55`](https://github.com/vegastack/vegastack-design/commit/61d4d55a0f7a8fafbdf387a9f10e8fd646a6160f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **text-edit-markdown** / **TextEdit**: a link (or any other span) followed by an image on the same line — `See [docs](/d) ![shot](/s.png)` — no longer fails to parse ("Empty text nodes are not allowed"); the image is lifted to its own block as anywhere else. Corpus case `regressions/link-then-image`.
  [docs](https://design.vegastack.com/docs/guides/markdown)

- [#643](https://github.com/vegastack/vegastack-design/pull/643) [`de023eb`](https://github.com/vegastack/vegastack-design/commit/de023eb0ff3f30117dd47bea9ba73927e50063ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **VersionList**: `author` may be `null` — a version the system kept with no person behind it (a page's text from before live editing) names no one: no avatar or placeholder person, the time alone.
  [docs](https://design.vegastack.com/docs/components/version-list)

- [#645](https://github.com/vegastack/vegastack-design/pull/645) [`dfd4214`](https://github.com/vegastack/vegastack-design/commit/dfd42149d70052fd9e57b16359019e0fbcc08118) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **VersionList**: a system-kept row's time (no author before it) starts its line capitalized — "Today, 11:59 AM".
  [docs](https://design.vegastack.com/docs/components/version-list)
- Updated dependencies [[`61d4d55`](https://github.com/vegastack/vegastack-design/commit/61d4d55a0f7a8fafbdf387a9f10e8fd646a6160f), [`de023eb`](https://github.com/vegastack/vegastack-design/commit/de023eb0ff3f30117dd47bea9ba73927e50063ff), [`dfd4214`](https://github.com/vegastack/vegastack-design/commit/dfd42149d70052fd9e57b16359019e0fbcc08118)]:
  - @vegastack/design@0.8.13

## 0.25.35

### Patch Changes

- [#640](https://github.com/vegastack/vegastack-design/pull/640) [`8ab9e76`](https://github.com/vegastack/vegastack-design/commit/8ab9e76c2015621da45e720cc88094126690414f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DocumentLayout** (new): a page read as a document — `DocumentLayoutHeader`, `DocumentLayoutBody` at a 47ch reading measure (about 67 characters a line), `DocumentLayoutFoot`, a `DocumentLayoutContents` rail or list and a `DocumentLayoutMargin` for comments — on one grid with four tiers by its own width (36 · 52 · 64rem), `measure="wide"` up to 60rem, `DocumentLayoutSkeleton` on the same grid and line pitch, and `useDocumentLayoutTier` reading the tier from the CSS; it prints as one column on a named page with paper margins. **MarkdownView** gains a read mode that needs no editor: `annotations` (comment highlights resolved from their quote, with `activeAnnotationId`, `onAnnotationClick`, `annotationCounts` and `onAnnotationsLayout`), `onOutlineChange`, `headingAnchors` (slug and block id) with `headingLinkHref` copy links, per-reader `toggleState`, and `findQuery` (CSS Custom Highlight API, a match bar, `onFindClose`); a table wider than the text fades at its scrolling edge and is a named, focusable region while it scrolls (the editor's tables fade too). **BreadcrumbTrail**: `compact` / `compact="auto"` — `‹` and the parent's name, a menu of the whole path. **ShareDialog**: `publishExposure`, `onPublishRequest` and a "Who can see this" `audience` section. **Button**: a 44×44 hit area on a coarse pointer at every size, nothing moving (A11Y-24). **Sheet**: a bottom sheet clears the home indicator (LAY-10). **Tokens**: printing from dark mode prints the light palette.
  [docs](https://design.vegastack.com/docs/components/document-layout)

- [#640](https://github.com/vegastack/vegastack-design/pull/640) [`8ab9e76`](https://github.com/vegastack/vegastack-design/commit/8ab9e76c2015621da45e720cc88094126690414f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **MarkdownView** / **TextEdit**: `headingScale` is replaced by `typeScale` — `"compact" | "document"`, no alias — and `proseDocumentHeadingsClassName` is gone. `typeScale="document"` is now the whole document type scale (TYP-20, MK 2026-10-14), not just bigger headings: 14/24 text (16/26 on a coarse pointer or a narrow window, so reading and editing match and iOS never zooms), 12px between paragraphs, `#` 24 · `##` 20 · `###` 16 (18 over 16px text), inline code in the body's ink, and print rules; `@vegastack/design` exports it as `proseDocument` and `proseDocumentClassName`. Rename `headingScale="document"` to `typeScale="document"`; headings are smaller than the old document scale (24/20/16, was 30/24/20). **TextEdit**: `onOutlineChange` no longer mounts the editor — the read view reports the outline from the Markdown until the editor is in.
  [docs](https://design.vegastack.com/docs/components/markdown-view)

- [#638](https://github.com/vegastack/vegastack-design/pull/638) [`cb419b5`](https://github.com/vegastack/vegastack-design/commit/cb419b5df16ef895006cc9f3bdb5dd6365a32eca) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **TextEdit** `diff={{ doc, baseline }}`: a version diff, formatted and read-only — added text and blocks underlined on the success tint, removed ones struck through (`ins`/`del`, announced "Added:"/"Removed:"; changed images outlined), under `Compared with {baseline}`. `text-edit-schema` adds `TextEditDiff` (the `ychange` mark and block attribute a Yjs snapshot diff produces, never in a live document — whose schema now refuses it), `textEditDiffSchema()` (`textEditExtensions({ diff: true })`, code blocks take the change mark) and `ychangeType()`. A diff view never fires `onValueChange`/`onCommit` and ignores `value`.
  [docs](https://design.vegastack.com/docs/components/text-edit#version-diff)

- [#638](https://github.com/vegastack/vegastack-design/pull/638) [`cb419b5`](https://github.com/vegastack/vegastack-design/commit/cb419b5df16ef895006cc9f3bdb5dd6365a32eca) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **VersionList** kinds are now `auto · safety · restore · import · agent_checkpoint · named · approved`, each with its badge (`VERSION_KIND_LABELS`: "Before a large deletion", "Before a restore", "Before an import", "Before an agent's edits", "Approved"); a row's own `label` replaces it ("Before Claude's edits") and a named row shows none, except Approved. `conflict` ("Unsaved copy") is removed, and `restore` now means the text just before a restore (it was "Restored").
  [docs](https://design.vegastack.com/docs/components/version-list)
- Updated dependencies [[`8ab9e76`](https://github.com/vegastack/vegastack-design/commit/8ab9e76c2015621da45e720cc88094126690414f), [`8ab9e76`](https://github.com/vegastack/vegastack-design/commit/8ab9e76c2015621da45e720cc88094126690414f), [`cb419b5`](https://github.com/vegastack/vegastack-design/commit/cb419b5df16ef895006cc9f3bdb5dd6365a32eca), [`cb419b5`](https://github.com/vegastack/vegastack-design/commit/cb419b5df16ef895006cc9f3bdb5dd6365a32eca)]:
  - @vegastack/design-tokens@0.8.12
  - @vegastack/design@0.8.12

## 0.25.34

### Patch Changes

- [#636](https://github.com/vegastack/vegastack-design/pull/636) [`6ca36dd`](https://github.com/vegastack/vegastack-design/commit/6ca36dd557bf100437309563cf35776c033e8b50) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **date-time** / **RelativeTime** / **ApprovalCard**: a future time rounds to the nearest unit instead of cutting down, so a request that expires 7 days from now reads "Expires in 7 days" the moment after it is made (it read "in 6 days"); `formatRelative` "in 6d" becomes "in 7d" the same way. Past times still count completed units ("6 days ago").
  [docs](https://design.vegastack.com/docs/components/relative-time)
- Updated dependencies [[`6ca36dd`](https://github.com/vegastack/vegastack-design/commit/6ca36dd557bf100437309563cf35776c033e8b50)]:
  - @vegastack/design@0.8.11

## 0.25.33

### Patch Changes

- [#634](https://github.com/vegastack/vegastack-design/pull/634) [`85d4bea`](https://github.com/vegastack/vegastack-design/commit/85d4bea8ecf250939b00f6e3064e1f34dcefaf27) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TextEdit**: in `collaboration`, two people typing at the same spot no longer get one side's characters reversed (`12345678` landing as `87654321`). After a collaborator's change the caret now stays exactly where Yjs puts it whenever its text still exists, instead of the binding re-placing it by its old offset in a paragraph whose text changed.
  [docs](https://design.vegastack.com/docs/components/text-edit)
- Updated dependencies [[`85d4bea`](https://github.com/vegastack/vegastack-design/commit/85d4bea8ecf250939b00f6e3064e1f34dcefaf27)]:
  - @vegastack/design@0.8.10

## 0.25.32

### Patch Changes

- [#632](https://github.com/vegastack/vegastack-design/pull/632) [`4b0d50d`](https://github.com/vegastack/vegastack-design/commit/4b0d50da4304c30bda72abd5f2389813f7c594d3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **text-edit-markdown** / **TextEdit**: inline code inside a link, bold, italic or strikethrough (``[`code`](/x)``, ``**`code`**``) no longer throws on parse — the code mark now combines with other marks. Link titles are kept for inline and reference-style links (`[text][ref]` + `[ref]: url "Title"`), written back as inline links with their title; corpus cases for both.
  [docs](https://design.vegastack.com/docs/guides/markdown)
- Updated dependencies [[`4b0d50d`](https://github.com/vegastack/vegastack-design/commit/4b0d50da4304c30bda72abd5f2389813f7c594d3)]:
  - @vegastack/design@0.8.9

## 0.25.31

### Patch Changes

- [#628](https://github.com/vegastack/vegastack-design/pull/628) [`e5a1833`](https://github.com/vegastack/vegastack-design/commit/e5a183322b233c719bd0398be20f61caf1f98c02) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit**: `collaboration={{ document, provider, user, peer }}` edits a shared Yjs document live — collaborators' carets and selections in their tag hue with their name (an agent in purple), the identity taken only from `peer(clientId)` (the server's word), never from what a client writes into awareness, ⌘Z undoing only this viewer's changes, nothing serialized per keystroke, and the editor mounted at once (read-only viewers watch it move; `readCopy` paints first). A toggle's chevron is each viewer's own ("Open by default" in its ⋯ menu sets it for everyone), a page, task or file mention is stored without its title (pasted and imported ones too) and labelled per reader by the new `mentionLabel`, a comment made here carries `anchor.y` Yjs positions (`TextEditAnchor`, kept by `onAnnotationsLayout`) that keep the highlight on its words and orphan it once they are deleted, uploads in flight survive collaborators' edits, an open slash or `@` menu survives them too, and block ids are given only to blocks made here (a document's own are the server's). The slash and `@` menus take spaces and digits (`/heading 2`, `/head2`, `@Asha Rao`); `handleRef.pendingUploads()` and `onPendingUploadsChange` report uploads still landing. **AutoSaveIndicator** adds `connecting` and `offline`; **InlineChip** and mentions add the `agent` kind ("Your agents"). `docToMarkdown(doc, { labels })` fills label-less mentions. New dependencies `yjs`, `y-protocols`, `@tiptap/y-tiptap` and `@tiptap/extension-collaboration(-caret)`, in the editor's lazy chunk.
  [docs](https://design.vegastack.com/docs/components/text-edit)

- [#628](https://github.com/vegastack/vegastack-design/pull/628) [`e5a1833`](https://github.com/vegastack/vegastack-design/commit/e5a183322b233c719bd0398be20f61caf1f98c02) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **TextEdit**: Escape in a `document` editor now keeps the text, commits and blurs (it reverted unless `autosave` was set) — reverting a document erased text people had typed; `boxed` and `composer` fields still revert, and `escapeBehavior` still chooses either way. A `readOnly` editor is now a document (`role="document"`) rather than a read-only text box: no `aria-readonly` or `aria-multiline`, so assistive tech announces content, not a field.
  [docs](https://design.vegastack.com/docs/components/text-edit)
- Updated dependencies [[`e5a1833`](https://github.com/vegastack/vegastack-design/commit/e5a183322b233c719bd0398be20f61caf1f98c02)]:
  - @vegastack/design@0.8.8

## 0.25.30

### Patch Changes

- [#627](https://github.com/vegastack/vegastack-design/pull/627) [`46e19d5`](https://github.com/vegastack/vegastack-design/commit/46e19d50ee6a9005015d17e74ff1e405854552c2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit**: its document lives in three server-safe registry libs, so a server reads and writes exactly what the editor does. `text-edit-grammar` holds VegaStack Markdown's constructs as plain strings (`parseMentionLink`, `mentionMarkdown`, `MENTION_LINK_SQL`, `headingIds`, `parseImageAlt`, `imageMarkdown`, `parseCodeFenceInfo` — moved here from `MarkdownView` and `CodeBlock`); `text-edit-schema` every node, mark and attribute with its Markdown rules (`textEditExtensions()`, `textEditSchema()`), with a stable `blockId` on every heading, paragraph, list item, toggle, callout, table and code block that Markdown never carries; `text-edit-markdown` the conversion (`markdownToDoc`, `docToMarkdown`, `normalizeMarkdown`, `docToText`) and the editor's `VegaStackMarkdown` extension. Each `TextEdit` parses with its own `marked`, and a megabyte of Markdown parses in well under a second (it took over twenty). A round-trip corpus checks every construct in Node and in Chromium against the same output. Tiptap moves to 3.31.4.
  [docs](https://design.vegastack.com/docs/guides/markdown)

- [#627](https://github.com/vegastack/vegastack-design/pull/627) [`46e19d5`](https://github.com/vegastack/vegastack-design/commit/46e19d50ee6a9005015d17e74ff1e405854552c2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **TextEdit** Markdown output changes once for existing documents (derived copies are rewritten on their next save): text is escaped only where Markdown would read it as syntax (`snake_case`, `R&D` and `a * b` stay as typed; `1. ` at the start of a paragraph is `1\. `); a hard break is `\` and a newline, or `<br>` in a heading or a table cell; a table cell's leading and trailing `<br>` are dropped; a link with a space in its address is written `<…>`. Parsing no longer loses text: an indented code fence is a code block, `Hi. there` is a sentence, a less-indented ordered item stays, `&amp;` in a link is `&`, and raw HTML is text in the browser as it is on a server. `MarkdownView` reads `<br>` as a line break everywhere, not only in a table cell.
  [docs](https://design.vegastack.com/docs/guides/markdown)
- Updated dependencies [[`46e19d5`](https://github.com/vegastack/vegastack-design/commit/46e19d50ee6a9005015d17e74ff1e405854552c2)]:
  - @vegastack/design@0.8.7

## 0.25.29

### Patch Changes

- [#625](https://github.com/vegastack/vegastack-design/pull/625) [`b82b754`](https://github.com/vegastack/vegastack-design/commit/b82b75438213fd53e505363f8f5642085fa4f7dd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Agents get one identity across people surfaces, and `ApprovalCard` is new.

  - `Person.kind` adds `"agent"` (an AI assistant working for a member), with `via` naming the member. `PersonAvatar` draws an agent as the `Bot` icon on the purple tag hue. The new `PersonName` writes the name as "Claude Code via Manoj" with the purple "Agent" label (`PersonAgentLabel`), and a screen reader hears "Claude Code via Manoj, agent". `personDisplayName` ("Claude Code (via Manoj)") and `personAccessibleName` give the same name as plain text. `PersonCard`, `PersonHoverCard`, `AvatarStack`, `Comments`, `ActivityEvent` and `PeoplePicker` rows all use it.
  - `CommentData` adds `tone: "question"` (amber bar, "Needs your reply") and `choices`. Choices render as buttons under the body when the item, thread or list gets `onChoose`. `ActivityKind` adds `delegated`, `undelegated`, `agent-queued`, `agent-working`, `agent-needs-you`, `agent-done`, `agent-failed` and `agent-step`, each drawn in its status tone.
  - `PeoplePickerOption` adds `disabledReason`, which lists the option disabled with the reason as its second line. The list props add `heading` ("Your agents").
  - `ApprovalCard` (`shadcn add @vegastack/approval-card`) shows a risky action an agent asked to take: who asks, the action, the records it touches ("and N more"), the reason, a reassurance, "Requested 2m ago · Expires in 5 days", and one Approve / Decline for the whole request. It covers the pending, approving, approved, declined, expired, cancelled and already-answered states, plus a "Waiting for Manoj's approval" view for anyone who can't decide.
  - Deprecated: `CommentData.agent` and `ActivityEvent`'s `agent` prop still work for one release; give the author or actor `kind: "agent"` instead.

## 0.25.28

### Patch Changes

- [#623](https://github.com/vegastack/vegastack-design/pull/623) [`e142894`](https://github.com/vegastack/vegastack-design/commit/e142894f87719de5244722207810bc23fcb7c3bf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataList** and **DataGrid**: fill and fit columns. The first column takes the width the others leave, wraps anywhere and (DataList) clamps a plain value at two lines with the full value in its tooltip; every other column is sized to its content on one line, and headers never break inside a word. One long unbroken value no longer squeezes every cell and header ("Prod" / "ucts"): the squeeze releases only the first column, then DataList merges another column, and only when nothing is left to merge does it strain (`data-strained`) the rest. `columnCellClass`, `headerCellClass` and `SortableHead` take a `fill` role, `isNowrapColumn` defaults non-first columns to one line (`nowrap: false` lets one wrap between words), and `revealColumns` takes `extraOverflow`. **BreadcrumbTrail**'s current step truncates with its full name in a tooltip on hover and focus; **PageHeader**'s title breaks an unbroken token anywhere, clamped or not.
  [docs](https://design.vegastack.com/docs/components/data-list)

- [#623](https://github.com/vegastack/vegastack-design/pull/623) [`e142894`](https://github.com/vegastack/vegastack-design/commit/e142894f87719de5244722207810bc23fcb7c3bf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Field**: `FieldCounter` — a character counter for `Input` and `Textarea` at the end of the label row (`FieldHeader`), so it takes no room under the control. `<FieldCounter value={bio} maxLength={100} threshold={0.8} />` shows `92/100` (12px, muted, tabular) only from `threshold` of `maxLength` (default 0.8), in the destructive ink at the limit. Inside a `Field` it describes the control (`aria-describedby`) while it shows, and a polite status speaks only at its thresholds ("8 characters left", "Character limit reached"), never per keystroke.
  [docs](https://design.vegastack.com/docs/components/field)
- Updated dependencies [[`e142894`](https://github.com/vegastack/vegastack-design/commit/e142894f87719de5244722207810bc23fcb7c3bf), [`e142894`](https://github.com/vegastack/vegastack-design/commit/e142894f87719de5244722207810bc23fcb7c3bf)]:
  - @vegastack/design@0.8.6

## 0.25.27

### Patch Changes

- [#621](https://github.com/vegastack/vegastack-design/pull/621) [`f5f16fe`](https://github.com/vegastack/vegastack-design/commit/f5f16feb8c8bd267f1da817534519ef96e6901e0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **TemplateEditor** and **TextEdit**: the `@` / `{{` placeholder picker and the slash and mention menus are now one shared `SuggestionMenu` (`@vegastack/suggestion-menu`, installed with either editor). Rows look exactly like `ComboboxItem`'s — the `accent` highlight on hover and arrows (visible in dark mode), the same padding, radius, gap, icon sizing and muted trailing text — with group headings, a `status` for empty, loading and error, a flip above the caret, and the textbox's `aria-activedescendant` on the active row. Escape in TemplateEditor's picker no longer reaches a host (a dialog stays open). TemplateEditor adds `singleLine` (Enter inserts nothing, pasted line breaks become spaces) and `replacements` (`[{ from: "*", to: "×" }]`, applied as you type) for formulas.
  [docs](https://design.vegastack.com/docs/components/template-editor)
- Updated dependencies [[`f5f16fe`](https://github.com/vegastack/vegastack-design/commit/f5f16feb8c8bd267f1da817534519ef96e6901e0)]:
  - @vegastack/design@0.8.5

## 0.25.26

### Patch Changes

- [#619](https://github.com/vegastack/vegastack-design/pull/619) [`77051bc`](https://github.com/vegastack/vegastack-design/commit/77051bcfcad7e7b7fb9f6ee38e71b1ecf9b71778) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Dialog**, **Alert Dialog**, **Sheet**, **Drawer**, **Popover**: a long name stays inside the overlay. `DialogContent` and `AlertDialogContent` lay out on one `minmax(0, 1fr)` column (`grid-cols-1`), so a no-wrap child such as a select showing a long value no longer widens the popup past its cap and pushes the field and footer out (LAY-17). All five surfaces set `wrap-break-word`, so a long unbroken word breaks inside them. While a dialog or sheet shows its corner close ×, its header keeps clear of it, so a long title wraps before the × instead of running under it; the alert dialog header (with or without media) and a sheet header with an action wrap a long title instead of overflowing. `DialogTitle` is `leading-snug` instead of `leading-none`, so a wrapped title's lines no longer collide (TYP-19).
  [docs](https://design.vegastack.com/docs/components/dialog#long-names)

- [#619](https://github.com/vegastack/vegastack-design/pull/619) [`77051bc`](https://github.com/vegastack/vegastack-design/commit/77051bcfcad7e7b7fb9f6ee38e71b1ecf9b71778) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Searchable Select**, **Select**: an opt-in `wrap` shows a long value whole. `SearchableSelect wrap`, and `SelectTrigger wrap` with `SelectContent wrap`: the trigger's fixed height becomes its minimum and the value runs onto as many lines as it needs, and long options wrap in the list instead of being cut off (API-35). Off by default; both write `data-wrap`.
  [docs](https://design.vegastack.com/docs/components/searchable-select#long-values)

## 0.25.25

### Patch Changes

- [#616](https://github.com/vegastack/vegastack-design/pull/616) [`15325c6`](https://github.com/vegastack/vegastack-design/commit/15325c60e4ec6e2aaef27f7b01a0fd7727827bcb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Multi-step form**: a step body now stays mounted (hidden) after its first visit, so a move no longer replaces the node, resets its state or re-runs its effects. The entrance animation plays only on a move, never on first paint.
  [docs](https://design.vegastack.com/docs/components/multi-step-form)

## 0.25.24

### Patch Changes

- [#615](https://github.com/vegastack/vegastack-design/pull/615) [`eff079d`](https://github.com/vegastack/vegastack-design/commit/eff079dd1d97c54a02cfbcfeae7a8e5e49ad7d41) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Attachment**: `AttachmentGroup layout="cards"` (so `FileCard` and `UploadCard`) now wear the same surface as `MediaCard` — card background, border, radius, `p-2 pe-3` padding and the subtle hover — instead of a bare transparent row; `MediaCard` exports `RECORD_CARD_SURFACE_CLASS`, the one surface both share. Other layouts are unchanged.
  [docs](https://design.vegastack.com/docs/components/attachment)

## 0.25.23

### Patch Changes

- [#613](https://github.com/vegastack/vegastack-design/pull/613) [`f5091de`](https://github.com/vegastack/vegastack-design/commit/f5091de1d953cc71899df8aede498cbaafe40e90) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 **File Card**: fix the docs page, whose prose braces broke the static export.
  [docs](https://design.vegastack.com/docs/components/file-card)

## 0.25.22

### Patch Changes

- [#611](https://github.com/vegastack/vegastack-design/pull/611) [`5e37f27`](https://github.com/vegastack/vegastack-design/commit/5e37f27b9da1ee320e968470eec2a899cc38c375) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Attachment**: `AttachmentGroup` takes `layout="cards"` — the list row in a responsive grid (three columns on a wide container, two on a tablet, one on a phone) with a 48px thumbnail, name, description lines and trailing actions. Existing layouts are unchanged.
  [docs](https://design.vegastack.com/docs/components/attachment)

- [#611](https://github.com/vegastack/vegastack-design/pull/611) [`5e37f27`](https://github.com/vegastack/vegastack-design/commit/5e37f27b9da1ee320e968470eec2a899cc38c375) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FileCard** and **UploadCard**: new — one file as a card (thumbnail or type icon, name, description lines, a ⋯ actions menu) that opens the file viewer, or with `href` (+ `download`, `target`) makes the whole card a link to a download or a page; `UploadCard` is the same row for a file uploading, with progress, Retry and Cancel. Install with `@vegastack/file-card`.
  [docs](https://design.vegastack.com/docs/components/file-card)
- Updated dependencies [[`5e37f27`](https://github.com/vegastack/vegastack-design/commit/5e37f27b9da1ee320e968470eec2a899cc38c375)]:
  - @vegastack/design@0.8.4

## 0.25.21

### Patch Changes

- [#609](https://github.com/vegastack/vegastack-design/pull/609) [`2f97a7a`](https://github.com/vegastack/vegastack-design/commit/2f97a7a5f6ad843e4b845fd08f692fa499ea2b1a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FilterBarFacet, SearchableSelect**: a `FilterBarFacet` with 7 or fewer options no longer shows a search box (server-searched `remote` lists always do). The new `searchable` prop overrides it on both components; `SearchableSelect` still defaults to showing search, so nothing changes unless you opt in.
  [docs](https://design.vegastack.com/docs/components/filter-bar)

## 0.25.20

### Patch Changes

- [#607](https://github.com/vegastack/vegastack-design/pull/607) [`5fb69c2`](https://github.com/vegastack/vegastack-design/commit/5fb69c2aaa805a9bd53787d1bcbb9ee70a0e985c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Stepper, Toast, Toggle**: the current step now carries the same 1px transparent border as the clickable steps, so the node and label no longer shift by a pixel when the step changes. A bottom `Toaster` stack also rises by `--toaster-offset-bottom` (default `0px`) — set it on `:root` while a sticky footer is mounted so toasts stop covering it. A pressed `Toggle` and `ToggleGroupItem` name their `foreground` ink instead of inheriting it, so a selected chip stays at AA contrast on the `muted` fill.
  [docs](https://design.vegastack.com/docs/components/stepper)

## 0.25.19

### Patch Changes

- [#605](https://github.com/vegastack/vegastack-design/pull/605) [`0a40ba0`](https://github.com/vegastack/vegastack-design/commit/0a40ba02601d051639f7339da3fb8fe862fe9576) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **ValueChange**: new inline before → after diff of one value — the old value struck through in a `<del>` (destructive ink), a muted arrow, the new value in an `<ins>` (success ink, no underline). Only `after` renders an addition, only `before` a removal; screen readers hear "changed from A to B", "added B" or "removed A". Server-safe.
  [docs](https://design.vegastack.com/docs/components/value-change)

- [#605](https://github.com/vegastack/vegastack-design/pull/605) [`0a40ba0`](https://github.com/vegastack/vegastack-design/commit/0a40ba02601d051639f7339da3fb8fe862fe9576) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Stepper**: a navigable step is now one target — node and label together — so the circle is as clickable as the text and the hover fill covers both. Clearer states: the current step alone is the solid primary circle with a medium-weight label (its bold width reserved, so nothing shifts), a completed step is a check on a muted primary tint with its connector in the same tone, upcoming stays an outline. An overflowing horizontal rail scrolls the current step into view. The non-interactive step box is `data-slot="stepper-item"`; the `stepper-node-rail` wrapper is gone. No prop changes; `MultiStepForm` picks this up as is.
  [docs](https://design.vegastack.com/docs/components/stepper)

## 0.25.18

### Patch Changes

- [#603](https://github.com/vegastack/vegastack-design/pull/603) [`5523f81`](https://github.com/vegastack/vegastack-design/commit/5523f817714791c48f5c51b2b1159fecdc04545a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **SortableList**: `align="start"` keeps the handle, the × and the ⋯ on a row's first line instead of its middle, for tall rows such as a card whose title line sits over an expandable body.
  [docs](https://design.vegastack.com/docs/components/sortable-list)

## 0.25.17

### Patch Changes

- [#601](https://github.com/vegastack/vegastack-design/pull/601) [`02a8c1b`](https://github.com/vegastack/vegastack-design/commit/02a8c1b5d465f08a4cc768306b1f148de23b99be) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **LoadMore**: keyset lists load on scroll — no Load more button anywhere. A sentinel at the list's end fetches the next cursor page as it nears its scroll container's edge, skeleton rows hold the new rows' place while it loads, and one page is requested at a time. `onLoadMore`/`hasMore`/`loading`/`error` keep their meaning; `skeleton` and `rootMargin` are new and `label` is deprecated. A failed page still shows its error with Try again. `DataList` and `DataGrid` append skeleton rows to the table body, board lanes show skeleton cards, `SearchableSelect` pages inside its option list with skeleton options, `VersionList` pages on scroll, `RecordListMore` loads the next batch on scroll instead of a Show more button, `CommentList` loads older comments on scroll instead of Load earlier, `ActivityFeed` shows skeleton rows instead of a busy button, and `useAsyncSearch`'s `loadMore.loading` is now true only for a next page.
  [docs](https://design.vegastack.com/docs/components/load-more)

## 0.25.16

### Patch Changes

- [#599](https://github.com/vegastack/vegastack-design/pull/599) [`474c6aa`](https://github.com/vegastack/vegastack-design/commit/474c6aaf9d71045b79ecb2624e4842ff1df74fb7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **ShareDialog**: Space access's mode is a quiet pill like `RecordChip`'s ghost form — no border, a tint and a ▾ on hover. `generalAccess.level` is optional: leave it out when members open the item with their own space role, and no level shows. While everyone in a named space can open the item, the footer reads "Members of Sales and people with access can open it" (new `copyLinkHintSpace` label) instead of "Only people with access can open it".
  [docs](https://design.vegastack.com/docs/components/share-dialog)

## 0.25.15

### Patch Changes

- [#597](https://github.com/vegastack/vegastack-design/pull/597) [`4397871`](https://github.com/vegastack/vegastack-design/commit/4397871dd3b5a9de3268f95de183d0c2931453e4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **ShareDialog**: the invite picker's search field reads "Search people or teams", since it lists both. A new `inviteSearchPlaceholder` label sets it.
  [docs](https://design.vegastack.com/docs/components/share-dialog)

## 0.25.14

### Patch Changes

- [#594](https://github.com/vegastack/vegastack-design/pull/594) [`2f9bce4`](https://github.com/vegastack/vegastack-design/commit/2f9bce4915026e8df0be1bfc58071b3cfcbe7689) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Add `PeoplePicker`, the one picker for people and teams; it replaces `PeopleInput`.

  - `PeoplePicker` (`shadcn add @vegastack/people-picker`) chooses one person or, with `multiple`, several people and teams. Rows are the avatar, the name (the viewer's reads "(you)" and leads), then the email, a `description` or "Team · N people". The trigger matches `Button` and `Select` heights at `sm`, `default` and `lg`, so it sits flush in an "Add people… | Can edit | Add" row. Footer `actions` ("Assign to me", "Unassign"), `leadingOptions` ("Unassigned"), `exclude`, `viewerId` and a fixed `options` list are built in; loading shows skeleton rows, never a spinner.
  - Only active people are listed: an option with `active: false` is hidden unless `includeInactive`, which badges it "Inactive".
  - `PeoplePickerContent` is the popover body for a trigger the host owns (a record pill); `PeoplePickerMenu` is the same list inside a `DropdownMenu` submenu ("Assign ›").
  - `FilterBarPeopleFacet` (in `filter-bar`) is a person filter chip over the same body.
  - ⚠️ Breaking: `people-input` is removed — use `PeoplePicker multiple`. `ShareDialog`'s `search` is now a `PeoplePickerSearch` loader that resolves `{ items, nextCursor? }` (it was `Promise<Option[]>`), and its invitees are `PeoplePickerOption`s. The invite field is a picker trigger that reads the chosen names, not a chips field.

## 0.25.13

### Patch Changes

- [#592](https://github.com/vegastack/vegastack-design/pull/592) [`c01155a`](https://github.com/vegastack/vegastack-design/commit/c01155a82ff5c6e28f74e3e42484e9e3b5bbfbdd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DataList**: `keyboardNavigation` gives a page's main list a row cursor. J or ↓ and K or ↑ move it, Enter opens the cursor row, and Escape clears it. The cursor wears the keyboard-focus cue (the hover wash and the 2px start edge) and follows the mouse. `cursorId` and `onCursorChange` give a host with its own keys the same cue. A row link that gets focus back, for example when a drawer opened from it closes, no longer paints a rounded grey box behind the first cell. **SortableList**: a `header` row above the list, full width, for an add field whose new value goes first, and `flush` rows with no hover wash or side padding, for rows that hold their own bordered input.
  [docs](https://design.vegastack.com/docs/components/data-list)

## 0.25.12

### Patch Changes

- Updated dependencies [[`1005935`](https://github.com/vegastack/vegastack-design/commit/100593585ae668ccd6eb7f74d5e29351ab8bc55c), [`c0140d4`](https://github.com/vegastack/vegastack-design/commit/c0140d41356de3ede973800c33ea43ea64ed1bd3)]:
  - @vegastack/design@0.8.3
  - @vegastack/design-tokens@0.8.3

## 0.25.11

### Patch Changes

- [#588](https://github.com/vegastack/vegastack-design/pull/588) [`461515f`](https://github.com/vegastack/vegastack-design/commit/461515fd986cbb3af06821bc55d76170f4588bfd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Add `ShareDialog` as an installable component, with `canPublish` and `hints`.

  - `ShareDialog` — the Share dialog from the `share-01` block — is now its own component. Add it with `shadcn add @vegastack/share-dialog` (it installs to `components/ui/share-dialog.tsx`) and keep it current through the integrity flow instead of maintaining a copy. Every prop and type the block's dialog exported is unchanged.
  - `canPublish` gates the Publish tab's controls (the switch, Reset, Expires and Stop publishing) separately from `canManage`, and follows `canManage` when unset.
  - `hints` places an optional help node, such as an `InfoHint`, right after the People with access heading, the Space access heading and the Publish label.
  - The `share-01` block now imports the dialog from `@/components/ui/share-dialog` and lists it as a registry dependency; its demo and page are unchanged.

## 0.25.10

### Patch Changes

- [#587](https://github.com/vegastack/vegastack-design/pull/587) [`d4abc18`](https://github.com/vegastack/vegastack-design/commit/d4abc18b16adef5be5b031a352839f0a9fdffd73) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **NumberField**: the − and + steppers draw one divider each against the input, inside the field's single border. Before, each stepper painted its own full box, doubling the outer edge and the dividers in light and dark. The divider no longer nudges a pixel on press. **Tabs**: a click on a panel's empty space no longer tints the whole panel once a key is pressed (⌘ alone was enough in Chromium, turning a drawer body grey). A panel reached with the keyboard still shows the focus tint. **SortableList**: a new `footer` row, such as an "Add a value" field and its Add button, lines up with the rows' content, between the handle gutter and the × gutter.
  [docs](https://design.vegastack.com/docs/components/sortable-list)

- [#584](https://github.com/vegastack/vegastack-design/pull/584) [`1681ebe`](https://github.com/vegastack/vegastack-design/commit/1681ebeacc56b929762d40f1a8d56c1baf2a998e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **BoardCard** and **Board**: every band starts at the card's edge. That covers the eyebrow, the status icon (not its hit area), the context, the chips and the footnote. A wrapped title hangs under its own first line beside the status, and stops at two lines with an ellipsis. Bands keep fixed heights: the eyebrow and title line are 20px, and the chips and footnote are 24px with an even 8px gap. A card without chips or without an assignee keeps the same rhythm. On a `Board`, only the first band leaves room for the ⋯ menu (`data-board-card-menu`). The rows under it run to the card's end padding, so a footnote avatar sits flush and in line with the ⋯, which moves onto the end padding. The loading card mirrors these bands.
  [docs](https://design.vegastack.com/docs/components/board-card)

- [#586](https://github.com/vegastack/vegastack-design/pull/586) [`71082c6`](https://github.com/vegastack/vegastack-design/commit/71082c67de53de219b592dc2230ad5357396aa67) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TruncatedText**: a single line is centred inside its 24px target floor instead of sitting at the top. The current breadcrumb crumb now shares a vertical centre with the links and chevrons without an app-side override.
  [docs](https://design.vegastack.com/docs/components/truncated-text)

## 0.25.9

### Patch Changes

- [#582](https://github.com/vegastack/vegastack-design/pull/582) [`96ce883`](https://github.com/vegastack/vegastack-design/commit/96ce883fa683a2a90c4f78bb55d22ec1a95f8bfb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Board** and **ActionListSkeleton** — a loading lane's skeleton cards follow the card's bands (the eyebrow, the title, a chip, then the footnote with the assignee at its end) instead of a chip row with the avatar. `ActionListSkeleton`'s title and meta bars no longer touch: each sits in its text line's height, so a loading row keeps the loaded row's height with a gap between the bars.
  [docs](https://design.vegastack.com/docs/components/board)

- [#580](https://github.com/vegastack/vegastack-design/pull/580) [`d32e54e`](https://github.com/vegastack/vegastack-design/commit/d32e54eba552d87c75929b4b162930c2bd31d6ea) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **EditableCell**, **useInlineEdit**, **TextEdit** and **MarkdownView** — clicking a value to edit it puts the caret where you clicked (a keyboard open puts it at the end) instead of selecting the whole value; `useInlineEdit`'s `start` takes the opening pointer event for this. A `TextEdit` with `citation` shows its read view whenever it is not being edited: a preloaded editor waits for a click instead of swapping in on mount, and the read view comes back once focus leaves the editor and its menus and panels (after the blur commit, never while an upload is in flight), so `[[n]]` markers read as citations again. `MarkdownView` also recognises a marker the editor's Markdown escaped (`\[\[n\]\]`).
  [docs](https://design.vegastack.com/docs/components/text-edit)

- [#583](https://github.com/vegastack/vegastack-design/pull/583) [`dcee40f`](https://github.com/vegastack/vegastack-design/commit/dcee40fa9c66c99ff8b7eee9ab8fd0251c4a7f52) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Share dialog** (`share-01`) — switching between Share and Publish no longer leaves the other tab's controls painted for a beat (the Publish switch over the Invite button, or Invite and Copy link over the Publish row). The hidden panel and the hidden footer hide with `visibility`, which upstream's `transition-all` on Button, Switch and Select animated; descendants of a hidden box now carry no transition, so they hide in the same frame.
  [docs](https://design.vegastack.com/docs/blocks/share-01)

## 0.25.8

### Patch Changes

- [#578](https://github.com/vegastack/vegastack-design/pull/578) [`88ed5f6`](https://github.com/vegastack/vegastack-design/commit/88ed5f65a5d13dec21892e15c9574a99e0207697) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **BoardCard** drops its leading gutter: the completion tick or `status` control now sits inline before the title (a wrapped title wraps under itself), and the eyebrow, context, chips, alert and footnote start at the card's own edge instead of being indented to the title.
  [docs](https://design.vegastack.com/docs/components/board-card)

## 0.25.7

### Patch Changes

- [#575](https://github.com/vegastack/vegastack-design/pull/575) [`28f1696`](https://github.com/vegastack/vegastack-design/commit/28f1696af3cae9bd43acfc6f7a0e2be061b3d91c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **BoardCard** gains quieter Linear-style slots — `eyebrow`, `aside`, `chips`, `alert`, `footnote` and `titleWeight` (normal by default beside a `status` control) — and exports `BoardCardChip`, a thin bordered pill with no fill that renders as a menu trigger through `render`. **Board** takes a column `icon`, `addPlacement="header"` (the add button as an icon beside the lane's ⋯) and `trailing` content after the last lane; cards sit on a slightly raised surface. **DataList** passes them through: a section's `icon` and `actions`, `addPlacement` and `boardTrailing`.
  [docs](https://design.vegastack.com/docs/components/board-card)

- [#574](https://github.com/vegastack/vegastack-design/pull/574) [`679d19b`](https://github.com/vegastack/vegastack-design/commit/679d19b01031bfa250ea5ea4da5402d081356a66) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Drawer** floats inset by default (OVL-21): `--spacing(2)` off every viewport edge, every corner rounded and a full border, in all four directions, as shadcn's inset styles ship it. Pass `flush` on `Drawer` for the previous edge-to-edge sheet. Width overrides are unchanged (`w-*`/`max-w-*` on `DrawerContent`), and a different inset is `[--drawer-inset:--spacing(4)]`.
  [docs](https://design.vegastack.com/docs/components/drawer)

## 0.25.6

### Patch Changes

- [#572](https://github.com/vegastack/vegastack-design/pull/572) [`c751e87`](https://github.com/vegastack/vegastack-design/commit/c751e870884af3c5a61de3e8f87c57b1c7d2c592) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **StatusIcon** keeps Linear's shapes but now colours each status with the system's standard semantic tokens instead of Linear's palette: `todo` → `foreground`, `progress` → `warning-text`, `review` → `info-text`, `done` → `success-text` (was purple); `backlog`, `canceled` and `duplicate` stay `muted-foreground`, `triage` stays `tag-orange-text`.
  [docs](https://design.vegastack.com/docs/components/status-icon)

## 0.25.5

### Patch Changes

- [#570](https://github.com/vegastack/vegastack-design/pull/570) [`478de35`](https://github.com/vegastack/vegastack-design/commit/478de35aa362f3cfd74df4da86ac66c70b711ad9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **StatusIcon** — Linear's workflow status set, drawn as 16-unit glyphs instead of lucide icons: `backlog` (dashed ring), `todo` (ring), `progress` (half pie, yellow), `review` (three-quarter pie, green), `done` (filled check, purple), `canceled` (filled cross, grey), `duplicate` (ring with diagonal strokes, grey) and `triage` (filled left-right arrow, orange). `blocked` and `cancelled` keep working as deprecated aliases; the default `todo` label reads "Todo".
  [docs](https://design.vegastack.com/docs/components/status-icon)
- Updated dependencies [[`478de35`](https://github.com/vegastack/vegastack-design/commit/478de35aa362f3cfd74df4da86ac66c70b711ad9)]:
  - @vegastack/design@0.8.2

## 0.25.4

### Patch Changes

- [#569](https://github.com/vegastack/vegastack-design/pull/569) [`f1f73fd`](https://github.com/vegastack/vegastack-design/commit/f1f73fd596213c399e5c29f464734698e0b7564e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `EmptyMedia variant="icon"` is a larger, bordered muted plate: 48px (`rounded-xl`) with a 24px `text-muted-foreground` icon, and 40px / 20px (`rounded-lg`) in the compact `size="sm"` Empty.

- [#567](https://github.com/vegastack/vegastack-design/pull/567) [`dd0e424`](https://github.com/vegastack/vegastack-design/commit/dd0e424fa8e363c4b3217bb430f034dbd564df12) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `ActivityJumpToLatest` and the Transcript's "Back to current line" float only while the reader scrolls away from the latest (or current) line and fade once they settle; hovering or focusing holds them. Text Edit's upload placeholder spins the system `Loader` glyph instead of a CSS ring.

- [#569](https://github.com/vegastack/vegastack-design/pull/569) [`f1f73fd`](https://github.com/vegastack/vegastack-design/commit/f1f73fd596213c399e5c29f464734698e0b7564e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 `EmptyIllustration` is removed: empty states use `Empty` with `EmptyMedia variant="icon"` and a lucide icon only. Replace `<EmptyIllustration name="tasks" />` with `<EmptyMedia variant="icon"><ListTodo /></EmptyMedia>` (or pass the icon to `Empty`'s `icon` prop).

- Updated dependencies [[`f1f73fd`](https://github.com/vegastack/vegastack-design/commit/f1f73fd596213c399e5c29f464734698e0b7564e)]:
  - @vegastack/design@0.8.1

## 0.25.3

### Patch Changes

- [#565](https://github.com/vegastack/vegastack-design/pull/565) [`7b3e423`](https://github.com/vegastack/vegastack-design/commit/7b3e4237f73766980c9791b5d8d75844ba4c5c8d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `SkeletonRows` (the `DataList` and `DataGrid` loading rows) sizes each placeholder bar from its column's `minWidth` budget and follows the column's alignment, with an icon-sized square for a narrow ⋯ column, so a loading table's columns settle where the loaded table's do instead of jumping when the rows arrive.

## 0.25.2

### Patch Changes

- [#563](https://github.com/vegastack/vegastack-design/pull/563) [`9b22921`](https://github.com/vegastack/vegastack-design/commit/9b22921ce26f524f1e5b0c6f63c73dcd7fcfed5a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `email-kit` gains `EmailMarkdown`: long-form Markdown (meeting notes) as email-safe blocks in the in-app notes' reading styles — no injected HTML, safe links only, dark-mode hooks.

- [#563](https://github.com/vegastack/vegastack-design/pull/563) [`9b22921`](https://github.com/vegastack/vegastack-design/commit/9b22921ce26f524f1e5b0c6f63c73dcd7fcfed5a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `InlineEditTrigger` (cell layout) is block-level, so it centres on a table row instead of sitting on the text baseline; the inline date and select editors drop the dark-mode resting border.

## 0.25.1

### Patch Changes

- [#561](https://github.com/vegastack/vegastack-design/pull/561) [`4a2b49b`](https://github.com/vegastack/vegastack-design/commit/4a2b49be9badaf0df9bc7e4ae0ee6c03a65d0443) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Whole-cell inline editing: `InlineEditTrigger` (in `editable-cell`) makes a list cell's whole value — icon and text — the button that opens an app-owned status, priority or assignee editor, with no border at rest and the properties-panel tint on hover, focus and while open. `EditableCell`'s `date` and `select` editors use the same tint (no hover border, the select trigger is ghost) and fill a `cell` variant. `BoardCard` gains `renderField` to make its assignee, due and priority fields editable the same way. `IconGlyph` without a hue now takes the sidebar nav icon ink instead of full foreground.

## 0.25.0

### Minor Changes

- [#558](https://github.com/vegastack/vegastack-design/pull/558) [`5760011`](https://github.com/vegastack/vegastack-design/commit/576001152d077cf1351b5e018e592469b1f6a829) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Motion and interaction primitives: `motion-stagger` utility (staggered reveal for content replacing a skeleton), `useViewTransition`/`startViewTransition` (View Transitions with reduced-motion and unsupported fallbacks), `useOptimisticAction` (apply now, Undo toast, commit after the window), `LevelMeter` (live recording input level), `EmptyIllustration` (shared monochrome empty-state set), `EditableCell` `date` editor, and `DataList` `density` with the new `DensityToggle`.

### Patch Changes

- [#556](https://github.com/vegastack/vegastack-design/pull/556) [`59300fb`](https://github.com/vegastack/vegastack-design/commit/59300fb492a7645b9d8b0b1a9bd289c6b5e0bc1e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Status alerts (`info`, `success`, `warning`, `destructive`) now tint their border (30%) and background (5%, 10% in dark) instead of keeping the neutral card; an outline button inside one wears the variant colour at rest. Padding is 12×10px, and with an action and no title a single-line description sits centred on the 32px button. The Alert docs gain a Status surfaces matrix.

- Updated dependencies [[`59300fb`](https://github.com/vegastack/vegastack-design/commit/59300fb492a7645b9d8b0b1a9bd289c6b5e0bc1e), [`5760011`](https://github.com/vegastack/vegastack-design/commit/576001152d077cf1351b5e018e592469b1f6a829)]:
  - @vegastack/design@0.8.0
  - @vegastack/design-tokens@0.8.0

## 0.24.5

### Patch Changes

- [#552](https://github.com/vegastack/vegastack-design/pull/552) [`93f7d5d`](https://github.com/vegastack/vegastack-design/commit/93f7d5d8c9870b408a0380a086cd1f19114c36cd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Mention chips keep their avatar inside the chip, at every text size, and never spellcheck.

  - The photo no longer drops out of the chip in rendered text and the editor: a prose root's picture rule (block, margin, border) reached the avatar's `<img>`; the chip now pins it to the circle.
  - Initials scale with the text (`55%` of the chip's size, not a fixed 12px), so "MA" fits its circle in a comment, a paragraph or a heading. The avatar is `1.1em`, an `inline-block` centred on the label, so it no longer drops by half its height when it shows initials.
  - A chip is `spellcheck="false"`, and in `TextEdit` its node view is also `contenteditable="false"`: no red underline under a name.
  - A long name still breaks inside a narrow column (the prose root's `wrap-anywhere`), so a chip never overflows it.
  - New `InlineChipPerson.inactive`: the name is followed by the person surfaces' small muted outline "Inactive" badge, and the chip carries `data-inactive`. The label text is unchanged, so comment anchors keep matching.

## 0.24.4

### Patch Changes

- [#549](https://github.com/vegastack/vegastack-design/pull/549) [`00ff4bd`](https://github.com/vegastack/vegastack-design/commit/00ff4bdc3410444b43c66c4c360282bdbddd4264) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `IconPicker` keeps focus in its own search when its trigger sits in an `InputGroupAddon`, and its footer and tabs line up.

  - Clicks inside the popup no longer bubble (through the portal) to an `InputGroupAddon` around the trigger, which used to move focus to the field's input while you typed a search. Opening by pointer or keyboard now focuses the search field; touch keeps the default.
  - The footer is one row that never wraps: "No colour" and the ten hues on the left, Remove as a compact trash icon button (`aria-label` "Remove icon", tooltip "Remove") on the right.
  - The checked swatch shows the selected cell's 1px `primary` border, rounded, instead of a ring.
  - Both tabs share one width sized to the grid (`w-79`, compact `w-62.5`, with 6px cell gaps), and both browse eight categories: emoji flags leave the category bar and sections but stay searchable (new `PickerPanel` `searchOnly` prop). `EmojiPicker` uses the same grid width.

- [#551](https://github.com/vegastack/vegastack-design/pull/551) [`48956d1`](https://github.com/vegastack/vegastack-design/commit/48956d189a6de1cedb7b4d8347f44e2e629a5130) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `InputGroupAddon` focuses its input only when the click started inside the addon itself, so choosing an item in a menu (or any portalled popup) opened from the addon no longer pulls focus into the field (INT-14).

- [#553](https://github.com/vegastack/vegastack-design/pull/553) [`ac500f1`](https://github.com/vegastack/vegastack-design/commit/ac500f11c9414dbb3fa1f77d55f5be31e3f3b6b2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `ActivityEvent`, `VersionList` and `CommentThread`'s "Resolved by" header show a person's `badge` after their name, like every other place a person is named. An actor, version author or resolver with `badge: "Inactive"` (someone deactivated, or whose invite is pending) now reads "Jamie Rao `Inactive` changed status…" with the small muted outline badge from `PersonBadge`, instead of dropping it. `activity-feed` and `version-list` now depend on `searchable-select` (`comments` already did).

- [#548](https://github.com/vegastack/vegastack-design/pull/548) [`164172b`](https://github.com/vegastack/vegastack-design/commit/164172b3c0f827be5fa0e7b06f269f06cc534c68) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 Searchable pickers get a footer for their static actions, and the editor, space picker and pill calendar get review fixes (Regent new-task review, OVL-20).

  - `CommandActions` (new): the last child of `CommandList`, a sticky footer behind a hairline for a picker's static actions ("Assign to me", "Unassign", "Clear"). Its `CommandItem`s are never filtered and never counted as results, so "No results" still shows with the actions under it; the arrow keys reach them after the last result; the list's scroll padding keeps the active row clear of the footer.
  - `PanelList` and `PanelActions` (new, in `panel-search`): the scrolling list under a `PanelSearch` row and the matching sticky footer for menus. A row action with both `submenu` and `items` now renders `items` as that footer below the submenu content (they used to sit above the search).
  - `SpacePicker` rows are one line (tile and name; a disabled reason muted at the end); `SpacePickerItem.secondary` is deprecated and no longer shown. `placement="title"` is an outlined, rounded chip, with no "› New task" after it; `SpaceChip readOnly size="title"` is the same outlined shape without the ▾, and a read-only chip now passes its other props (a tooltip trigger's) to its span.
  - `TextEdit`: the bubble menu no longer opens over a selection with no text (select all in an empty editor), and it follows its selection when a dialog or panel around the editor scrolls, hiding while the selection is out of view. In a narrow frame (a Dialog's 16px padding) the content takes just enough start padding that the block grip sits clear of the text and the caret.
  - `RecordChipMenu`: a `Calendar` inside it is transparent, so its square box no longer paints over the popup's rounded border.

## 0.24.3

### Patch Changes

- [#546](https://github.com/vegastack/vegastack-design/pull/546) [`5b0d8db`](https://github.com/vegastack/vegastack-design/commit/5b0d8dbda0c7880242513d6c376d33e217056c57) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 `IconPicker` picks colour from inline swatches in a sticky footer instead of a popover beside search.

  - In icon mode the footer row starts with a "No colour" swatch (clears the hue), then the hues, as one "Icon colour" radiogroup; Remove sits on the right when `onRemove` is passed. The emoji tab shows only Remove, and the footer is omitted when empty.
  - Line tabs sit over a full-width hairline, search runs full width, and section headers stay pinned while the grid scrolls.
  - `PickerPanel`'s `searchAction` prop is deprecated.

## 0.24.2

### Patch Changes

- [#544](https://github.com/vegastack/vegastack-design/pull/544) [`95d592a`](https://github.com/vegastack/vegastack-design/commit/95d592a2e682cecf8534ce24c62729644b972356) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Add `InfoHint`, a footer slot on `ShortcutOverlay`, and a linkable email footer note.

  - `InfoHint` is a muted icon-only info button that opens one sentence in a popover, with an optional `href` link that opens in a new tab. `label` names the trigger ("About spaces"). Add it with `shadcn add @vegastack/info-hint`.
  - `ShortcutOverlay` takes an optional `footer`, rendered below the shortcut list.
  - The email kit's `EmailLayout` footer takes `noteHref`, which links "VegaStack" in the default "Sent with VegaStack" note, and `note` now accepts inline content.

## 0.24.1

### Patch Changes

- [#542](https://github.com/vegastack/vegastack-design/pull/542) [`6959fb9`](https://github.com/vegastack/vegastack-design/commit/6959fb953942ea559ef810e7fb5372fa21606184) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Keep the full floating Jump to latest button inside its scrolling viewport, including bottom padding.

## 0.24.0

### Minor Changes

- [#539](https://github.com/vegastack/vegastack-design/pull/539) [`e8d0004`](https://github.com/vegastack/vegastack-design/commit/e8d00045d503e5a7224b53225b027623189a16f3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Jump to latest follows an explicit content boundary and keeps held pointer clicks stable.

  The host can capture a batch at activation and acknowledge it after that same target is reached.

### Patch Changes

- [#541](https://github.com/vegastack/vegastack-design/pull/541) [`11defd8`](https://github.com/vegastack/vegastack-design/commit/11defd86b00b866e49350e3d1a936965627bf736) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Keep Jump to latest pointing in the selected feed direction when its boundary is already visible.

## 0.23.128

### Patch Changes

- [#536](https://github.com/vegastack/vegastack-design/pull/536) [`ff3d9fb`](https://github.com/vegastack/vegastack-design/commit/ff3d9fbbe93899a3f053196d890c5eff058d280e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ Choose consistent icon and emoji identities with shared search, recents and a nested hue palette.

  - Add IconPicker, IconGlyph and a 160-icon server-safe catalogue.
  - Share panel geometry and visual-row navigation with EmojiPicker.
  - Replace filled swatch checks with persistent cell borders and balanced colour grids.
  - Remove SpaceAvatar; compose generic glyphs with existing space controls and app-owned presentation adapters.

- [#538](https://github.com/vegastack/vegastack-design/pull/538) [`2753a93`](https://github.com/vegastack/vegastack-design/commit/2753a936e34eab0c53ef59ad119343f65432e602) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 Verify generated picker helper mirrors during version-package releases.

  - Allow only provenance-header changes for the four registered picker helper mirrors; runtime edits remain rejected.

- Updated dependencies [[`ff3d9fb`](https://github.com/vegastack/vegastack-design/commit/ff3d9fbbe93899a3f053196d890c5eff058d280e)]:
  - @vegastack/design@0.7.111

## 0.23.127

### Patch Changes

- [#534](https://github.com/vegastack/vegastack-design/pull/534) [`812ebf4`](https://github.com/vegastack/vegastack-design/commit/812ebf4a66b9666ea9fb118db281529b94a3efa7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Activity cursor loading preserves the current reading position in both orders, including when older pages regroup visible changes or the reader scrolls during the request.

## 0.23.126

### Patch Changes

- [#532](https://github.com/vegastack/vegastack-design/pull/532) [`c402dbc`](https://github.com/vegastack/vegastack-design/commit/c402dbc8dc0d03a5bce23e3f07e8d3bc6c31dfd1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Activity icons align with their first text line, and pre-grouped changes render as one visible sentence with a single actor and timestamp. Cursor pages can load automatically at the history edge while preserving the reader's position, with an explicit retry after a failed read.

## 0.23.125

### Patch Changes

- [#530](https://github.com/vegastack/vegastack-design/pull/530) [`101ba5e`](https://github.com/vegastack/vegastack-design/commit/101ba5e439851a01c9a1d75c95217b842a622eff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Inbox rows say more at a glance: an unread row carries a small dot in its start gutter (beside the tint and the sr-only "Unread:"), and `InboxItem` takes a `badge` — a small glyph on the avatar's corner naming the kind of event (assigned, a mention, a comment), decorative so the title carries the meaning. `SettingsSection` keeps its actions (an autosave status, a button) on the title row beside a long description instead of wrapping them onto a row of their own. A person `InlineChip`'s initials no longer break onto two lines in a narrow, break-anywhere column (a mention in a comment on a phone).

- Updated dependencies [[`101ba5e`](https://github.com/vegastack/vegastack-design/commit/101ba5e439851a01c9a1d75c95217b842a622eff)]:
  - @vegastack/design@0.7.110

## 0.23.124

### Patch Changes

- [#528](https://github.com/vegastack/vegastack-design/pull/528) [`66439bc`](https://github.com/vegastack/vegastack-design/commit/66439bc2bc5f963a4d043d08ce85f8d6b4f165e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Add the `email-kit` block: server-rendered HTML email that installs into `components/email/` (`shadcn add @vegastack/email-kit`).

  - Three templates, every string a prop: `NotificationEmail` (one event — heading, quotes, a record card, one button), `DigestEmail` (grouped rows and "Open inbox") and `ActionEmail` (an invite or reset — button, raw-link fallback, expiry note).
  - `EmailLayout` and its parts — `EmailHeading`, `EmailText`, `EmailLink`, `EmailButton`, `EmailCard`, `EmailQuote`, `EmailItems`, `EmailDivider` — on React Email's tables: a text wordmark, a 600px fluid card, the system font stack, a 46px bulletproof button that goes full width on a phone, and a footer with the reason, preference links and "Sent with VegaStack".
  - Light colours inline; dark mode from `prefers-color-scheme` and, in its own style block, the Outlook.com `[data-ogsc]`/`[data-ogsb]` hooks; a 600px ghost table for classic Outlook. The colours are the design tokens converted to hex by `tooling/generate-email-tokens.mjs`, AA in both modes and never pure white or black; `design:verify` fails if `email-tokens.ts` drifts.
  - `renderEmail(element)` returns `{ html, text }`; each template renders to about 10 KB.
  - The docs page shows every template light and dark and carries the "Writing notifications" rules for in-app, push and email copy.
    [docs](https://design.vegastack.com/docs/blocks/email-kit)

- Updated dependencies [[`66439bc`](https://github.com/vegastack/vegastack-design/commit/66439bc2bc5f963a4d043d08ce85f8d6b4f165e6)]:
  - @vegastack/design@0.7.109

## 0.23.123

### Patch Changes

- [#525](https://github.com/vegastack/vegastack-design/pull/525) [`adedbe1`](https://github.com/vegastack/vegastack-design/commit/adedbe16b578e8910434eae20866abbc594582aa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Add `ActivityFeed`, a record's history in Linear style: comment threads and change events in one list.

  - `ActivityFeed` is the section: an "Activity" heading with a count, an All / Comments / Activity filter and an Oldest / Newest first toggle, and `pending` to dim the list while a new filter loads. `ActivityFeedList` and `ActivityFeedItem` hold the rows: events 4px apart, a thread card or a divider 12px.
  - `ActivityEvent` is one event — a 20px icon (an `ActivityKindIcon`, a `StatusIcon` or `PriorityIcon`, or the actor's avatar), the actor's name opening their hover card ("System" without an actor), the sentence with `ActivityValue`s, and the relative time. `ActivityKindIcon` covers twenty common kinds.
  - `ActivityEventGroup` folds a run of events to the first with "N more changes"; "Show less" folds them back.
  - `ActivityUnreadDivider` is the "New" line before the first unread item and calls `onVisible` once it is half on screen; `ActivityJumpToLatest` floats "Jump to latest" while the feed's end is off screen; `ActivityFeedSkeleton` is the loading shape.
  - `useActivityFeedKeyboard`: J / K move between items, X toggles the focused one, Esc clears; keys typed in a field, a menu or a dialog are ignored.
  - `PersonHoverCard` takes `trigger="name"`: the person's name, inline, is the trigger.
  - Comments: the author's name opens their person hover card, and `agent: true` on a comment shows a violet bar, a bot avatar when there is no image, and an "Agent" label.

- Updated dependencies [[`adedbe1`](https://github.com/vegastack/vegastack-design/commit/adedbe16b578e8910434eae20866abbc594582aa)]:
  - @vegastack/design@0.7.108

## 0.23.122

### Patch Changes

- [#523](https://github.com/vegastack/vegastack-design/pull/523) [`71219d1`](https://github.com/vegastack/vegastack-design/commit/71219d1809a365ff048fdabb721e2cf5806d8591) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments match Linear's spacing: rows sit 16px in from the card's sides and 12px from top and bottom, avatars are 20px (a reply's body indents 28px, and the hairline between replies starts at the text), and the reply row is a 44px row — a 20px avatar, "Leave a reply…", attach and Send at its end. The composer card and the skeleton take the same 16px sides.

- Updated dependencies [[`71219d1`](https://github.com/vegastack/vegastack-design/commit/71219d1809a365ff048fdabb721e2cf5806d8591)]:
  - @vegastack/design@0.7.107

## 0.23.121

### Patch Changes

- [#521](https://github.com/vegastack/vegastack-design/pull/521) [`36baad3`](https://github.com/vegastack/vegastack-design/commit/36baad37158f039e4a7aabd0592aacad00c00d7b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments take the Linear-style thread: one card per thread, indented replies, a flat reply row and a bordered composer with a toolbar row.

  - `CommentThread` is one `rounded-lg` card with no padding of its own; its comments are rows 12px in from its sides. The first comment's body runs the full width, and each reply sits over a hairline with its body indented to the name. `hiddenReplies` + `onShowReplies` add a full-width "Show N more replies" row between the first comment and the replies (with a spinner while a promise settles), and `onHideReplies` adds "Show less". The reply row sits flat at the card's foot: the `viewer`'s avatar, a one-line box with no border of its own, and attach and Send. `highlightedId` tints a comment in the thread.
  - `CommentComposer` is a bordered card: the text on top (two lines at rest), the draft's files, and a toolbar row with attach and the round ↑ Send at its end. Files dragged over any comment box with `onAttachFiles` show a dashed "Drop files to attach" overlay. Send's tooltip names the shortcut.
  - `CommentItem`: the hover actions (add reaction, ⋯) sit at the end of a header row. Edit puts ✕ Cancel and ✓ Save in that header, with the body becoming a compact box. The ⋯ menu adds Copy text (`onCopyText`) and, on a touch screen inside a thread, Reply, which focuses the reply row. "(edited)" replaces "· edited". A deleted comment keeps its author and time over "This comment was deleted.". Reaction pills get an add button after them. A standalone comment card is `rounded-lg`, and `variant="reply"` indents the body.
  - `CommentList` puts the composer under the heading while newest first and names the day between comments posted on different days (`dayDividers`, on by default). New parts: `CommentListHeader`, `CommentDayDivider` and `useCommentDayDividers`, for hosts that lay out their own threads. `CommentListSkeleton` now draws two thread cards and the composer.

- Updated dependencies [[`36baad3`](https://github.com/vegastack/vegastack-design/commit/36baad37158f039e4a7aabd0592aacad00c00d7b)]:
  - @vegastack/design@0.7.106

## 0.23.120

### Patch Changes

- [#518](https://github.com/vegastack/vegastack-design/pull/518) [`cf43d17`](https://github.com/vegastack/vegastack-design/commit/cf43d178f2d904af59fb02c8b5fd9c26ee00c2ac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Add `UploadPanel`, `UploadItem` and `UploadGroup`, the `upload-progress` lib, and 25 file kinds in `file-kind`.

  - `UploadPanel` is the uploads card pinned bottom-end: a header with the batch, time left and bytes, collapse and close; file rows with a thumbnail or file-type icon, a middle-truncated name that keeps its extension, a destination link (`onOpen`) and a state icon (clock, percentage ring with × on hover, spinner while finishing, check, alert with Retry, Choose file when interrupted); folder rows with aggregate progress that expand. Closing while uploads move asks first. A clean finish shrinks it into a done card that dismisses itself after 8 s, paused on hover or focus; failures stay. Below 768px (or with `compact`) it is a bar that opens the list in a bottom sheet. It publishes `--upload-panel-inset` while on screen.
  - The `upload-progress` lib: `createRateEstimator` (EWMA of acknowledged bytes, alpha 0.15 over 1 s ticks, ignores the first 3 s, reports after 5 s and 2%, moves only on a 15% change), `formatTimeLeft` ("About 2 minutes left") and `formatBytesProgress` ("2.1 MB of 3.4 MB").
  - `file-kind` adds the `data`, `json`, `config`, `script`, `cad`, `photometric`, `design`, `ebook`, `email`, `calendar`, `contact`, `key`, `encrypted` and `font` kinds, each with an icon, tint and label. CSV and TSV are now `data`, JSON is `json` and YAML is `config`; `rtf` is a document by extension and by MIME type, and a `.ts` labelled `video/mp2t` is code. `FileViewer` still reads all of these as text.
  - The Toast stack's bottom positions rise by `--upload-panel-inset`, so a toast never covers the upload panel.

- Updated dependencies [[`cf43d17`](https://github.com/vegastack/vegastack-design/commit/cf43d178f2d904af59fb02c8b5fd9c26ee00c2ac)]:
  - @vegastack/design@0.7.105

## 0.23.119

### Patch Changes

- [#516](https://github.com/vegastack/vegastack-design/pull/516) [`c48726d`](https://github.com/vegastack/vegastack-design/commit/c48726d9bd195d3af5f5bd59d6529982da763900) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `AppShellSection` takes `align: "start" | "center"` (default `start`). `center` puts a `measure="prose"` section in the middle of the page, so a settings tab under a full-width header reads like a settings page; `align` is ignored at `full`.

- Updated dependencies [[`c48726d`](https://github.com/vegastack/vegastack-design/commit/c48726d9bd195d3af5f5bd59d6529982da763900)]:
  - @vegastack/design@0.7.104

## 0.23.118

### Patch Changes

- [#514](https://github.com/vegastack/vegastack-design/pull/514) [`28b06eb`](https://github.com/vegastack/vegastack-design/commit/28b06eb58adee9368e9c9d1f6d82956cd3eff145) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Align share-01's Share and Publish tabs with the dialog's content edge. The underline and the label of the first tab now start where the title and the rows below start, in the Dialog (they sat 4px and 10px in) and in the phone sheet (they sat 12px and 6px outside the 16px content inset). The tabs drop the line list's padding and the trigger's inline padding, sit 16px apart, and take the sheet's 16px inset.

- Updated dependencies [[`28b06eb`](https://github.com/vegastack/vegastack-design/commit/28b06eb58adee9368e9c9d1f6d82956cd3eff145)]:
  - @vegastack/design@0.7.103

## 0.23.117

### Patch Changes

- [#512](https://github.com/vegastack/vegastack-design/pull/512) [`f05e02b`](https://github.com/vegastack/vegastack-design/commit/f05e02bfc4dbb6e30d90b69581398f728e7c60e0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Keep the share-01 dialog the same height when switching between its Share and Publish tabs. Both panels stay mounted in one grid cell, with the inactive one invisible and inert, and the Share tab's footer keeps its space on the Publish tab. The dialog and the phone sheet are as tall as the taller panel, whether the people list is long or empty.

- Updated dependencies [[`f05e02b`](https://github.com/vegastack/vegastack-design/commit/f05e02bfc4dbb6e30d90b69581398f728e7c60e0)]:
  - @vegastack/design@0.7.102

## 0.23.116

### Patch Changes

- [#511](https://github.com/vegastack/vegastack-design/pull/511) [`84a7db2`](https://github.com/vegastack/vegastack-design/commit/84a7db209cc8e9caf188e2574593c8889c69fc38) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Give toasts a second action, the emoji picker a footer, and the space and share parts a way to name a space the viewer cannot see.

  - Toast: `data.actions` takes one or two `{ label, onClick }` buttons after the text, with the type icon kept, each closing its toast once taken unless `data.keepOpen`. The `toast` manager's `data` is typed as `ToastData` (also exported, with `ToastActionItem`), so a second action needs no hand-rendered `data.render` body.
  - EmojiPicker: a `footer` slot renders a row at the bottom of the panel, such as "Remove icon".
  - New `SpaceHint` type, `spaceHintLabel()` and `SpaceHintIcon` in space-avatar name a hidden space by kind — "Priya's My space" or "Private space" — never by name. `AccessChip` gains `{ kind: "hidden", hint }`, `SpaceChip` gains `hint`, and share-01's `generalAccess.spaceHint` turns the Space access row into a plain statement with no mode or level.
  - share-01 shows a one-line "Published to the web" notice on the Share tab while published, with Manage opening the Publish tab.
  - Removed unneeded API: `AccessChip` `labels` / `AccessChipLabels` (the hidden kind replaces the relabelling), `SpacePicker` `labels` / `SpacePickerLabels`, and share-01's unused `share`, `publicSection`, `publicHeading`, `publicOff`, `stopSharing`, `done` and `unknownSpace` labels. SpacePicker's empty trigger now reads "Space: none chosen", and the toast Action example no longer closes its own toast by hand.

- [#509](https://github.com/vegastack/vegastack-design/pull/509) [`1e016bc`](https://github.com/vegastack/vegastack-design/commit/1e016bcabace0b66b526766576f3d75ad0a05afb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Add the spaces and sharing parts Regent needs, restructure the Share block around an explicit Publish switch, and fix the audit's review findings.

  - New `ResponsiveDialog` (a Dialog from 768px up, a bottom sheet with a handle and a safe-area footer below), `SpaceChip` and `SpacePicker` (My space first, a check on the current space, disabled rows that say why, `placement="title"` for `[General ▾] › New task`), `AccessChip` (one focusable chip for a record's reach that opens Share) and `ChoiceCard` / `ChoiceCardGroup`.
  - `share-01` has Share and Publish tabs at the new `md` dialog size. Copy never publishes: the Share tab's footer is "Copy link", and only the "Publish to the web" switch calls `onCreatePublicLink`; "Stop publishing" confirms. Built-in rows are locked with their reason, a personal space reads "My space", `defaultTab` opens on Publish, and `onInvite` may resolve `false` to keep the chips.
  - `Dialog` gains `size="md"` (512px). `PermissionMenu` gains `variant` (`ghost`, `chip`, `outline`), `locked` and `lockedReason`, and two-line descriptions. `SidebarGroupAction` gains `showOnHover`. `SpaceAvatar` gains the 16px `2xs` size for sidebar rows, `showLock`, a person-with-lock tile for a personal space and the `SpaceIcon` (Layers) export. `ColorPicker` gains `HUE_COLORS`, `variant="inline"` and a None swatch through `onClear`. `AppShellSection` with `measure="prose"` holds a start-aligned 720px column. `AvatarStack` gains `total` and `footer`, overlaps by 4px and draws initials from letters only. The comment composer puts attach beside Send on the right.
  - The settings guidance and `settings-01` move to autosave, with confirmation for consequential changes and explicit Save only for drafts that must apply together. DataList's own empty state is the only empty state in a list, and its empty row keeps an inset.
  - Board keyboard moves out of a `droppable: false` lane work again; date components render a clock-free absolute date without a request reference and re-render only when their label can change; `refresh={false}` freezes at mount; pickers mark the provider zone's today and presets take a `timeZone`; `MultiStepForm` never resolves a step index of -1; unsupported pastes show a toast; stale DataGrid focus requests expire; grid cards with their own controls are labelled groups; and stale focus-border and toggle-group docs are corrected.

- Updated dependencies [[`84a7db2`](https://github.com/vegastack/vegastack-design/commit/84a7db209cc8e9caf188e2574593c8889c69fc38), [`1e016bc`](https://github.com/vegastack/vegastack-design/commit/1e016bcabace0b66b526766576f3d75ad0a05afb)]:
  - @vegastack/design@0.7.101

## 0.23.115

### Patch Changes

- [#507](https://github.com/vegastack/vegastack-design/pull/507) [`7152602`](https://github.com/vegastack/vegastack-design/commit/7152602ccb2ecc36edf3ba015c2e8da94a9531e5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Preserve permissions, editor content and interaction state across asynchronous work, and make design verification report the behavior it actually checks.

  - Guard board drops, serialize pending moves, cancel lazy playback, retain wizard locks and support keyboard activation of grid cards and virtualized cells.
  - Normalize image URLs, bound thumbnail inflation, preserve unsupported paste selections and honor React callback-ref cleanup.
  - Render relative timestamps from a shared request reference and live clock; hide unavailable comment composers without hiding replies.
  - Preserve no-ring focus while raising the existing text-entry border tint to the first standard opacity that passes the unchanged contrast threshold.
  - Protect cleanup and idempotency checks, verify negative-test identity, load credential-only dotenv values and correct generated installation/API/example guidance and docs demos.

- [#507](https://github.com/vegastack/vegastack-design/pull/507) [`7152602`](https://github.com/vegastack/vegastack-design/commit/7152602ccb2ecc36edf3ba015c2e8da94a9531e5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Keep calendar dates and due labels live across viewer midnight, with stable request-time hydration.

  - DateTime and DueLabel use the existing shared clock; explicit DateTime options.now stays controlled and formatting/tooltip choices remain intact.
  - Use the bundled full Chromium headless channel for component verification after repeated legacy headless renderer crashes. CI retains native failures and reports only process/signal metadata, never memory contents.

- [#507](https://github.com/vegastack/vegastack-design/pull/507) [`7152602`](https://github.com/vegastack/vegastack-design/commit/7152602ccb2ecc36edf3ba015c2e8da94a9531e5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Keep date-picker Today highlighting and application date groups on the shared viewer clock.

  - DateRangeFilter forwards its explicit calendar-day reference to the custom Calendar.
  - Export useDateTimeNow from the relative-time registry item for groups, badges and picker presets, preserving serialized SSR references and one shared live timer.

- Updated dependencies [[`7152602`](https://github.com/vegastack/vegastack-design/commit/7152602ccb2ecc36edf3ba015c2e8da94a9531e5), [`7152602`](https://github.com/vegastack/vegastack-design/commit/7152602ccb2ecc36edf3ba015c2e8da94a9531e5), [`7152602`](https://github.com/vegastack/vegastack-design/commit/7152602ccb2ecc36edf3ba015c2e8da94a9531e5)]:
  - @vegastack/design@0.7.100

## 0.23.114

### Patch Changes

- [#505](https://github.com/vegastack/vegastack-design/pull/505) [`992e9f3`](https://github.com/vegastack/vegastack-design/commit/992e9f3bf6e57f08f0da03b35bd0a3c83c6fbfab) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `board` and `data-list`: new `canMoveItem` prop locks single items — a view-only record in an editable view. On `Board`, `canMoveItem(item)` returning `false` means the card cannot be picked up by pointer, touch or Space, keeps the default cursor (no `cursor-grab`), carries `data-move-locked` and drops the "Draggable card" role description; it still focuses, opens, keeps its ⋯ actions, and other cards move around it. On `DataList`, `canMoveItem(row)` makes that row (and grid card) no drag source with `data-move-locked`, leaves it out of a dragged selection, keeps it openable and a drop target, and passes through to the board view. The docs gain a "Locked cards" board example and a locked row in the drag-into example.

- Updated dependencies [[`992e9f3`](https://github.com/vegastack/vegastack-design/commit/992e9f3bf6e57f08f0da03b35bd0a3c83c6fbfab)]:
  - @vegastack/design@0.7.99

## 0.23.113

### Patch Changes

- [#504](https://github.com/vegastack/vegastack-design/pull/504) [`cce47ed`](https://github.com/vegastack/vegastack-design/commit/cce47ed455fcc6cacbc1a286b4de7718d400a9b8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `InboxFilters` gains `extra`: app-defined chips after All and Unread, each `{ value, label, count? }` (new `InboxFilterOption` type; `InboxFilter` widens to accept their values), so an inbox shows All · Unread 3 · Requests 2 without a second control. A chip's count is now separated by a space in its accessible name ("Unread 3"). `notifications-01` adds a Requests chip for rows that ask for a decision.

- [#502](https://github.com/vegastack/vegastack-design/pull/502) [`b19f577`](https://github.com/vegastack/vegastack-design/commit/b19f57737ea76d540bb987e85fe17266c975b5e1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `share-01`: new `generalLevelReadOnly` prop on `ShareDialog` shows General access's level as text while a manager can still switch between "Everyone in ‹space›" and "Only people invited". `defaultInvitees` is now reactive — when it changes (compared by id) the invite chips follow it, so a "Share with Priya" prompt can open the mounted dialog with Priya chosen; chips the viewer edits stay until the prop changes again. The dialog body's section gap moves from the off-scale `gap-5` to `gap-4`.

- Updated dependencies [[`cce47ed`](https://github.com/vegastack/vegastack-design/commit/cce47ed455fcc6cacbc1a286b4de7718d400a9b8), [`b19f577`](https://github.com/vegastack/vegastack-design/commit/b19f57737ea76d540bb987e85fe17266c975b5e1)]:
  - @vegastack/design@0.7.98

## 0.23.112

### Patch Changes

- [#500](https://github.com/vegastack/vegastack-design/pull/500) [`2df5784`](https://github.com/vegastack/vegastack-design/commit/2df578431dfed73d21e75556ce432c425d64a835) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Sharing parts. `PersonAvatar` gains `kind: "team"` (a rounded-square tile with the team icon on its hue), and `AvatarStack` stacks and lists teams beside people. New `SpaceAvatar` (a space's tile — icon or initial on its hue, a corner lock when private, the lock itself for a personal space) with `SpaceOption`, the space row for pickers and menus. New `PeopleInput`: add people or teams as removable chips, searched as you type through the host's `search(query)`, with Backspace removing the last chip. New `PermissionMenu`: an access level with one-line descriptions, a check on the current one, an optional destructive Remove access, and a read-only mode for built-in rows. New block `share-01`: a data-agnostic Share dialog (a bottom Sheet on phones) with an invite mode that gives the whole batch one level, people with access and why, general access in the item's space, and a view-only public link with copy, reset, expiry and Stop sharing.

- Updated dependencies [[`2df5784`](https://github.com/vegastack/vegastack-design/commit/2df578431dfed73d21e75556ce432c425d64a835)]:
  - @vegastack/design@0.7.97

## 0.23.111

### Patch Changes

- [#498](https://github.com/vegastack/vegastack-design/pull/498) [`1dbc57e`](https://github.com/vegastack/vegastack-design/commit/1dbc57e457e3ec9663582177a4a69cdfee6a894a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Composer controls never touch the border: the paperclip and Send are 24px and sit 4px in from the border on every side (still 32px tall at rest, pinned to the last line as it grows). A record's new-comment box (`CommentComposer` without `replyingTo`) reserves two lines at rest; reply boxes stay one line.

- Updated dependencies [[`1dbc57e`](https://github.com/vegastack/vegastack-design/commit/1dbc57e457e3ec9663582177a4a69cdfee6a894a)]:
  - @vegastack/design@0.7.96

## 0.23.110

### Patch Changes

- [#496](https://github.com/vegastack/vegastack-design/pull/496) [`0df640e`](https://github.com/vegastack/vegastack-design/commit/0df640e72b5e12f15d2f358343efc7c648875d2d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments match the shared web/mobile spec. A 24px avatar 8px from the name, 4px from the name row to the body (or files), 6px from the body to the files, 12px between comments; thread cards have a 1px border, a light fill and 4px padding (`CommentThread` too). New `CommentMedia`: a comment's (or a draft's) images as a wrapping row of rounded previews up to 200px tall that open the `FileViewer`. The composer follows the mobile layout: paperclip on the left, Send on the right, both centred on the line and 6px in, on a light fill (`TextEdit`'s composer gains `leading`). Reaction pills always have a light border. `InlineChipPerson` takes `hue` (initials on the member's colour, as comment avatars) and `cardImage`; a person chip always leads with their avatar.

- Updated dependencies [[`0df640e`](https://github.com/vegastack/vegastack-design/commit/0df640e72b5e12f15d2f358343efc7c648875d2d)]:
  - @vegastack/design@0.7.95

## 0.23.109

### Patch Changes

- [#494](https://github.com/vegastack/vegastack-design/pull/494) [`04a041e`](https://github.com/vegastack/vegastack-design/commit/04a041e4c33e96c02ca2670a7aea8d2e3ef5e952) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit composer is 32px at rest (the editor surface's 24px minimum no longer adds 4px) and an empty `footer` takes no room; a click on an image selects it.

- Updated dependencies [[`04a041e`](https://github.com/vegastack/vegastack-design/commit/04a041e4c33e96c02ca2670a7aea8d2e3ef5e952)]:
  - @vegastack/design@0.7.94

## 0.23.108

### Patch Changes

- [#492](https://github.com/vegastack/vegastack-design/pull/492) [`c367765`](https://github.com/vegastack/vegastack-design/commit/c367765ae54e8c47ffb62e3e00d5b3705948eb15) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit type-checks against Tiptap 3.31.4: the paragraph parser no longer calls `Paragraph.config.parseMarkdown` (whose `this` type changed), it builds the paragraph itself.

- Updated dependencies [[`c367765`](https://github.com/vegastack/vegastack-design/commit/c367765ae54e8c47ffb62e3e00d5b3705948eb15)]:
  - @vegastack/design@0.7.93

## 0.23.107

### Patch Changes

- [#490](https://github.com/vegastack/vegastack-design/pull/490) [`cc31e7f`](https://github.com/vegastack/vegastack-design/commit/cc31e7fb1cb5d876a733dbaeb5a080ff6dd53bd9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit read view and editor are pixel-identical. A callout lays out in one row with its icon at the same x in both (the read icon no longer spans two rows; the editor's tone button takes the icon's 16px column), and a read-only code block's language label sits where the editor's picker does. The swap browser test now compares every block of a rich document (headings, lists, tasks, quote, callout, code, table, toggle, file chip, rule) — position, height and first-character x — between the read view and the editor.

- Updated dependencies [[`cc31e7f`](https://github.com/vegastack/vegastack-design/commit/cc31e7fb1cb5d876a733dbaeb5a080ff6dd53bd9)]:
  - @vegastack/design@0.7.92

## 0.23.106

### Patch Changes

- [#488](https://github.com/vegastack/vegastack-design/pull/488) [`a7fdd5a`](https://github.com/vegastack/vegastack-design/commit/a7fdd5ab692a1f4b65d8f01ec7cebed382765813) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit swap. A `variant="composer"` box mounts its editor at once (it is an input — no read view to click through first), and every editable `TextEdit` fetches the editor when the page goes idle, so the first click swaps it in immediately. A new browser test holds the read view and the editor to the same first-line position, height and caret start (within half a pixel) for documents and composers, empty and with text.

- Updated dependencies [[`a7fdd5a`](https://github.com/vegastack/vegastack-design/commit/a7fdd5ab692a1f4b65d8f01ec7cebed382765813)]:
  - @vegastack/design@0.7.91

## 0.23.105

### Patch Changes

- [#486](https://github.com/vegastack/vegastack-design/pull/486) [`3a257c9`](https://github.com/vegastack/vegastack-design/commit/3a257c9de7f38f0161af70eb1c4db383f42500a0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit polish. Inline code keeps a neutral `muted` chip with orange (`tag-orange-text`) text, Slack/Notion-style, in every markdown surface. The callout tone menu shows each icon in its tone colour; the callout's tone button is centred on the first text line, keeps its tone colour while pressed or open, and takes a light tone-tinted hover wash. Toggles use Notion's filled triangle (▶, turning to ▼ in 150ms) in a muted icon button with a hover wash, here and in `MarkdownView`.

- Updated dependencies [[`3a257c9`](https://github.com/vegastack/vegastack-design/commit/3a257c9de7f38f0161af70eb1c4db383f42500a0)]:
  - @vegastack/design@0.7.90

## 0.23.104

### Patch Changes

- [#484](https://github.com/vegastack/vegastack-design/pull/484) [`c9140ce`](https://github.com/vegastack/vegastack-design/commit/c9140ce6ef1420d3af6e808a1b44884142545402) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit: images are blocks and a composer variant. An image is a block of its own (still `![alt|width](src)` in markdown; an image inside a paragraph is lifted into its own block on load, and `MarkdownView` shows it the same way). Dragging an image moves it between blocks with the block drop line (2px, info blue); pasted, dropped or inserted images, videos and audio land after the current block. A selected image has a 2px info-blue ring at its radius and handles in the same colour, with no ring on hover. New `variant="composer"` with `actions` and `footer`: a box that looks exactly like `Input` at rest, grows line by line to about ten lines then scrolls, actions pinned bottom-right, file cards under the text. `CommentComposer`, replies and in-place edits use it; the old composer styles are gone.

- Updated dependencies [[`c9140ce`](https://github.com/vegastack/vegastack-design/commit/c9140ce6ef1420d3af6e808a1b44884142545402)]:
  - @vegastack/design@0.7.89

## 0.23.103

### Patch Changes

- [#482](https://github.com/vegastack/vegastack-design/pull/482) [`e69fa24`](https://github.com/vegastack/vegastack-design/commit/e69fa243a87dcfdb1c68506534feb5780071671b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit fixes from a live check. Slash and mention menu items use `DropdownMenuItem`'s look (accent highlight, radius, padding, shortcut text), and the active item is marked `data-selected="true"` so apps that map the variant to `="true"` show it. Callouts render their text as the `Alert`'s description, in the tone colour, with the tone icon in colour. Code blocks scroll unwrapped lines sideways in the editor too (Tiptap's content element no longer forces `pre-wrap`). A closed toggle hides only its body, not its title. Images: a thin outline at the image's own radius when selected, Notion-style side handles only, no extra spacing, and a blurred hover toolbar (Open, Download, Copy link, ⋯ Replace / Delete). A file chip opens in the `FileViewer` on a double-click or from the link panel's Open.

- Updated dependencies [[`e69fa24`](https://github.com/vegastack/vegastack-design/commit/e69fa243a87dcfdb1c68506534feb5780071671b)]:
  - @vegastack/design@0.7.88

## 0.23.102

### Patch Changes

- [#475](https://github.com/vegastack/vegastack-design/pull/475) [`610784a`](https://github.com/vegastack/vegastack-design/commit/610784ac161fbf05b2345c307dea8dd2afed78c9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New `InlineChip`: the one inline reference — a person, page, file, task, meeting, customer or project — for `TextEdit`, `MarkdownView` and `Comments`. It is an inline box on the text's baseline (no more label riding above the line), sized by the surrounding text with a 1em icon, tinted per kind from the tag hues, and wraps cleanly. A person chip shows its photo and previews avatar, name and email on hover or focus; other chips open on click (`onOpen`, e.g. a file in `FileViewer`, else `href`), ⌘/Ctrl-click opens a new tab, and `preview` adds a small hover card (`InlineChipPreview`). `InlineChipProvider` resolves `href`, `person`, `preview` and `onOpen` for every chip below it. `MentionChip` and file links now render through it, and mentions gain the `meeting`, `customer` and `project` kinds.

- Updated dependencies [[`610784a`](https://github.com/vegastack/vegastack-design/commit/610784ac161fbf05b2345c307dea8dd2afed78c9)]:
  - @vegastack/design@0.7.87

## 0.23.101

### Patch Changes

- [#474](https://github.com/vegastack/vegastack-design/pull/474) [`b2d18f3`](https://github.com/vegastack/vegastack-design/commit/b2d18f3110166c2860b8649ce45d45f57abb70c7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit blocks and media. Code blocks always show the language picker and get icon-only wrap and copy buttons (a check confirms the copy); wrap is saved after the language in the fence info string (`ts wrap`) and `CodeBlock` takes `wrap`; unwrapped lines scroll inside the block with a thin scrollbar. Editor tables use a fixed layout, so typing wraps inside the cell. Toggles get a clickable chevron that opens and closes them (saved as `<details open>`), with hints in an empty title or body; `MarkdownView` draws the same chevron. New video and audio blocks (`<video src>` / `<audio src>`, native players, also in `MarkdownView`); a dropped video or audio file lands as one. The slash menu's Image, Video, Audio and File open an insert panel with Upload and Link tabs.

- [#474](https://github.com/vegastack/vegastack-design/pull/474) [`b2d18f3`](https://github.com/vegastack/vegastack-design/commit/b2d18f3110166c2860b8649ce45d45f57abb70c7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit menus and callouts. The slash menu has one active item that the pointer and ↑/↓ share (pointer cursor on items), scrolls it into view inside the list only, and lists commands in one canonical order wherever a subset is passed (comments and full editors match). The selection, link and image menus open just above the caret or selection without page scroll jumps. Callouts render as `Alert`s in the editor and in `MarkdownView` and gain GitHub's `[!IMPORTANT]` and `[!CAUTION]`; the tone icon opens a menu. Inline code in prose is tinted orange (`tag-orange-text` on `tag-orange-subtle`).

- Updated dependencies [[`b2d18f3`](https://github.com/vegastack/vegastack-design/commit/b2d18f3110166c2860b8649ce45d45f57abb70c7), [`b2d18f3`](https://github.com/vegastack/vegastack-design/commit/b2d18f3110166c2860b8649ce45d45f57abb70c7)]:
  - @vegastack/design@0.7.86

## 0.23.100

### Patch Changes

- [#476](https://github.com/vegastack/vegastack-design/pull/476) [`47bbd1c`](https://github.com/vegastack/vegastack-design/commit/47bbd1cc53f33d75579fb8183b92ff0387ed40c9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comment boxes. One line of text is exactly the controls' height, so a comment or reply box stays the `Input` height (32px) whether focused or not — no extra space when the editor loads — with the `Input` type size (16px on a phone, 14px from md); the attach and send buttons stay on the last line as the text grows. The paperclip is muted, so Send carries the emphasis.

- Updated dependencies [[`47bbd1c`](https://github.com/vegastack/vegastack-design/commit/47bbd1cc53f33d75579fb8183b92ff0387ed40c9)]:
  - @vegastack/design@0.7.85

## 0.23.99

### Patch Changes

- [#472](https://github.com/vegastack/vegastack-design/pull/472) [`ec194c9`](https://github.com/vegastack/vegastack-design/commit/ec194c98d092f8c5a4af06c75b79edf889495bf2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `TextEdit` images resize with Tiptap's `ResizableNodeView` (corner and side handles, aspect kept, snap guides at ¼ ½ ¾ and full width, touch included), keep their width in Markdown as `![alt|320](src)` and in HTML as `width`, and carry a ⋯ menu — Open, Download, Copy link, Remove image. Open, a double-click, and a click on an image in a read-only document or a posted comment show it in the `FileViewer`, paging through the document's images; `ImageViewerScope` does the same around any `MarkdownView`, which now renders the stored width.

- Updated dependencies [[`ec194c9`](https://github.com/vegastack/vegastack-design/commit/ec194c98d092f8c5a4af06c75b79edf889495bf2)]:
  - @vegastack/design@0.7.84

## 0.23.98

### Patch Changes

- [#471](https://github.com/vegastack/vegastack-design/pull/471) [`c8965a5`](https://github.com/vegastack/vegastack-design/commit/c8965a5f39e102fed5df1c4fc0f356b4804d1923) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments. The comment and reply boxes take the `Input` radius (`rounded-lg`) instead of a near-pill `rounded-xl`. `CommentList` shows no "No comments yet" line by default — the composer alone; `emptyText` still adds one. Delete in a comment's ⋯ menu calls `onDelete` at once, without a confirmation dialog (hosts offer Undo). A box's `files` (the draft's attached files) now render inside the box at its bottom, under the text, as the same cards a posted comment shows — not above the box; with `onAttachFiles`, pasted or dropped files join them instead of going into the text. `CommentComposer` and `CommentThread`'s `composer` take `hasFiles`: a draft with attached files can be sent without text. Reaction pills are lighter: a soft hairline border with no fill, and a light primary tint when reacted, in both themes.

- Updated dependencies [[`c8965a5`](https://github.com/vegastack/vegastack-design/commit/c8965a5f39e102fed5df1c4fc0f356b4804d1923)]:
  - @vegastack/design@0.7.83

## 0.23.97

### Patch Changes

- [#469](https://github.com/vegastack/vegastack-design/pull/469) [`ba00a25`](https://github.com/vegastack/vegastack-design/commit/ba00a2536b4dbc9ac62c8bb69b5926be61439f95) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comment boxes and code blocks. A code block's language label and Copy button get their own room above the code (`codeBlockControlsPadClassName`) instead of covering the first line, in `CodeBlock` and in `TextEdit`. `TextEdit` takes `slashHint` (default on); comment boxes turn it off, so "Add a comment…" and "Write a reply…" stay while focused instead of "Type / for commands". A press on a `TextEdit` box's padding before its editor has loaded now focuses the read view, so text typed while the editor loads is kept and replayed with the caret at its end.

- Updated dependencies [[`ba00a25`](https://github.com/vegastack/vegastack-design/commit/ba00a2536b4dbc9ac62c8bb69b5926be61439f95)]:
  - @vegastack/design@0.7.82

## 0.23.96

### Patch Changes

- [#467](https://github.com/vegastack/vegastack-design/pull/467) [`b15a39b`](https://github.com/vegastack/vegastack-design/commit/b15a39bca2a365b5ad63f8d08c71533ecc9be81d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 File chips, inline images and comment files. `MarkdownView` and `TextEdit` take `fileContentType(href)` so a file chip's icon follows the file's content type when the host knows it, not only the name's extension. `TextEdit` takes `inlineImageTypes` (default JPEG, PNG, WebP, GIF and AVIF): a pasted, dropped or picked file of another type — an SVG, a HEIC photo — goes to `onFileUpload` and lands as a file chip instead of an inline image. `CommentComposer` (and `CommentThread`'s `composer`) take `onAttachFiles`, which receives the attach button's files instead of inserting them into the text (pasted and dropped images stay inline), and `files`, shown over the box for the draft's attached files and their upload progress; `mentionImage` reaches the comment boxes and bodies, and `CommentItem`, `CommentThread` and `CommentList` pass `fileContentType` to each body; `CommentList` takes `renderAttachments`.

- Updated dependencies [[`b15a39b`](https://github.com/vegastack/vegastack-design/commit/b15a39bca2a365b5ad63f8d08c71533ecc9be81d)]:
  - @vegastack/design@0.7.81

## 0.23.95

### Patch Changes

- [#464](https://github.com/vegastack/vegastack-design/pull/464) [`ffdee11`](https://github.com/vegastack/vegastack-design/commit/ffdee11635c30cec1b1cd911f103a3cd2fedb165) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments and editor polish. `CommentComposer` and the reply box are one line and 32px tall at rest, with a paperclip attach button (shown when `onImageUpload`/`onFileUpload` is set; picked files go through the editor's own upload flow) and Send inline on the bottom line as the text grows; `replyingTo`/`onCancelReply` show a "Replying to" line (× or Escape cancels and keeps the text) and the "Write a reply…" placeholder. `CommentList` with no comments shows a muted "No comments yet" line with the composer under it (no Empty illustration or "Add a comment" step). Replies are flush rows inside their comment's card (no `ms-9` indent), avatars are 28px, long names truncate, and composer buttons get 40px touch targets. Mention chips are inline-flex on the info tint (`bg-info/10`, `text-info-text`, hover `bg-info/15`; restricted stays muted) with a centred icon, and a person chip shows a 16px avatar via the new `mentionImage` prop on `MarkdownView` and `TextEdit`. `TextEditHandle` gains `uploadFiles` and `pickFiles`. The block drag handle is a 16px grip inset from the frame edge, and the drop line (the shared `dropIndicatorClasses`, SortableList included) is info blue and inset. Paste parses Markdown from the plain-text flavour when the HTML only wraps code (VS Code, a lone `pre`), turns a single fenced block into a code block, and Mod-Shift-V pastes plain text. `CodeBlock` and the editor's code block are Notion-style: no border or header bar, `bg-muted/60`, 13px mono, the language (a searchable picker while editing) and Copy on hover, lowlight syntax highlighting with alias normalisation, Tab/Shift-Tab indent and any-language fence input rules. `utilities.css` adds token-mapped `.hljs-*` colours for both themes. `AutoSaveIndicator`'s saved check is muted ink instead of green, and errors show in warning ink.

- Updated dependencies [[`ffdee11`](https://github.com/vegastack/vegastack-design/commit/ffdee11635c30cec1b1cd911f103a3cd2fedb165)]:
  - @vegastack/design-tokens@0.7.80
  - @vegastack/design@0.7.80

## 0.23.94

### Patch Changes

- Updated dependencies [[`c01c929`](https://github.com/vegastack/vegastack-design/commit/c01c929c434cbbfd21147ab70e10331e30455eda), [`4db7d90`](https://github.com/vegastack/vegastack-design/commit/4db7d907850df02d818814f3f5c2a99e67a92ab9)]:
  - @vegastack/design-tokens@0.7.79
  - @vegastack/design@0.7.79

## 0.23.93

### Patch Changes

- Updated dependencies [[`8825076`](https://github.com/vegastack/vegastack-design/commit/88250760f1a935f954ed48f1193cc19281d2ceac)]:
  - @vegastack/design-tokens@0.7.78
  - @vegastack/design@0.7.78

## 0.23.92

### Patch Changes

- [#457](https://github.com/vegastack/vegastack-design/pull/457) [`4663fa5`](https://github.com/vegastack/vegastack-design/commit/4663fa57746d08e91671d1c5e85a5a511139be56) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `DataList` passes `selectionSecondaryActions` and `selectionMoreLabel` to its selection bar's `ActionBar` (as `secondaryActions` and `moreLabel`). `BreadcrumbTrail` takes `renderCurrent` to render the current step's content, and a step's `itemProps` spread onto its `BreadcrumbItem` (`data-*` attributes, `onDragOver`/`onDrop`).

- Updated dependencies [[`4663fa5`](https://github.com/vegastack/vegastack-design/commit/4663fa57746d08e91671d1c5e85a5a511139be56)]:
  - @vegastack/design@0.7.77

## 0.23.91

### Patch Changes

- [#455](https://github.com/vegastack/vegastack-design/pull/455) [`f45d422`](https://github.com/vegastack/vegastack-design/commit/f45d422402bd84e7888942bc9b759b309f4996d2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AutoSaveIndicator` takes `variant="icon"`: the status as one 16px icon for a field's trailing slot — a muted spinner while saving, a success check once saved that fades out when the status returns to idle, and a destructive warning triangle on error (warning ink on conflict). Each state pops in (fade plus a 0.9 → 1 scale), the box is always reserved, and the wording stays as screen-reader text in the live region. In a textarea `InputGroup`, an inline addon now sits top-aligned with the first line instead of mid-height (FRM-16), so a status icon lands in the top-right corner.

- Updated dependencies [[`f45d422`](https://github.com/vegastack/vegastack-design/commit/f45d422402bd84e7888942bc9b759b309f4996d2)]:
  - @vegastack/design@0.7.76

## 0.23.90

### Patch Changes

- [#453](https://github.com/vegastack/vegastack-design/pull/453) [`b688b9e`](https://github.com/vegastack/vegastack-design/commit/b688b9ef47622054e85a4aeadc194a9f02108445) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `MarkdownView` takes `citation`: a `[[n]]` marker (n = 1–999) renders as a small superscript `n` — a muted pill button named by the source's `label` that opens its `content` on hover, keyboard focus or a long press and calls `onSelect` on a click or tap. A marker without a source, every marker without the prop, and markers in code or link text stay literal. `TextEdit` passes `citation` to its read view, where pressing a marker never starts editing. `Transcript` takes `reveal={{ id, key }}`: the row scrolls to centre, takes the accent wash for a moment, and following pauses.

- Updated dependencies [[`b688b9e`](https://github.com/vegastack/vegastack-design/commit/b688b9ef47622054e85a4aeadc194a9f02108445)]:
  - @vegastack/design@0.7.75

## 0.23.89

### Patch Changes

- [#451](https://github.com/vegastack/vegastack-design/pull/451) [`6886ed1`](https://github.com/vegastack/vegastack-design/commit/6886ed1e826918e7c3757f879aa7b2d9403865d1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Design review fixes. The `TableOfContents` rail opens as a solid, raised panel over the page (`z-20`, a shadow). `DataList`'s `mergedLayout="line"` is one truncating meta line: avatars in it are hidden, and a value that renders nothing, `""` or `"—"` is dropped with its dot. Keyboard focus in a `DataList` row now washes the whole row and paints a 2px start bar on its first cell (a background layer, FOC-13). `ActionBar` stays inside the viewport and takes `secondaryActions`, which fold into a ⋯ menu (`moreLabel`) below `sm`. `VideoPlayer` keeps its controls, and the play button, shown on a coarse pointer. `FileTypeIcon` takes `tinted`, and the new `FileKindTile` (with `FILE_KIND_LABEL`) is a no-preview card's picture. `MarkdownView` and `TextEdit` take `headingScale="document"`. Menus size to their longest item, so items never wrap (OVL-19). The new `BreadcrumbTrail` folds its middle steps into a "…" menu before it shortens the current step. `FileViewer` reads Excel workbooks (sheet tabs, the first 500 rows) and Word documents itself, with SheetJS and mammoth imported only when such a file opens, up to 20 MB.

- Updated dependencies [[`6886ed1`](https://github.com/vegastack/vegastack-design/commit/6886ed1e826918e7c3757f879aa7b2d9403865d1)]:
  - @vegastack/design@0.7.74

## 0.23.88

### Patch Changes

- [#449](https://github.com/vegastack/vegastack-design/pull/449) [`552698a`](https://github.com/vegastack/vegastack-design/commit/552698a46b0c3cd730a733ba8927306ad2635f65) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AlertAction` now lays its children out in a wrapping flex row with a `gap-2` gap, so two buttons (a "Resend invite" beside a "Revoke invite", say) go straight inside it with no `ButtonGroup` or wrapper `div`, and wrap onto a second line when the alert is narrow. The Alert docs gain a Two actions example.

- Updated dependencies [[`552698a`](https://github.com/vegastack/vegastack-design/commit/552698a46b0c3cd730a733ba8927306ad2635f65)]:
  - @vegastack/design@0.7.73

## 0.23.87

### Patch Changes

- [#447](https://github.com/vegastack/vegastack-design/pull/447) [`f98f37c`](https://github.com/vegastack/vegastack-design/commit/f98f37c06416d04d5e2af42d501db1c882f617ce) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `AudioWaveform` fits its bar count to its width (2px a bar, 1px apart), so many `peaks` or a large `bars` in a narrow card never thin to nothing. A comment reopened for editing from the ⋯ menu starts from the host's retained draft (`editDefaultValue`) instead of the stored body; `CommentList` and `CommentThread` pass it through the same way.

- Updated dependencies [[`f98f37c`](https://github.com/vegastack/vegastack-design/commit/f98f37c06416d04d5e2af42d501db1c882f617ce)]:
  - @vegastack/design@0.7.72

## 0.23.86

### Patch Changes

- [#445](https://github.com/vegastack/vegastack-design/pull/445) [`d63eb17`](https://github.com/vegastack/vegastack-design/commit/d63eb17be9640dab77b87a4f3178ac5372f33c1e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **RecordChip** — the development-only "`value` is ignored with `person`" warning now fires from a module-level helper instead of reassigning a module variable during render, so the component passes React's `react-hooks/globals` lint rule in consuming apps. Behaviour is unchanged: one warning per page load, none in production. [docs](https://design.vegastack.com/docs/components/record-chip)

## 0.23.85

### Patch Changes

- [#442](https://github.com/vegastack/vegastack-design/pull/442) [`6d5ec6f`](https://github.com/vegastack/vegastack-design/commit/6d5ec6fa89f3e6db6752e30b97b91b9117a20ba8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **SearchableSelect** — a person option can no longer render two avatars and two emails. With the person contract (`itemToStringLabel` for the name, `itemToSecondaryLabel` for the email, `itemToAvatar` for the `Person`), the component draws each option as one `PersonOption` and the trigger as one avatar plus the name; `renderItem` and `renderValue` are ignored there, with a one-time development `console.warn` when they are passed. `renderItem` is now optional and defaults to `itemToStringLabel`. `FilterBarFacet` follows the same rule, and `RecordChip` warns in development when `value` is passed with `person` (the person already wins). [docs](https://design.vegastack.com/docs/components/searchable-select)

## 0.23.84

### Patch Changes

- [#441](https://github.com/vegastack/vegastack-design/pull/441) [`ceb5c59`](https://github.com/vegastack/vegastack-design/commit/ceb5c5984497d3f2d73d21dd35750db43de1a5fe) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A sidebar item's `showOnHover` action no longer overlaps its count. `SidebarMenuAction` now writes the `data-show-on-hover` attribute the badge swap selects on — Base UI lower-cases state keys, so it had only ever written `data-showonhover` and the API-33 swap never engaged. At rest the count shows; on hover, keyboard focus or while the action's menu is open the action takes the count's place, with no layout shift or motion. Touch keeps both side by side: below `md`, and now also on a coarse pointer at any width, the action stays visible and the count sits just before it.

- Updated dependencies [[`ceb5c59`](https://github.com/vegastack/vegastack-design/commit/ceb5c5984497d3f2d73d21dd35750db43de1a5fe)]:
  - @vegastack/design@0.7.71

## 0.23.83

### Patch Changes

- [#439](https://github.com/vegastack/vegastack-design/pull/439) [`fae3c2e`](https://github.com/vegastack/vegastack-design/commit/fae3c2e6b32a12741cb14c377a8d62e4f68abd49) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 The audio player loads less. `AudioPlayerProvider`, `useGlobalPlayer`, `useGlobalPlayerTime` and `GlobalAudioPlayer` now live in `audio-player-global` (still re-exported from `audio-player`): import them from there in an app shell and the player UI loads only once a recording opens, so routes that never play one ship no player code. `AudioPlayer` takes `deferControls`: a light play button (and the still waveform with `peaks`) until the first play, then the full controls with focus on their play button, for lists of recordings.

- Updated dependencies [[`fae3c2e`](https://github.com/vegastack/vegastack-design/commit/fae3c2e6b32a12741cb14c377a8d62e4f68abd49)]:
  - @vegastack/design@0.7.70

## 0.23.82

### Patch Changes

- [#437](https://github.com/vegastack/vegastack-design/pull/437) [`aed72d5`](https://github.com/vegastack/vegastack-design/commit/aed72d59fcf9ac781ceb620f0b1fd8bcb3f06cce) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Dates no longer differ between the server and the browser. `RelativeTime`'s `locale` defaults to `DEFAULT_LOCALE` (`en-US`, now exported from the `date-time` lib) instead of the runtime's, so a server under a non-US `LANG` renders the same text as the browser and the page hydrates cleanly. This covers every DS part that shows a `RelativeTime` (inbox, comments, version list, media card, item, data list, truncated text). `DatePicker`'s display and a comment's "Edited" time use the same default.

- Updated dependencies [[`aed72d5`](https://github.com/vegastack/vegastack-design/commit/aed72d59fcf9ac781ceb620f0b1fd8bcb3f06cce)]:
  - @vegastack/design@0.7.69

## 0.23.81

### Patch Changes

- [#435](https://github.com/vegastack/vegastack-design/pull/435) [`375e445`](https://github.com/vegastack/vegastack-design/commit/375e4457018d945d2f59c2786944e6a05d350569) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Library redesign gaps. `AppShellHeader` is a width container (`@container/app-shell-header`), so header tools compact by the header's own width. `FileViewer` takes `actions(item)`: your controls in the top bar before Download, kept at icon size below `sm`. One media plays at a time: starting an `AudioPlayer`, `VideoPlayer`, the global player or a `FileViewer` stage pauses any other that is playing, with `exclusive={false}` to opt out. While open, `GlobalAudioPlayer` sets `--dock-inset-bottom` on the `AppShell` root; `ActionBar` floats above it, and a selecting `DataList` ends with a spacer so its last row and Load more stay reachable. `useDragInto` takes `onDropFiles` and `onFilesOver`: its targets take files dragged in from the desktop (folders walked, with `relativePath`), and an outer `useFileDrop` surface leaves that drop alone. `DataList` passes them through as `onDropFilesOnRow` and `onFilesOverRow`, and `FolderTree` as `onDropFiles` and `onFilesOver`. The dense `lg` grid drops to 1 column below a 20rem container, and the `lg` grid skeleton is the `MediaCard lg` shape (16:9 and two lines). `RecordLayout` takes `stack`: below 64rem the rail flows under the main column, with one scroller. Comments: `CommentItem` takes `editDefaultValue`, and `CommentList` and `CommentThread` take `editingId`, `onEditingIdChange` and `editDefaultValue(commentId)`, so an unsaved edit survives a remount.

- [#435](https://github.com/vegastack/vegastack-design/pull/435) [`375e445`](https://github.com/vegastack/vegastack-design/commit/375e4457018d945d2f59c2786944e6a05d350569) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `TextEdit` keeps what you typed when it is hidden and shown again (React's `<Activity>`), and image uploads still insert afterwards. It no longer offers block commands (headings, lists, quote, callout, toggle, code block, table, divider) or "Turn into" while the cursor is in a table cell. `MarkdownView` renders `<br>`, `<br/>` and `<br />` inside table cells as line breaks; other raw HTML still shows as text. A `FolderTree` folder with `hasChildren: false` is a leaf: a spacer in place of its disclosure, `data-leaf` on the row, and → does nothing on it.

- Updated dependencies [[`375e445`](https://github.com/vegastack/vegastack-design/commit/375e4457018d945d2f59c2786944e6a05d350569), [`375e445`](https://github.com/vegastack/vegastack-design/commit/375e4457018d945d2f59c2786944e6a05d350569)]:
  - @vegastack/design@0.7.68

## 0.23.80

### Patch Changes

- [#433](https://github.com/vegastack/vegastack-design/pull/433) [`bdf75c0`](https://github.com/vegastack/vegastack-design/commit/bdf75c0b23c9ed5cbfc76e016d40740b91510c76) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Library grid and sidebar tree. `FolderTree` takes `dragScope`: its folders and section headings accept rows and cards dragged from a `DataList` in the same scope, and its own rows drop onto that list's folder rows and onto `BreadcrumbDropTarget`s; every drag now carries the host's own ids. `canDropInto` adds the host's rule after the tree's own (and is the only rule for ids the tree does not hold), `FolderTreeSection.href` makes a section heading a link (active when `activeId` is the section's id) with its open/close on a chevron beside it, and the labels gain `toggleSection` and `itemCount`. `DataList` takes `gridDensity="dense"`: 2 columns, then 3, 4 and 5 as the container widens at `gridSize="lg"`. `MediaCard` takes `imageBadge`, a chip over the image's bottom end ("▶ 1:24") that never takes the click. `audio-player` exports `AudioWaveform`, the player's waveform as still, `aria-hidden` bars for cards.

- Updated dependencies [[`bdf75c0`](https://github.com/vegastack/vegastack-design/commit/bdf75c0b23c9ed5cbfc76e016d40740b91510c76)]:
  - @vegastack/design@0.7.67

## 0.23.79

### Patch Changes

- [#431](https://github.com/vegastack/vegastack-design/pull/431) [`c478509`](https://github.com/vegastack/vegastack-design/commit/c47850910e1e2390d48c926e2a48aaf99e56dfd5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments keep drafts. `CommentComposer` takes `defaultValue`, the editor's starting text (Send is enabled while it is non-empty; the box starts empty after a post). `CommentThread`'s `composer` passes `defaultValue` (the reply box opens unfolded on it), `onValueChange` (every change, and `""` after a reply posts) and `posting` (busy, OR'd with the reply's own state: Send and Cmd/Ctrl+Enter do nothing, e.g. while an upload runs). `CommentItem`, `CommentList` and `CommentThread` take `onEditValueChange(commentId, value)`, called with the edit box's text on every change and with `null` when the edit is saved or cancelled, so a host can guard unsaved edits.

- Updated dependencies [[`c478509`](https://github.com/vegastack/vegastack-design/commit/c47850910e1e2390d48c926e2a48aaf99e56dfd5)]:
  - @vegastack/design@0.7.66

## 0.23.78

### Patch Changes

- [#429](https://github.com/vegastack/vegastack-design/pull/429) [`d43ea00`](https://github.com/vegastack/vegastack-design/commit/d43ea00ee9e88ec028826dcb90f98b51b7317c41) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `TextEdit` no longer erases saved text on Escape in a document that saves as you type. A new `escapeBehavior` prop — `"revert"` (restore the document as focus found it, blur, `onRevert`) or `"blur"` (keep the text, commit, blur) — defaults to `"blur"` whenever `autosave` is set and to `"revert"` otherwise. `handleRef` gains `markSaved()`, which advances the baseline Escape reverts to (and a commit compares against) after a host's own acknowledged save.

- Updated dependencies [[`d43ea00`](https://github.com/vegastack/vegastack-design/commit/d43ea00ee9e88ec028826dcb90f98b51b7317c41)]:
  - @vegastack/design@0.7.65

## 0.23.77

### Patch Changes

- [#427](https://github.com/vegastack/vegastack-design/pull/427) [`8e6abe4`](https://github.com/vegastack/vegastack-design/commit/8e6abe4575eacaff1999bc780d705c3626dedd9b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `CommentList` takes `mentionHref` and passes it to every comment, so mention chips in top-level comments link as they already did in `CommentThread`. A top or bottom `SheetContent` now stops at `85dvh` (API-21), so a long body — a comment thread on a phone — scrolls inside `SheetBody` with the footer in view instead of running past the screen.

- Updated dependencies [[`8e6abe4`](https://github.com/vegastack/vegastack-design/commit/8e6abe4575eacaff1999bc780d705c3626dedd9b)]:
  - @vegastack/design@0.7.64

## 0.23.76

### Patch Changes

- [#424](https://github.com/vegastack/vegastack-design/pull/424) [`3b005c7`](https://github.com/vegastack/vegastack-design/commit/3b005c7f6e11db2069419827867ed81c8dc402e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `FileViewer` previews every file type an app stores: text and code files show their first 1 MB, a CSV or TSV is a table (a built-in `parseCsv`; the header row and at most 500 rows, "Showing first 500 rows"), Markdown and MDX render through `MarkdownView` (loaded lazily, JSX never run), and Office and other files are a card with the file's own picture (`thumb`), size, facts and a primary Download. A new `loadPreview(item, { signal })` lets the app hand back parsed `text`, `table`, `markdown`, `html` or `card` content (`FileViewerPreview`) so parsers stay app dependencies. Items gain `refreshSrc` (an expired video or audio URL) and `peaks` (a stored waveform); video letterboxes instead of cropping; `data-kind` now names the stage on screen, and the plain file card is `card` (was `other`). `VideoPlayer` no longer shows a Quality menu unless `qualityOptions` are passed, never autoplays, documents `poster`, shows "Can’t play this video here" with a Download button (`downloadHref`, `loadErrorLabel`, `downloadLabel`), and renews an expired signed URL with `onSourceExpired`, resuming where it stopped. `AudioPlayer` takes precomputed `peaks` and decodes a file for its waveform only up to `maxDecodeBytes` (20 MB), showing the plain seek slider above it; a renewal that returns the same URL now reloads it in both players. `fileKindOf` treats `text/plain` as generic (the extension decides) and maps `.mdx`, `.toml`, `.ini` and `.jsonc`. New lib `media-probe`: `probeVideo` (duration, size and a JPEG poster), `probeAudio` (duration and up to 200 peaks, skipped over 50 MB) and `extractPptxThumbnail` (an Office file's embedded preview picture), browser-only and dependency-free.

- Updated dependencies [[`3b005c7`](https://github.com/vegastack/vegastack-design/commit/3b005c7f6e11db2069419827867ed81c8dc402e6)]:
  - @vegastack/design@0.7.63

## 0.23.75

### Patch Changes

- [#423](https://github.com/vegastack/vegastack-design/pull/423) [`268d6bd`](https://github.com/vegastack/vegastack-design/commit/268d6bd924d37667350a0de51608f2f30b8c20ec) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Outline, keyboard comments, list selection and drag into folders. New `TableOfContents`: an "On this page" outline with a scroll spy (the last heading above `min(180px, 28%)`, the last one at the bottom), `aria-current="location"`, a `list` or a `rail` of ticks that opens on hover or focus, sticky placement, one tab stop with arrow keys, and a left `Sheet` through `trigger`; `useActiveHeading` is exported and `page-editor-01` uses it. `TextEdit` comment highlights are tab stops in the read view (Enter or Space opens the thread) and open with Alt+Enter while editing; `annotationCounts` adds a count pill after each highlight (`TextEditAnnotation.count`, `annotationCountLabel`, `annotationLabel`). `DataList` adds shift-click ranges, ⌘/Ctrl+A, Esc and Space on a row link, grid-card checkboxes, a `selectionActions` bar, and dragging rows onto folder rows and breadcrumbs (`onDropInto`, `canDropInto`, `canDropOnRow`, `dragScope`); `useDragInto` gains `scope`, `getDragIds` and `getDragPreviewLabel`, and `ActionBar`'s actions scroll on a narrow screen. New `breadcrumb-cascade`: `BreadcrumbDropTarget` (a crumb that takes dropped rows) and `BreadcrumbSiblings` (a menu of a segment's siblings).

- Updated dependencies [[`268d6bd`](https://github.com/vegastack/vegastack-design/commit/268d6bd924d37667350a0de51608f2f30b8c20ec)]:
  - @vegastack/design@0.7.62

## 0.23.74

### Patch Changes

- [#419](https://github.com/vegastack/vegastack-design/pull/419) [`78e2a2c`](https://github.com/vegastack/vegastack-design/commit/78e2a2c221eb2dd28341496de4f456d4ee1de965) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Comments beside the text and version history. `CommentThread` (in `comments`): a quoted thread with replies, a one-line reply box, resolve/reopen, orphaned and collapsed states; `CommentItem` takes `attachments`, and the composers pass `mentions`, `mentionHref` and uploads to their editor. New `CommentMargin` lays thread cards beside their highlights (active card aligned, the rest stacked) with `CommentPopover` for narrow screens; `VersionList` is a version history listbox (Current, Restored, Unsaved copy, Named only, Load more); `DiffView` shows word-level changes between two texts, line-only above 200 KB, with the sanctioned `diff` engine in its own lazy chunk. New block: `page-editor-01`.

- Updated dependencies [[`78e2a2c`](https://github.com/vegastack/vegastack-design/commit/78e2a2c221eb2dd28341496de4f456d4ee1de965)]:
  - @vegastack/design@0.7.61

## 0.23.73

### Patch Changes

- [#414](https://github.com/vegastack/vegastack-design/pull/414) [`655d595`](https://github.com/vegastack/vegastack-design/commit/655d59594f0148dd93829b0dc9ac852e484635d4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New `FolderTree`: a Notion-style navigation tree for a file library — sections of folders, pages and files; folders that load their children on first open (`loadChildren`, or a controlled `childrenOf`) with loading, error (Retry), empty and "Show all" rows past `maxChildren`; one tab stop with tree arrow keys, `*` and typeahead; a ⋯ menu per row through `renderRowActions` and `FolderTreeRowAction`; pointer drag into a folder or onto a section heading (`onMove`, which may be async); and `mode="picker"` — folders only, one `selected` — for Move dialogs. `use-drag-reorder` gains `useDragInto`, the drag-into-a-target engine the tree runs on. A new `file-kind` lib gives every file surface one `formatBytes`, `fileKindOf` and `FileTypeIcon`. `AttachmentGroup` takes `layout="list"` for dense full-width file rows; `FileViewer` plays `video/*` and `audio/*` items in the system players and pauses them when paging away; `useFileDrop` and `Dropzone` take `directories` — each accepted file's `relativePath` through `onEntriesAccepted`, `maxFiles` refusing a whole oversized folder, and `openDirectory()` (on the hook, and on `Dropzone`'s new `actionsRef`) for a folder picker. New block: `library-01`.

- [#415](https://github.com/vegastack/vegastack-design/pull/415) [`9799b19`](https://github.com/vegastack/vegastack-design/commit/9799b19bcfe49629a46d87096f879964223780fc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `TextEdit` gains what a page editor needs, every construct round-tripping exactly through Markdown: `@` mentions (`mentions`, `mentionHref`) stored as `[@Label](mention://kind/id)`; image and file uploads by paste, drop, the image panel and the slash menu (`onImageUpload`, `onFileUpload`, `onUploadError`, `fileLinkPrefix`) that commit even after blur; callouts (`> [!NOTE]`, `[!TIP]`, `[!WARNING]`) and toggles (`details`); an outline (`onOutlineChange`) and an imperative `handleRef` (`scrollToHeading`, `flush`, `focus`, `getAnchorForSelection`, `pulseAnnotation`); and comment highlights (`annotations`, `activeAnnotationId`, `onAnnotationClick`, `onAnnotationHover`, `onCreateAnnotation`, `onAnnotationsLayout`) drawn as decorations, read-only too. ⌘K inside the editor no longer reaches a page's own palette. `MarkdownView` renders mention and file chips, callouts, toggles and `headingIds`. New libs `text-anchor` and `text-anchor-doc` store and map comment anchors.

- Updated dependencies [[`655d595`](https://github.com/vegastack/vegastack-design/commit/655d59594f0148dd93829b0dc9ac852e484635d4), [`9799b19`](https://github.com/vegastack/vegastack-design/commit/9799b19bcfe49629a46d87096f879964223780fc)]:
  - @vegastack/design@0.7.60

## 0.23.72

### Patch Changes

- [#411](https://github.com/vegastack/vegastack-design/pull/411) [`82ade2c`](https://github.com/vegastack/vegastack-design/commit/82ade2c23c2f6b7d52284d24e5d19f81c38bf0ab) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Dates & times** — `formatDuration` takes `style: "long"` for sentences and emails ("1 hour 15 minutes", "7 days"); new `formatLongDate` for page headers ("Thursday, September 24", day-first with `locale: "en-IN"`, the year only outside the current year) and `hourOfDay` for the hour on the viewer's clock (greetings, working hours).
  [docs](https://design.vegastack.com/docs/components/relative-time)

- [#410](https://github.com/vegastack/vegastack-design/pull/410) [`0e3bd65`](https://github.com/vegastack/vegastack-design/commit/0e3bd657b6dbce65551c1606f6ba63911addd2cc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 New `TemplateEditor`: a plain-paragraph editor for text with spec placeholders. Typing `@` or `{{` opens a searchable list of `tokens`; the picked one becomes an inline chip that deletes as one unit and is stored as `{{id}}`. The value is plain text (paragraphs joined by a blank line) and round-trips exactly; unknown ids and `invalidTokenIds` render in the destructive style. Sized and bordered like `Textarea`, with its focus border.

- Updated dependencies [[`82ade2c`](https://github.com/vegastack/vegastack-design/commit/82ade2c23c2f6b7d52284d24e5d19f81c38bf0ab), [`0e3bd65`](https://github.com/vegastack/vegastack-design/commit/0e3bd657b6dbce65551c1606f6ba63911addd2cc)]:
  - @vegastack/design@0.7.59

## 0.23.71

### Patch Changes

- [#407](https://github.com/vegastack/vegastack-design/pull/407) [`8199cc1`](https://github.com/vegastack/vegastack-design/commit/8199cc155fa9ee41116c537e1652288368b5f1d5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 DataList and DataGrid sort headers follow the standard indicator pattern: the sorted column's ↑/↓ always shows at foreground strength; other sortable columns keep their ⇅ transparent (space reserved, so labels never shift) and fade it in muted on header hover (fine pointers only) or keyboard focus, so touch shows only the active arrow; unsortable columns show nothing. Each sort button is now named `Sort by <column>` alongside the header's `aria-sort`.

- Updated dependencies [[`8199cc1`](https://github.com/vegastack/vegastack-design/commit/8199cc155fa9ee41116c537e1652288368b5f1d5)]:
  - @vegastack/design@0.7.58

## 0.23.70

### Patch Changes

- [#405](https://github.com/vegastack/vegastack-design/pull/405) [`ab64e86`](https://github.com/vegastack/vegastack-design/commit/ab64e8654b15c6f374cc5ac6b340308c457a0012) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Field `FieldHeader` and `FieldAction`: a label row with a trailing field-level action (such as a ghost `size="sm"` "Add more" button) right-aligned on the label's baseline, wrapping on narrow widths, with the description staying under the label.

- Updated dependencies [[`ab64e86`](https://github.com/vegastack/vegastack-design/commit/ab64e8654b15c6f374cc5ac6b340308c457a0012)]:
  - @vegastack/design@0.7.57

## 0.23.69

### Patch Changes

- [#402](https://github.com/vegastack/vegastack-design/pull/402) [`23e7e5b`](https://github.com/vegastack/vegastack-design/commit/23e7e5b5e0f45e23058c2460e8a562119389161a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Attributes and SKU generator support. `ComboboxChips showClear` adds a clear-all × to the multiple-selection chips field (`clearLabel`, "Clear all"); both clear controls are muted until hovered and are a keyboard stop while the list is closed (API-34). `FilterBuilder` always renders the Minimum–Maximum pair for a "between" (`range`) operator, even when `editors` registers a single-value editor for the field's type. `MultiStepFormActions` has one footer everywhere: a ‹ icon button (Back, hidden on the first step) then Cancel at the start; the status, the optional outline save (new `MultiStepFormSave`) and a › icon button (Next) at the end; on the last step the finish takes the primary slot with its text label, and an outline save that repeats it steps aside — never two saves. ‹ and › carry "Back"/"Next" as their accessible name and tooltip; `nextLabel` now defaults to "Next". `RecordList` gains `RecordListGroup` (a heading over one list, for grouped conflicts) and `RecordDiff` (the compact "what differs" table that marks differing rows), and its titles take the foreground ink inside a status `Alert`. New documented patterns: the review list dialog (pill tabs with counts over a scrolling numbered list), the conflict message (single and grouped), and checkbox chips for picking allowed values (`ToggleGroup multiple wrap`).

- [#400](https://github.com/vegastack/vegastack-design/pull/400) [`f667c77`](https://github.com/vegastack/vegastack-design/commit/f667c77fb0c55695ce722c04d980235a6a3b70b3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 New theme-invariant `--scrim` / `--scrim-foreground` token pair (black and white in both themes, with `bg-scrim` / `text-scrim-foreground` utilities) for the wash a photo wears under a control. The `tile-overlay` recipe — `Attachment` tile corner actions, `SortableList`'s grid handle and actions, and `AvatarPicker`'s photo overlay — now paints `bg-scrim/40 text-scrim-foreground` (`/60` on hover and open) instead of raw `bg-black/40 text-white`, so it follows the tokens-only rule and a theme can retune every tile overlay in one place. The rendered result is unchanged.

- Updated dependencies [[`23e7e5b`](https://github.com/vegastack/vegastack-design/commit/23e7e5b5e0f45e23058c2460e8a562119389161a), [`dd91b95`](https://github.com/vegastack/vegastack-design/commit/dd91b9585534a9f0e31483071dae260a3cbfb2b7), [`f667c77`](https://github.com/vegastack/vegastack-design/commit/f667c77fb0c55695ce722c04d980235a6a3b70b3)]:
  - @vegastack/design@0.7.56
  - @vegastack/design-tokens@0.7.56

## 0.23.68

### Patch Changes

- [#398](https://github.com/vegastack/vegastack-design/pull/398) [`3032c9d`](https://github.com/vegastack/vegastack-design/commit/3032c9da5cb57fe73112b358f8dfb01419a05e4b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 One page layout. `AppShellPage` has three widths — `prose` (720px of content, centred; `narrow` is its deprecated old name for one release), `default` (1280px, centred) and `full` (edge to edge) — and one gutter, `--page-gutter` (16px, 24px from 640px, 32px from 1024px), which `AppShellHeader` pads with too and `RecordLayoutRail` sticks below, so the header, page and rail edges line up. The new `page-layout` lib's `definePageWidths` declares every route's width once for the page, its loading skeleton (`widthOfPath`) and a route test, and `vegastack-design doctor` fails on an `AppShellPage` that sets its own `max-w-*`, `mx-*` or padding class and warns on `size="narrow"`. New docs page: Foundations › Page layout.

- Updated dependencies [[`3032c9d`](https://github.com/vegastack/vegastack-design/commit/3032c9da5cb57fe73112b358f8dfb01419a05e4b)]:
  - @vegastack/design@0.7.55

## 0.23.67

### Patch Changes

- [#396](https://github.com/vegastack/vegastack-design/pull/396) [`866d5b1`](https://github.com/vegastack/vegastack-design/commit/866d5b1b7901c78a7db8013ab1ceb1de6f5482ea) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Image and file tiles overhaul. `AttachmentGroup layout="tiles"` shows at most `columns` square tiles a row (four by default), three and then two as its container narrows; `layout="scroll"` with `columns` sizes each tile so that many fit the row. On a vertical tile, `AttachmentActions` is an overlay slot — `side="end"` top-right (up to two icon actions), `side="start"` top-left (a drag handle) — inset from the corner, shown on hover or focus within the tile and always on touch, with `AttachmentAction` white on a blurred dark scrim. `Attachment` takes `file`, `preview` (default on) and `onOpen`: a tile with a file is one `Open {name}` button that opens the `FileViewer` (lazily loaded), paging through its group or an enclosing new `AttachmentPreview`. `AttachmentTitle` carries the full name as its `title`. `SortableList`'s grid uses the same overlay slots and scrim for its ⠿ handle and ×/⋯ actions, and `columns` is now a responsive cap instead of a fixed count. Every reorder drop indicator — SortableList rows and tiles, and TextEdit's block and table drag line — is drawn in the standard `border` colour from one `drag-item` token (`dropIndicatorClasses`). A new `tile-overlay` lib holds the shared scrim, overlay-slot and tile-grid recipe; `AvatarPicker`'s photo overlay reads its scrim from it.

## 0.23.66

### Patch Changes

- [#394](https://github.com/vegastack/vegastack-design/pull/394) [`8321134`](https://github.com/vegastack/vegastack-design/commit/832113421f6a0c79b14fab58c59801f12f68d20d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `RecordLayoutRail` keeps its gap when the page scrolls: it sticks `--record-rail-gap` (default `--spacing(8)`, `AppShellPage`'s top gutter) below the top of the scroll container instead of touching the header, and its own scroll height leaves that gap above and below (`--record-rail-offset` now defaults to `--spacing(14)`, the `AppShellHeader`). `useRecordLayoutWide()` also returns `rail` and `sheet` mount flags — both `true` until the layout is measured — so a server-rendered record page paints its rail on first load instead of popping it in after hydration.

## 0.23.65

### Patch Changes

- [#392](https://github.com/vegastack/vegastack-design/pull/392) [`fc926dc`](https://github.com/vegastack/vegastack-design/commit/fc926dce2c0c1d60c5041f9db855e8a8b9dea454) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Inline-edit fields paint no fill: `EditableCell` values and the ghost `Input` (a dialog's title) no longer tint on hover — at rest, on hover and while editing they are transparent, and the text cursor is the affordance. Keyboard focus on a resting `EditableCell` keeps the system focus tint. Text alignment and hit areas are unchanged; picker pills and menus keep their button hover.

- [#392](https://github.com/vegastack/vegastack-design/pull/392) [`fc926dc`](https://github.com/vegastack/vegastack-design/commit/fc926dce2c0c1d60c5041f9db855e8a8b9dea454) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `TextEdit` and `MarkdownView` tables are Notion's simple table: a rounded outer border, a rule between every cell, and a header row on a muted ground at medium weight — the same `prose.table` styles in the read view and the editor. The floating table toolbar is gone; hovering a table shows a row grip and a column grip (click for a menu — insert, move, duplicate, clear, delete; drag to reorder), a corner grip where every block's handle sits (select the table, clear, delete; drag to move it; header row/column toggles in HTML), and "+" bars that add a row or column at the end. Column borders drag to resize. `Shift+F10` opens the menu from the keyboard, Tab in the last cell adds a row, and markdown round-trips unchanged. The stray block handle over a table is gone.

- Updated dependencies [[`fc926dc`](https://github.com/vegastack/vegastack-design/commit/fc926dce2c0c1d60c5041f9db855e8a8b9dea454)]:
  - @vegastack/design@0.7.54

## 0.23.64

### Patch Changes

- [#390](https://github.com/vegastack/vegastack-design/pull/390) [`007aec0`](https://github.com/vegastack/vegastack-design/commit/007aec0d50bb7ef873c55dd5e42c22fc134f0465) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 FileViewer: a PDF fits to a reader's page width (920px max) centred on the dark stage instead of the full screen; the previous/next buttons no longer drop by half their height when pressed; opening focuses the viewer itself, so the Download button no longer looks hovered.

- [#389](https://github.com/vegastack/vegastack-design/pull/389) [`d7e8139`](https://github.com/vegastack/vegastack-design/commit/d7e81392741ee49dee9dfa352c9542b69902471b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `SortableList` (and every `useDragReorder` item): dragging a row by its handle no longer drags a picture of half the page. The browser sizes its drag image from the row plus every descendant's box, and a `Checkbox` or `Switch` without a `name` keeps its hidden input fixed at the viewport's top-left — so a row with a "Required" checkbox dragged everything between the page corner and the row. The drag image is now a copy of the row alone, held under the pointer where it was grabbed. Keyboard move mode, touch long-press, drop indicators and announcements are unchanged.

## 0.23.63

### Patch Changes

- [#387](https://github.com/vegastack/vegastack-design/pull/387) [`d1a525f`](https://github.com/vegastack/vegastack-design/commit/d1a525f089bd270637f9569b0950301eb304843f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 FileViewer builds its file-type icon as an element, so consumers' `react-hooks/static-components` lint passes.

## 0.23.62

### Patch Changes

- [#382](https://github.com/vegastack/vegastack-design/pull/382) [`758ee45`](https://github.com/vegastack/vegastack-design/commit/758ee45cfae7240406c8503f428f484fc16e24ac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New `UploadDialog` (`UploadDialog`, `UploadDialogFileRow`) — the "Add files" modal: a drop zone with the staged files under it (thumbnail or file icon, name, size, ×), then Next to a per-file details view the host renders (`renderDetails`, `detailsValid`) and Add. Without `renderDetails` it adds straight from the staged list. `validate` refuses a file with a message and `maxFiles` caps the staged count. It stages files only — `onSubmit` hands them to the host's upload queue and the dialog closes. `AttachmentGroup` gains `layout="tiles"`: compact square tiles for forms, two per row on a phone and three from `sm` up.

## 0.23.61

### Patch Changes

- [#383](https://github.com/vegastack/vegastack-design/pull/383) [`ab850e4`](https://github.com/vegastack/vegastack-design/commit/ab850e47e3a0101e2f17469214d51f446d9e3e03) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New `FileViewer` — a full-screen dark overlay for stored files, controlled by `items`, `index` (`null` closed), `onIndexChange` and `onOpenChange`. Images open fit to the screen with the thumb's blur fading into the full-size `srcSet` variant, zoom by double-click/double-tap, pinch, ⌘/Ctrl+scroll or +/−/0, and pan by drag; neighbours preload. PDFs render with `pdfjs-dist` (`^6.3.289`, now a sanctioned renderer, installed by the item and loaded lazily only when a PDF is shown, worker served same-origin) over range requests, as windowed canvas pages at the device pixel ratio with fit-width, zoom and "Page 3 of 20". Anything else shows its type icon, name, size and Download. ←/→, side buttons (fine pointers) or a swipe page; Esc or a swipe down closes and focus returns to the opener; paging announces "Image 3 of 12".

- [#383](https://github.com/vegastack/vegastack-design/pull/383) [`ab850e4`](https://github.com/vegastack/vegastack-design/commit/ab850e47e3a0101e2f17469214d51f446d9e3e03) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `PropertyList` takes `columns={2}`: rows flow into two columns once the list's own container is `@xl` (36rem) wide and stay one column in a narrower pane, with both the `stacked` and `inline` variants. `EditableCell` gains a `number` editor (`{ type: "number", unit, min, max, step, placeholder }`): the string value displays as `1,234 mm` (locale-formatted, unit muted), edits with a decimal keyboard and the unit trailing the caret in the same box, and a draft that is not a number, is outside `min`/`max` or off `step` stays open with `aria-invalid` and an announcement instead of saving; an empty draft saves `""`. `Attachment` takes `size="lg"`: a 10rem vertical tile, and a larger media box when horizontal. A `select` EditableCell inside a `PropertyValue` lines its option text up with plain values.

- Updated dependencies [[`ab850e4`](https://github.com/vegastack/vegastack-design/commit/ab850e47e3a0101e2f17469214d51f446d9e3e03)]:
  - @vegastack/design@0.7.53

## 0.23.60

### Patch Changes

- [#380](https://github.com/vegastack/vegastack-design/pull/380) [`84ae2d9`](https://github.com/vegastack/vegastack-design/commit/84ae2d9d699e5d5e246f43bece20bfbf0bfcef81) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit's block drag handle stays inside its container. The ⋮⋮ grip is now 10px wide and sits 3px before the text (was 18px, 4px out), so it fits in the 16px padding of a Dialog, Sheet, Popover or Card instead of touching the edge, and it is clamped just inside a `boxed` editor's border or the container when the padding is narrower. The text keeps its column: nothing indents while the handle is hidden.

- Updated dependencies [[`84ae2d9`](https://github.com/vegastack/vegastack-design/commit/84ae2d9d699e5d5e246f43bece20bfbf0bfcef81)]:
  - @vegastack/design@0.7.52

## 0.23.59

### Patch Changes

- [#378](https://github.com/vegastack/vegastack-design/pull/378) [`3d7aa6b`](https://github.com/vegastack/vegastack-design/commit/3d7aa6bceb602ef1c539aa3b2505b86ea89caba5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A ghost `Input` (a title typed straight onto the page) keeps its hover tint only until it is focused: typing into a field under the pointer shows no grey, just the caret. An `EditableCell` already paints no fill while editing, in a property list or not.

- [#370](https://github.com/vegastack/vegastack-design/pull/370) [`0ccadf1`](https://github.com/vegastack/vegastack-design/commit/0ccadf1ec832b84c602dd7b96972536bd37a0623) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Heavy UI stays out of a page's first bundle. [`TextEdit`](/docs/components/text-edit) renders its saved value as light read HTML (server-rendered, same typography, still editable to the touch) and loads the Tiptap editor on hover, focus or tap, swapping it in place with the caret where you clicked; `preloadTextEdit()` loads it ahead of time. [`MarkdownView`](/docs/components/markdown-view) now parses with `marked` instead of `react-markdown` (about a quarter of the size), adds `format="html"` for rich-text HTML and `allowedImageOrigins={["*"]}`. [`DatePicker`](/docs/components/date-picker) and the [`FilterBar`](/docs/components/filter-bar) date filter load the calendar engine only when the picker is about to open.

- Updated dependencies [[`0ccadf1`](https://github.com/vegastack/vegastack-design/commit/0ccadf1ec832b84c602dd7b96972536bd37a0623)]:
  - @vegastack/design@0.7.51

## 0.23.58

### Patch Changes

- [#377](https://github.com/vegastack/vegastack-design/pull/377) [`5d12da5`](https://github.com/vegastack/vegastack-design/commit/5d12da5f40b6c85873af412f44da7eb941dd4fef) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Pills sit one step above any surface, one empty pill, and a sidebar hover action. `SplitChip` (behind `RecordChip`) drops its `bg-background` fill for the outline Button's surface-aware one — none in light, a translucent `input/30` in dark — so a pill in a Dialog, Sheet, Popover or Card no longer reads darker than its surface. An empty `RecordChip` looks the same in both variants: `variant="ghost"` now draws the dashed rounded-full border around its muted placeholder too (inside the same 24px box), so every unset property pill — status, priority, assignee, due date, customer, project — shares one empty state. `SidebarMenuAction showOnHover` swaps with the row's badge in the same spot (API-33): the count shows at rest and the action takes its place on hover, focus or while its menu is open, with no layout shift or motion; below `md` the action stays visible and the count moves beside it.

- Updated dependencies [[`5d12da5`](https://github.com/vegastack/vegastack-design/commit/5d12da5f40b6c85873af412f44da7eb941dd4fef)]:
  - @vegastack/design@0.7.50

## 0.23.57

### Patch Changes

- [#373](https://github.com/vegastack/vegastack-design/pull/373) [`4cfe999`](https://github.com/vegastack/vegastack-design/commit/4cfe99971bac2ae9df4e1ba43cf05ab40d088787) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Form flow: Stepper labels keep one padding and weight in every state (no shift, no press motion) and a crowded horizontal rail scrolls; MultiStepForm gets self-clearing `validate` checks, `mobileNav="stepper"` and an action row with `start` / `status` / `secondary` slots (Cancel is a ghost button before Back); new `FieldGrid` / `FieldGridItem` / `FieldChoices` (responsive 1–3 column fields, inline radios and checkboxes); `useAutoSave` + `AutoSaveIndicator` for forms that save as you go; `AttachmentGroup layout="grid"` tiles at listing size.

## 0.23.56

### Patch Changes

- [#374](https://github.com/vegastack/vegastack-design/pull/374) [`baf9d99`](https://github.com/vegastack/vegastack-design/commit/baf9d99e355bca0e692fa023f4c1d69091997095) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Editable values in a `PropertyValue` line up exactly with read-only ones: an inline `EditableCell` there keeps the plain values' left edge, baseline and row height at rest, on hover and while editing, with a compact tint (6px × 2px, hung outside by negative margins) instead of an offset 10px × 6px box. A ghost `RecordChip` (the property pickers) now draws the same compact 24px box, so every editable property value reads the same.

## 0.23.55

### Patch Changes

- [#371](https://github.com/vegastack/vegastack-design/pull/371) [`1dba41b`](https://github.com/vegastack/vegastack-design/commit/1dba41b032533e5e845da8657fb55a92c1fed1d0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `SortableList` list rows are as dense as a `DataList`'s — compact padding, 2px between rows (ItemGroup's 10px gap no longer applies), a subtle wash on hover — and the row's ⋯ menu trigger now shows on row hover or focus, while its menu is open, and always on touch, like the ×.

## 0.23.54

### Patch Changes

- [#367](https://github.com/vegastack/vegastack-design/pull/367) [`88c9150`](https://github.com/vegastack/vegastack-design/commit/88c9150ba355fae3d74fbc1d04a9dbffe02ddf67) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New `RecordList` (`RecordList`, `RecordListItem`, `RecordListMore`) — the records a change affects, for confirmation dialogs: numbered rows (an `<ol>`, so the numbers continue when "Show more" appends the next batch), a muted record-type icon, the name with a small ↗ `Open {name} in a new tab` link right after it (shown on row hover or focus, always on touch), an optional badge and description line.

- [#367](https://github.com/vegastack/vegastack-design/pull/367) [`88c9150`](https://github.com/vegastack/vegastack-design/commit/88c9150ba355fae3d74fbc1d04a9dbffe02ddf67) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `SortableList`: touch long-press reordering (the Board's model — a 250ms hold that moves under 8px lifts the row or tile; the page doesn't scroll under it and the long-press menu is suppressed) for lists and grids, beside the handle's pointer drag and keyboard move mode. The Move up / down / to top / to bottom menu items are gone. New `onRemove` puts a small × (`Remove {label}`) in each unlocked row's corner, shown on hover or focus and always on touch; `getItemActions` still gives a ⋯ menu for more actions, and a row with no actions has no menu. Grid: `columns` (2–6) fixes the tiles per row, and `tile="bare"` drops the tile frame so an `Attachment` inside is the one frame. A locked row's reason is now the row's description.

- [#363](https://github.com/vegastack/vegastack-design/pull/363) [`a0e3482`](https://github.com/vegastack/vegastack-design/commit/a0e348293ccc88d4cf47e936449fa455ec7d4992) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Text fields show focus as a subtle darker border that eases in (150ms), with no grey fill and no darker rectangle inside input groups. `base.css` again leaves text inputs and textareas out of the background tint and drops the field-group tint that stacked a square inner rectangle over the group. `Input`, `Textarea`, `InputGroup` (and so `NumberField`, `ChipInput`, `Combobox`, `Command`, `SearchInput`, `PasswordInput`, `AutoSaveInput` and the popup search rows), `ComboboxChips`, `PanelSearch`, the `Questionnaire` answer field and the `InputOTP` active slot take `border-ring/40`. An invalid field keeps its destructive border while focused. Buttons, rows, tabs, menu items and chips keep the tint. `TextEdit` gains `variant="document" | "boxed"` and `children`. `document` (the default) stays caret-only. `boxed` draws a bordered box whose border darkens on focus, and the comment composer now uses it. The ghost `Input` has no focus fill. `design-lint`'s `no-focus-border` allows the text-entry border only in those components, and the geometry sweep checks the new contract.

- Updated dependencies [[`a0e3482`](https://github.com/vegastack/vegastack-design/commit/a0e348293ccc88d4cf47e936449fa455ec7d4992)]:
  - @vegastack/design@0.7.49
  - @vegastack/design-tokens@0.7.49

## 0.23.53

### Patch Changes

- [#365](https://github.com/vegastack/vegastack-design/pull/365) [`c2bcdc8`](https://github.com/vegastack/vegastack-design/commit/c2bcdc8b84dcf19cf024ae143b030c8247a03ff0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `AudioPlayer` no longer grows while it loads. The "Loading audio…" status row below the controls is gone: while `loading` is set, a lazy `src` resolves, or the media buffers after play, the play button's glyph becomes a spinner of the same size in the same button (`aria-busy`, same accessible name, still pauses). `loadingLabel` is still announced once to screen readers. `MediaPlayerControls` gains the `loading` prop that draws it.

- [#364](https://github.com/vegastack/vegastack-design/pull/364) [`1e89391`](https://github.com/vegastack/vegastack-design/commit/1e893910e6bc8e61ee8236789c0ba82fe3ddac9d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `Board`: an empty lane's "+ Add" action is now as wide as its label, centred under "Nothing here" like any `Empty` action, instead of stretching the full lane so its hover background ran far past the text. After the last card it stays a full-width row.

## 0.23.52

### Patch Changes

- [#360](https://github.com/vegastack/vegastack-design/pull/360) [`747476d`](https://github.com/vegastack/vegastack-design/commit/747476dfc774b07b883aa0dec8a399652f9a0de7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `MediaCard`'s `badge` now sits beside the title, where `DataList`'s list view puts a pill, instead of in the meta line — a long title truncates before it and the badge never shrinks; the meta line is just `meta` and `timestamp`. The record title has one weight in the grid and the list: `DataList`'s first column is now `font-medium`, the grid card's title weight, through a shared `RECORD_TITLE_CLASS` exported from `media-card`; merged values under it stay regular. Docs show the badge variants (with, without, long title) and the grid and list side by side.

## 0.23.51

### Patch Changes

- [#361](https://github.com/vegastack/vegastack-design/pull/361) [`8d620f5`](https://github.com/vegastack/vegastack-design/commit/8d620f53d9c6a32209f0211534bfe6a95d990f9e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Photos show instantly. `PersonAvatar` now renders the photo as a plain `<img>` in the server HTML, layered over the initials, instead of Base UI's `AvatarImage` (which mounts its `<img>` only after a JS loader reports it loaded) — so the browser fetches it from the markup and a cached photo is there on first paint, with no flash of initials; the initials come back if the photo fails. `Image` no longer hides a server-rendered image until hydration: it paints as soon as it decodes, and only a client-mounted image that has not loaded yet fades in; a load or error that fired before hydration is read from the element. New `priority` prop on `Image` (`loading="eager"` + `fetchPriority="high"`) for above-the-fold images.

## 0.23.50

### Patch Changes

- [#358](https://github.com/vegastack/vegastack-design/pull/358) [`a214a5b`](https://github.com/vegastack/vegastack-design/commit/a214a5be9b64765e49ed7cfe3bb5119bcd44a540) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `Board` lanes no longer scroll sideways: the lane body was `overflow-y-auto`, which turns `overflow-x` to `auto` too, so a few px of card overflow made the cards jiggle sideways and swallowed horizontal trackpad, Shift+wheel and touch pans. The lane body is now `overflow-x-hidden overflow-y-auto overscroll-y-contain`, and the board scroller is `touch-pan-x touch-pan-y`, so a sideways pan anywhere on the board scrolls the board. Each lane now has a subtle top-to-bottom `muted` fade (drop-over still swaps to the solid `accent` wash), and "+ Add" moved from the lane's foot into the scrolling content: full width and centred right after the last card (after `LoadMore`), or as the empty state's action under "Nothing here".

## 0.23.49

### Patch Changes

- [#356](https://github.com/vegastack/vegastack-design/pull/356) [`5e94a40`](https://github.com/vegastack/vegastack-design/commit/5e94a407819857444c5a7958c35561a008a37314) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `AvatarPicker`'s dialog no longer leaves extra space under its footer: the hidden file input sat in the dialog's grid as a zero-height row and added a 16px gap, so it now lives, not displayed, inside the drop circle, whose wrapper is `flex` so the dialog no longer grows 4px when a photo replaces the initials. A pending call's spinner now sits in the button that started it (Update or Remove, via `loading`), not over the photo; the other button and the circle are disabled until it settles.

## 0.23.48

### Patch Changes

- [#354](https://github.com/vegastack/vegastack-design/pull/354) [`48ec31e`](https://github.com/vegastack/vegastack-design/commit/48ec31e8b1f9900517e3789bd4af24b85b4638d5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AvatarPicker` is now just the avatar circle that opens a "Profile photo" dialog. In the dialog a 128px circle is the file button and a drop target (with a "JPEG, PNG or WebP · up to 10 MB" hint); a chosen file is only staged as a preview, **Update** awaits `onUpload(file)` and **Remove** clears a staged file or awaits `onRemove()`. While a call is pending the dialog shows a spinner and cannot be dismissed; it closes when the call resolves and shows the error's message when it rejects. API: `onUpload(file): Promise<void>` replaces `onSelect`; `onRemove` returns a promise; `busy` and `error` are gone (the component owns pending and error state); new `title` (default "Profile photo"), `updateLabel` ("Update"); `size` is `xs · sm · md · lg · xl` (32–80px) with `sm` (40px) the new default.

- Updated dependencies [[`48ec31e`](https://github.com/vegastack/vegastack-design/commit/48ec31e8b1f9900517e3789bd4af24b85b4638d5)]:
  - @vegastack/design@0.7.48

## 0.23.47

### Patch Changes

- [#352](https://github.com/vegastack/vegastack-design/pull/352) [`9af2c55`](https://github.com/vegastack/vegastack-design/commit/9af2c55e80d4290379cced47a0b3c3ff581e4736) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AvatarPicker`'s hover, focus and busy scrim: the pencil and the spinner are white again (the ghost Button's icon ink no longer overrides them), and the scrim no longer blurs, so the photo or initials stay recognisable under it. With no photo, the initials fade out while the scrim shows (hover, keyboard focus, busy), so only the icon sits on the person's colour; a touch device keeps the initials beside its corner badge.

## 0.23.46

### Patch Changes

- [#350](https://github.com/vegastack/vegastack-design/pull/350) [`3c3b354`](https://github.com/vegastack/vegastack-design/commit/3c3b354b296c5c0422298e78de26688343609dd9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AvatarPicker` is an avatar-edit control: the circle is the button (named "Upload photo" or "Change photo"), with a dark scrim and pencil fading in on hover and keyboard focus, and a small pencil badge on the edge on devices without hover. The separate Upload / Change photo button is gone. While `busy` the scrim holds a spinner over an instant local preview of the chosen file; `person.image` shows again when `busy` ends. `size` is now `sm` (40px) · `md` (48px, the new default) · `lg` (64px) · `xl` (80px), with initials scaled to match. "Remove" is a small ghost button beside the circle.

## 0.23.45

### Patch Changes

- [#348](https://github.com/vegastack/vegastack-design/pull/348) [`772f4b7`](https://github.com/vegastack/vegastack-design/commit/772f4b7620b6e51370d9062f768623475b20ce46) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Blur placeholders reach record grids and lists. `MediaCard` takes `imagePlaceholder` (a data URL blurred over the image area until it loads), `imageSrcSet` and `imageSizes`, passed to its thumbnail. A `DataList` column's `thumbnail` may return `{ src, placeholder?, srcSet?, sizes? }` (the `DataListThumbnail` type) as well as a URL string, forwarded to the row's `Thumbnail` and to the grid's `MediaCard`; string thumbnails work as before.
  `AvatarPicker` names a refused HEIC/HEIF photo (“`<name>` is a HEIC photo. Export it as JPEG and try again.”) and announces every refusal and every `error` exactly once through one polite live region.

## 0.23.44

### Patch Changes

- [#345](https://github.com/vegastack/vegastack-design/pull/345) [`780cef6`](https://github.com/vegastack/vegastack-design/commit/780cef6b2be9cccfc7f03463407e87f18290b70f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 People carry their own colour and photo everywhere. `AvatarFallback` takes a `hue` (`AvatarHue`, the ten tag hues: initials in the hue's ink on its subtle fill; API-32). A new shared `person-avatar` item owns `PersonAvatar` and the `Person` shape (now with `hue`) — `person-hover-card` still re-exports them — and it exports the one initials rule, `personInitials(name, email?)`: first letters of the first and last words, two letters of a single word, else the email's first two characters. `RecordChip`, `BoardCard` and `InboxItem` draw `PersonAvatar` instead of their own initials, and take `hue` on `person`, `assignee` and `avatar` (`{ name, src?, hue? }`); `PropertyPerson` and comment authors take it too. `SearchableSelect` (and `FilterBarFacet`) gain `itemToAvatar`, leading each person option — and a single selection on the trigger — with the person's avatar. `Image` and `Thumbnail` take a `placeholder` data URL, a blurred cover until the image loads (`Image` still runs a caller's `onLoad`/`onError`), and `Thumbnail` passes `srcSet`/`sizes`, retrying when either changes. New `AvatarPicker`: a large `PersonAvatar` with a busy spinner, Upload / Change photo through the file picker, Remove, and a line for a refused file. `app-shell-01`'s user menu draws `PersonAvatar`. The shipped `vegastack-design-system` skill says a person is always `PersonAvatar`.

- [#347](https://github.com/vegastack/vegastack-design/pull/347) [`74415be`](https://github.com/vegastack/vegastack-design/commit/74415bef8b3045701e2cd6dccdb2a9483447a138) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `personInitials(name, email?)` now lives in `person-avatar` — import it from `@/components/ui/person-avatar`. The separate `person` lib item is gone, so `person-avatar` installs nothing into your `lib/` alias.

- Updated dependencies [[`780cef6`](https://github.com/vegastack/vegastack-design/commit/780cef6b2be9cccfc7f03463407e87f18290b70f), [`74415be`](https://github.com/vegastack/vegastack-design/commit/74415bef8b3045701e2cd6dccdb2a9483447a138)]:
  - @vegastack/design@0.7.47

## 0.23.43

### Patch Changes

- [#343](https://github.com/vegastack/vegastack-design/pull/343) [`98a6981`](https://github.com/vegastack/vegastack-design/commit/98a69811a422de394587da237081fd7d6dcdd765) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `FilterBar`'s search field is ~320px (`w-80`) on a desktop- or tablet-width bar again, with the Filters toggle and the view at the far end; it takes the full width only on a phone-width bar (below `@lg`), where it sits on its own row.

## 0.23.42

### Patch Changes

- [#341](https://github.com/vegastack/vegastack-design/pull/341) [`74adb14`](https://github.com/vegastack/vegastack-design/commit/74adb1451e5fd6e14ddc7025251e08dbb82ceab8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 One list toolbar for every list page. `FilterBar`'s filter row is hidden by default and never opens by itself when a filter becomes set — the Filters toggle shows it and carries the applied count meanwhile; `autoOpenFilters` opts back in, and `filtersOpenStorageKey` remembers the toggle per page for the browser session. Row 1 is the search taking the free space, then the Filters toggle, then the `view` switch at the far end. On a tablet-width bar (below `@3xl`) the Filters toggle and the view go icon-only, with the count as a badge; below `@lg` the search takes its own row and the icon-only toggle and view share the next one, start and end. `PageHeader` drops the `view` slot (and `page-header-view`) added in 0.7.42: the layout switch belongs only in the `FilterBar`'s `view`, and the header's `tabs` hold the scope. `list-page-01` moves its Grid | List switch into the toolbar and uses the bar's "Clear". Docs: FilterBar gains a Breakpoints example, and the PageHeader "View tabs", DataList "View toggle" and list-page-01 pages show the layout.

## 0.23.41

### Patch Changes

- [#339](https://github.com/vegastack/vegastack-design/pull/339) [`fe030ca`](https://github.com/vegastack/vegastack-design/commit/fe030ca5e15e240103d9e669314812f74431c44e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `RecordChip` gains `variant="ghost"` for property values: no border and no fill, the value in plain body text (the same size, weight and colour as a plain `PropertyValue`), the standard tint on hover and keyboard focus, and a ▾ that fades in then and stays while the menu is open. A status or priority icon keeps its colour, and any other leading icon is dropped. A new `person` prop shows a 20px avatar (initials fallback) and an "Inactive"-style badge. A `DueLabel` value keeps its overdue colour, and an empty chip shows the muted placeholder. `PropertyValue` hangs a ghost chip's padding and 28px height outside the cell, so its text starts where plain values do and every row is the same height. `SplitChip`'s name segment drops the button's transparent border, so its hover background sits the same 2px from the pill's border as the ↗ segment's on every side and around the separator. `PropertyPerson`'s avatar is 20px, matching the ghost chip. Date labels lose `tabular-nums` (`BoardCard`'s due badge, `MediaCard`'s timestamp), so dates use Geist's proportional figures everywhere, and tabular figures stay only on live timers. Docs: the RecordChip and PropertyList pages and the issue-detail-01 block show both variants and every state.

## 0.23.40

### Patch Changes

- [#335](https://github.com/vegastack/vegastack-design/pull/335) [`5674880`](https://github.com/vegastack/vegastack-design/commit/5674880da439732cf937680ae6341e761613d378) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments: each posted comment sits in its own card (the composer's `bg-muted/30` surface, `border-border`, `rounded-xl`), and so do the deleted placeholder and edit mode; the border never changes on hover or focus. The add-reaction and ⋯ buttons are identical ghost `icon-sm` buttons at the card's top-right, both shown on hover or focus-within (kept while their popup is open, always on touch). The ⋯ menu is sized to its content with muted Link, Pencil and destructive Trash2 icons. `ReactionAdd` gains a `size` prop (`icon-xs` default, `icon-sm`).

- [#335](https://github.com/vegastack/vegastack-design/pull/335) [`5674880`](https://github.com/vegastack/vegastack-design/commit/5674880da439732cf937680ae6341e761613d378) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A border never changes colour on focus or while active (FOC-14). Every control keeps its resting `border-border`/`border-input` in every state, and the focus cue is `base.css`'s background tint everywhere — text entry included. A bordered field group (`InputGroup`, `NumberField`, `ChipInput`, `ComboboxChips`, `PanelSearch`, now all `data-field-group`) wears the tint on the group; `TextEdit` stays caret-only, and the comment composer box no longer re-borders when active. `Input`, `Textarea`, `NativeSelect`, `Select`, `Combobox`, `InputOTP` (the active slot takes the tint), `Questionnaire`, `DatePicker` and `SearchableSelect` ghost triggers, and `MediaPlayerControls`' seek thumb lose their focus border; the ghost `Select` no longer re-borders while open. The invalid state keeps its destructive border in every state, focused or not (the `not-focus:` guards are gone from `Button`, `Badge`, `Toggle`, `Checkbox`, `RadioGroup`, `Switch` and the fields). `design-lint` gains `no-focus-border`, and the geometry focus sweep fails any control whose border colour moves on focus.

- Updated dependencies [[`5674880`](https://github.com/vegastack/vegastack-design/commit/5674880da439732cf937680ae6341e761613d378)]:
  - @vegastack/design@0.7.46
  - @vegastack/design-tokens@0.7.46

## 0.23.39

### Patch Changes

- Updated dependencies [[`1100891`](https://github.com/vegastack/vegastack-design/commit/11008911198cffda80bcd7da0bed7aaf87a3b2ec)]:
  - @vegastack/design-tokens@0.7.45
  - @vegastack/design@0.7.45

## 0.23.38

### Patch Changes

- [#333](https://github.com/vegastack/vegastack-design/pull/333) [`43e36b5`](https://github.com/vegastack/vegastack-design/commit/43e36b5214c3bd902d3aeb79ac24e11e87c48e18) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Notion-grade `TextEdit`. The editor has no fill in any state (the caret is the focus cue, `data-focus-cue="caret"`) and never widens the page — long words, URLs and inline code wrap, code blocks and tables scroll in their own box (`prose` gains `min-w-0 wrap-anywhere`). Every menu floats in a `<body>` portal and flips to stay in view, so no container clips it. The slash menu adds Heading 4, Table and Image (URL and alt text); the bubble menu adds Turn into, Clear formatting and Open / Remove on links; code blocks get a language selector. GFM tables get a table menu (insert, move, delete rows and columns), drag grips to reorder columns and rows, and Tab / Shift+Tab between cells. A ⋮⋮ block handle drags any block or list item (`dragHandles`, on by default), and ⌘⇧↑ / ⌘⇧↓ move the caret's block. New shortcuts: ⇧⌘X strikethrough. Image-only paragraphs now round-trip. `RelativeTime` defaults to the compact house form everywhere — "now", "19m ago", "3h ago", "2d ago", "3w ago", "5mo ago", "1y ago" — with `format` choosing `suffix` (default), `minimal` or `long`; the Intl short style with periods ("19 min. ago") is gone and `unitStyle` is deprecated. Comments: a lighter composer and edit box (`bg-muted/30`, hairline border), "Add a comment…" as the default placeholder, auto-grow to about twelve lines, a legible disabled send button, and no drag handles.

- Updated dependencies [[`43e36b5`](https://github.com/vegastack/vegastack-design/commit/43e36b5214c3bd902d3aeb79ac24e11e87c48e18)]:
  - @vegastack/design@0.7.44

## 0.23.37

### Patch Changes

- [#330](https://github.com/vegastack/vegastack-design/pull/330) [`a7e0e2b`](https://github.com/vegastack/vegastack-design/commit/a7e0e2b014bb7fec0b75b6ce7ab18a542f104beb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Emoji reactions. New `Reactions` (pills with counts that toggle, a hover card naming who reacted, an add button with quick reactions 👍 ❤️ 😄 🎉 👀 🙏) and `toggleReaction` for optimistic updates. `CommentItem` and `CommentList` take `onReactionToggle` and read each comment's `reactions`; the add button joins the hover actions. `EmojiPicker` gains a quick row, a category bar, a Recent section, `size="sm"`, a skeleton and a DS empty state, and loads its data lazily from the new `emoji-data` lib (`EMOJI` moved there).

## 0.23.36

### Patch Changes

- [#328](https://github.com/vegastack/vegastack-design/pull/328) [`ec9fb47`](https://github.com/vegastack/vegastack-design/commit/ec9fb477d0eb18722bca9a2521c00cb5b6b2e112) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 The `date-time` lib's module doc now reaches consumers: `shadcn add` drops every comment before a file's first statement, so the doc moves below `DateInput`. The code is unchanged.

## 0.23.35

### Patch Changes

- [#325](https://github.com/vegastack/vegastack-design/pull/325) [`3c3b145`](https://github.com/vegastack/vegastack-design/commit/3c3b1458b1bad6062d15fb2b3dc578c1d271fb05) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Every empty list, grid, table and board lane renders the design-system `Empty` with an icon: an Inbox icon and "Nothing here" by default. Change the copy with the new `empty` prop (`{ icon, title, description, action }`) on DataList, on a DataList section and on a Board column; `emptyState` still replaces it outright, and the new `DataListEmptyState` is the same state outside a DataList. `NoResultsEmpty` takes an `icon`. Board lanes keep their `columnWidth` however many lanes are collapsed, instead of stretching into the space a collapsed lane frees. `base.css` renders text-entry controls at 16px or more on touch pointers so iOS Safari never zooms into a focused field; the install docs and consume guide add the viewport's `maximumScale: 1`.

- [#326](https://github.com/vegastack/vegastack-design/pull/326) [`aeb7442`](https://github.com/vegastack/vegastack-design/commit/aeb7442e885751af210e6a536a8054fed987fc55) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit's markdown output is clean: blank lines typed with Enter no longer serialize as `&nbsp;` between extra blank lines — empty paragraphs collapse, so paragraphs are separated by one blank line and the output reloads to itself. Blank lines inside fenced code are kept. Input no longer exports `inputVariants` (nothing used it, and its fixed heights broke the data-table squeeze census).

- Updated dependencies [[`3c3b145`](https://github.com/vegastack/vegastack-design/commit/3c3b1458b1bad6062d15fb2b3dc578c1d271fb05)]:
  - @vegastack/design@0.7.43
  - @vegastack/design-tokens@0.7.43

## 0.23.34

### Patch Changes

- [#323](https://github.com/vegastack/vegastack-design/pull/323) [`efb06cc`](https://github.com/vegastack/vegastack-design/commit/efb06cc88aeacf169cba1b85749eb87f8da8d02e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Editing a comment uses the composer's compact box with icon buttons: a round ↑ Save (disabled while the text is empty or unchanged) and a ghost × Cancel, each with a tooltip; Cmd/Ctrl+Enter saves and Escape cancels. TextEdit's tests now cover every markdown element's round-trip (headings, strike, inline code, code blocks, quotes, dividers, task and nested lists, blank lines), commit on blur and unmount, Escape revert, autosave, slash-menu keys, undo/redo, paste and bubble-menu links.

## 0.23.33

### Patch Changes

- [#320](https://github.com/vegastack/vegastack-design/pull/320) [`2bf27bf`](https://github.com/vegastack/vegastack-design/commit/2bf27bfc0b516ba041c681462d3db4e441a312fb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 PageHeader gains `tabs` and `view` slots: a list page's view tabs sit on their own row directly under the title, with the layout switch (`ViewToggle`) pinned to that row's end. The list-page-01 block moves its Mine | Team scope (now default `Tabs`) and Grid | List toggle there, out of the FilterBar.

- Updated dependencies [[`2bf27bf`](https://github.com/vegastack/vegastack-design/commit/2bf27bfc0b516ba041c681462d3db4e441a312fb)]:
  - @vegastack/design@0.7.42

## 0.23.32

### Patch Changes

- [#318](https://github.com/vegastack/vegastack-design/pull/318) [`41c25fe`](https://github.com/vegastack/vegastack-design/commit/41c25fecf0139618385feb57c7b1a3e267dd9ecb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments go Linear style: `CommentComposer` is a soft filled box with a round ↑ send button (Cmd/Ctrl+Enter sends), an `attachments` slot and no avatar (`author` is gone); `CommentList` gets an Oldest / Newest first toggle (`order`, `onOrderChange`) and an empty state whose "Add a comment" reveals and focuses the composer; editing a comment uses a compact box with Cancel and Save. New block `issue-detail-01`: a Linear-style issue page composed of the real components.

- [#319](https://github.com/vegastack/vegastack-design/pull/319) [`9ae6bb2`](https://github.com/vegastack/vegastack-design/commit/9ae6bb291d0f8864966c94aad0ff4faca491be1b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit has no toolbar: type `/` for a slash menu (headings, lists, task list, quote, code block, divider, link) and select text for a bubble menu (bold, italic, strikethrough, inline code, link). `slashCommands` limits the menu — `TEXT_EDIT_SLASH_COMMANDS` is the full set, `TEXT_EDIT_COMPACT_SLASH_COMMANDS` the comment-sized one. Hover and focus tint the surface, and every change leaves through one `onCommit` path; the `toolbar`, `variant`, `onSave`, `onCancel`, `saveLabel` and `cancelLabel` props are removed. Blank lines round-trip in markdown. Input gains `variant="ghost"` (borderless, tinted on hover and focus) and `size="lg"` (heading type) for a title field, and `InputGroupInput` accepts Input's props. EditableCell `variant="heading"` has no box padding, so a title is edited exactly where it renders. PropertyRow top-aligns its label on the value's first line. Prose list markers inherit the item's colour and use proportional figures, so lists read exactly like body text.

- Updated dependencies [[`41c25fe`](https://github.com/vegastack/vegastack-design/commit/41c25fecf0139618385feb57c7b1a3e267dd9ecb), [`9ae6bb2`](https://github.com/vegastack/vegastack-design/commit/9ae6bb291d0f8864966c94aad0ff4faca491be1b)]:
  - @vegastack/design@0.7.41

## 0.23.31

### Patch Changes

- [#317](https://github.com/vegastack/vegastack-design/pull/317) [`8e5f523`](https://github.com/vegastack/vegastack-design/commit/8e5f523c22d20aba56a813256ecc1d2055fa2824) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Dates and times (RelativeTime, DateTime, DueLabel, Duration) render in the body font with proportional figures, like the text around them, instead of tabular figures that read as monospace. Live timers keep tabular figures.

- [#315](https://github.com/vegastack/vegastack-design/pull/315) [`3da5a55`](https://github.com/vegastack/vegastack-design/commit/3da5a558c7d7364cb357b16c43a96104a1c99053) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit is Notion-style: no border, ground or focus ring, and no view mode — it rests looking exactly like `MarkdownView`; click anywhere and type. The Save/Cancel buttons are gone: leaving the editor calls the new `onCommit(value)` when the document changed, Escape reverts and calls `onRevert()`, Cmd/Ctrl+Enter calls `onSubmit` (or commits), and `autosave` commits after an idle gap. The formatting toolbar is a compact row under the text, shown only while focused (minimal included). `onSave`/`onCancel` still work as aliases; `variant`, `saveLabel` and `cancelLabel` are ignored. The `prose` recipe is now the app's body text: `text-sm`, body family and `foreground` ink for paragraphs, lists, list markers, links, quotes and table cells (no relaxed leading, no muted markers), headings on the app scale (`#` text-lg, `##` text-base, the rest body size, all `font-heading`), and only inline code and code blocks in mono — identical in MarkdownView and TextEdit.

- [#314](https://github.com/vegastack/vegastack-design/pull/314) [`384ff99`](https://github.com/vegastack/vegastack-design/commit/384ff993de899ae0f168500794bc8323e2980303) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Toasts are tighter: 12px padding (was 16px), 10px between the icon, text and actions (was 12px), and 2px between title and description (was 4px). Close and action buttons are unchanged.

- Updated dependencies [[`3da5a55`](https://github.com/vegastack/vegastack-design/commit/3da5a558c7d7364cb357b16c43a96104a1c99053)]:
  - @vegastack/design@0.7.40

## 0.23.30

### Patch Changes

- [#309](https://github.com/vegastack/vegastack-design/pull/309) [`cc7d5ba`](https://github.com/vegastack/vegastack-design/commit/cc7d5ba97f7a65b31b9424db1d1b88bd93fc506c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments: `CommentList` (heading with a count, Load earlier, skeleton, "No comments yet"), `CommentItem` (avatar, name and badge, relative time, "edited", ⋯ Copy link / Edit / Delete, in-place Markdown editing, `#comment-<id>` highlight, a replies slot) and `CommentComposer` (avatar and a minimal Markdown editor; Cmd/Ctrl+Enter or Comment posts, with posting and error states).

- Updated dependencies [[`cc7d5ba`](https://github.com/vegastack/vegastack-design/commit/cc7d5ba97f7a65b31b9424db1d1b88bd93fc506c)]:
  - @vegastack/design@0.7.39

## 0.23.29

### Patch Changes

- [#304](https://github.com/vegastack/vegastack-design/pull/304) [`ffa5257`](https://github.com/vegastack/vegastack-design/commit/ffa5257f1da13a020e6f41bbdc5c19a365e42883) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Toast actions close their toast: clicking the action (e.g. "Undo") runs it and dismisses the toast; `data: { keepOpen: true }` opts out. Tooltips open after 250ms everywhere (`TIMINGS.tooltipOpenDelayMs`, was 300), and RelativeTime's date tooltips now use that shared delay instead of opening instantly.

- Updated dependencies [[`ffa5257`](https://github.com/vegastack/vegastack-design/commit/ffa5257f1da13a020e6f41bbdc5c19a365e42883)]:
  - @vegastack/design@0.7.38

## 0.23.28

### Patch Changes

- Updated dependencies [[`4781f95`](https://github.com/vegastack/vegastack-design/commit/4781f95e6a9231c99b238aca7fd048deb2b7233b)]:
  - @vegastack/design@0.7.37

## 0.23.27

### Patch Changes

- Updated dependencies [[`8334813`](https://github.com/vegastack/vegastack-design/commit/8334813fbe7e046bb1ca3c678f49f3d8db347d8e)]:
  - @vegastack/design@0.7.36

## 0.23.26

### Patch Changes

- Updated dependencies [[`7fafdc5`](https://github.com/vegastack/vegastack-design/commit/7fafdc5505cc39c51b68874fcb6452a957123c48)]:
  - @vegastack/design@0.7.35

## 0.23.25

### Patch Changes

- Updated dependencies [[`4e40109`](https://github.com/vegastack/vegastack-design/commit/4e40109e4d758447efd865f9c415eea8c477a685), [`98045ec`](https://github.com/vegastack/vegastack-design/commit/98045ec0bdacbaf49e10d5bd8752361e0960e72c)]:
  - @vegastack/design@0.7.34

## 0.23.24

### Patch Changes

- [#296](https://github.com/vegastack/vegastack-design/pull/296) [`7d9d485`](https://github.com/vegastack/vegastack-design/commit/7d9d4855470cb4a36c213ea9bdca6429d52404bd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 No focus rings anywhere, Tabs included (FOC-13): tab triggers and panels take the same background tint as everything else, and clicking a tab shows nothing. Every clear and dismiss × (FilterBar facet and date clear, Chip remove, SearchableSelect, Combobox and DatePicker clear, Dialog and Sheet close) opts out of Button's press nudge and centres with inset and auto margins, so it never jumps when pressed. Transcript: the search field is capped at `max-w-sm`, the speaker name in each turn is an inline `EditableCell` when `onSpeakerRename` is set (a rename applies to every turn with that speaker), and `TranscriptSpeakers` is deprecated. Empty's icon tile is 40px with a 20px icon (32px / 16px at `size="sm"`), and the tile sizes any icon passed in.

- Updated dependencies [[`12744e2`](https://github.com/vegastack/vegastack-design/commit/12744e22a4f2841fd633a17301b7eb0679b52864), [`7d9d485`](https://github.com/vegastack/vegastack-design/commit/7d9d4855470cb4a36c213ea9bdca6429d52404bd)]:
  - @vegastack/design@0.7.33
  - @vegastack/design-tokens@0.7.33

## 0.23.23

### Patch Changes

- [#284](https://github.com/vegastack/vegastack-design/pull/284) [`c6920d0`](https://github.com/vegastack/vegastack-design/commit/c6920d047a16e4d7647fa12ae40c4532885c34a3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Markdown view and edit share one typography: `TextEdit` gains `toolbar` levels (minimal/standard/full or an action array) that set the schema, a selection bubble menu, a link popover (⌘K), task lists, tables, code blocks and images, markdown paste, `onSave`/`onCancel` (⌘Enter/Esc) with toolbar Save/Cancel, optional `autosave`, a borderless `ghost` variant and a zero-shift placeholder; `MarkdownView` task items take the same DOM through the new `prose.taskList` rules. New Markdown guide shows every element in view and edit.

- [#289](https://github.com/vegastack/vegastack-design/pull/289) [`e706cd9`](https://github.com/vegastack/vegastack-design/commit/e706cd97beb94bea37c1ea0cd709de4ebf8659ae) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Combobox's clear and chip-remove × no longer move when pressed (API-31). RecordLayout gains `RecordLayoutPanels`, `RecordTabCount` and `RecordLayoutMainSkeleton`; RecordChip gains `RecordChipMenu`, the flush picker popover a pill opens. RecordLayout picks the rail from its own width (container query, `useRecordLayoutWide`) and gains `RecordTabsRow` / `RecordTabsActions`.

- [#293](https://github.com/vegastack/vegastack-design/pull/293) [`78d1263`](https://github.com/vegastack/vegastack-design/commit/78d1263220b9c48315269b7f97811e7106d986af) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Toolbar switches use the default Tabs. `ViewToggle` now renders the default (pill) `Tabs` (at the bar's h-8 tier, which FilterBar also lifts a `TabsList size="sm"` scope to) instead of an outline `ToggleGroup`, keeping its icons (List, `Columns3` for Board, LayoutGrid) with labels hidden on a phone. The `FilterBar` `scope` and `view` slot guidance, the FilterBar, ViewToggle and DataList docs, and the skill now say every scope or view switch in a table or list toolbar is a default `Tabs`, never a `ToggleGroup` or line tabs.

- Updated dependencies [[`c6920d0`](https://github.com/vegastack/vegastack-design/commit/c6920d047a16e4d7647fa12ae40c4532885c34a3), [`e706cd9`](https://github.com/vegastack/vegastack-design/commit/e706cd97beb94bea37c1ea0cd709de4ebf8659ae), [`78d1263`](https://github.com/vegastack/vegastack-design/commit/78d1263220b9c48315269b7f97811e7106d986af)]:
  - @vegastack/design@0.7.32

## 0.23.22

### Patch Changes

- [#295](https://github.com/vegastack/vegastack-design/pull/295) [`f2d4304`](https://github.com/vegastack/vegastack-design/commit/f2d430440e8e854e3cdbc547c97ac3bf7525f52e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `EditableCell` keyboard focus shows only the system focus tint (FOC-13), the same as hover: no focus ring or outline. The 0.7.30 changelog entry now describes the shared box correctly (the text sizes the box and the field is laid over it).

- [#292](https://github.com/vegastack/vegastack-design/pull/292) [`fae1529`](https://github.com/vegastack/vegastack-design/commit/fae15291746a7f1fa205b6d67085ec548b10b9e2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 SettingsSection takes `actions`, right-aligned on the title's row. Row ⋯ menus (RowActionsMenu) are at least 192px and as wide as their longest item, so labels never wrap, and a disabled item's `disabledReason` is a tooltip on the item (still its accessible description) instead of a wrapped second line.

- Updated dependencies [[`f2d4304`](https://github.com/vegastack/vegastack-design/commit/f2d430440e8e854e3cdbc547c97ac3bf7525f52e), [`fae1529`](https://github.com/vegastack/vegastack-design/commit/fae15291746a7f1fa205b6d67085ec548b10b9e2)]:
  - @vegastack/design@0.7.31

## 0.23.21

### Patch Changes

- [#283](https://github.com/vegastack/vegastack-design/pull/283) [`50f37dd`](https://github.com/vegastack/vegastack-design/commit/50f37ddfb0a460193ed708abdabd6b81fd21a2f7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Inline edit rework. `EditableCell`'s edit mode now looks like its view: no border, ring or background, and the field inherits font, size, weight, line height, tracking and colour, so only the caret and the selection show it is editing. The display and the field share one box (the text sizes the box and the field is laid over it), so the field grows with its content, wraps when the value wraps and nothing shifts entering or leaving edit. New props: `onSave` (the promise API; `onCommit` still works), `variant` (`inline` · `cell` fills a table cell and lets clicks beside the text reach the row link · `heading` keeps the title's size and weight and wraps), `multiline` (⌘/Ctrl+Enter saves), `required` + `requiredMessage`, `onNavigate` (Enter or Tab saves and moves on), `tooltip` and `saveErrorToast`. Saves are optimistic, the trailing spinner shows only after 300ms, and a failure rolls back, is announced and raises a toast with Retry. Read mode is a button labelled `Edit {label}`; F2 starts editing. `useInlineEdit` gains `multiline` and ignores keys during IME composition.

- Updated dependencies [[`50f37dd`](https://github.com/vegastack/vegastack-design/commit/50f37ddfb0a460193ed708abdabd6b81fd21a2f7)]:
  - @vegastack/design@0.7.30

## 0.23.20

### Patch Changes

- [#287](https://github.com/vegastack/vegastack-design/pull/287) [`1ccbcee`](https://github.com/vegastack/vegastack-design/commit/1ccbcee028dc6351861892d37d445b81970b64f8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 AvatarStack: truly stacked 24px avatars (overlapping, background ring, "+N") as one button that lists everyone, with a hover preview per avatar; PersonCard never truncates. RecordChip: `placeholder={null}` shows the icon alone, and the chevron sits as far from the divider as the ↗ does. Clear and remove × controls (DatePicker, SearchableSelect, FilterBar, Chip, SearchInput, AnnouncementBanner, RecordAsideAction) no longer move when pressed: the absolutely centred ones used `-translate-y-1/2`, which Button's press nudge replaced.

- Updated dependencies [[`1ccbcee`](https://github.com/vegastack/vegastack-design/commit/1ccbcee028dc6351861892d37d445b81970b64f8)]:
  - @vegastack/design@0.7.29

## 0.23.19

### Patch Changes

- [#277](https://github.com/vegastack/vegastack-design/pull/277) [`e2ef1fc`](https://github.com/vegastack/vegastack-design/commit/e2ef1fc45aab188dfdc7d658f7fc12823cc44a41) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 PersonHoverCard: `AvatarStack` (stacked avatars, max 5, the rest behind "+N" as rows), `PersonHoverCard` (hover, focus or tap: a compact 240px card, a 32px avatar with the name and muted email stacked beside it), `PersonCard` and `PersonAvatar`; people without an account show initials and the name. Card gains `variant="outline"` (a border, no fill; API-30). RecordAside cards are outline, the inline PropertyList has a fixed 112px label column with values left-aligned, and the rail has layout-matching skeletons. Stat gains `StatSkeleton`.

- [#277](https://github.com/vegastack/vegastack-design/pull/277) [`e2ef1fc`](https://github.com/vegastack/vegastack-design/commit/e2ef1fc45aab188dfdc7d658f7fc12823cc44a41) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 RecordAside: the record rail's cards — `RecordAsideCard`, `RecordAsideSection` (title, count, a tooltip icon action), full-width `ActionList` rows on Item (edge to edge, hover tint, no underline) with a one-line `ActionListEmpty`, and `PropertyPerson`, `PropertyPeople` (+N) and `PropertyClamp` (Show more). PropertyList gains `variant="inline"`, `PropertyEmpty` and `PropertySection`. People icons are the round lucide set (UserRound, UsersRound, CircleUserRound).

- Updated dependencies [[`e2ef1fc`](https://github.com/vegastack/vegastack-design/commit/e2ef1fc45aab188dfdc7d658f7fc12823cc44a41), [`e2ef1fc`](https://github.com/vegastack/vegastack-design/commit/e2ef1fc45aab188dfdc7d658f7fc12823cc44a41), [`2c9582f`](https://github.com/vegastack/vegastack-design/commit/2c9582f887c14a0d389346e13002f76cadaa3b80), [`c6ea931`](https://github.com/vegastack/vegastack-design/commit/c6ea931d7dd81bceacc0cb0bea1c9898e26fb69f)]:
  - @vegastack/design@0.7.28

## 0.23.18

### Patch Changes

- Updated dependencies [[`cccb347`](https://github.com/vegastack/vegastack-design/commit/cccb347a2f7394bd35956d0557f9b57f0b042a15)]:
  - @vegastack/design@0.7.27

## 0.23.17

### Patch Changes

- [#268](https://github.com/vegastack/vegastack-design/pull/268) [`3f83fa2`](https://github.com/vegastack/vegastack-design/commit/3f83fa2923080d8c21bcb9e73df29797d45a3446) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Board redesign and the new `BoardCard`. `Board` lanes now fill the viewport below the board (`height="fill"`, cards scroll inside each 320px lane, the page never scrolls), with sticky headers, a ⋯ menu that collapses a lane to a slim strip (`collapsible`, `collapsedColumns`, `onCollapsedChange`, `getColumnActions`), "+ Add" at each lane's foot (`onAdd`, `addLabel`, per-lane `addable`), dashed "Nothing here" / "Drop here" empty zones, per-lane skeletons and load-on-scroll paging with `LoadMore` as the fallback, a hidden-scrollbar board with edge fades, and one lane at a time with a lane strip on a phone. Dragging is live (`usePointerDrag` in `use-drag-reorder`): the card lifts with a shadow and tilt, other cards make room and it settles; touch picks up on a 250ms long-press; lanes and the board auto-scroll; the keyboard picks up with Space, moves with the arrows, drops with Space and cancels with Escape. Moves are optimistic and a rejected `onMove` snaps back with a toast (`moveErrorToast`); `readOnly` turns moves off. New `BoardCard`: a round done tick, a two-line title, a context line, due and priority chips and the assignee's avatar. `DataList`'s board view renders `BoardCard`s (`boardCard`) and passes `onAddToSection`, `addLabel`, `collapsedSections`, `onCollapsedSectionsChange` and `boardHeight` through, with section `defaultCollapsed`, `droppable`, `lockedReason` and `addable`. `RowAction` items take `items` for a submenu. The `list-page-01` and `board-01` blocks now use a `FilterBar` toolbar over `DataList` views.

- Updated dependencies [[`3f83fa2`](https://github.com/vegastack/vegastack-design/commit/3f83fa2923080d8c21bcb9e73df29797d45a3446)]:
  - @vegastack/design@0.7.26

## 0.23.16

### Patch Changes

- [#274](https://github.com/vegastack/vegastack-design/pull/274) [`8d8eb5b`](https://github.com/vegastack/vegastack-design/commit/8d8eb5b64b70fd8cd90cbb3cec37c33570d530a0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 StatusIcon and PriorityIcon keep their semantic colour on hover, focus and highlight inside dropdown, context-menu, menubar, select, combobox, command, sidebar, navigation-menu, toggle, button and item rows: both icons carry `data-icon-tone`, and the rows' muted-icon default and state recolours skip it. Add `data-icon-tone` to any other semantic-coloured icon to get the same behaviour.

- Updated dependencies [[`8d8eb5b`](https://github.com/vegastack/vegastack-design/commit/8d8eb5b64b70fd8cd90cbb3cec37c33570d530a0)]:
  - @vegastack/design@0.7.25

## 0.23.15

### Patch Changes

- [#273](https://github.com/vegastack/vegastack-design/pull/273) [`12ba8d9`](https://github.com/vegastack/vegastack-design/commit/12ba8d9373c59dd01c08065617f0cd0500e6c150) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 RecordChip: the picker and the ↗ link now sit inside one shared `p-0.5` inset, both 24px tall and rounded-full, so their hover and open backgrounds keep the same gap from the pill's border on every side (the pill grows from 28px to 30px). The shell is exported as `SplitChip` with `SplitChipButton`, `SplitChipSeparator` and `splitChipIconActionClassName` for any main-action-plus-icon-action pill; documented under Record Chip.

- [#272](https://github.com/vegastack/vegastack-design/pull/272) [`6ae4f3a`](https://github.com/vegastack/vegastack-design/commit/6ae4f3a758f6594b0eec7b4cb9fa4ff1ada5a128) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 RecordLayout: a record page's main column beside a sticky 320px right rail of cards (from `lg` up, scrolling on its own), with `RecordDetailsSheet` — a ghost ⓘ button that opens the details in a Sheet from the right — in its place on small screens.

- Updated dependencies [[`12ba8d9`](https://github.com/vegastack/vegastack-design/commit/12ba8d9373c59dd01c08065617f0cd0500e6c150), [`6ae4f3a`](https://github.com/vegastack/vegastack-design/commit/6ae4f3a758f6594b0eec7b4cb9fa4ff1ada5a128)]:
  - @vegastack/design@0.7.24

## 0.23.14

### Patch Changes

- [#270](https://github.com/vegastack/vegastack-design/pull/270) [`49ce48f`](https://github.com/vegastack/vegastack-design/commit/49ce48fa6a1d92bf8d10d0327ecce67a132c1bc7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 FieldDescription `variant="footnote"`: a centred 12px muted line with a small gap above, the documented footer style for login-01 and the sign-up, forgot password and set password variants.

- Updated dependencies [[`49ce48f`](https://github.com/vegastack/vegastack-design/commit/49ce48fa6a1d92bf8d10d0327ecce67a132c1bc7)]:
  - @vegastack/design@0.7.23

## 0.23.13

### Patch Changes

- [#265](https://github.com/vegastack/vegastack-design/pull/265) [`e42fe8c`](https://github.com/vegastack/vegastack-design/commit/e42fe8c5b956fb46fd3cbe36da5070de2405a667) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Inbox: infinite scroll — `onLoadMore` / `hasMore` / `loadingMore` (and `loadMoreError`, `endLabel`) page through an IntersectionObserver sentinel, show three skeleton rows while a page loads (no spinner), a ghost "Try again" after a failure and "You’re all caught up" at the end (15 rows a page). Day-group labels drop their dividers and stick within the scroll area with 16px above (not on the first group) and 6px below; rows keep a 1px divider between them only. Titles are regular weight — foreground when unread, muted once read — with the actor and record in medium. The row ⋯ menu sizes to its content (224–320px). notifications-01 uses the new API in place of LoadMore, names its row item "Mute this type" (tooltip "Stop notifications like this") and demonstrates the loading, error and end states.

- [#264](https://github.com/vegastack/vegastack-design/pull/264) [`248dd90`](https://github.com/vegastack/vegastack-design/commit/248dd90189ced5f313c316460ee377c16fe68b2e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 StatusIcon gains `cancelled` (CircleX, muted) and a static `progress` (CircleDashed; `animated` keeps the spinning Loader), `blocked` becomes CircleSlash in the warning ink and `done` a filled CircleCheck; new `PriorityIcon` (urgent / high / medium / low / none flags in semantic colours); docs recipes for a Status menu and Priority menu (DropdownMenu + icons + shortcuts O/P/B/D/C and 1/2/3/4/0, Alt-click for quick Done) and icons leading Select/Combobox options.

- Updated dependencies [[`e42fe8c`](https://github.com/vegastack/vegastack-design/commit/e42fe8c5b956fb46fd3cbe36da5070de2405a667), [`248dd90`](https://github.com/vegastack/vegastack-design/commit/248dd90189ced5f313c316460ee377c16fe68b2e)]:
  - @vegastack/design@0.7.22

## 0.23.12

### Patch Changes

- [#262](https://github.com/vegastack/vegastack-design/pull/262) [`adce170`](https://github.com/vegastack/vegastack-design/commit/adce17090e8d8025c60e2051bf8fae7beb737821) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 SearchableSelect (and so FilterBarFacet): a remote search that is `loading` with no rows yet shows five Skeleton rows the height of real options (two lines with `itemToSecondaryLabel`) instead of a blank panel; with rows already shown they stay and a small spinner marks the fetch.

- Updated dependencies [[`adce170`](https://github.com/vegastack/vegastack-design/commit/adce17090e8d8025c60e2051bf8fae7beb737821)]:
  - @vegastack/design@0.7.21

## 0.23.11

### Patch Changes

- [#260](https://github.com/vegastack/vegastack-design/pull/260) [`08196ae`](https://github.com/vegastack/vegastack-design/commit/08196aeb64a1ff8fcfbc85dbfcb99fe812d86d35) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 DataList views: `view` is `"list"`, `"grid"` or `"board"` over the same items, sections, sort, filters, paging, loading, empty and no-results states. The grid renders a MediaCard per row (sections as "Label · n" headings over a 1/2/3-column container grid, `gridSize="lg"` for a 16:9 image, `renderCard` to override); the board renders sections as Board lanes with `onMove(row, from, to)` and a per-section `loading`/`loadMore`/`emptyState`. `onViewChange` mounts the new ViewToggle (Grid | List | Board, labels hidden on a phone) in the FilterBar `view` slot and remembers the view for the session; `views` picks the offered views. Columns take a `thumbnail` (32px Thumbnail with `thumbnailFallback`). New MediaCard (whole-card link, 48px thumbnail, meta, badge, timestamp, ⋯ on hover/focus/touch, `lg` size), Thumbnail (32/48px, cover-fit, fallback) and ViewToggle; RowAction entries can be `{ type: "separator" }` between groups (and an item can take `separatorBefore`), in row, grid-card and board-card menus; the Badge page documents the warning pill.

- Updated dependencies [[`08196ae`](https://github.com/vegastack/vegastack-design/commit/08196aeb64a1ff8fcfbc85dbfcb99fe812d86d35)]:
  - @vegastack/design@0.7.20

## 0.23.10

### Patch Changes

- [#258](https://github.com/vegastack/vegastack-design/pull/258) [`ffbf133`](https://github.com/vegastack/vegastack-design/commit/ffbf1337bff1a8de29b8d977b77b8d2e4c3c935b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Meeting page parts: AudioPlayer gains `variant="floating"` (a centred pill) and a global player — `AudioPlayerProvider`, `GlobalAudioPlayer`, `useGlobalPlayer` and `useGlobalPlayerTime` — that keeps one recording playing across routes with a title link back; Transcript turns show time, a coloured speaker dot and the name above full-width text, `TranscriptSpeakers` adds speaker chips with rename (`onSpeakerRename`), and long transcripts mount progressively (`batchSize`); new `MetaLine`, `RecordChip` and `StatusLine`; new `useTabsSwipe` hook for touch swipe between Tabs, documented with the full-width default variant; review-split-01 shows the speaker chips.

- Updated dependencies [[`ffbf133`](https://github.com/vegastack/vegastack-design/commit/ffbf1337bff1a8de29b8d977b77b8d2e4c3c935b)]:
  - @vegastack/design@0.7.19

## 0.23.9

### Patch Changes

- [#255](https://github.com/vegastack/vegastack-design/pull/255) [`283057d`](https://github.com/vegastack/vegastack-design/commit/283057db0d97a549f5194a46054e6b4830b89f61) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 List toolbars, tables and focus: FilterBar puts search (~320px) left and a Filters (n) toggle, scope Tabs and the view switch right, with compact rounded-md filter chips (tinted when set, a fixed 24px ×, "Status: 2") on a toggled row 12px below that scrolls sideways on a phone (the bottom sheet is gone); new DateRangeFilter with presets; SearchableSelect ticks async options and gains a person option (name plus muted email, both searched); DataList adds sortable columns with an indicator, `compare`/`sortFirst`/`sortMode`, a standard `rowActions` ⋯ column (32px, always last), un-underlined row links, and `noResults`; Empty always renders an icon; TabsList gains `size="sm"`; buttons inside a status Alert hover in the family's own tint; Dialog and Sheet open onto the first field, never the ×; and no focus rings anywhere except Tabs — keyboard focus is a subtle background tint (a border tint on text entry).

- Updated dependencies [[`283057d`](https://github.com/vegastack/vegastack-design/commit/283057db0d97a549f5194a46054e6b4830b89f61)]:
  - @vegastack/design@0.7.18
  - @vegastack/design-tokens@0.7.18

## 0.23.8

### Patch Changes

- [#254](https://github.com/vegastack/vegastack-design/pull/254) [`6353561`](https://github.com/vegastack/vegastack-design/commit/6353561da5b861c1120c7745bd46409cacafd01c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 notifications-01 is rebuilt on the Inbox component to match the Regent app (Mark all read and ⋯, All | Unread chips, day groups, avatar or icon rows with the unread tint, action chips, "You’re all caught up"); command-search-01 uses CommandFilters, the built-in CommandFooter hints and the wide default size; the alert, checkbox (circle preview) and sidebar docs pages describe the current behaviour.

- Updated dependencies [[`6353561`](https://github.com/vegastack/vegastack-design/commit/6353561da5b861c1120c7745bd46409cacafd01c)]:
  - @vegastack/design@0.7.17

## 0.23.7

### Patch Changes

- [#251](https://github.com/vegastack/vegastack-design/pull/251) [`ca2bd35`](https://github.com/vegastack/vegastack-design/commit/ca2bd35aa8c0118c963eb5b4a60382572d518d19) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 InboxItem: unread rows drop the dot for a soft full-bleed tint and a medium title (regular when read); a fixed right column keeps the time on top with the read toggle and ⋯ menu below it on hover or focus.

- Updated dependencies [[`ca2bd35`](https://github.com/vegastack/vegastack-design/commit/ca2bd35aa8c0118c963eb5b4a60382572d518d19)]:
  - @vegastack/design@0.7.16

## 0.23.6

### Patch Changes

- [#244](https://github.com/vegastack/vegastack-design/pull/244) [`164e490`](https://github.com/vegastack/vegastack-design/commit/164e490846805a4529c324837be25a064d7b6523) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Leading icons are muted and follow their row** — menu, select, combobox, command, sidebar, navigation-menu, toggle, ghost/outline button, breadcrumb and item-media icons rest at `text-muted-foreground` and go full colour on hover, focus, highlight, selection, active, open and pressed. Destructive rows keep `text-destructive`.

- Updated dependencies [[`164e490`](https://github.com/vegastack/vegastack-design/commit/164e490846805a4529c324837be25a064d7b6523)]:
  - @vegastack/design@0.7.15

## 0.23.5

### Patch Changes

- [#245](https://github.com/vegastack/vegastack-design/pull/245) [`323e8c8`](https://github.com/vegastack/vegastack-design/commit/323e8c84dc1ebb54f44eef2bd713248e70bb4065) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Dates & times: one Intl-based module (`@/lib/date-time`) — formatRelative, formatDuration, formatDate, formatDateTime, formatDateRange, formatTimeOfDay, formatDueLabel, groupByDay, getTimeZone and the `tz` cookie script — plus `DateTime`, `Duration`, `DueLabel`, `TimeZoneProvider`/`useTimeZone`/`TimeZoneScript` beside `RelativeTime` (new `format` prop). The Relative Time docs page becomes "Dates & times" with a where-to-use table, and the design-system skill says which to pick.

- [#247](https://github.com/vegastack/vegastack-design/pull/247) [`af1194d`](https://github.com/vegastack/vegastack-design/commit/af1194d973e6c82f5beff593da9490ea2ae72526) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Inbox: `Inbox`, `InboxFilters`, `InboxGroup`, `InboxItem` (avatar or muted icon, rich titles, action chips with loading and done states, hover/focus read toggle and menu, grouped counts), `InboxEmpty`, `InboxSkeleton` and `InboxError` for notification panels.

- Updated dependencies [[`323e8c8`](https://github.com/vegastack/vegastack-design/commit/323e8c84dc1ebb54f44eef2bd713248e70bb4065), [`af1194d`](https://github.com/vegastack/vegastack-design/commit/af1194d973e6c82f5beff593da9490ea2ae72526)]:
  - @vegastack/design@0.7.14

## 0.23.4

### Patch Changes

- [#242](https://github.com/vegastack/vegastack-design/pull/242) [`5789ff6`](https://github.com/vegastack/vegastack-design/commit/5789ff6977dcc8d50cde26d39281e7913a6d374e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Sidebar rows breathe and the user menu is one standard** — `SidebarMenu` puts a 2px gap between rows so a hovered row never touches the active one, and `SidebarGroup` sits tighter so groups stack closer. The `app-shell-01` user menu is now the standard account menu: avatar, name and role on the trigger; the same row with the email as the menu header; Profile, Settings, a Theme submenu (Light · Dark · System with icons and a check), Keyboard shortcuts, and Sign out — every item with an icon. See App shell 01.

- Updated dependencies [[`5789ff6`](https://github.com/vegastack/vegastack-design/commit/5789ff6977dcc8d50cde26d39281e7913a6d374e)]:
  - @vegastack/design@0.7.13

## 0.23.3

### Patch Changes

- [#243](https://github.com/vegastack/vegastack-design/pull/243) [`e5a31c1`](https://github.com/vegastack/vegastack-design/commit/e5a31c17c9b2f0aaaca9fcfd145fe821e4701086) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Command palette: `CommandFilters` row for type chips and selects, built-in `Kbd` key hints in `CommandFooter`, animated search icon in `CommandLoading`, the wide 820px palette as `CommandDialog`'s default size, and no blank space below the footer.

- Updated dependencies [[`e5a31c1`](https://github.com/vegastack/vegastack-design/commit/e5a31c17c9b2f0aaaca9fcfd145fe821e4701086)]:
  - @vegastack/design@0.7.12

## 0.23.2

### Patch Changes

- [#240](https://github.com/vegastack/vegastack-design/pull/240) [`a3ddf24`](https://github.com/vegastack/vegastack-design/commit/a3ddf2470802ee9492b5cee5f19fc4d11feb02d1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FilterBar is a two-row table toolbar** — search, `scope`, `view` and `actions` on the first row; facets, "More" and `onClear`'s "Clear" on the second, folding into a "Filters (n)" sheet on a narrow bar. An unset facet reads just its label and a set one is a filled pill with a "Clear Status" ×; `searchPlacement` and `anyLabel` are deprecated and ignored.

- [#239](https://github.com/vegastack/vegastack-design/pull/239) [`f22ce1f`](https://github.com/vegastack/vegastack-design/commit/f22ce1f6ea20f408a9216333ba47195f13de8f87) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Overlay footers are as plain as their headers** — `DialogFooter` and `AlertDialogFooter` drop the muted, top-bordered band and sit in the popup's own padding. `SheetFooter` right-aligns its actions at every width instead of stacking them full width; give a Cancel `data-slot="sheet-cancel"` to seat it at the start edge. Secondary actions use `variant="secondary"`: `AlertDialogCancel`, `DialogFooter showCloseButton`, and `MultiStepForm`'s Back, Skip and Exit now default to it, and the `MultiStepFormActions` row is right-aligned with no divider. See [Sheet](/docs/components/sheet) and [Dialog](/docs/components/dialog).

- Updated dependencies [[`a3ddf24`](https://github.com/vegastack/vegastack-design/commit/a3ddf2470802ee9492b5cee5f19fc4d11feb02d1), [`f22ce1f`](https://github.com/vegastack/vegastack-design/commit/f22ce1f6ea20f408a9216333ba47195f13de8f87)]:
  - @vegastack/design@0.7.11

## 0.23.1

### Patch Changes

- [#235](https://github.com/vegastack/vegastack-design/pull/235) [`c126f9f`](https://github.com/vegastack/vegastack-design/commit/c126f9f577015ba497473e6f0f66a01855368285) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Alert has no focus ring** — an app can move focus to an error `Alert` so screen readers announce it; the alert no longer shows the focus ring, since it is not an interactive control. `SheetContent` takes `showOverlay={false}` to drop the backdrop for a non-modal panel docked beside the page.

- [#236](https://github.com/vegastack/vegastack-design/pull/236) [`499e2dd`](https://github.com/vegastack/vegastack-design/commit/499e2ddb0ecfedb962f2e4aef02d6cb9a233f45e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Checkbox takes `shape="circle"`** — a round check for marking a task or to-do done; `square` stays the default for selection and form fields.

- [#238](https://github.com/vegastack/vegastack-design/pull/238) [`008bea6`](https://github.com/vegastack/vegastack-design/commit/008bea6b4db39564bb49bef1fd9f76d335f54c7c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **No focus ring on programmatic focus targets** — `AppShellContent`'s `<main>` (the skip-link and route-change focus target) no longer draws a focus outline, which showed as a line under the app header after navigation. The same applies to `SheetContent`'s popup, the `MultiStepForm` step heading and section list, and the `Stepper` summary; interactive controls keep their focus rings.

- Updated dependencies [[`c126f9f`](https://github.com/vegastack/vegastack-design/commit/c126f9f577015ba497473e6f0f66a01855368285), [`499e2dd`](https://github.com/vegastack/vegastack-design/commit/499e2ddb0ecfedb962f2e4aef02d6cb9a233f45e), [`008bea6`](https://github.com/vegastack/vegastack-design/commit/008bea6b4db39564bb49bef1fd9f76d335f54c7c)]:
  - @vegastack/design@0.7.10

## 0.23.0

### Minor Changes

- [#233](https://github.com/vegastack/vegastack-design/pull/233) [`ac4341c`](https://github.com/vegastack/vegastack-design/commit/ac4341ca9c80c821cf9e18620e16df0c180f27f2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Last facelift gaps** — `DataList` (and `DataGrid`) reserve the first column and every `mobile: "visible"` column before fitting the rest, so a trailing Status or actions column no longer leaves a narrow table squeezed while an earlier column that should fold stays. `tabsListVariants` and `tabsTriggerVariants` draw horizontal tabs — the list height and the line indicator — whenever the `group/tabs` ancestor is not vertical, so route tabs need no `data-orientation` at all, and a scrolling route list keeps its indicator inside the scroll box. `SearchableSelect`'s in-panel search keeps its own name inside a `Field` instead of taking the Field label, and `searchLabel` is now optional (default "Search"). [docs](https://design.vegastack.com/docs/components/data-list)

### Patch Changes

- Updated dependencies [[`ac4341c`](https://github.com/vegastack/vegastack-design/commit/ac4341ca9c80c821cf9e18620e16df0c180f27f2)]:
  - @vegastack/design@0.7.9

## 0.22.0

### Minor Changes

- [#231](https://github.com/vegastack/vegastack-design/pull/231) [`f15f6da`](https://github.com/vegastack/vegastack-design/commit/f15f6dacf06d6b009aab10182e40e4947f812a63) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Facelift gaps, all opt-in and backward compatible** — `EditableCell` takes `wrap` (a page title wraps instead of truncating) and `flush` (its text lines up with the line below). `DataList` columns take `mergedRender`, so a value folded into the first column on a phone keeps its context ("4 to review", not "4") and `mergedLayout="line"` joins folded values into one compact meta line ("Today · High · Arjun Mehta"), and the list takes `rowProps` for per-row `data-*` attributes, a class and a `highlighted` state that flashes a new row. `AudioPlayer` takes `onSourceExpired`: a media error renews an expired signed URL once and resumes at the same position. `MarkdownView` takes `headingOffset`, moving every heading down that many levels (capped at h6). `tabsListVariants` scrolls a list that carries no `data-orientation` (route tabs), and only a vertical list turns the scroll box off. `Board`'s card `href` now wins over one on the `itemLinkRender` template, as `DataList`'s row link already did (the template's own ref still lands), and a card with a menu reserves end padding so a long title wraps before the ⋯ trigger. The Alert page documents a caller `role` (`role="note"`) as the way to keep a page-load alert out of every live region, and the agent skill shipped in `@vegastack/design` names the new props. [docs](https://design.vegastack.com/docs/components/data-list)

### Patch Changes

- Updated dependencies [[`f15f6da`](https://github.com/vegastack/vegastack-design/commit/f15f6dacf06d6b009aab10182e40e4947f812a63)]:
  - @vegastack/design@0.7.8

## 0.21.2

### Patch Changes

- [#229](https://github.com/vegastack/vegastack-design/pull/229) [`638d754`](https://github.com/vegastack/vegastack-design/commit/638d75416ba35a345ee92bd0971a3a1aa98830a3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `useAsyncSearch` aborts the in-flight request as soon as the query changes, so a slow response for the previous text can no longer fill the list while the new query waits out its debounce.

## 0.21.1

### Patch Changes

- [#227](https://github.com/vegastack/vegastack-design/pull/227) [`c911726`](https://github.com/vegastack/vegastack-design/commit/c911726ca91c368b018c3d8a6e8bf17458a59a8c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A pinned `MultiStepFormActions` row paints the surface it sits on — a card, a dialog, a sheet or a drawer, not always the page — so it no longer shows as a black band in dark mode. The Tabs page gains the DS-62 recipes Regent's list pages use: vertical tabs that turn into a horizontal line list below an `@md` container, and vertical route tabs with counts that become a `NativeSelect` jump in a narrow column. The docs' code blocks keep their copy button clear of a long first line. [docs](https://design.vegastack.com/docs/components/tabs)

## 0.21.0

### Minor Changes

- [#223](https://github.com/vegastack/vegastack-design/pull/223) [`1f8da35`](https://github.com/vegastack/vegastack-design/commit/1f8da357dc34df3e6e496ece21f9816b5de2ed56) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 The board-01 block pages its Backlog and gives each card its own menu (DS-80).

  - **board-01**: the Backlog lane shows its full count and loads the rest with Load more (`loadMore`), and each card has Edit and Archive above Move in its ⋯ menu (`getItemActions`). [docs](https://design.vegastack.com/docs/blocks/board-01)

- [#223](https://github.com/vegastack/vegastack-design/pull/223) [`1f8da35`](https://github.com/vegastack/vegastack-design/commit/1f8da357dc34df3e6e496ece21f9816b5de2ed56) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Three new blocks: a list page, the notification inbox and the search palette.

  - **list-page-01**: search first, a Status `FilterBarFacet`, and Mine | Team and Grid | List switches that never deselect. It shows the same records as a `DataList` with row links and row actions, or as industry-grouped grids of linked tiles, pages both views with Load more, and has three empty tiers: nothing yet, no matches and couldn't load (DS-52). [docs](https://design.vegastack.com/docs/blocks/list-page-01)
  - **notifications-01**: `InboxSheet`. The rail row and the bell carry the unread count in their names. The sheet has All | Unread, Today and Earlier groups of linked rows with the neutral unread dot, "Mark all read" announced once, Load older, and loading, empty, caught-up and error states (DS-56). [docs](https://design.vegastack.com/docs/blocks/notifications-01)
  - **command-search-01**: `CommandSearch` has scope chips (Alt+←/→ from the input), recents, results grouped by type, and aborted stale searches. It has loading, no-results and error states, footer hints from `formatShortcut`, and ⌘↵ / Ctrl+↵ to open in a new tab (DS-57). [docs](https://design.vegastack.com/docs/blocks/command-search-01)

### Patch Changes

- [#225](https://github.com/vegastack/vegastack-design/pull/225) [`5f33be1`](https://github.com/vegastack/vegastack-design/commit/5f33be13532ff52ede7514459194e873031280a6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Fixes from the consolidated review of the facelift design-system work (Regent #136–#140).

  - **Two-line rows** (Command, Select, Combobox and the three menus): the second line is read once, as the row's description, and no longer repeated inside its name. A caller's own `aria-describedby` still wins, and the second line then stays in the name. [docs](https://design.vegastack.com/docs/components/item)
  - **CommandLoading** reads "Searching…" by default. With a `progress` value it stays a labelled `progressbar`, so the value reaches assistive technology. [docs](https://design.vegastack.com/docs/components/command)
  - **LoadMore**: when the last batch arrives the footer keeps the focus its button had, instead of dropping it to the page, and reads its `endLabel` (or "End of list"). It is now a client component.
  - **SortableList and Board**: a row or card action that removes its row moves focus to the row that took its place (its handle, or its menu when the row is locked). SortableList takes the accessor as `getItemActions`, Board's name; `menuItems` is deprecated. Board takes `actionsLabel`, a lane's `loadMore` takes the footer's labels, and a read-only lane keeps a card's own actions (only the Move items go). [docs](https://design.vegastack.com/docs/components/sortable-list)
  - **RowActionsMenu**: a disabled single icon action is described by its `disabledReason`, not only in its tooltip.
  - **FilterBar**: facets have their own seat (`facets`), after the search and before the chips; an "Add filter" option with an `editor` opens it on the new chip; `FilterChip` takes `defaultEditorOpen`. **FilterBarFacet**: the pinned "Selected" group comes first and is taken when the list opens, so toggling a row no longer moves it; the facet is the bar's height (`h-8`); `removeLabel`, `selectedGroupLabel` and `moreGroupLabel` override its strings. [docs](https://design.vegastack.com/docs/components/filter-bar)
  - **FilterBuilder** (`filter-bar-managed`): `fieldPicker="searchable"` (with `fieldPickerProps`) searches the fields, an option value with more than seven options is a search picker and a several-values editor is `SearchableSelect multiple`, and a row error is tied to the field picker whenever the operator takes no value. [docs](https://design.vegastack.com/docs/components/filter-bar-managed)
  - **SearchInput**: a value reset from outside (a host's "Clear filters") drops the typed value's pending `onValueCommitted`.
  - **SearchableSelect**: a server search with no rows yet shows its loading line; `groupOrder` puts named groups first; its fallback name no longer overrides a `<label for>`; it takes `aria-invalid` and `aria-describedby`.
  - **TextEdit**: a disabled Base UI `Field` disables the editor.
  - **RelativeTime**: `formatOptions` with `dateStyle` or `timeStyle` no longer throws for another year's date or with `withTime`.
  - **useAsyncSearch**: Load more waits out a typed query's debounce instead of pairing the new query with the old cursor.
  - **Transcript**: matches after characters whose lower case is longer are highlighted exactly; segments that only add matches keep the reader's position without a new announcement; a press on the scrollbar pauses follow; the loading line is a status.
  - **AudioPlayer**: a rejected lazy `src` or a failed media load shows the player's own error line (`loadErrorLabel`); the loading glyph is `Spinner`. **AttachmentProgress** speaks a clamped percent.
  - **VegaStackProvider**: a custom `toaster={<Toaster limit timeout />}` sets the provider's queue, and a `Toaster` on another manager brings its own provider.
  - **AppShell** takes `keyboardShortcut` (or `false`), forwarded to the sidebar. **SidebarStateScript** takes a `nonce`. The sidebar docs render a collapsible menu row as the `SidebarMenuItem`, show the unavailable item's `TBD` badge and reason, and format the shortcut per platform.
  - **DataList** section rows use the group-label face; **SettingsSection** titles use the heading face; **Board** keeps one stable ref per card.
  - **Blocks**: command-search-01 keeps Enter on its scope chips and Try again, follows only http(s) links, debounces its search, announces a scope change and a settled result count once, and has all ten scopes; the Mod+K shortcuts in command-search-01 and app-shell-01 ignore text fields; list-page-01 searches on the settled query, adds an Industry facet, sets `mobile` on every column, takes `readOnly`, and moves focus to the search after "Clear filters", as board-01 does; both use one control height per row; notifications-01 and list-page-01 take `loading` / `error` (and notifications-01 `loadMore`) instead of `status` / `loadOlder`; review-split-01 keeps its player docked in its column and names its tab count; counts in tabs are muted tabular numbers with a spoken suffix.
  - **Docs**: Stat shows linked tiles; Dropzone's upload queue has per-file fields and a save retry; Pagination describes its `<a>` links; list-page-01 keeps view state in guarded `sessionStorage`.
  - **`vegastack-design doctor`** points retired `text-h1`/`text-h2` at the page and section heading faces.
  - Migration: the `data-slot` values `notification-bell-dot`, `row-action` and `row-actions-trigger` are now `notification-dot`, `row-actions-menu-action` and `row-actions-menu-trigger`. Copied blocks are yours: re-add list-page-01 or notifications-01 to take the prop renames. From 0.19.0 (not in its notes): a mixed checkbox shows a minus, disabled checkboxes and radios dim outside a Field too, and `Card` and `Empty` are client modules.

- [#223](https://github.com/vegastack/vegastack-design/pull/223) [`1f8da35`](https://github.com/vegastack/vegastack-design/commit/1f8da357dc34df3e6e496ece21f9816b5de2ed56) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The multi-step form guide gains a "Full-page flow" example with the step in the route.

  - **MultiStepForm**: the example keeps the step in the route with a controlled `step`, `onStepChange(id, { replace })`, a vertical nav, sticky actions on a phone, and a Review step with Change links and a checklist (DS-55). [docs](https://design.vegastack.com/docs/guides/multi-step-form)

- Updated dependencies [[`4178c7f`](https://github.com/vegastack/vegastack-design/commit/4178c7f1d9390fccf40a8f05519ede8b55d662bd), [`5f33be1`](https://github.com/vegastack/vegastack-design/commit/5f33be13532ff52ede7514459194e873031280a6)]:
  - @vegastack/design@0.7.7

## 0.20.0

### Minor Changes

- [#217](https://github.com/vegastack/vegastack-design/pull/217) [`a109931`](https://github.com/vegastack/vegastack-design/commit/a109931ebf6f124af0e14139c55884999f497585) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 The app-shell-01 and board-01 blocks are modernised as the shell and board references (DS-80).

  - **app-shell-01**: the rail has a workspace menu (a real menu trigger) and a Search row that opens a palette on ⌘K / Ctrl+K, with its hint from `formatShortcut`. It also has an Inbox row whose unread count is part of its name, grouped links with `aria-current="page"`, a collapsible "Coming soon" group, and a user menu with the theme choice. The page is `AppShellPage` › `PageHeader` h1 › linked stat tiles, which replace the hand-rolled stat cards. The docs page shows `SidebarStateScript`.
  - **board-01**: `AppShellPage` › `PageHeader` h1 › a `FilterBar` (search plus an Assignee facet) over `Board`. Lanes are named with their count ("Backlog, 3 tasks"), cards link to their task, and filters that match nothing show "No matches" with "Clear filters". [docs](https://design.vegastack.com/docs/blocks/board-01)
  - Migration: the board's view switch that nothing read and its fixed toolbar widths are gone, and every `href="#"` in both blocks is a real route. A copy you already own is unaffected until you copy the block again.

- [#215](https://github.com/vegastack/vegastack-design/pull/215) [`ce43c9b`](https://github.com/vegastack/vegastack-design/commit/ce43c9beaa008db42c309c6500f85ed3dc02b9fe) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Board** lanes page with `column.loadMore` (the shared LoadMore footer inside the lane's scroll), and cards take their own actions through `getItemActions` — listed first in the card's ⋯ menu above the Move items, which is then named `Actions for {card}`. **SortableList** rows do the same through `menuItems`, on locked rows too.
  [docs](https://design.vegastack.com/docs/components/board) · [docs](https://design.vegastack.com/docs/components/sortable-list)

- [#198](https://github.com/vegastack/vegastack-design/pull/198) [`c087ef9`](https://github.com/vegastack/vegastack-design/commit/c087ef9f785880750917622ec69531d8b959612d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `Combobox` exports `ComboboxStatus`, Base UI's own polite status region for a list that loads asynchronously. Render it as a sibling of `ComboboxList` and change its children ("Searching…", then the result count) rather than mounting it conditionally. It is screen-reader-only by default; `visible` shows the message as a muted row above the list. It carries `data-slot="combobox-status"` (decision API-27).

- [#217](https://github.com/vegastack/vegastack-design/pull/217) [`a109931`](https://github.com/vegastack/vegastack-design/commit/a109931ebf6f124af0e14139c55884999f497585) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Three new blocks: a settings hub, the status pages and a two-pane review page.

  - **settings-02**: the settings landing page. It has one section per area, and each area is a container-query grid of whole-tile links, each named by its title and described by one fact. An area that isn't built yet is a plain "TBD" tile, not a tab stop (DS-53). [docs](https://design.vegastack.com/docs/blocks/settings-02)
  - **status-pages-01**: `NotFoundPage`, `ForbiddenPage` and `ErrorPage`, each usable in the shell or standalone. Each is an `Empty` whose title is the page's `h1` and gives one way out. The error page adds "Try again" and, when there is a digest, the reference with a copy button (DS-60). [docs](https://design.vegastack.com/docs/blocks/status-pages-01)
  - **review-split-01**: `ReviewSplit` puts the summary and action items beside a sticky transcript, with the docked `AudioPlayer` at the end of the column. The block measures its own container: the layout and the switch to tabs change together at 56rem, and each panel mounts once (DS-58). [docs](https://design.vegastack.com/docs/blocks/review-split-01)

- [#213](https://github.com/vegastack/vegastack-design/pull/213) [`a08665c`](https://github.com/vegastack/vegastack-design/commit/a08665c857fd70a05e463c38689e655783a203ad) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **settings-01** is now the reference settings page, and **ToggleGroup** moves with the up and down arrows when vertical.

  - **settings-01**: an `AppShellPage size="narrow"` with a `PageHeader`, full-width controls, an `ActionBar` save bar that appears only once something changed (Discard restores the defaults), and "Delete workspace" confirmed in an `AlertDialog`. [docs](https://design.vegastack.com/docs/blocks/settings-01)
  - **ToggleGroup**: `orientation="vertical"` now reaches the primitive, so the arrow keys follow the column. [docs](https://design.vegastack.com/docs/components/toggle-group)
  - **AppShell**: the docs show a static or cached shell kept collapsed on first paint with `SidebarStateScript` and `useSidebarCookieOpen`, and the preview's counts use `badgeLabel`.

- [#221](https://github.com/vegastack/vegastack-design/pull/221) [`c4c7dff`](https://github.com/vegastack/vegastack-design/commit/c4c7dffbd404903c23b94e503760b5779ee31a2d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FilterBar** gains `FilterBarFacet` — a "Status: Open" facet on SearchableSelect, single or multiple, local or server-searched, pinnable and removable — and chips that edit in place: a filter's `editor` opens from its label and value (`FilterChipTrigger`), Escape returns focus to the chip, and `onEditorOpenChange` reports it. **DataList** rows become real links with `getRowHref` (and `rowLinkRender` for a router link): modifier and middle clicks work anywhere on the row, and `getRowLabel` names each selection checkbox.
  [docs](https://design.vegastack.com/docs/components/filter-bar) · [docs](https://design.vegastack.com/docs/components/data-list)

- [#215](https://github.com/vegastack/vegastack-design/pull/215) [`ce43c9b`](https://github.com/vegastack/vegastack-design/commit/ce43c9beaa008db42c309c6500f85ed3dc02b9fe) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **SearchInput** and **FilterBar** send a settled query. SearchInput gains `onValueCommitted`, which fires after `debounceMs` of quiet (default `TIMINGS.searchDebounceMs`, 300 ms) and at once on Enter and on clear, while `onValueChange` keeps the field instant; FilterBar's `search` passes both through. FilterBar gains `searchPlacement="start"` for search-first lists, its chips now read "Label: value" with the colon the docs always promised, and `children` is gone from its type (it was silently dropped).
  [docs](https://design.vegastack.com/docs/components/search-input) · [docs](https://design.vegastack.com/docs/components/filter-bar)

- [#215](https://github.com/vegastack/vegastack-design/pull/215) [`ce43c9b`](https://github.com/vegastack/vegastack-design/commit/ce43c9beaa008db42c309c6500f85ed3dc02b9fe) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FilterBuilder** edits flat condition rules: `allowGroups={false}`, a `prefix` that names the rule ("Required when"), `labels` for its own words, `conditionError` for a row's own message, and `summary="sentence"` for a read-only sentence. `describeFilter` and `formatRange` print a tree or a range as text, fields take `options` and a `unit`, and five value editors ship with it — `TextValueEditor`, `NumberValueEditor`, `NumberRangeEditor`, `OptionValueEditor`, `OptionsValueEditor` — picked by default from the operator's `valueShape`.
  [docs](https://design.vegastack.com/docs/components/filter-bar-managed)

- [#215](https://github.com/vegastack/vegastack-design/pull/215) [`ce43c9b`](https://github.com/vegastack/vegastack-design/commit/ce43c9beaa008db42c309c6500f85ed3dc02b9fe) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataList** gains collapsible `sections` (with `getRowSection` and `groupState`/`defaultGroupState`/`onGroupStateChange`) and a `rowActionsColumn` helper: one ⋯ menu per row, named `Actions for {row}`, with link actions, destructive ink, disabled actions that stay reachable and read their reason, and a single-icon shortcut. The parts behind them — `SectionRow`, `SectionToggle`, `GroupState`, `RowAction`, `RowActionsMenu`, `RowActionMenuItems` — are exported from `data-table-parts`. **DataGrid**'s group header now uses the same toggle: its count reads in muted tabular numerals without parentheses ("Open 2", heard as "Open, 2 rows").
  [docs](https://design.vegastack.com/docs/components/data-list) · [docs](https://design.vegastack.com/docs/components/data-grid)

- [#212](https://github.com/vegastack/vegastack-design/pull/212) [`f3dbf16`](https://github.com/vegastack/vegastack-design/commit/f3dbf1633f5412664efb42d1bc382ced3b6055d4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 The login-01 block is rebuilt as a real sign-in page to the block rules (DS-79).

  - **login-01**: one `h1` "Sign in" (`CardTitle render={<h1 />}`), Email (`autoComplete="email"`) and Password through `PasswordInput` (`autoComplete="current-password"`), each labelled and described by its `Field`, a `FieldError` per field with focus on the first invalid one, a live destructive `Alert` shown only after a rejected sign-in, and a submit `Button` that loads in place without changing width. [docs](https://design.vegastack.com/docs/blocks/login-01)
  - **LoginForm** takes your `signIn` call; "Forgot password?" and "Sign up" are real links (`forgotPasswordHref`, `signUpHref`). The docs page adds sign-up and forgot-password recipes on the same frame.
  - Migration: the "Login with Google" button and every `href="#"` are gone; a copy you already own is unaffected until you copy the block again.

- [#198](https://github.com/vegastack/vegastack-design/pull/198) [`c087ef9`](https://github.com/vegastack/vegastack-design/commit/c087ef9f785880750917622ec69531d8b959612d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **MultiStepForm** tells a route-driven host whether to push or replace: `onStepChange(id, { replace })` passes `replace: false` for Next, Back and rail jumps, and `true` when the form clamps a step it will not admit or follows the address bar's hash. One-argument handlers keep working. [docs](https://design.vegastack.com/docs/components/multi-step-form)

- [#221](https://github.com/vegastack/vegastack-design/pull/221) [`c4c7dff`](https://github.com/vegastack/vegastack-design/commit/c4c7dffbd404903c23b94e503760b5779ee31a2d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **SearchableSelect** searches on the server and picks several values: `remote` stops local filtering, `onSearchChange`/`loading`/`error`/`onRetry`/`loadMore` take `useAsyncSearch` as-is (with "Searching…" announced through the panel's own status region and the Load more footer under the rows), `leadingItems` stay first and unfiltered, `multiple` makes the value an array (`{a}, {b}` or `{n} selected`), `itemToDescription` and `itemToDisabledReason` add a described second line, `groupBy` adds headings and `renderTriggerValue` rewrites the trigger text.
  [docs](https://design.vegastack.com/docs/components/searchable-select)

- [#215](https://github.com/vegastack/vegastack-design/pull/215) [`ce43c9b`](https://github.com/vegastack/vegastack-design/commit/ce43c9beaa008db42c309c6500f85ed3dc02b9fe) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **useAsyncSearch** — a new hook for server search over a cursor-paged list: the query updates as you type and the request waits for `TIMINGS.searchDebounceMs` (a new 300 ms timing in `@vegastack/design`), a newer request aborts the last and late responses are dropped, `loadMore` pages with the returned cursor, and a failure keeps the loaded items with a retry. Documented in the [components guide](https://design.vegastack.com/docs/guides/components).

### Patch Changes

- [#220](https://github.com/vegastack/vegastack-design/pull/220) [`ad7294f`](https://github.com/vegastack/vegastack-design/commit/ad7294f547747dd5d58028c67550bf6902ff0ac1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Board type-checks in apps without `@types/node`: its dev-only lane-name warning declares the `process.env.NODE_ENV` it reads. The sortable-list page quotes `Actions for {label}` as code, and scroll-area documents its props in a table, so the public docs build and export pass again.

- [#217](https://github.com/vegastack/vegastack-design/pull/217) [`a109931`](https://github.com/vegastack/vegastack-design/commit/a109931ebf6f124af0e14139c55884999f497585) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The Stat page gains a "Linked stat tiles" example: each count is a whole-tile link to the list it counts.

  - **Stat**: tiles are `Item variant="outline"` rendered as a link, in a container-query grid. The name reads label first ("Overdue tasks 3"), the value is `tabular-nums` in the regular font, and a `Skeleton` holds each tile's box while loading (DS-59). [docs](https://design.vegastack.com/docs/components/stat)
  - **Empty**: the docs example's "404 - Not Found" now reads "Page not found". [docs](https://design.vegastack.com/docs/components/empty)

- Updated dependencies [[`1786767`](https://github.com/vegastack/vegastack-design/commit/1786767749742f6b72e1267675c8cf14323e638d), [`ce43c9b`](https://github.com/vegastack/vegastack-design/commit/ce43c9beaa008db42c309c6500f85ed3dc02b9fe)]:
  - @vegastack/design@0.7.6

## 0.19.0

### Minor Changes

- [#203](https://github.com/vegastack/vegastack-design/pull/203) [`d5e9404`](https://github.com/vegastack/vegastack-design/commit/d5e9404d754449c94fcc4d72bd0cd4f38ba60039) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `Attachment` now covers file and media tiles on any surface, not only chat. `AttachmentGroup` takes `layout="grid"` to wrap tiles into equal columns (the scrolling row stays the default), a new `AttachmentProgress` part shows a determinate upload bar built on `Progress` that announces its percentage, and `muted` dims the media of a file no longer in use. Image media now styles a nested `<img>`, so the system `Image` and its fallback fill the slot. The item now depends on `@vegastack/progress` (decision API-28).

- [#208](https://github.com/vegastack/vegastack-design/pull/208) [`10f8d06`](https://github.com/vegastack/vegastack-design/commit/10f8d06129151232c554e448278847198dad4132) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AudioPlayer** docks, closes, loads its source lazily and seeks from outside. `docked` pins it to the bottom of its scroll column (sticky, bordered, on the popover surface, clear of the bottom safe area) as a `region` named by `label`. `open` and `onOpenChange` hide it with a close button (`closeLabel`, "Close player") that pauses, reports `false` and returns focus to the control that opened it; a hidden player stays mounted and `inert`, and Escape does not close it. `src` also takes a function, resolved once on the first play. `loading` shows and announces "Loading audio…" (`loadingLabel`) once, and `error` renders an alert with "Try again" (`retryLabel`, `onRetry`). `actionsRef` exposes `seek(seconds, { play })`, `play()` and `pause()`; a seek before the metadata loads is applied when it does. `ref` is still the root element.
  [docs](https://design.vegastack.com/docs/components/audio-player)

- [#208](https://github.com/vegastack/vegastack-design/pull/208) [`10f8d06`](https://github.com/vegastack/vegastack-design/commit/10f8d06129151232c554e448278847198dad4132) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **NotificationBell** exports `NotificationDot`, the one unread dot for rows, inbox items and nav items (`intent` `default` or `destructive`, decorative), and its dot mode now draws it: **the dot's default intent changes from destructive to primary**, and its `data-slot` is `notification-bell-dot` (the count pill keeps `notification-bell-badge`). A new `countLabel` words the count in the accessible name ("Notifications, 3 unread" by default). **usePlatform** now exports `formatShortcutKey` and `formatShortcut`, which turn `"mod"` into ⌘ on macOS and Ctrl elsewhere; **ShortcutOverlay** uses them and renders the same key labels as before.
  [docs](https://design.vegastack.com/docs/components/shortcut-overlay)

- [#199](https://github.com/vegastack/vegastack-design/pull/199) [`88b7a1e`](https://github.com/vegastack/vegastack-design/commit/88b7a1e909c86d0de8042a891a6cfcfaedca03ee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Board lanes show their total as a muted count, lanes and cards have names, and cards can be links. The lane count is now muted `tabular-nums` text instead of a `Badge`, and it shows `count` (the lane's total) when the lane has loaded only some of its cards. [docs](https://design.vegastack.com/docs/components/board)

  - Names: a lane takes a plain-text `label` (required when its `title` is not a string; development warns without one), and `getItemLabel` names each card. Each lane is a region named "Open, 14 tasks" (`countLabel` supplies the noun, default "cards"), the Move menu says "Move to In progress", each card's menu control is "Move Write spec", and move announcements name the card and the lane instead of a column id.
  - Lane states: `loading` shows skeleton cards and marks the lane `aria-busy`; `emptyState` replaces the default "No cards" drop target; `defaultCollapsed` starts a lane collapsed (`collapsed` stays as its alias). "Drag a card here" shows only where a pointer drag can start.
  - Cards as links: `getItemHref` renders a card as a real link (`itemLinkRender` swaps in your router's link). Clicks and modifier clicks are the browser's own, Enter follows the link, and Space still lifts the card into move mode. Card content no longer adds a second tab stop through `TruncatedText`.

- [#196](https://github.com/vegastack/vegastack-design/pull/196) [`d7e9562`](https://github.com/vegastack/vegastack-design/commit/d7e95629a18315a85150a5861dcd15a6dc2ac62f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataList** and **DataGrid** page keyset lists with the shared LoadMore footer. DataList gains `loadMore` (the footer sits above `footer`, the loaded rows stay while the next batch loads, and the table reports `aria-rowcount="-1"` while more rows exist). DataGrid's footer is now LoadMore too: an outline button instead of a ghost one, Try again after `loadMore.error`, and no "All rows loaded" caption unless you pass `loadMore.endLabel`. `DataGridLoadMore` is a deprecated alias of `LoadMoreState`.
  [docs](https://design.vegastack.com/docs/components/data-list) · [docs](https://design.vegastack.com/docs/components/data-grid)

- [#205](https://github.com/vegastack/vegastack-design/pull/205) [`70ff12f`](https://github.com/vegastack/vegastack-design/commit/70ff12f8955f0f7783f5f44b5274a2992194835a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Page chrome and pickers gain the props the facelift pages need: a framework back link and a page container, zone-correct relative dates, one inline picker tier, Field-wired chips and pickers, and one toast queue.

  - **PageHeader**: `backRender` takes your router's link element for the back affordance, `titleLines` clamps or frees the title (`"none"` wraps), `meta` is a `<div>` row that can hold controls, and the title renders the page-heading face `font-heading text-2xl font-semibold`. [docs](https://design.vegastack.com/docs/components/page-header)
  - **AppShellPage** (new part): the one page container — page gutters, a `gap-6` rhythm and a `size` measure of `narrow` (768px), `default` (1280px) or `full`; `AppShellSkeleton` uses the same gutters.
  - **RelativeTime**: `timeZone` decides the calendar day in the label, the server render and the tooltip; `capitalize`, `formatOptions` and `withTime` shape the day label; a label with no tooltip is plain inline text. [docs](https://design.vegastack.com/docs/components/relative-time)
  - **SearchableSelect** and **DatePicker**: `size="sm"` and `variant="ghost"` form one inline tier with `Select`; clearing returns focus to the trigger. SearchableSelect is named by its `FieldLabel` inside a `Field` and takes `name`, `required` and `contentClassName`; DatePicker takes `clearable`, `clearLabel` and `renderValue`. [docs](https://design.vegastack.com/docs/components/searchable-select)
  - **ChipInput**: inside a `Field` the label, description and error reach the input; `name` posts every chip, and `max`/`maxLabel` cap the entries. [docs](https://design.vegastack.com/docs/components/chip-input)
  - **EditableCell**: `renderValue` shows a label for an id in display mode. [docs](https://design.vegastack.com/docs/components/editable-cell)
  - **MultiStepForm**: `MultiStepFormActions sticky` (or `"narrow"`) keeps the action row in view on a long step and reports `data-stuck`. [docs](https://design.vegastack.com/docs/components/multi-step-form)
  - **FilterBuilder**: `maxDepth={1}` shows no group control, operators declare a `valueShape` and a shape change clears the value, "Value required" waits for a touch or a submit, and the cap copy is singular for one. [docs](https://design.vegastack.com/docs/components/filter-bar-managed)
  - **Toast** and **VegaStackProvider**: the provider carries the module `toast` manager and a `Toaster` below it reuses that provider, so `toast()` and `useToastManager()` feed one queue with one viewport (OVL-17). [docs](https://design.vegastack.com/docs/components/toast)
  - **AnimatedNumber**: the default face is the regular font with tabular digits, not mono.
  - Migration: a test pinning `font-mono` on AnimatedNumber, the PageHeader title classes, a "Value required" message on an untouched FilterBuilder row, or a 24px box around a RelativeTime with `title={false}` sees the new output.

- [#211](https://github.com/vegastack/vegastack-design/pull/211) [`4b9f0d0`](https://github.com/vegastack/vegastack-design/commit/4b9f0d05d29454ace2b099cf613cef0ab7e89e2b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Tables and pagers read and tab the way they should: headers in the sans face, no tab stop per timestamp, pagination links that are links, and pager controls that are buttons.

  - **DataList** and **DataGrid**: a `mono` column's header is in the sans face — `mono` styles body cells only, for codes and IDs (DS-01) — and clipped text or a `RelativeTime` in a cell is no longer a tab stop (DS-68). `headerCellClass` is exported from the shared table parts. [docs](https://design.vegastack.com/docs/components/data-list)
  - **Pagination**: `PaginationLink` is a real `<a>` wearing the button recipe, so it keeps the link role (A11Y-23); the landmark is named "Pagination" (`label`) and the ellipsis copy is `morePagesLabel` (VOI-1). [docs](https://design.vegastack.com/docs/components/pagination)
  - **DataListPager**: page controls are buttons with `aria-current="page"` on the current page; `onPageSizeChange` is optional, and without it there is no rows-per-page chooser (DS-27, DS-71). [docs](https://design.vegastack.com/docs/components/data-list-pager)
  - **TruncatedText**: `IconText`'s label slot is `icon-text-label`, and `TableCellText mono` is `text-sm`. [docs](https://design.vegastack.com/docs/components/truncated-text)
  - **useDragReorder** (and **SortableList**, **Board**): a handle that mounts after its row still owns the pointer drag (DS-70). [docs](https://design.vegastack.com/docs/components/sortable-list)
  - Migration: a test that asserts `role="button"` on a pagination link, `font-mono` on a mono column's header, a timestamp in a table as a tab stop, `text-xs` on `TableCellText mono`, or the `icon-text-sm font-medium` slot now sees the new output; a DataListPager page control is a `<button>`, not an `<a>`.

- [#207](https://github.com/vegastack/vegastack-design/pull/207) [`1ae9f5b`](https://github.com/vegastack/vegastack-design/commit/1ae9f5b8b3bdead93c0700e862097290168c932c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Sixteen upstream-backed components gain the facelift fixes: counts and current page read correctly in the sidebar, two-line rows link their description, overlays get sizes and scrolling bodies, and built-in copy is sentence case.

  - **Sidebar**: `SidebarMenuButton` takes `badge`/`badgeLabel`, so the count is part of the item's name and the visual badge is `aria-hidden`. An active link carries `aria-current="page"`. The trigger reads "Toggle sidebar" (`triggerLabel`). Mod+B ignores text fields and takes `keyboardShortcut` (`false` turns it off). Skeleton widths are deterministic. `SidebarStateScript` and `useSidebarCookieOpen` keep a collapsed sidebar collapsed on a static shell's first paint, and a controlled provider writes no cookie.
  - **Item**: a link or button row inside `ItemGroup` keeps its own role, and a `listitem` wrapper takes the list role. New `ItemGroupLabel` names the group. [docs](https://design.vegastack.com/docs/components/item)
  - **Command**: `CommandDialog` takes `size`; new `CommandLoading` and `CommandFooter`; two-line results; `resultsLabel`. Default copy is "Command palette" and "Search for a command…". [docs](https://design.vegastack.com/docs/components/command)
  - **Select**, **Combobox**, **DropdownMenu**, **ContextMenu** and **Menubar**: a two-line row (`ItemTitle` + `ItemDescription`) reads its second line as the row's description, which is where a disabled row gives its reason. [docs](https://design.vegastack.com/docs/components/dropdown-menu)
  - **Checkbox**: the mixed state shows a minus. **Checkbox** and **RadioGroup** dim when disabled outside a `Field` too. [docs](https://design.vegastack.com/docs/components/checkbox)
  - **Tabs**: `orientation="vertical"` now reaches the primitive, so arrow keys and `aria-orientation` follow it. A line tab list scrolls inside itself. `tabsTriggerVariants` is exported for route tabs. [docs](https://design.vegastack.com/docs/components/tabs)
  - **Sheet** and **Dialog**: side sheets take `size` (`sm`, `default`, `lg`, `xl`). New `SheetBody` and `DialogBody` scroll between a fixed header and footer, new `SheetAction` sits beside the close button, and `closeLabel` renames the close control. [docs](https://design.vegastack.com/docs/components/sheet)
  - **CardTitle** and **EmptyTitle** take `render`, so a title can be a real heading. [docs](https://design.vegastack.com/docs/components/card)
  - **Alert**: the role is `status` unless `live` is set on a destructive or warning alert. Pass `live` for an alert that appears after a user action. `AlertAction` now takes its own column beside the text and drops below it on a narrow alert, so a long label never overlaps the title. [docs](https://design.vegastack.com/docs/components/alert)
  - **ToggleGroup**: takes `deselectable={false}` to always keep one item pressed, and `wrap`. [docs](https://design.vegastack.com/docs/components/toggle-group)
  - **Badge**: exports `BadgeVariant`. [docs](https://design.vegastack.com/docs/components/badge)
  - **ScrollArea**: `aria-label` names the scrolling viewport, which becomes a region, and `viewportRef` reaches it. [docs](https://design.vegastack.com/docs/components/scroll-area)
  - Migration: the default copy changed ("Toggle sidebar", "Command palette"). Link rows in an `ItemGroup` gain a wrapper `div`. An Alert that was assertive at load is now `status`.

- [#196](https://github.com/vegastack/vegastack-design/pull/196) [`d7e9562`](https://github.com/vegastack/vegastack-design/commit/d7e95629a18315a85150a5861dcd15a6dc2ac62f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **LoadMore** — the one "Load more" footer for keyset lists: an outline button that keeps its width and focus while the next batch loads, an error line with Try again, and an optional `endLabel` once the list has ended. `LoadMoreState` (`hasMore`, `onLoadMore`, `loading`, `error`) is the shape lists, board lanes and data hooks pass around.
  [docs](https://design.vegastack.com/docs/components/load-more)

- [#201](https://github.com/vegastack/vegastack-design/pull/201) [`5500590`](https://github.com/vegastack/vegastack-design/commit/550059080d45eb6c11ec94fddc020cdc7a198978) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `sortable-list` keeps a locked row in the list: a row with `disabled: true` now shows a spacer the size of the handle (`data-slot="sortable-list-handle-spacer"`) and KEEPS its row menu with the Move items disabled, where it used to lose both. New props: `lockedReason` (the accessible description of a locked row's disabled Move items), `renderActions` (inline actions before the row menu), `actionsLabel` (the menu trigger's name) and `layout="grid"` (auto-fill image tiles with the handle and actions over the tile's top corners). The row menu trigger is now named "Actions for {label}" by default, where it was "Move {label}". `use-drag-reorder` gains `columns` (a number or `"auto"`, measured from where items wrap) so ↑/↓ in keyboard move mode step a whole row when a horizontal axis wraps into a grid, and `drag-item` draws the left and right drop-edge hairlines a horizontal axis reports. The component roster in the shipped `vegastack-design-system` skill describes the new surface.

- [#206](https://github.com/vegastack/vegastack-design/pull/206) [`6fda658`](https://github.com/vegastack/vegastack-design/commit/6fda65834d36d03ae3008fece8f08c83c746117e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **TextEdit** edits Markdown: `format="markdown"` makes `value`, `onValueChange` and `onSubmit` carry Markdown instead of HTML (through Tiptap's own `@tiptap/markdown`, a new dependency of the item), and loading a document never fires `onValueChange`. New `readOnly` (no toolbar, `aria-readonly`) and `disabled` (no toolbar, dimmed, `aria-disabled`) props; `editable` is deprecated — `editable={false}` means `readOnly`.
  [docs](https://design.vegastack.com/docs/components/text-edit)

- [#200](https://github.com/vegastack/vegastack-design/pull/200) [`b38e9a7`](https://github.com/vegastack/vegastack-design/commit/b38e9a7f4044afa687091e3a32e8c62a824d1966) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Transcript is a new component for the text of a recording: timestamped, speaker-labelled lines on MessageScroller's engine.

  - The line playing at `currentTime` gets `aria-current="true"` and stays centred while following. Scrolling the list pauses following, and "Back to current line" brings it back.
  - Each timestamp is a "Play from 0:15" button that calls `onSeek`. Without `onSeek`, timestamps are plain text.
  - `TranscriptSearch` highlights matches with `<mark>`. Enter and Shift+Enter move between them, and each move announces "2 of 5" or "No matches".
  - `loading` and `emptyState` cover the states before there is any text.
  - Add it with `shadcn add @vegastack/transcript`.

### Patch Changes

- [#203](https://github.com/vegastack/vegastack-design/pull/203) [`d5e9404`](https://github.com/vegastack/vegastack-design/commit/d5e9404d754449c94fcc4d72bd0cd4f38ba60039) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The Dropzone page gains an "Upload queue" example: accepted files upload through a host-owned `uploadFile(file, { onProgress, signal })` call and render as `Attachment` tiles in an `AttachmentGroup layout="grid"`, each with `AttachmentProgress`, cancel, retry and discard, while refused files join the queue as error tiles that say why.

- [#210](https://github.com/vegastack/vegastack-design/pull/210) [`a6362db`](https://github.com/vegastack/vegastack-design/commit/a6362db8e320a9792cfbafa4d39219ff1b317201) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Inside a `Field`, a **Combobox**'s "Show suggestions" toggle keeps its own name instead of taking the Field's label, so the input is the one element the Field names.

  - Since 0.18.0 the toggle answered to the field's name too: a screen reader heard a second button with the label, and a `getByLabel` query found two elements. [docs](https://design.vegastack.com/docs/components/combobox)
  - The geometry lane gets back the Select width and ButtonGroup checks and the `textEditInsideField` dynamic-DOM selector that a later merge dropped.

- [#205](https://github.com/vegastack/vegastack-design/pull/205) [`70ff12f`](https://github.com/vegastack/vegastack-design/commit/70ff12f8955f0f7783f5f44b5274a2992194835a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Inside a `Field`, a **RadioGroup** is the control the Field names and each radio item keeps its own name, instead of every item answering to the Field's label.

  - An item in a `Field` of its own (the per-item pattern) still takes that Field's label. [docs](https://design.vegastack.com/docs/components/radio-group)

- Updated dependencies [[`10f8d06`](https://github.com/vegastack/vegastack-design/commit/10f8d06129151232c554e448278847198dad4132), [`10f8d06`](https://github.com/vegastack/vegastack-design/commit/10f8d06129151232c554e448278847198dad4132), [`88b7a1e`](https://github.com/vegastack/vegastack-design/commit/88b7a1e909c86d0de8042a891a6cfcfaedca03ee), [`d7e9562`](https://github.com/vegastack/vegastack-design/commit/d7e95629a18315a85150a5861dcd15a6dc2ac62f), [`5500590`](https://github.com/vegastack/vegastack-design/commit/550059080d45eb6c11ec94fddc020cdc7a198978), [`b38e9a7`](https://github.com/vegastack/vegastack-design/commit/b38e9a7f4044afa687091e3a32e8c62a824d1966)]:
  - @vegastack/design@0.7.5

## 0.18.0

### Minor Changes

- [#197](https://github.com/vegastack/vegastack-design/pull/197) [`b5daf25`](https://github.com/vegastack/vegastack-design/commit/b5daf257293874a3010940bfffc6af4e6ba107ab) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Field** now wires the control inside it — label, description, error and invalid state — and a **Select** trigger fills its parent by default, with a new `ghost` inline variant.

  - **Field** renders Base UI's Field underneath (API-26): a control inside a `Field` gets its label, the ids of the `FieldDescription` and `FieldError` that are rendered, and `aria-invalid` from `data-invalid`, with no `id`, `htmlFor` or `aria-*` props. An explicit `id` still wins, and an explicit `aria-describedby` keeps its ids first with the Field's ids after them. `FieldTitle`'s slot is now `field-title`. [docs](https://design.vegastack.com/docs/components/field)
  - **Input**, **Select**, **Combobox**, **NumberField**, **PasswordInput**, **Checkbox**, **RadioGroup**, **Switch** and **Slider** read the Field through Base UI; **Textarea** (now a client component), **InputGroup**, **DatePicker**, **DateRangePicker** and **TextEdit** render their focusable element through Base UI `Field.Control`.
  - **NumberField** puts `aria-describedby`, `aria-labelledby` and `aria-invalid` on its `<input>`, never the group `div`, and an explicit `id` labels it inside a `Field` (DS-67). [docs](https://design.vegastack.com/docs/components/number-field)
  - **Select**: the default trigger is `w-full` instead of `w-fit` (inside a ButtonGroup it still sizes to its content), and `variant="ghost"` is the inline, content-width trigger with no border at rest (API-24). [docs](https://design.vegastack.com/docs/components/select)
  - Migration: a Select trigger that should size to its content outside a ButtonGroup now needs `variant="ghost"` or a width class. A test asserting that a control inside a `Field` has no `aria-describedby` or `aria-invalid` now sees the Field's ids and state; a selector for `[data-slot="field-label"]` no longer matches `FieldTitle`; and a standalone Textarea, DatePicker trigger or TextEdit now carries a generated `id`, as Base UI's Input already did.

## 0.17.1

### Patch Changes

- [#194](https://github.com/vegastack/vegastack-design/pull/194) [`1f11fbc`](https://github.com/vegastack/vegastack-design/commit/1f11fbcfc1ada1a42c98a9f4286b0d2852d7f242) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The docs and the agent skills now state one convention per concern: numbers, page headings, link buttons, theme choice, empty states, view switches, page spacing and the conventions for components we own.

  - Numbers (counts, dates, amounts) are the regular font with `tabular-nums`; `font-mono` is for code and identifiers only. [docs](https://design.vegastack.com/docs/foundations/typography)
  - One page heading: `PageHeader`, `font-heading text-2xl font-semibold`; a section is `font-heading text-base font-medium`.
  - One link-button recipe: `<Link className={buttonVariants({ variant, size })}>`, never `Button render={<Link/>}`. [docs](https://design.vegastack.com/docs/components/button)
  - Theme choice is a Light / Dark / System radio group in the user menu. [docs](https://design.vegastack.com/docs/guides/provider-setup)
  - Two new empty-state tiers, "No matches" and "Couldn't load", plus default copy rules. [docs](https://design.vegastack.com/docs/foundations/empty-states)
  - One view-switch rule: RadioGroup for a form value, ToggleGroup for a view or scope switch, Tabs for page regions, links for URLs.
  - A page-rhythm recipe for gutters and gaps. [docs](https://design.vegastack.com/docs/foundations/spacing)
  - `design.md` gains the conventions for components we own and a component / part / block / example decision tree; the public skill gains "Names hide abilities" and "Which component for X".
  - Registry metadata for button, label, chip, filter-bar-managed, select, command, emoji-picker, chip-input, message-scroller, badge, toggle-group and radio-group now says only what the components do.
  - The shadcn-reset decision register is tracked in git, with true counts (180 rows: 108 shadcn, 72 ours).

- Updated dependencies [[`1f11fbc`](https://github.com/vegastack/vegastack-design/commit/1f11fbcfc1ada1a42c98a9f4286b0d2852d7f242)]:
  - @vegastack/design@0.7.4

## 0.17.0

### Minor Changes

- [#192](https://github.com/vegastack/vegastack-design/pull/192) [`27433fe`](https://github.com/vegastack/vegastack-design/commit/27433fe24ec045ecfc9386d17e439421ab7245ad) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Demo blocks** — the registry no longer serves 28 demo blocks that did not meet the rulebook (27 upstream compositions and our `onboarding-01`), and the `@dnd-kit` drag engine they needed is gone with them.

  - Removed: `dashboard-01`, `login-02`…`login-05`, `signup-01`…`signup-05`, `sidebar-01`…`sidebar-16`, `preview-03` and `onboarding-01`.
  - Kept: `login-01`, `app-shell-01`, `board-01`, `settings-01` and the 68 chart blocks.
  - Where each recipe went: shells and the sidebar variants → `app-shell-01` and the Sidebar page; sign-in → `login-01`; sign-up → compose it from `login-01`'s frame with Field and PasswordInput; the dashboard and `preview-03` showcase → `app-shell-01` plus the Chart and Stat pages; the getting-started checklist → the Item page's Checklist example.
  - `@dnd-kit/*` and `thesvg` leave `@vegastack/ui`; `@atlaskit/pragmatic-drag-and-drop` stays the one drag engine, and `Icon`/`BrandIcon` in `@vegastack/design` keep their own `thesvg`.
  - An installed copy of a removed block is yours and keeps working; `shadcn add` of a removed name now fails.

### Patch Changes

- [#192](https://github.com/vegastack/vegastack-design/pull/192) [`27433fe`](https://github.com/vegastack/vegastack-design/commit/27433fe24ec045ecfc9386d17e439421ab7245ad) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 **Item** — a new Checklist example composes a getting-started checklist from `Progress`, `ItemGroup`, `Item` and `StatusIcon`.
  [docs](https://design.vegastack.com/docs/components/item)
- Updated dependencies [[`27433fe`](https://github.com/vegastack/vegastack-design/commit/27433fe24ec045ecfc9386d17e439421ab7245ad)]:
  - @vegastack/design@0.7.3

## 0.16.1

### Patch Changes

- [#190](https://github.com/vegastack/vegastack-design/pull/190) [`cefa8f5`](https://github.com/vegastack/vegastack-design/commit/cefa8f5b09308df1bc84072f53f305f5f7258c50) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `stepper` and `multi-step-form` keep the current-step marker (`aria-current="step"`, the step count and focus-follow) when the current step fails validation. `StepperStep` gains an optional `current` flag that marks the step current alongside an `error` or `warning` state; `MultiStepForm` sets it, so a refused step now reads as both current and in error.

## 0.16.0

### Minor Changes

- [#188](https://github.com/vegastack/vegastack-design/pull/188) [`ee0cbfd`](https://github.com/vegastack/vegastack-design/commit/ee0cbfd4d70992dc21a5879345b13689543b4f4e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DatePicker / DateRangePicker bind to a `FieldLabel`, and a long EditableCell value truncates with its full text on hover.** Both pickers now accept `id`, `aria-describedby` and `aria-invalid` and forward them to the trigger button, so `<FieldLabel htmlFor>` names the picker (clicking the label opens it) and a `FieldDescription`/`FieldError` and the invalid border work as they do for `Input`. `EditableCell`'s display stays on one line and ellipsizes to its container — a long page title at 390px no longer overflows — and when the value is actually clipped the display carries it as `title` and `data-truncated` (measured with `use-overflow`, now a registry dependency); the editor still opens with the whole value.

## 0.15.0

### Minor Changes

- [#185](https://github.com/vegastack/vegastack-design/pull/185) [`f93704e`](https://github.com/vegastack/vegastack-design/commit/f93704e9ae36f31fa3231f3547c40a017d523441) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `DialogContent` takes a `size` prop — `sm`, `default`, `lg` or `xl`, published as `data-size` — so a bulk-edit table or an attribute editor gets a wider dialog without a `className` override. `default` keeps upstream's `sm:max-w-sm`; `sm`, `lg` and `xl` step the cap to `max-w-xs`, `max-w-2xl` and `max-w-5xl`. The axis mirrors `AlertDialogContent`'s (decision OVL-16).

- [#187](https://github.com/vegastack/vegastack-design/pull/187) [`e4c7208`](https://github.com/vegastack/vegastack-design/commit/e4c7208e9f63227a2e07b2984c4fc0672655040f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `EditableCell` inherits the surrounding type instead of fixing its display and editor at `text-sm`, so it can edit a page title at the heading's size and weight (`<h1 className="text-3xl font-semibold"><EditableCell … /></h1>`) without descendant-selector overrides. At the 14px body default it looks as before; below `md` the editor still never drops under 16px.

## 0.14.0

### Minor Changes

- [#183](https://github.com/vegastack/vegastack-design/pull/183) [`c2a246e`](https://github.com/vegastack/vegastack-design/commit/c2a246ea63479a81b8a4174e62343f30caa287dd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 PasswordInput is back as a thin InputGroup composition with a show/hide toggle.

  - The toggle is a `type="button"` icon button named "Show password" / "Hide password" with `aria-pressed`, so it never submits a form.
  - Every native input prop (`id`, `name`, `autoComplete`, `aria-invalid`) and the React 19 `ref` land on the inner input, so it works inside `Field`.
  - Add it with `shadcn add @vegastack/password-input`.

### Patch Changes

- Updated dependencies [[`c2a246e`](https://github.com/vegastack/vegastack-design/commit/c2a246ea63479a81b8a4174e62343f30caa287dd)]:
  - @vegastack/design@0.7.2

## 0.13.0

### Minor Changes

- [#181](https://github.com/vegastack/vegastack-design/pull/181) [`72741b7`](https://github.com/vegastack/vegastack-design/commit/72741b760a741ab3c782ba78ee25e1b44b996a66) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 DataList never forces a horizontal scroll, and the new DataListPager pages it.

  - DataList columns take the same responsive posture as DataGrid — `minWidth` (default 120) and `mobile: "visible" | "hidden" | "merge"` (default `"merge"`) — now declared once on the shared column layout. In a narrow container, overflow columns stack into the first cell, `hidden` columns are dropped and counted in a line the table is described by, and `visible` columns never hide (if they still do not fit, the table is squeezed). See [Fitting the width](/docs/components/data-list).
  - A merged value always wraps and wears its own column's face, so a `mono` or end-aligned first column no longer pins the stack to one line. If the table still overflows after that — a long unbroken value, a one-line mono id, several `visible` columns — it is squeezed (`data-squeezed`): every cell, and the text a custom `render` puts in it, may break rather than scroll. A `truncate` span or a `whitespace-nowrap` row wraps instead (an auto-layout table cannot truncate), and text-like parts grow taller to hold a wrapped label: a Badge (or `badgeVariants()` on your own element, or ToolCallChip), a Chip or Tag, a link-variant Button (or `buttonVariants({ variant: "link" })`) and EditableCell's value. Controls and fixed-size content are never wrapped, so their label never spills their box — recognised by what reaches the DOM: every other Button and any element styled with `buttonVariants()`, `toggleVariants()`, `navigationMenuTriggerStyle()`, `tabsListVariants()` or `stepperNodeVariants()`, a native `button`/`input`/`select`/`textarea`, the control roles, an Avatar and a Kbd (held on one line at full width). The row grows taller instead; only a kept part wider than the container itself still scrolls the table (see [Fitting the width](/docs/components/data-list)). A Checkbox, Switch or Radio in the last column keeps 12px of end padding, so its 24px pointer target no longer scrolls the table.
  - When the sorted column is merged or hidden, a "Sorted by …" line under the table states the order its header can no longer show. DataGrid does the same in its toolbar, describes the grid by both lines, and now gives merged values their header as a screen-reader prefix.
  - DataList always renders one `data-list-root` stack, so its status lines never land in your own grid or flex container.
  - Sortable headers use the plain header's `text-sm font-medium` and foreground ink in DataList and DataGrid, and their label now lines up with the column's values (it sat about 5px in): the start of a start column, the end of an end column, where the sort arrow leads instead of trailing. `SortHeaderButton` takes the column's `align`. A selected row is `bg-muted/50`, so a `secondary` Badge on it stays visible.
  - New [DataListPager](/docs/components/data-list-pager) for DataList's `footer` slot: a controlled range summary ("1–15 of 40"), a rows-per-page Select (15 / 30 / 50 by default), and windowed Pagination that hides on a single page. The page list narrows with the pager's width (`data-layout`: full, compact, minimal); a page count that outgrows its layout (three digits at exactly 240px, four or five digits wider) steps down one more (re-checked on any width change, however small, and when the page list's own content changes size, as when a web font swaps in), number slots grow to hold their number, and at the last step the position reads "N / M" (`data-short`) and may truncate while screen readers still hear "Page N of M" — so the page list never scrolls sideways. The range and the rows-per-page chooser each stay on one line, which puts the pager's floor at about 200px. A `NaN`, `undefined` or negative `total` reads as 0, and a `pageSize` of 0 or less shows the first `pageSizes` entry instead of adding a bogus option.
  - Chip's height and EditableCell's display height are now floors (`min-h-7` / `min-h-8`), not fixed boxes: identical on one line, and a wrapped label grows the box instead of spilling it. `stepperNodeVariants` output carries a `group/stepper-node` hook.

- [#181](https://github.com/vegastack/vegastack-design/pull/181) [`72741b7`](https://github.com/vegastack/vegastack-design/commit/72741b760a741ab3c782ba78ee25e1b44b996a66) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Cards and floating surfaces draw a real border instead of a ring outline, destructive menu rows clear AA, three components mirror under RTL, and FilterBar and DatePicker fit their space.

  - **Border, not ring (BRD-1).** `card`, `dialog`, `alert-dialog`, `popover`, `hover-card`,
    `select`, `combobox`, `dropdown-menu`, `context-menu`, `menubar` (content and sub-content) and
    `navigation-menu` swap upstream's `ring-1 ring-foreground/10` box-shadow for a 1px
    `border border-border`, and the floating `sidebar` swaps its `ring-sidebar-border` outline for
    `border border-sidebar-border`, so `SettingsCard` and `Board` columns follow. The ring read as a stray
    outline and disappeared in forced-colours mode. A border takes 1px of layout on each side: under
    Tailwind's `border-box` sizing a surface with a fixed width or height keeps that size and its
    content area shrinks by 2px, while a content-sized surface grows by 2px. `Board`'s drop-over highlight now recolours that
    border (`data-drop-over:border-primary/50`). See [Elevation](/docs/foundations/elevation).
  - **Destructive menu rows (A11Y-13).** A focused `variant="destructive"` item in `dropdown-menu`,
    `context-menu` and `menubar` reads `text-destructive-text` on its `/10` wash (it read 3.99:1 in
    light). `QuestionnaireError` takes the same `-text` ink as `FieldError`.
  - **Logical direction.** `PageHeader`'s actions and `FilterBar`'s search and trailing slot push with
    `ms-auto`, and `DatePicker`'s preset rail divides with `border-e`, so all three mirror under a
    `DirectionProvider`.
  - **FilterBar never overflows.** `SearchInput`'s clear button sat in an addon whose box ended about
    4px outside the input (upstream's inline-end `-0.3rem` margin), so a search filling a narrow
    `FilterBar` pushed the bar 4px past its container at 320px. The addon now stays inside; the clear
    button keeps its position.
  - **DatePicker's popup is one surface.** The calendar inside `DatePicker` / `DateRangePicker` is
    transparent, so it no longer paints `bg-background` over the popup's `bg-popover` (a visible second
    tone in dark). With `presets`, the rail now sits beside the calendar from `sm` up, as documented —
    it had stacked above it at every width — and its one divider sits between rail and calendar
    instead of doubling the popup's edge.

### Patch Changes

- [#181](https://github.com/vegastack/vegastack-design/pull/181) [`72741b7`](https://github.com/vegastack/vegastack-design/commit/72741b760a741ab3c782ba78ee25e1b44b996a66) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `AppShellSkeleton` no longer causes a hydration mismatch. Its nav rows used upstream's `SidebarMenuSkeleton`, which picks a random width per mount, so the server HTML and the client's hydration never agreed in a `loading.tsx`. The rows now take their widths from a fixed cycle — same shape, same 50–90% band, identical on server and client.

- Updated dependencies [[`72741b7`](https://github.com/vegastack/vegastack-design/commit/72741b760a741ab3c782ba78ee25e1b44b996a66), [`72741b7`](https://github.com/vegastack/vegastack-design/commit/72741b760a741ab3c782ba78ee25e1b44b996a66), [`72741b7`](https://github.com/vegastack/vegastack-design/commit/72741b760a741ab3c782ba78ee25e1b44b996a66)]:
  - @vegastack/design@0.7.1
  - @vegastack/design-tokens@0.7.1

## 0.12.2

### Patch Changes

- [#179](https://github.com/vegastack/vegastack-design/pull/179) [`9ad0966`](https://github.com/vegastack/vegastack-design/commit/9ad09666c312458896da24bbbf4b1372fc0f5e15) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 The Version PR head is read from REST and the exact-SHA comparison retries.

  `gh pr view --json headRefOid` served a stale head for minutes on release run 35763347504 — the
  branch ref was already at `49486dab0` while the PR API still reported `6a359a602`. The comparison
  against the branch ref had no retry of its own (only the PR lookup above it did), so a Version PR
  that had been generated correctly was left behind a red run.

  The head now comes from `repos/{owner}/{repo}/pulls/{n}` (REST answered correctly and immediately
  throughout that incident) and the comparison retries on the same bounded schedule. The check itself
  is unchanged: two genuinely different shas still fail, because that comparison is the exact-SHA
  protection boundary.

  The negative harness gained the mutation that boundary never had — replacing the branch-ref lookup
  with the PR's own head, making the comparison vacuous. 36/36 rejected.

  Both reads now tolerate a failing call, because under `set -e` a transient `gh api` error aborted
  the step at the command substitution before the retry could do anything, with no message at all.
  An empty read never compares equal, so it falls through to the same bounded retry.

## 0.12.1

### Patch Changes

- [#170](https://github.com/vegastack/vegastack-design/pull/170) [`cbc3c9a`](https://github.com/vegastack/vegastack-design/commit/cbc3c9a89c9d5b65ddebf8fbeee94b1c4eaf8563) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The registry-auth banner no longer paints over the site header on a phone.

  Fumadocs' `Banner` is a fixed-height sticky box — it writes the same `height` into its own inline
  style and into `--fd-banner-height`, which every sticky offset below it is measured from. The notice
  was long enough to need six lines at 320px inside that 48px box, so 72px of it overflowed and, at
  `z-40` over the header's `z-30`, rendered on top of the VegaStack logo row. The layout boxes never
  overlapped and there was no horizontal scroll, which is why nothing caught it: the defect was
  content overflowing its own container, not a broken grid.

  The trailing enumeration — the Base UI shadcn project, the `@vegastack` namespace, the Cloudflare
  Access service token — is now shown from `lg` up, which is measured rather than guessed: the full
  sentence occupies six lines at 320px, three at 480px, two at 768px and one from 1024px. Below that
  the lead sentence and its link to [the registry setup](/docs/install) are unconditional, so the
  notice itself is intact at every width and the detail is deferred to the page that performs it,
  one tap away. The banner stays one line and 48px everywhere, and the wide layout is unchanged.

## 0.12.0

### Minor Changes

- [#169](https://github.com/vegastack/vegastack-design/pull/169) [`76fa8d3`](https://github.com/vegastack/vegastack-design/commit/76fa8d3171a81226dd2bfd29ba676a699353e8e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Typography: a global Geist-spec ramp replaces per-component type decisions

  The system had no typography contract at all — the shadcn reset resolved TYP-1…TYP-9 and TYP-11 as
  **shadcn**, which left every size, weight, line-height and letter-spacing to Tailwind's stock values
  plus 229 local decisions across 112 component files. Nothing was globally declared, and nothing
  carried letter-spacing at any size.

  Four new decisions (MK, 2026-09-22), all declared once and inherited everywhere:

  - **TYP-15 — heading-tier optical metrics.** At `text-lg` and above, line-height and letter-spacing
    follow Geist's heading spec, declared as per-size `--text-*--line-height` and
    `--text-*--letter-spacing` in the `@theme inline` bridge. Tracking runs −0.012em at 18px to
    −0.06em at 72px. Geist's copy tier carries zero letter-spacing, and this system's body sizes are
    its copy tier, so `text-xs`/`text-sm`/`text-base` are untouched and render byte-identically.
    SIZES do not move, so TYP-1 stays **shadcn** and a pasted shadcn snippet still renders at
    upstream's size.
  - **TYP-16 — Geist rendering.** `-webkit-font-smoothing: antialiased` on `body`. Geist is drawn for
    it; without it the same weight renders heavier and softer than the identical weight elsewhere.
  - **TYP-17 — a declared 14px default body size**, on `body` and never on `html`. `rem` resolves
    against the root, so an `html` size would rescale every token and override the reader's browser
    font-size preference. Previously unclassed text fell back to 16px while components were 14px.
    The docs shell keeps its 16px reading size.
  - **TYP-18 — no arbitrary font size.** Upstream's `text-[0.8rem]` (`button` sm, `toggle` sm,
    `calendar`) and `text-[0.625rem]` (`questionnaire`) now sit on the ramp. Upstream's ladder does
    scale type with control size and is KEPT — the `sm` half-step resolves down to `text-xs` rather
    than flattening up to 14px.

  Also enforced: **TYP-10** ("tabular figures on code and data") had been **ours** since the reset
  with no gate at all, and `number-field` shipped proportional digits whose value jittered on every
  stepper press. It now carries `tabular-nums`, and three new `design-lint` rules — `raw-tracking`,
  `arbitrary-text-size` and `tabular-figures` — hold all of the above, each with negative-specimen
  coverage in `verify-design-lint-structural`.

  Block heading weight is normalised to `font-semibold`; chart figure labels keep `font-bold`.

  **Markdown surfaces.** `prose.root` never declared a font family, and neither of its two consumers
  (`MarkdownView`, `TextEdit`) sets one — so prose inherited whatever surrounded it, and inside any
  mono container the whole tree rendered in Geist Mono: headings, paragraphs, table cells, and the
  `1.` / `2.` markers of an ordered list, since `::marker` inherits font properties from its element.
  The recipe now declares `font-sans`, making mono the exception it names explicitly (`code`, `pre`,
  `pre code`) rather than something prose falls into by accident.

  **No uppercase, anywhere.** `design.md` § Voice & content has always said sentence case for
  everything and TYP-7 resolves as **shadcn** ("No uppercase"), but twelve `font-mono text-xs
uppercase tracking-wide` eyebrows had survived across the docs shell, plus the `terminal` and
  `code-block` header labels and the OG card. Two were a correctness bug rather than a style one: the
  home page rendered real CSS custom-property names through the transform, so `--text-lg` displayed
  as `--TEXT-LG`. All of it is removed and gated by a new `uppercase-transform` rule, which bans the
  CSS transform rather than uppercase text — if a string is uppercase, write it that way. That also
  removed the only justification for positive `tracking-*`, which existed to make uppercase legible,
  so `raw-tracking` now allows `tracking-widest` alone (the menu shortcut hint). `code-block` now
  shows `tsx` as given instead of `TSX`, and `terminal` shows `Terminal`.

  The principle applied throughout: **mono is for code, uppercase is for nothing** — content that is
  code keeps `font-mono`, content that is language is `font-sans` in sentence case.

  **The docs site.** Fumadocs' `.prose` writes `font-size` directly rather than through a utility, so
  its headings tracked the ramp's sizes but never its letter-spacing, `h1` rendered at weight 800
  (`h1 strong` at 900) and `h3` at 1.6 leading. All four now reference the ramp variables at weight 600. Two arbitrary sizes baked into Fumadocs' own class strings — 15px on the sidebar, tabs and
  accordion, 13px on code blocks — are pulled onto `--text-sm`, putting every piece of docs chrome at
  the same 14px as the product layer. Prose body stays 16px; it is a reading surface.

- [#169](https://github.com/vegastack/vegastack-design/pull/169) [`76fa8d3`](https://github.com/vegastack/vegastack-design/commit/76fa8d3171a81226dd2bfd29ba676a699353e8e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 [MultiStepForm](/docs/components/multi-step-form) — a guarded, branching flow around [Stepper](/docs/components/stepper), with no opinion about your fields.

  - **It owns the flow and refuses to own your form.** `steps` declares labels, branches and guards; each `MultiStepFormStep` declares one body, and only the current one renders. A body is whatever you put in it — a [Field](/docs/components/field) form, a review table, an upload surface, nothing. That boundary is what keeps it at **zero new dependencies**: a guard is an ordinary function returning a promise, so React Hook Form, Zod or a hand-written check all plug in from the app side, and none of them becomes a dependency of the design system.
  - **Guards, forwards and backwards.** `beforeNext` and `beforeBack` return `true` to pass or a sentence to refuse, and may be async — while one runs the step is `loading` in the rail and the action is a loading [Button](/docs/components/button). The flow never advances optimistically. `canGoNext` is the cheap synchronous gate for the case with no reason worth showing.
  - **A refusal sits beside the control it blocks, and its weight follows its cause.** A check that ran and failed renders an assertive [Alert](/docs/components/alert) and marks the step; a gate not yet satisfied renders a quiet polite line and leaves the rail alone. Either is tied to the forward button through `aria-describedby`, so it reads out with the control and persists — which a toast cannot do (WCAG 3.3.1). The one failure a toast belongs to is the check that could not run at all, and that arrives as `onTransportError`.
  - **Conditional steps.** A step whose `when` is `false` leaves the rail, the count and the sequence, so "step 3 of 4" stays true when a branch drops one — and a branch closing under the current step rewinds rather than stranding it.
  - **One predicate decides four behaviours.** Mark a step `satisfied` when its data already exists, and reachability follows: which steps a `#step=…` deep link may open, whether the rail starts complete, whether jumping is offered, and which layout a phone gets. There is no `mode="create" | "edit"` to keep in sync.
  - **`lock` seals what has been committed.** Once a locking step is passed, Back is disabled for good and neither a jump nor a forged hash can reopen what came before it.
  - **Optional steps, resume and deep links.** `optional` adds the affix and a Skip that records `skipped` rather than complete. `urlSync` writes a namespaced `#step=<id>` so the browser's Back moves a step, and no router adapter is needed. `persistKey` restores the position and the steps passed for the life of the tab — opt-in, `sessionStorage`, and never for payment data.
  - **`layout="panel"` is the shape for a dialog.** Inside a [Dialog](/docs/components/dialog), [Sheet](/docs/components/sheet) or [Drawer](/docs/components/drawer) the nav and the action row hold their place while the step body becomes the one scrolling region, so the frame cannot grow past the viewport and take its own footer with it.
  - **`MultiStepFormExit` guards unsaved work.** `dirty` is yours to define; while it is true, leaving raises an [AlertDialog](/docs/components/alert-dialog) first and the browser warns on a refresh or a closed tab — the half no component can fake. With nothing dirty it simply calls `onExit`, because a confirmation nobody needs is the fastest way to teach people to dismiss confirmations unread.
  - **Phones get the layout their flow can honour.** Reachable steps become a tappable section list that drills into a step; a strictly linear flow keeps the rail, which collapses itself to a line and a bar, because rows would promise navigation the flow does not offer.
  - The multi-step form guide is rewritten from a recipe you assemble into a map of which component to reach for, and [Stepper](/docs/components/stepper)'s page now leads with the case that needs no buttons at all.

- [#169](https://github.com/vegastack/vegastack-design/pull/169) [`76fa8d3`](https://github.com/vegastack/vegastack-design/commit/76fa8d3171a81226dd2bfd29ba676a699353e8e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ [Stepper](/docs/components/stepper) is rebuilt: the rail now carries the progress, and the refusal message moves out of it.

  - **Removed: `blockedReason` and `blockedReasonId`.** They rendered under the current step's label — a one-column-wide ribbon in a horizontal rail, and nothing at all once the rail collapses — so the single placement they had was the one layout they did not fit. A reason the flow cannot advance now belongs beside the control it blocks: an [Alert](/docs/components/alert) for a check that failed, a quiet line for a gate not yet satisfied, wired to your own Next button's `aria-describedby`.
  - **Removed: the root is a `<div>`, not the `<ol>`.** The list is now nested inside it as `data-slot="stepper-list"`, so a ref or a selector aimed at the old root resolves to the wrapper. Every other `data-slot` survives.
  - **Changed: the navigable step is a plain row, not a link-styled `Button`.** `data-slot="stepper-trigger"` is the target and `data-slot="stepper-label"` stays on the label itself; anything selecting the old inner `Button` classes will not match.
  - **New states.** `loading` is what an async advance gate occupies while it runs — the state the previous four could not express without a checking step pretending to be idle. `warning` is a step that is passable but carries something to know, and `skipped` is one passed over rather than failed. `optional` on a step renders an affix beside its label.
  - **New: numbered nodes and a rail that fills in.** Connectors behind the flow take `bg-primary` and those ahead `bg-border` — read from each step's own state, never from its index — so the component is its own progress bar. A completed step's ordinal gives way to a check; colour appears only for `warning` and `error`, whose labels take the family's `-text` ink per A11Y-13 while the node fill carries its `-foreground`.
  - **New: `orientation="auto"` (the default)** flips to vertical at `verticalFrom` steps (6), because a rail long enough to crush its own labels reads better down the page. **`collapse="auto"` (the default)** replaces the rail with the current step's name, its position and a [Progress](/docs/components/progress) bar below a width derived from the step count — a container query, so a rail inside a narrow dialog collapses on a wide screen too. Focus follows the process into whichever of the two is laid out.
  - **New: `size` (`default`, `sm`), `labelPosition` (`below`, `inline`) and `showCount`.** `inline` sets each label beside its node with the connector running on from it, from the same DOM and reading order as the default.

- [#169](https://github.com/vegastack/vegastack-design/pull/169) [`76fa8d3`](https://github.com/vegastack/vegastack-design/commit/76fa8d3171a81226dd2bfd29ba676a699353e8e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ **[Toast](/docs/components/toast) is the one notification engine — `Sonner` is retired**, and Toast gains position, anchored toasts, custom bodies and a band of its own above the modal scrim (OVL-10, OVL-15, COL-23).

  - **Removed: the `sonner` registry item, its docs page and the `sonner` dependency.** Upstream ships both `toast` (Base UI) and `sonner`, and the shadcn reset shipped both; two engines for one job meant two live regions and two fixed viewports competing for the same corner. Toast was already the default — `provider` has always mounted it — so the migration is the import and the call shape:

    ```diff
    - import { Toaster } from "@/components/ui/sonner";
    - import { toast } from "sonner";
    + import { Toaster, toast } from "@/components/ui/toast";

    - toast.success("Event created", { description: "Sunday at 9:00 AM" });
    + toast.add({ type: "success", title: "Event created", description: "Sunday at 9:00 AM" });
    ```

    `toast()` / `toast.success()` / `toast.error()` / `toast.info()` / `toast.warning()` become `toast.add({ type, title, description })`; `duration` becomes `timeout` (and `0`, not `Infinity`, disables auto-dismiss); `action: { label, onClick }` becomes `actionProps: { children, onClick }`; `toast.dismiss(id)` becomes `toast.close(id)` — **with one real difference: `close()` with no id closes the FRONTMOST toast, where sonner's `dismiss()` closed every one.** `toast.promise` keeps its `{ loading, success, error }` shape. A copy you already installed keeps working; it just stops receiving updates. Upstream's `dashboard-01` block now fires our manager.

  - **New: `position` on `Toaster`** — six logical corners (`top`/`bottom` × `start`/`center`/`end`, default `bottom-end`). Inline names are logical, so `bottom-end` is bottom-right in an LTR document and bottom-left in an RTL one. The stack's growth direction and its swipe direction follow the corner, so a toast always enters and leaves through the edge it is pinned to.
  - **New: anchored toasts.** `ToastPositioner` and `ToastArrow` wrap the two Base UI parts upstream wraps neither of, so a confirmation can position against the control that caused it instead of stacking in the corner.
  - **New: custom bodies.** A toast carrying `data.render` draws its own content and keeps the surface, the stack, swipe-to-dismiss, `Escape` and the viewport's live region — an avatar or a thumbnail no longer means opting out of the toast contract.
  - **Fixed: a toast fired while a modal is open is no longer hidden behind the scrim.** The viewport moves to a `z-60` band, one above the single `z-50` overlay band every other surface shares. It has to be a band rather than DOM order, because the viewport mounts with the provider before any dialog exists. Nothing else leaves `z-50`.
  - **Fixed: a toast with only a description read in the secondary ink.** Base UI renders `Toast.Title` as `null` when there is no title, so `toast.add({ description })` — the shape upstream's own examples use — painted the toast's only line, its primary message, in muted grey. The description now takes the default ink exactly when it leads, and stays muted under a title.

### Patch Changes

- Updated dependencies [[`76fa8d3`](https://github.com/vegastack/vegastack-design/commit/76fa8d3171a81226dd2bfd29ba676a699353e8e6)]:
  - @vegastack/design@0.7.0
  - @vegastack/design-tokens@0.7.0

## 0.11.3

### Patch Changes

- [#167](https://github.com/vegastack/vegastack-design/pull/167) [`80e127a`](https://github.com/vegastack/vegastack-design/commit/80e127abe1cfbc2022ae9162e7a60beb67f2acb6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The reference-consumer starter is no longer part of the project workflow. The `ship` skill's post-release step, the [Quickstart](/docs/guides/quickstart), [Troubleshooting](/docs/guides/troubleshooting) and [Production checklist](/docs/guides/production-checklist) guides, the repo map and the internal operations guide no longer reference it, and the guides state what is actually true of themselves rather than deriving their authority from a repo nobody can run. Release verification is now the npm versions plus the production-boundary probe. Historical records in `docs/ledger/` and `docs/plans/` are untouched: they record what was decided at the time.

## 0.11.2

### Patch Changes

- [#165](https://github.com/vegastack/vegastack-design/pull/165) [`38ad929`](https://github.com/vegastack/vegastack-design/commit/38ad92969b237bd57a1ea177161110b869bf2242) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 The indeterminate loading mark is now lucide `Loader` everywhere, in place of `LoaderCircle`.

  - [Spinner](/docs/components/spinner), [Toast](/docs/components/toast)'s loading icon and [Sonner](/docs/components/sonner)'s loading icon move from `Loader2Icon` — an alias of lucide's `LoaderCircle` — to `LoaderIcon`, so they match [StatusIcon](/docs/components/status-icon)'s `progress` and upstream's own `dashboard-01` block. One loader shape across the system.
  - Every component that composes `Spinner` inherits the new mark, including [Button](/docs/components/button) and [Toggle](/docs/components/toggle) in their `loading` state.
  - Recorded as decision ICO-8 and enforced by design-lint's new `loader-mark` rule, so the upstream mark cannot return one file at a time.

- [#165](https://github.com/vegastack/vegastack-design/pull/165) [`38ad929`](https://github.com/vegastack/vegastack-design/commit/38ad92969b237bd57a1ea177161110b869bf2242) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A loading [Toggle](/docs/components/toggle) no longer paints its label underneath the spinner.

  - The label wrapper was `display: contents`, which generates no box and therefore accepts no `opacity`, so `opacity-0` had nothing to apply to and the label stayed fully visible. It is now a real `inline-flex` box inheriting the control's own `gap`, matching Button.
  - This is the same defect that was fixed on Button; Toggle was the only other component carrying the pattern.

## 0.11.1

### Patch Changes

- Updated dependencies [[`997dfb8`](https://github.com/vegastack/vegastack-design/commit/997dfb89dfacff822a43bc468bb4d7b248fc2ad8)]:
  - @vegastack/design@0.6.1

## 0.11.0

### Minor Changes

- [#161](https://github.com/vegastack/vegastack-design/pull/161) [`6ed3e37`](https://github.com/vegastack/vegastack-design/commit/6ed3e373d277fa725d4ab28b696f9dadc6e866b2) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🧩 SearchInput now provides a token-safe clear action with controlled, uncontrolled, keyboard, and native form behavior across supported browsers.

  - Use the new reusable SearchInput for consistent search semantics and styling.
  - FilterBar now composes SearchInput while preserving its existing controlled search API.

### Patch Changes

- [#155](https://github.com/vegastack/vegastack-design/pull/155) [`e7097d9`](https://github.com/vegastack/vegastack-design/commit/e7097d9c88a99f1c0b1421276b1ad652fa645f98) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 Loading Buttons now hide their label through a real layout box, preventing the centered spinner from overlapping visible text while preserving the button’s size and accessible name.

- [#158](https://github.com/vegastack/vegastack-design/pull/158) [`cfe049d`](https://github.com/vegastack/vegastack-design/commit/cfe049d1ca30a8c777da0636bef51a2484b50756) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🔧 Avatar fallback initials now use the smaller `text-xs` size across all three avatar diameters.

  - Preserve the existing `sm`, `default`, and `lg` diameters and public API.
  - Keep explicit consumer typography overrides and standalone group-count typography unchanged.

- [#160](https://github.com/vegastack/vegastack-design/pull/160) [`1689201`](https://github.com/vegastack/vegastack-design/commit/1689201717ea406677234d9dbe1585af486fd8a5) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 Command dialogs now stay centered inside short viewports while their results scroll and composed footers remain visible.

- Updated dependencies [[`14c88ce`](https://github.com/vegastack/vegastack-design/commit/14c88ce14a3849f7f12af2720373fd78f88e388c)]:
  - @vegastack/design@0.6.0

## 0.10.0

### Minor Changes

- [#151](https://github.com/vegastack/vegastack-design/pull/151) [`72ae827`](https://github.com/vegastack/vegastack-design/commit/72ae827666bc9b03cd6d197e27cd3e0ec9ee0044) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **The shadcn `base-nova` reset — every component shadcn ships is now upstream's own file plus a recorded patch, and there is no compatibility layer.**

  62 upstream components were reset onto pinned `shadcn@4.21.0` `base-nova`, so their props, variants
  and behaviour are upstream's; 13 are new here (`aspect-ratio`, `button-group`, `calendar`, `carousel`,
  `direction`, `drawer`, `input-group`, `input-otp`, `menubar`, `native-select`, `questionnaire`,
  `sonner`, `panel-search`); 10 are **retired** onto an upstream replacement (`icon-button`,
  `otp-input`, `password-input`, `checkbox-group`, `field-inline`, `segmented`, `split-button`,
  `progress-indicator`, `onboarding-checklist`, `floating-surface`); and the 10 marketing components are
  **removed outright** with their scope mechanism and tokens. Button's `variant × tone` axis becomes
  upstream's flat `variant`, `IconButton` becomes `Button size="icon*"`, `Field` composes its label,
  description and error as children, the toast manager is `toast.add`/`toast.close`/`toast.promise`,
  `Sheet` moves off Base UI Drawer onto Dialog, and a long list of `size` axes is gone. Visible without
  touching any code: one 2px focus outline instead of the ring glow, a hand cursor on every control,
  shadcn's own neutral, no surface ladder, and Tailwind's stock radius, shadow and type scales. The
  registry ships 689 items, including 100 blocks.

  What is ours is 61 recorded exceptions, every one traceable: a component's docs page closes with a
  `## Deviations` section naming the decision IDs behind its patch. One of them is new to this
  release: `TooltipContent` and `DropdownMenuContent` (and so `DropdownMenuSubContent`) take an
  optional `container`, forwarded to their portal, so chrome drawn over a fullscreen surface renders
  inside it instead of behind it — which is what makes a fullscreen player show its control labels
  and its settings menu again. Leaving `container` unset is upstream's default.

  **Who this affects:** every consumer. Re-pull every copied-in component; a retired import fails to
  resolve, and each retirement's prop map — including what did **not** survive it — is in
  the migration guide § 7.

### Patch Changes

- Updated dependencies [[`72ae827`](https://github.com/vegastack/vegastack-design/commit/72ae827666bc9b03cd6d197e27cd3e0ec9ee0044), [`72ae827`](https://github.com/vegastack/vegastack-design/commit/72ae827666bc9b03cd6d197e27cd3e0ec9ee0044)]:
  - @vegastack/design@0.5.0
  - @vegastack/design-tokens@0.5.0

## 0.9.1

### Patch Changes

- [#142](https://github.com/vegastack/vegastack-design/pull/142) [`6ec9d54`](https://github.com/vegastack/vegastack-design/commit/6ec9d54fd6b53e1b60c3b25705b4bfea3779be6b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Selection controls** — Give ToggleGroup, Segmented, and pill Tabs a persistent semantic boundary, and use Segmented for the documentation preview's device modes.

- [#142](https://github.com/vegastack/vegastack-design/pull/142) [`6ec9d54`](https://github.com/vegastack/vegastack-design/commit/6ec9d54fd6b53e1b60c3b25705b4bfea3779be6b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 **Verification and release** — Run deterministic affected component tests once on pull requests and automate the authorized publish-and-deploy chain.

- Updated dependencies [[`6ec9d54`](https://github.com/vegastack/vegastack-design/commit/6ec9d54fd6b53e1b60c3b25705b4bfea3779be6b)]:
  - @vegastack/design@0.4.1

## 0.9.0

### Minor Changes

- [#139](https://github.com/vegastack/vegastack-design/pull/139) [`31e915d`](https://github.com/vegastack/vegastack-design/commit/31e915d0e09ec8226f16e66572b50a288f1940b9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Toast** — center the copy and controls vertically in single- and two-line notifications,
  give the labelled action the same quiet ghost treatment as dismissal, and complete the docs
  Scope and part API sections.
  [docs](https://design.vegastack.com/docs/components/toast)

## 0.8.2

### Patch Changes

- [#134](https://github.com/vegastack/vegastack-design/pull/134) [`c371d09`](https://github.com/vegastack/vegastack-design/commit/c371d09e2508a35b6023d9794f26326d747aade1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Dropzone docs** — keep the three-state drag preview within 320px by giving its narrow layout
  an explicit zero-minimum grid track before the three-column breakpoint.
  [docs](https://design.vegastack.com/docs/components/dropzone)

## 0.8.1

### Patch Changes

- [#132](https://github.com/vegastack/vegastack-design/pull/132) [`9390ce4`](https://github.com/vegastack/vegastack-design/commit/9390ce4654317f0b687138bf225e8656064d61c4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 **Geometry diagnostics** — name the elements and computed paint geometry that own a horizontal
  overflow, so a cross-engine failure identifies its cause instead of reporting only the page width.

## 0.8.0

### Minor Changes

- [#130](https://github.com/vegastack/vegastack-design/pull/130) [`f4fec28`](https://github.com/vegastack/vegastack-design/commit/f4fec283450bd2e10bea297033a5f5f85f8d3d86) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Keep Dropzone drag feedback inside narrow WebKit viewports.** The drag-state stroke now sits
  one stroke-width inside the surface and uses explicit border-box sizing. This avoids WebKit counting
  the stroke's two edges as horizontal scroll overflow at 320px while preserving the design system's
  independent focus-visible outline.
  [docs](https://design.vegastack.com/docs/components/dropzone)

## 0.7.5

### Patch Changes

- [#128](https://github.com/vegastack/vegastack-design/pull/128) [`e5ba405`](https://github.com/vegastack/vegastack-design/commit/e5ba405a8f312187f96d8b80150c18b5d3e7f848) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Dropzone** — paint drag feedback with an inset overlay that cannot expand WebKit scrollable
  overflow.

## 0.7.4

### Patch Changes

- [#126](https://github.com/vegastack/vegastack-design/pull/126) [`e45defd`](https://github.com/vegastack/vegastack-design/commit/e45defd2a5769e877eeb5baf747b9e40c93a9dfc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **VideoPlayer WebKit contract** — separate pointer-leave hiding from the intentional
  focus-retention behavior in the browser test.

## 0.7.3

### Patch Changes

- [#124](https://github.com/vegastack/vegastack-design/pull/124) [`7c5a9e8`](https://github.com/vegastack/vegastack-design/commit/7c5a9e8ac998a26339d542d235d649ef5cbeafc9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **WebKit release contracts** — keep Dropzone drag outlines inside the viewport and make
  AudioPlayer media-time tests use an engine-independent writable clock.

## 0.7.2

### Patch Changes

- [#122](https://github.com/vegastack/vegastack-design/pull/122) [`9a1c6ec`](https://github.com/vegastack/vegastack-design/commit/9a1c6ece991f3537450a95c1d1705776842ea591) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Docs-shell verification** — assert native modal isolation directly instead of requiring a
  platform-dependent focus-guard escape after the injected defect.

## 0.7.1

### Patch Changes

- [#120](https://github.com/vegastack/vegastack-design/pull/120) [`ae881cc`](https://github.com/vegastack/vegastack-design/commit/ae881ccca4c230905ec8f299b1df3fb7f6bc3181) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Docs-shell verification** — make the modal native-inert negative proof remove every outside
  descendant and keep the injected defect active for the full focus walk.

## 0.7.0

### Minor Changes

- [#57](https://github.com/vegastack/vegastack-design/pull/57) [`f1d7d2f`](https://github.com/vegastack/vegastack-design/commit/f1d7d2fbc5f9c52aa13ff9ddfc869cb71c6ae163) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 **Animated icons are one factory plus 439 data modules.** Every mirrored `lucide-animated`
  icon used to carry its own copy of the controller — the animation controls, the reduced-motion gate,
  five pointer/focus handlers, the imperative handle and a block-level host — so a change to any of
  that meant regenerating 439 files and trusting that all 439 agreed. The controller now lives once in
  `createAnimatedIcon`, exported from the new `@vegastack/design/create-animated-icon` subpath, and
  each icon is a `createAnimatedIcon({ … })` call describing only its geometry, its Motion variants,
  and (for 49 icons) its non-default start/stop steps. `motion` becomes an OPTIONAL peer dependency —
  only an animated icon pulls it in, so `Icon`/`BrandIcon` consumers are unaffected. The corpus went
  from 79,078 lines to 12,951 (-84%) and from 2.06 MiB to 0.57 MiB of source; the served registry fell
  from 4.48 MiB to 2.92 MiB. `tooling/mirror-animated-icons.mjs` emits the data modules and fails
  closed on any upstream archetype it cannot model; `tooling/verify-animated-icons.mjs` asserts the
  controller contract once against the factory, holds every module to a schema whose central clause is
  that a data module contains no controller at all, pins each generated module by SHA-256 in
  `packages/ui/animated-icon-sources.json` so a hand-edited path or timing value is rejected outright,
  and carries a `--self-test` that proves seventeen distinct regressions are rejected.
  [docs](https://design.vegastack.com/docs/foundations/icons)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Seven animated icons drop a deprecated handle alias; an eighth renames its handle
  type.** `BotMessageSquareHandle`, `ConciergeBellHandle`, `KeyIconHandle` (on both `key-circle` and
  `key-square`), `RefreshCCWIconWIcon` (on `refresh-cw`), `ActivityIconHandle` (on `square-activity`)
  and `ZapHandle` were `@deprecated` aliases left behind by upstream naming quirks; each of those icons
  still exports its `<Name>IconHandle` and only the alias is gone. `chevron-first` is the different
  case and is a **rename, not an alias removal**: upstream had copy-pasted a `displayName` from another
  icon, so the primary interface was called `ChevronsDownUpIconHandle` and `ChevronFirstIconHandle` was
  the `@deprecated` alias of it. The exported component symbol is authoritative, so the name that
  survives is the one that matches it — **`ChevronsDownUpIconHandle` → `ChevronFirstIconHandle`**.
  Consumers of the old name must rename; no compatibility alias is kept.
  [docs](https://design.vegastack.com/docs/foundations/icons)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Animated icons** — the host element is now an `inline-flex` `<span>` rather than a
  block-level `<div>`, so an icon placed in a line of text no longer breaks the line box, and
  `AnimatedIconComponent` types its host as `HTMLSpanElement`. Reduced motion is now a live
  subscription to `(prefers-reduced-motion: reduce)`, so turning the preference on settles every
  mounted icon immediately instead of only affecting icons mounted afterwards. Motion's own hooks
  cannot do this: in 12.42.2 `useReducedMotion()` is `useState(prefersReducedMotion.current)` — a
  one-shot read of a module singleton captured at first import, with a standing `TODO` about not
  updating — and `useReducedMotionConfig()` layers `<MotionConfig>` on that same one-shot value. Worse,
  the OS preference was never consulted at all unless the application happened to mount a
  `<MotionConfig>`: `useReducedMotionConfig()` returns `false` outright when the context says
  `reducedMotion: "never"`, and `"never"` is precisely Motion's **default** context value. The factory
  now treats the preference as the base value and lets `<MotionConfig reducedMotion="always">` add
  reduction on top; the override is one-way, because an explicit `reducedMotion="never"` is
  byte-identical to no provider at all and honouring it would switch reduced motion off for everyone
  who configured nothing. Public icon names, the `size` prop and the `startAnimation`/`stopAnimation`
  handle are unchanged.
  [docs](https://design.vegastack.com/docs/foundations/icons)

- [#114](https://github.com/vegastack/vegastack-design/pull/114) [`64ba720`](https://github.com/vegastack/vegastack-design/commit/64ba720e64d3c57d0f0730cfa6fc8af0dcd44d87) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **`AppShell`'s skip link now targets its own content region.** The skip link and
  `AppShellContent` both hard-coded the id `main-content`, so a page holding more than one shell
  published that id twice and EVERY skip link resolved to the first region — measured on the
  `app-shell` docs page, where four embedded previews each carried it and the documented
  "Tab once, press Enter" flow landed the reader in the wrong preview from every frame but the first.
  `AppShell` now mints the id once with `React.useId()` and shares it to `AppShellContent`, with a new
  `contentId` prop for when the id has to be known (a deep link, an external `aria-controls`, a test
  harness). Setting `id` on `AppShellContent` moves the element but does not rewire the link; that is
  what `contentId` is for. Sharing a generated id is why `app-shell.tsx` now carries a client boundary
  at the shell root — `createContext`/`useContext` are unavailable under the `react-server` condition —
  which is where `SidebarProvider`'s own client context already lives; page content passed as
  `children` still renders on the server.

- [#76](https://github.com/vegastack/vegastack-design/pull/76) [`8c18d2b`](https://github.com/vegastack/vegastack-design/commit/8c18d2bb8c6119ff3fb856982542ca50e05f6716) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`Alert` is `role="status"`, not `role="alert"`, and `Item` takes `role="listitem"` only inside
  an `ItemGroup`.** Every alert used to be an assertive live region, so a page rendered with three
  static alerts interrupted a screen reader three times before the user had read anything. The banner
  is now polite for every intent; pass the new `live` prop for a banner raised by a user action, and a
  `destructive` or `warning` intent then escalates to the assertive `alert` role. `AnnouncementBanner`
  drops its `role="status"` at load and takes the same `live` prop. Tests asserting
  `getByRole("alert")` on a static banner should read `getByRole("status")`. Separately, `Item`
  applied `role="listitem"` to every non-`render` row, so a standalone `Item` was an axe
  `aria-required-parent` critical and `Timeline` had to document `role="none"` as a workaround;
  `ItemGroup` now provides the context that licenses the role, and outside one a row carries no role at
  all. Remove any `role="none"` passed to work around the old default.
  [docs](https://design.vegastack.com/docs/components/alert)

- [#76](https://github.com/vegastack/vegastack-design/pull/76) [`8c18d2b`](https://github.com/vegastack/vegastack-design/commit/8c18d2bb8c6119ff3fb856982542ca50e05f6716) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`Empty` has one container axis.** `variant: plain | card | dashed` replaces the `bordered`
  flag crossed with `surface`, a pair that could ask for a dashed card and resolved it only by letting
  tw-merge pick a winner. Rename map: `bordered` → `variant="dashed"`, `surface="card"` →
  `variant="card"`, `surface="transparent"` (the default) → `variant="plain"`. The `data-bordered` and
  `data-surface` attributes are replaced by `data-variant`. `EmptyTitle` also takes an `as` prop, so
  the hard-coded `<h3>` no longer guesses at the host page's heading outline — pass `as="h2"` when the
  empty state replaces a page body, or `as="p"` when the surrounding card already carries the heading.
  [docs](https://design.vegastack.com/docs/components/empty)

- [#76](https://github.com/vegastack/vegastack-design/pull/76) [`8c18d2b`](https://github.com/vegastack/vegastack-design/commit/8c18d2bb8c6119ff3fb856982542ca50e05f6716) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **A list row is 14/500 over 12, disclosures hover with the row wash, and the checklist composes
  the progress primitive.** `ItemTitle` moves from 12px to `text-label` — the same type Sidebar menu
  rows, DataList cells, menu items and Message rows already use, because a 12px Item title beside a
  14px sidebar row read as two systems; `size="sm"` keeps the denser 12/12 pair. Accordion and
  Collapsible triggers dropped `hover:underline` — underlining on hover is the link affordance — and
  took `surfaceInteractive` together with the padding, inner radius and ≥4px hairline inset that the
  wash requires, with the accordion panel taking the same horizontal padding so the body stays aligned
  under its label and row heights unchanged. `OnboardingChecklist`'s segmented bar was a second
  hand-rolled `role="progressbar"` next to the primitive that already draws one, so it now composes
  `ProgressIndicator segments`; the primitive gains `segmentsFill` (segments share the container width
  instead of a fixed bar width) and accepts a single segment. A navigable `Stepper` label is now a
  `link`-variant Button instead of a `ghost` Button with its height and padding stripped to imitate
  inline text. [docs](https://design.vegastack.com/docs/components/item)

- [#76](https://github.com/vegastack/vegastack-design/pull/76) [`8c18d2b`](https://github.com/vegastack/vegastack-design/commit/8c18d2bb8c6119ff3fb856982542ca50e05f6716) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **The notification badge pops for real activity only.** `NotificationBell` read a mount ref during
  render and flipped it in an effect that scheduled no re-render, so the pop-in class first landed on
  whatever unrelated re-render happened next: a parent state change animated the badge with no new
  notification behind it. The previous count is now held in state and the cue is replayed through
  `useAnimationReplay` when the count rises after mount **and** the badge visibly changes — so it never
  fires on mount, never on a re-render, and never for 100 → 101 (both read `"99+"`). The `Timeline`
  hero fixture, which sat under the 24px pointer-target floor, is lifted off it.

- [#72](https://github.com/vegastack/vegastack-design/pull/72) [`5b03e3b`](https://github.com/vegastack/vegastack-design/commit/5b03e3b80dd102a01a6aeb99eee6048c6b6301d3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Base UI 1.6.0 → 1.8.0, `@shadcn/react` 0.2.1 → 0.3.1.** Fifteen upgrade deltas were executed and
  observed in a browser rather than assumed from a green suite; only MessageScroller needed a source
  change. Its viewport now answers the primitive's new `data-pending-scroll` attribute with
  `invisible`, so a server-rendered transcript no longer paints the top of the thread for one frame
  before jumping to the bottom — `visibility: hidden` rather than `display: none` on purpose, because
  the primitive measures `clientHeight`/`scrollHeight` to decide where to scroll and a display-none
  viewport measures zero. A regression test asserts the attribute never sticks. `message-scroller`'s
  declared `@shadcn/react` range moves to `^0.3.1`; it and `date-picker` carry new integrity hashes.
  Two user-visible upstream changes are kept as shipped: a `readOnly` Select/Combobox now opens and
  browses (reached through `editable-cell`), and start/end-aligned popups take their pop-in
  `--transform-origin` from the aligned edge.
  [docs](https://design.vegastack.com/docs/components/message-scroller)

- [#91](https://github.com/vegastack/vegastack-design/pull/91) [`3b37dde`](https://github.com/vegastack/vegastack-design/commit/3b37ddeef9193895ee186d990a399958b2c3b532) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **Dependency batches 5–6: the Fumadocs 16.15.8 family, lucide-react 1.42, axe-core 4.13,
  Playwright 1.63 and recharts 3.10.**

  Fumadocs 16.11.5 → 16.15.8 (`fumadocs-ui`, `fumadocs-core`, `fumadocs-mdx` 15.4.0,
  `fumadocs-typescript` 5.4.0, `@fumadocs/story` 1.3.0; `fumadocs-twoslash` takes the TS 6-safe 3.3.1
  patch rather than 4.0, which needs TypeScript 7) is two migrations rather than a bump.
  `fumadocs-core` 16.14 replaced Orama with ZBSearch behind the same module path — `oramaStaticClient`
  is now a deprecated alias for `staticClient`, the client builds its own database, and the
  `initOrama` factory plus the direct `@orama/orama` dependency are gone. `fumadocs-typescript` 5.4
  swapped ts-morph for the native TypeScript 7 API, so the docs' own-props filter reads a property
  symbol's `declarations[].path` instead of `getDeclarations()[].getSourceFile().getFilePath()`; the
  generator cache is TypeScript-version bound and was cleared.

  Two Fumadocs behaviour changes were audited and deliberately left alone. 16.13's global `d` theme
  hotkey is inert here — `RootProvider` mounts its window-level `keydown` listener inside the
  `theme.enabled !== false` branch and this site disables fumadocs' theme provider outright, so
  nothing is registered; the reasoning is now recorded at the call site so re-enabling that provider
  cannot silently reintroduce a hotkey that swallows a letter on every interactive page. 16.12 stopped
  force-mounting inactive `Tabs` panels, so a `ComponentPreview`'s hidden Code panel is no longer in
  the prerendered HTML; nothing depends on it, because the visual-surface contracts read the always-
  mounted Preview panel and the markdown export reads fixture source from disk, so no `forceMount`
  was added.

  Nothing in the component sources changed for the icon or chart bumps. The lucide 1.25 → 1.42 rename
  sweep is a no-op: all 126 distinct lucide names imported across the registry, the design package and
  the docs app — 125 icons plus the `LucideIcon` type — resolve against the installed 1.42.0 module,
  and lucide keeps every historical rename as a named alias, so there is nothing to sweep. The 439
  animated-icon data modules regenerate byte-identical through the factory, with the 28 new upstream
  icons left unadopted. axe-core 4.12.1 → 4.13.0 expands `aria-prohibited-attr` and
  `role=image`, and the browser axe lane reports no new violation. recharts 3.9.2 → 3.10.1 deprecates
  `Legend`'s `align`/`verticalAlign` in favour of `position`/`offset`; no `ChartLegend` call site
  passes either and `Legend` still injects `verticalAlign` into custom content, so
  `ChartLegendContent` keeps reading it. Only `chart`'s registry item changes, and only because its
  documentation comment records that migration.

- [#97](https://github.com/vegastack/vegastack-design/pull/97) [`36ebf9d`](https://github.com/vegastack/vegastack-design/commit/36ebf9d4046e8e87c9580d1b825e26222a543a3b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **`@tanstack/react-table` 8.21.3 → 9.2.4, in `data-grid` alone.** v9 replaces `useReactTable`
  with `useTable` and stops bundling every feature into every table: a table now declares the features
  it uses, and row models are feature slots rather than table options. `data-grid` declares exactly
  one — `rowSortingFeature` with `createSortedRowModel()` — which turns the sanctioned-exception
  boundary from a claim into something the module reads back: `columnVisibilityFeature`,
  `columnOrderingFeature` and `rowSelectionFeature` all exist in v9 and none is adopted, because
  column visibility, column order and row selection are `data-grid`'s own state, and the APG grid
  keyboard layer (roving gridcell tabindex, Enter/F2 edit mode, Escape restore) is unchanged
  this-file-only code. `getCoreRowModel()` is gone (the core model is automatic) and `manualPagination`
  went with `rowPaginationFeature`, where it was already inert. The four built-in comparators v8 kept
  permanently in its registry — `alphanumeric`, `basic`, `datetime`, `text` — are registered
  explicitly in the `sortFns` slot so `getAutoSortFn` resolves the same comparator per column as it
  did under v8. No public prop, type or behaviour of `DataGrid` changes; `@tanstack/react-virtual` is
  untouched.
  [docs](https://design.vegastack.com/docs/components/data-grid)

- [#95](https://github.com/vegastack/vegastack-design/pull/95) [`452df99`](https://github.com/vegastack/vegastack-design/commit/452df99a039dc145a801deb9b548458bb993ad41) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **Five mechanical dependency majors.** `motion` 12.42.2 → 13.2.0 (its only import site is the
  animated-icon factory; the 13.0 removal of the optional `@emotion/is-prop-valid` dependency does not
  apply — no CSS-in-JS library wraps a `motion` component here — and `useReducedMotion()` is still the
  one-shot `useState` read the factory deliberately replaces with a live `useSyncExternalStore`
  subscription). `react-dropzone` 19.1.1 → 20.1.1, whose only breaking change is a Node 22 floor
  (this repo pins Node 24.20.0). `@atlaskit/pragmatic-drag-and-drop` 2.0.1 → 3.1.0 plus `-hitbox`
  2.0.0 → 2.2.0, whose 3.0.0 renamed every entry point: `use-drag-reorder` now imports from
  `/adapter/element-adapter`, `/utils/combine`, `/closest-edge/attach-closest-edge`,
  `/closest-edge/extract-closest-edge` and `/types` rather than the deprecated compatibility shims.
  `@testing-library/jest-dom` 6.9.1 → 7.0.1, which makes `@testing-library/dom` a required peer — now
  declared explicitly at 10.4.1. `globals` 16.5.0 → 17.12.0, whose 17.0.0 split the `audioWorklet`
  environment out of `browser`; the shared ESLint config uses `browser` + `node` only. Behaviour of
  the drag keyboard layer, the live-region announcements, the "Move to…" menu equivalents and the
  paste-acquisition path is unchanged — all of it is ours, not the engines'.
  [docs](https://design.vegastack.com/docs/components/board)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Badge speaks the same variant vocabulary as Button.** `variant` is now
  `solid · soft · outline · minimal`: `subtle` is renamed **`soft`**, with no alias — a stale
  `variant="subtle"` is a type error. The three sizes become three REAL heights, `sm` **16px** · `md`
  **20px** · `lg` **24px**; `sm` used to be `md` with 2px less horizontal padding, which is a padding
  value, not a size. `minimal` becomes ink only — no fill, no border, no horizontal padding — so it
  sits flush in a table cell instead of faking a pill, and it now carries a **leading dot by
  default**, because a badge with no container has nothing but colour left to signal status with (WCAG
  1.4.1). Pass `dot={false}` to opt out, or the new `icon` prop to take the dot's place.
  [docs](https://design.vegastack.com/docs/components/badge)

- [#62](https://github.com/vegastack/vegastack-design/pull/62) [`42aa455`](https://github.com/vegastack/vegastack-design/commit/42aa455b00d1a50bb919ecfb7112a1e4f8c5d244) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **One key chip, and the display leaves move onto role tokens.** `TooltipKbd` renders
  `Kbd size="xs"` instead of restyling a second `<kbd>`, so a shortcut hint reads identically wherever
  it appears — and inherits the OS rewrite. `Kbd`'s three sizes now use one type role
  (`text-code-sm`); `md` reached the same 12px through `text-sm`, the same pixel size named twice, and
  the meaningless `pointer-events-none` on a `<kbd>` is gone. `StatusIcon` sizes become the
  `--icon-inline` / `default` / `action` / `feature` role tokens (14 / 16 / 20 / 24px), the ladder
  Spinner already uses, instead of raw `size-N` steps spelling the same four values. A `Skeleton` line
  moves to the text radius (`rounded-sm`): 8px on a 16px bar reads as a pill, not as text.
  [docs](https://design.vegastack.com/docs/components/kbd)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`Kbd` defaults to `os="other"`.** It reads no `navigator` — that is what keeps it
  server-safe — so the platform is the caller's to resolve: run `usePlatform()` and pass the answer
  down. The old default shipped mac glyphs to a Windows majority. `TooltipKbd` takes the same `os`
  prop.
  [docs](https://design.vegastack.com/docs/components/kbd)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Reduced motion is stated once, globally.** All seventeen `motion-reduce:` copies across
  eleven components were deleted — the registry now carries zero. The `base.css` reset owns the rule
  with the one sanctioned `!important`, so a per-component restatement adds nothing and is a second
  copy that can drift. One copy looked load-bearing and exposed a hole in the reset instead: it zeroed
  animation _duration_ but not _delay_, so `StaggeredTextReveal` still played its words out one by one
  over the full stagger window.
  [docs](https://design.vegastack.com/docs/foundations/motion)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **An indeterminate `Progress` no longer reads as 100% complete.** Base UI writes no inline
  width when `value` is `null`, so an indicator styled only for the determinate case inherited the
  track's full width — an upload in progress looked finished. It is now a 35% segment sweeping the
  track on the one sanctioned looping utility, `motion-indeterminate`, whose keyframes rest on the same
  frame at both ends so reduced motion leaves a static segment rather than a full bar, and
  `aria-valuenow` is omitted.
  [docs](https://design.vegastack.com/docs/components/progress)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **`RelativeTime` no longer renders an empty first frame.** A relative label needs
  `Date.now()`, which the server cannot reproduce, so it used to render `""` until hydration — a
  visible pop and a layout shift on every row of a list. Server and hydration render now agree on the
  **absolute** date (`"Mar 15, 2025"`), derived from the target instant alone, and the swap to the
  relative label is a text change inside a box that is already the right size.
  [docs](https://design.vegastack.com/docs/components/relative-time)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Twelve components are server-safe again.** Avatar, Button, Collapsible, Field, Progress,
  Resizable, ScrollArea, Separator, Slider, Switch, Tabs and Toggle carried `"use client"` without
  touching a hook or a handler. A client module poisons every RSC importer downstream —
  `buttonVariants` could not be read from a server component. 84 client leaves in the registry became 72.
  [docs](https://design.vegastack.com/docs/components/button)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **`text-xs` is mono-only.** Seven sites across Attachment, AudioPlayer, Chart and
  ProgressIndicator were reaching 11px in Geist Sans for density; sans copy now floors at `text-sm`
  (12px).
  [docs](https://design.vegastack.com/docs/foundations/typography)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **`TruncatedText` gains `focusable`,** with a `TruncationFocusProvider` that sets it for a
  whole region. Clipped text becomes a Tooltip trigger and takes a tab stop — in a 50-row table that is
  50 extra tab stops layered on a grid's own roving focus, and CSS truncation never hides anything from
  a screen reader, so the tooltip only ever served sighted keyboard users. `IconText`, `TableCellText`
  and `RelativeTime` take the same prop.
  [docs](https://design.vegastack.com/docs/components/truncated-text)

- [#105](https://github.com/vegastack/vegastack-design/pull/105) [`7153311`](https://github.com/vegastack/vegastack-design/commit/71533116d42d143abc95e573e8f347d0682958a3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 **Every component page now follows the page canon, and a gate says so.** All 116 pages carry the
  canon's frontmatter (`registry`, `status`, `since`, `a11y`), the `## Installation` heading is now
  `## Install`, and the five generated sections — install steps, anatomy, API tables, states tested
  and the per-item changelog — are rendered from `registry.json`, `component-contracts.json` and
  `CHANGELOG.md` on every page instead of being hand-typed on three. `tooling/content-lint.mjs`
  enforces the section vocabulary, the section order, "nothing after Do / Don't except the
  Changelog", and generated-not-typed, with a `--self-test` that observes each rule failing;
  `tooling/verify-docs-export.mjs` additionally requires a playground or Story explorer to render
  under the page's `## Playground` heading. The `registry` frontmatter field is required and is no
  longer inferred from the page slug, so a wrong or missing item name fails the build rather than
  composing the wrong `shadcn add` target. The `AutoTypeTable` alias for `ApiTable` is gone. On the
  Command page the live dialog demo moved to ⌘J, because the docs site itself owns ⌘K and both
  dialogs were opening at once.
  [docs](https://design.vegastack.com/docs/components/button)

- [#55](https://github.com/vegastack/vegastack-design/pull/55) [`9c33dfa`](https://github.com/vegastack/vegastack-design/commit/9c33dfaf6fa8c38dc2e1e009620ecb06d86dc4ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Button**, **Select**, **Sidebar**, **Toggle**, **Tabs**, **Table**, **DataGrid**,
  **DataList**, **Board**, **Item**, **Pagination**, **NavigationMenu**, **Combobox**, **DatePicker**,
  **Dialog**, **Sheet**, **Popover**, **HoverCard**, **Segmented**, **TagGroup**, **Bubble**, **Card**,
  **AppShell**, **EmojiPicker**, **FieldInline**, **MessageScroller**, **NumberField**,
  **OnboardingChecklist**, **ShortcutOverlay**, **Sonner**, **Switch**, **ToolCallChip** and the
  **dashboard-01** block — every hover now climbs one rung and **every control has a pressed step**.
  Previously only the solid primary Button darkened on `:active`; a state probe found 268 elements
  where pressing changed nothing. Select's trigger hovered only in dark mode; it now hovers in both.
  The current sidebar row rests on `surface-3` so hovering it still moves. ComparisonMatrix and
  PricingSection stop using `info` (blue) for the promoted column and the highlighted plan — `info` is
  links and informational UI only; promotion is a neutral ladder rung.
  [docs](https://design.vegastack.com/docs/components/button)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`Button` has no icon size tier.** `size="icon"` / `icon-xs` / `icon-sm` / `icon-lg`
  are gone; every icon-only action is `IconButton`, which makes the missing `aria-label` a type error
  and now owns `shape="square" | "round"`.
  [docs](https://design.vegastack.com/docs/components/icon-button)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **A loading Button no longer changes width.** The spinner is taken out of flow and stacked
  over the label, which keeps its box behind `opacity-0` — not `visibility: hidden`, which would drop
  the label out of the accessibility tree and leave a pending button with no name; previously a "Save
  changes" button jumped about 20px the moment a request started.
  [docs](https://design.vegastack.com/docs/components/button)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Button `glass`, and the seven colour-in-the-name variants.** The frosted `glass` variant
  had no product consumer; media chrome uses the theme-invariant `--media-*` tokens instead. `success`,
  `warning`, `info`, `destructive-outline`, `success-outline`, `warning-outline` and `info-outline`
  baked a colour into a name and are replaced by the `tone` axis.
  [docs](https://design.vegastack.com/docs/components/button)

- [#60](https://github.com/vegastack/vegastack-design/pull/60) [`8ce8de4`](https://github.com/vegastack/vegastack-design/commit/8ce8de4d8b45936c44023e6d3cd39e7494db48cd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Button is two axes, not fifteen variants.** `variant` is now the SHAPE — `solid` ·
  `soft` · `outline` · `ghost` · `link` · `cta` — and the new `tone` prop is the HUE — `neutral`
  (default) · `destructive` · `success` · `warning` · `info`. Every recipe is written once as ten class
  strings and reads the hue from `--btn-*` custom properties, so all thirty cells share one
  hover/pressed grammar. Rename map: `default` → `solid`, `secondary` → `soft`, `destructive` → `soft`

  - `tone="destructive"`, `success`/`warning`/`info` → `soft` + the matching tone, `{family}-outline` →
    `outline` + the matching tone; `outline`, `ghost`, `link` and `cta` keep their names. A destructive
    action is **never** a solid red button — `tone="destructive"` with `variant="solid"` does not
    type-check.
    [docs](https://design.vegastack.com/docs/components/button)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`disabled` is `aria-disabled`, not the native attribute.** Button, IconButton and
  SplitButton keep their pointer events and stay focusable when disabled, so a Tooltip can explain why
  the action is unavailable. Base UI still suppresses activation. Code asserting `element.disabled`
  should read `aria-disabled` instead.
  [docs](https://design.vegastack.com/docs/components/button)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **IconButton everywhere.** The dismiss, pager and toggle controls that were hand-rolled
  `<button>` elements in Alert, AnnouncementBanner, Dialog, Sheet, Pagination, OnboardingChecklist and
  FilterBar are now `IconButton`, and CopyButton, MessageScrollerButton, ColorPicker, EmojiPicker and
  SplitButton's chevron half compose it too — so they all inherit the matrix, the focus ring, the
  loading contract and the required accessible name. New `iconButtonGeometry(size, shape)` styles an
  icon-only **link**: navigation stays a real `<a>` (PageHeader's back affordance) instead of acquiring
  `role="button"`.
  [docs](https://design.vegastack.com/docs/components/icon-button)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **One size vocabulary: `xs · sm · md · lg`.** The tier every component called `default`
  is now `md`, matching the `--size-*` tokens it was always built from. This is a rename across Button,
  IconButton, SplitButton, Badge, Input, Textarea, Select, Combobox, Avatar, Card, Item, Empty, Kbd,
  Dialog, Switch, Checkbox, RadioGroup, Toggle, ToggleGroup, Segmented, Stat, Spinner, StatusIcon,
  Progress, ProgressIndicator, OTPInput, NumberField, Attachment, ChipInput, Pagination and Sidebar.
  There is no alias — `size="default"` is a type error.
  [docs](https://design.vegastack.com/docs/components/button)

- [#116](https://github.com/vegastack/vegastack-design/pull/116) [`02ba364`](https://github.com/vegastack/vegastack-design/commit/02ba364991737f7a8222fd6007790269d1e7102f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Four controls shipped with utilities silently destroyed, and a `Field > Textarea` was
  unlabelled.** In five places two adjacent class-string literals were concatenated with no
  separating space, so JavaScript welded them into one word and the utility on _both_ sides of the
  seam vanished. The **Switch had no track colour in either state** — measured
  `background-color: rgba(0, 0, 0, 0)` and `padding: 0px` unchecked _and_ checked, with on/off
  conveyed only by thumb position on a `background`-coloured thumb; only a hovered checked switch
  painted, so the control appeared under the cursor and nowhere else. The switch thumb ran on
  Chromium's default curve instead of `--motion-ease-standard`; a focused **OTP** slot wore the global
  2px focus ring that text entry exists to suppress; and the **NumberField** steppers rendered at full
  `--foreground` with no hover step. All four are repaired, and `design-lint` gained a structural
  `class-glue` rule that rejects the seam at the AST — the existing rules read one literal at a time
  and could not see it, which is why `transition-pairing` passed on an element with no ease token.

  `<Field label="…"><Textarea /></Field>` produced a textarea with no `id`, no `aria-labelledby`, no
  `aria-describedby` and no `aria-invalid`: the `<label for>` pointed at nothing, the error message was
  not linked, and axe reported `label` at **critical**. `Textarea` now renders through Base UI's
  `Field.Control`, like every sibling control, so the wiring and the destructive border tint arrive
  automatically. Standalone use is unchanged.

  Also fixed: `aria-invalid` was accepted and inert on a standalone `OTPInput` (it landed on the root,
  never on the slots) and on a standalone `NumberField` (the group's `:has()` selector cannot match the
  group's own attribute); a read-only `EditableCell` with a `select` editor rendered the raw stored
  value where the editable cell rendered the option label; and a `borderless` `Field` showed no resting
  border when invalid.
  [docs](https://design.vegastack.com/docs/components/switch)

- [#67](https://github.com/vegastack/vegastack-design/pull/67) [`9fbeb65`](https://github.com/vegastack/vegastack-design/commit/9fbeb655379d401a1479212671073bafc7978f64) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Helper text moved below the control, and `Field` owns validation feedback.** A field's
  description now renders **under** the control with the error under that — above the control it
  pushed the input away from its own label, and a wrapped description put two lines of prose between
  the two things the eye pairs. The invalid **shake** moved with it: `Input`, `Checkbox`,
  `RadioGroupItem`, `OTPInput`, `NumberField` and `ChipInput` no longer take `shakeSignal` and no
  longer shake on their own — `Field` does, for every control it wraps, so `Textarea` gains the
  behaviour it never had. A bare `<Input aria-invalid>` outside a `Field` still tints its border; wrap
  it in a `Field` for the motion, or move `shakeSignal` onto the `Field`.
  [docs](https://design.vegastack.com/docs/components/field)

  **Inline validation announces as `role="status"`, not `role="alert"`.** `FieldError` and
  `FieldInline`'s error are polite live regions: the person just typed or submitted and is looking at
  the field, and `alert` interrupts whatever the screen reader was saying. `alert` stays reserved for
  something that arrives without being asked for. Tests asserting `getByRole("alert")` on a field
  error should read `getByRole("status")`.
  [docs](https://design.vegastack.com/docs/components/field)

  **Form controls keep their pointer events when disabled.** `disabled:pointer-events-none` is gone
  from Input, Textarea, NumberField, OTPInput, Select, Combobox, ChipInput, Checkbox and RadioGroup,
  matching the Button contract — an unavailable control must stay hoverable so a Tooltip can say why.
  `cursor-not-allowed` and the dim stay; Base UI suppresses activation either way.
  [docs](https://design.vegastack.com/docs/components/input)

- [#67](https://github.com/vegastack/vegastack-design/pull/67) [`9fbeb65`](https://github.com/vegastack/vegastack-design/commit/9fbeb655379d401a1479212671073bafc7978f64) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **One field chrome.** The border/hover/focus/invalid/disabled grammar was copy-pasted in Input,
  Textarea and NumberField, restated a fourth time as slot overrides in Field, and again in Combobox
  and ChipInput. It is now `fieldControl` / `fieldControlGroup` in `@vegastack/design`, which Input,
  Textarea, NumberField, OTPInput, the Select trigger, the Combobox input and its input-group, and
  ChipInput all spread — so retuning the field is one edit.
  [docs](https://design.vegastack.com/docs/components/input)

  **Checkbox, RadioGroup, Switch and the Select trigger hover in both themes, checked included.** A
  state probe found no hover treatment at all on 31 checkbox/radio/switch fixtures, and a ticked
  control read dead under the cursor while an unticked one moved. They now step through the same
  neutral border rung every field wears, and a filled control steps through the solid's own darker
  rungs.
  [docs](https://design.vegastack.com/docs/components/checkbox)

  **NumberField's ± steppers no longer run their hover fill into the field border.** The wash was
  full-bleed, so it met the field's hairline on three sides with a square inner corner against the
  rounded outer one. It is now an inset chip with its own radius; the button keeps the full pointer
  target.
  [docs](https://design.vegastack.com/docs/components/number-field)

  **`Label` is `inline-flex` by default**, so it composes into a sentence instead of breaking the line
  around itself; `layout="block"` is the explicit opt-in for the stacked form row.
  [docs](https://design.vegastack.com/docs/components/label)

  **PasswordInput's eye toggle is an `IconButton`** in the ghost recipe, and the eye swap has no
  motion. It replayed `motion-pop-in` behind a guard whose only job was to stop the animation firing
  on first paint — a tell that the animation did not belong there.
  [docs](https://design.vegastack.com/docs/components/password-input)

  **FieldInline and EditableCell run on `useInlineEdit`**, and FieldInline's rest hover is the shared
  interactive-surface recipe, so it is visible on a card rather than only on the page ground.
  [docs](https://design.vegastack.com/docs/components/field-inline)

  **AutoSaveInput** drops a `cn(className)` no-op, sizes its status slot with `--icon-default` instead
  of a raw `size-4`, and marks its spinner `decorative`.
  [docs](https://design.vegastack.com/docs/components/auto-save-input)

- [#67](https://github.com/vegastack/vegastack-design/pull/67) [`9fbeb65`](https://github.com/vegastack/vegastack-design/commit/9fbeb655379d401a1479212671073bafc7978f64) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **CheckboxGroup** — shared state for a set of checkboxes, with first-class "select all". Base UI
  ships the parent/child arithmetic (`allValues` plus a `parent` child gives the mixed state and the
  whole-set toggle) and the system had no wrapper for it, so DataGrid, DataList and every permissions
  block computed it by hand. There is no `CheckboxGroupItem` — a child is a plain `Checkbox` with a
  `value`.
  [docs](https://design.vegastack.com/docs/components/checkbox-group)

  **`useInlineEdit`** — the click-to-edit machine: draft, commit, cancel, focus restoration and the
  double-commit guard (Enter closes the edit, which unmounts the input, which fires blur, which would
  commit a second time). `FieldInline` and `EditableCell` had each written it, and the copies had
  already drifted — only one re-armed the guard when a controlled host flipped `editing` on, and only
  one restored focus after a keyboard commit. It owns no DOM and no persistence, so it also serves a
  cell editor that is a `Select` popup with no text input at all.
  [docs](https://design.vegastack.com/docs/guides/components)

- [#67](https://github.com/vegastack/vegastack-design/pull/67) [`9fbeb65`](https://github.com/vegastack/vegastack-design/commit/9fbeb655379d401a1479212671073bafc7978f64) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **`selection:*` in form controls** — Input, Textarea, OTPInput, NumberField and the Combobox input
  repainted selected text near-black on near-white. Native selection is what users expect and it
  respects the OS and accessibility settings.
  [docs](https://design.vegastack.com/docs/components/input)

  **`shakeSignal` on Input, Checkbox, RadioGroupItem, OTPInput, NumberField and ChipInput** — the prop
  lives on `Field`, which owns the shake.
  [docs](https://design.vegastack.com/docs/components/field)

  **`Spinner label=""` as the way to say "decorative"** — `decorative` is now the sanctioned spelling.
  `label=""` still means the same thing; it just says it by passing a value that reads as a mistake at
  the call site.
  [docs](https://design.vegastack.com/docs/components/spinner)

- [#107](https://github.com/vegastack/vegastack-design/pull/107) [`cff5ccb`](https://github.com/vegastack/vegastack-design/commit/cff5ccb0c71af274c3607047ba1dc56247f4251b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Text-entry focus** — a text field's border is its only focus channel, and two other states were
  taking it. An `aria-invalid` field kept its destructive border when focused, and a `Field borderless`
  control kept its transparent one, so both showed **no focus indicator at all** (WCAG 2.2 §2.4.7). The
  invalid tint in `fieldControl` / `fieldControlGroup` and on TextEdit's container now stands down on
  `focus`/`focus-within`, `borderless` flattens only while unfocused, and `Input`'s `outline-hidden` —
  lost to a missing space in a string concatenation — applies again. The focus tint is now contrast-gated
  as the composite users actually see: 4.04–4.51:1 light, 6.31–7.72:1 dark.
  [docs](https://design.vegastack.com/docs/components/input)

- [#113](https://github.com/vegastack/vegastack-design/pull/113) [`18e2208`](https://github.com/vegastack/vegastack-design/commit/18e22087c75bdd116554c9cf85523d4be20c7b61) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Two shipped WCAG 1.4.3 failures in brand and status colour, and the three gates that could not
  see them.** The `destructive` `Bubble` was the only place in the registry that used a solid FILL
  token as body text — `text-destructive` over `bg-destructive/(--alpha-soft-surface)` measured
  5.24 / 4.31 / 4.44:1 in light and 2.56 / 2.37 / 1.78:1 in dark across rest/hover/pressed, and its
  light ladder inverted (hover L 0.874, pressed L 0.883) because the pressed step jumped to a
  precomposed token sitting on a different ground. It is now the same soft recipe the four soft
  Buttons use — `bg-destructive-subtle` / `-hover` / `-active` with `destructive-text` ink — measuring
  5.80 / 5.13 / 4.69 light and 6.14 / 5.02 / 4.61 dark, monotone in both. The `tinted` variant's
  pressed step, which composited to L 0.921 against a `surface-3` hover at 0.922, moves to
  `--alpha-ink-tint-strong` so a press is visible. The `cta` Button painted its 0.75rem/400 mono label
  in `text-brand`, a 3.5:1 MARKER value, measuring 3.41 / 3.33 / 3.21:1 in light on the public docs
  playground; the family now ships **`brand-text`**, the page-readable half every chromatic family
  already has, and the label re-measures 5.93 / 5.80 / 5.59 light and 11.41 / 10.90 / 10.13 dark. The
  hovered-link dim (`--alpha-link-hover`, on the `link` Button, every rendered rich-text link through
  `prose`, and PropertyList) composited `success`/`info`/`warning` ink to 4.03–4.11:1 in light at 80%
  and is now 88%, re-measured 4.74–4.83:1. `--alpha-soft-hover` and `--alpha-soft-surface` are
  **removed**: their only consumer was that Bubble line, and `--alpha-soft-hover` was a second, 13pp
  different answer to the role `sd-hooks.mjs`'s `SUBTLE_HOVER_ALPHA` already owns.
  `--font-display` / `--font-pixel` are now bridged into `@theme inline`, so D17's sanctioned Geist
  Pixel flourish is reachable. Gates: `contrast-check.mjs` measures `brand-text` and the link-hover
  composite (both observed failing on the pre-fix theme); `design-lint` gains `fill-token-as-text` and
  `field-group-pairing`, both with negative fixtures; `verify-token-references` and `design-lint` now
  cover `packages/design/src`, where every shared recipe lives and where a bogus token previously
  exited 0; and `verify-docs-base-mirror` now mirrors the `::view-transition-*` reduced-motion
  companion rule the docs copy had silently lost.
  [docs](https://design.vegastack.com/docs/components/button)

- [#98](https://github.com/vegastack/vegastack-design/pull/98) [`2035023`](https://github.com/vegastack/vegastack-design/commit/2035023a124bde7a6fff673365ad8820e0794b55) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **28 new `lucide-animated` icons adopted — the mirror moves 439 → 467.** Upstream had drifted
  28 items ahead of the pinned manifest, and because `tooling/mirror-animated-icons.mjs` fails closed
  on an unexpected upstream item count, `--refresh` could not be run at all. The new items are
  `binary`, `cigarette`, `cigarette-off`, `circle-gauge`, `cloud-backup`, `cloud-sync`,
  `external-link`, `hat-glasses`, `leaf`, `leafy-green`, `link-2`, `monitor-cog`, `palette`,
  `plane-landing`, `plane-takeoff`, `server`, `server-cog`, `server-crash`, `ship-wheel`, `shredder`,
  `soup`, `spray-can`, `ticket`, `tree-deciduous`, `tree-pine`, `user-plus`, `waves-arrow-down` and
  `waves-arrow-up` — each `shadcn add @vegastack/icon-<name>`, each generated by the mirror rather
  than authored, and each inheriting the single `createAnimatedIcon` controller with its
  reduced-motion gate. None replaces an existing icon: the refresh removed nothing, the 439 pinned
  upstream and generated-module hashes are byte-identical, and every new item maps to its own
  `lucide-react` icon module rather than to an alias of one already mirrored. Registry items go
  568 → 596. `tooling/verify-animated-icons.mjs` gains two sanctioned Motion easings
  (`[0.25, 1, 0.5, 1]`, `[0.65, 0, 0.35, 1]`), two durations (0.12s, 0.32s) and a narrow
  staggered-duration form whose base and per-index step are each held to a sanctioned vocabulary; its
  `--self-test` grows to seventeen mutations, two of them new — an off-vocabulary stagger step, and a
  one-digit glyph edit inside one of the newly adopted modules.
  [docs](https://design.vegastack.com/docs/foundations/icons)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **`AttachmentTrigger` shows a real focus indicator.** It dropped `outline-none` and a border
  tint as its only keyboard cue; the standard outline is drawn inset so the card's radius does not
  clip it. A border tint is the text-entry treatment, not a button's.
  [docs](https://design.vegastack.com/docs/components/attachment)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AudioPlayer gains mute and a volume rail in both layouts.** Audio previously had no
  visible volume control at all and mute was reachable only from the M key. The rail is a vertical
  `Slider` opened from the mute button, rendered inline rather than portaled — the video frame is the
  fullscreen element, so a portal to `<body>` would put the rail outside it. The seek thumb is now
  hidden at rest only where a pointer can hover; on touch it stays visible, because otherwise there is
  no scrub affordance at all.
  [docs](https://design.vegastack.com/docs/components/audio-player)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`MediaPlayerControls` moved out of `audio-player` into its own registry item.** It was
  exported from `audio-player` even though the video player was its main consumer. Run
  `shadcn add @vegastack/media-player-controls` and import from `@/components/ui/media-player-controls`;
  `video-player` declares it as a registry dependency, so a fresh `shadcn add @vegastack/video-player`
  pulls it in automatically.
  [docs](https://design.vegastack.com/docs/components/media-player-controls)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Slider's internals are no longer restyled from outside.** Anything reaching into
  `[&_[data-slot=slider-track]]` / `-indicator` / `-thumb` to build a media rail should pass
  `variant="media"` or `variant="overlay"` with `thumb="hover"` instead. The internal slots keep their
  `data-slot` names, but their rest appearance is now the `variant`'s to decide.
  [docs](https://design.vegastack.com/docs/components/slider)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **The video player's tooltips and settings menu are visible in fullscreen.** They portaled
  to `<body>`, which the browser does not paint inside a fullscreen element — the playback-speed and
  quality menus were unusable in fullscreen. `MediaPlayerControls` takes a `portalContainer` and
  `VideoPlayer` passes its frame; the volume panel already avoided this by rendering inline.
  [docs](https://design.vegastack.com/docs/components/video-player)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **The video overlay's seek rail rests at its own thickness and thickens on engagement
  again.** Its `h-1` tied on specificity with the shared track's `h-1.5`, so Tailwind's sort order
  picked the default 6px rail and the hover/focus thickening had nothing to thicken from.
  [docs](https://design.vegastack.com/docs/components/slider)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **A viewer's chosen playback speed no longer resets while the media plays.** The
  media-element effect listed the consumer's `onTimeChange` among its dependencies; `timeupdate` fires
  ~4×/s and re-renders the controls, so a player given an inline callback re-applied
  `defaultPlaybackRate` several times a second and 2× snapped back to 1×.
  [docs](https://design.vegastack.com/docs/components/video-player)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **`Image` lazy-loads and decodes off-thread by default.** `loading="lazy" decoding="async"`
  are now the defaults, matching what MarkdownView already did for its images. Pass `loading="eager"`
  for an above-the-fold hero, where deferring the fetch delays LCP rather than saving it.
  [docs](https://design.vegastack.com/docs/components/image)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Media chrome is theme-invariant.** The video overlay was built on `primary`, which flips
  with the theme — in dark it rendered a near-white scrim behind near-black icons. Scrim, pills and
  ink now come from `--media-scrim`, `--media-scrim-strong` and `--media-foreground`, which are the
  same values in both themes, and a compiled-CSS test pins scrim lightness under 0.3 with overlay ink
  over 0.85. Overlay controls are `IconButton variant="ghost" shape="round"` on the scrim.
  [docs](https://design.vegastack.com/docs/components/video-player)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Media controls keep the system's focus outline.** The `ring-2 ring-ring/50` glow that
  media invented for itself, and the forced-colours carve-out beside it, are gone; the standard 2px
  `:focus-visible` outline applies, inset with `-outline-offset-2` so an `overflow-hidden` frame
  cannot clip it. `tabIndex={0}` now appears only on genuinely scrollable regions.
  [docs](https://design.vegastack.com/docs/components/video-player)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`media-player-controls`** — the shared media transport, lifted out of `audio-player` (which
  owned the video player's controls too). It carries the control surface and `useMediaShortcuts`: ONE
  keyboard map for both players (Space/K play, J/L and arrows skip, M mute, F fullscreen), scoped
  `surface` vs `controls` so a shortcut can never steal a key from the focused control. The
  `assignRef` / `getMediaDuration` / `clampTime` helpers live here as well, instead of in a copy per
  player. `audio-player` drops from 1,431 lines to 305.
  [docs](https://design.vegastack.com/docs/components/media-player-controls)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **`Slider` grows the props the players were faking with descendant selectors.** `variant`
  (`default · media · overlay · bare`), `orientation` (vertical is now supported and is how the volume
  rail is built), `thumb` (`always · hover · none`), `marks` and `showValue`. Every
  `[&_[data-slot=slider-*]]` override in the players is deleted.
  [docs](https://design.vegastack.com/docs/components/slider)

- [#65](https://github.com/vegastack/vegastack-design/pull/65) [`aa5fa0d`](https://github.com/vegastack/vegastack-design/commit/aa5fa0d56884c2690dc00fa5adfd0d31ad199bcd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **`VideoPlayer` gains `controlsVisible`.** `true` pins the overlay open and `false` keeps it
  closed, for kiosk players — and for static fixtures, since the auto-reveal never fires without a
  pointer and the docs page therefore never showed the video controls.
  [docs](https://design.vegastack.com/docs/components/video-player)

- [#64](https://github.com/vegastack/vegastack-design/pull/64) [`2a3fc24`](https://github.com/vegastack/vegastack-design/commit/2a3fc24196b2a94171bce34478cd18a792bdc550) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Rich text is one recipe**, and the bars that promise arrow-key traversal now implement it.

  - **MarkdownView and TextEdit share the `prose` recipe.** Both restated the same heading, paragraph,
    list, quote and code recipe in their own grammar and had already drifted (`h4`–`h6`, tables and
    images existed on one side only). They now wear the same class from `@vegastack/design`, so
    rendered markdown and edited rich text are one typography — asserted structurally: a unit test
    requires every rule of the recipe on both roots, and no typography of their own.
    TextEdit's fenced-code block stops being a third copy of `CodeBlock`'s surface,
    and the editor's links no longer all light up when the editor itself is hovered.
  - **TextEdit's formatting row is a Base UI `Toolbar`** — one tab stop, arrow keys across three
    labelled groups, `Shift`+`Tab` out. It was a `role="toolbar"` of eight independent tab stops.
  - **ActionBar is a Base UI `Toolbar`** with new `ActionBarButton` and `ActionBarSeparator` parts.
    Compose the actions from them: a toolbar builds its single tab stop from the items that register
    with it, so a bare `<Button>` renders but keeps its own tab stop.
  - **ActionBar and MessageScrollerButton use the shared `motion-dock-in` / `motion-dock-out` pair**
    instead of two copies of a recipe that exited more slowly than it entered, with a scale on a bar
    that slides off its own edge.
  - **MessageScrollerButton defaults to `variant="outline"`** with no inline colour override — after
    the Button matrix, `outline` already is a page-coloured face with the one hairline and the
    surface-ladder hover.

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **dashboard-01's KPI labels no longer truncate.** Every stat label was cut at the 2-column width
  ("Active agen…", "Tasks compl…", "API calls (24…"). The label now wraps to two lines across the full
  header and the trend badge sits on the value row, beside a short mono figure; the header breadcrumb
  collapses at `maxItems={2}` so it stays one line at 320px.
  [docs](https://design.vegastack.com/docs/blocks/dashboard-01)

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **`useIsMobile` reported `false` on the server**, so SSR rendered the desktop layout on a phone
  until the effect ran — Board enabled pointer drag and then disabled it. It now renders the
  `serverFallback` the caller declares. `usePlatform`'s `isTouch` was frozen at the post-hydration
  value; the primary pointer can change mid-session — a 2-in-1 detaching its keyboard — and a drag
  affordance gated on `isTouch` has to follow it, so that half is now the live `(pointer: coarse)`
  query.
  [docs](https://design.vegastack.com/docs/guides/components)

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **ParticleField froze the brand colour of the theme it mounted in.** The ink was read once, into
  a `const`, inside an effect keyed on nothing the theme touches — so a light-mounted field kept the
  light `--brand` after a toggle to dark until something forced a remount. It now reads the canvas's
  own resolved `color` per frame, and the single static reduced-motion frame repaints on a theme
  change too.
  [docs](https://design.vegastack.com/docs/components/particle-field)

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **LogoRow shows marks, not links.** The underline is gone — wordmarks rest in
  `text-muted-foreground` and lift to `text-foreground` on hover, because a wall of underlined text
  reads as a paragraph of links. Cell seams are logical (`-ms-px border-s`), so RTL keeps its inner
  rules instead of doubling the outer edge, and `wallColumns` is now a MAXIMUM over an `auto-fill`
  track with an 8rem cell floor: a 4-column wall at 320px gave 80px cells and clipped every mark.
  [docs](https://design.vegastack.com/docs/components/logo-row)

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **PlanCard's promoted plan is a ladder rung, not a border colour.** It now lifts onto `surface-3`
  with its hairline tinted `primary` at `--alpha-outline-border`. A full-strength `border-primary`
  read as the active/invalid state of a form control — the wrong signal on a card someone is being
  invited to choose.
  [docs](https://design.vegastack.com/docs/components/pricing-section)

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **`mergeRefs` no longer ships from the `use-animation-replay` registry item, and
  `media-player-controls` no longer exports `assignRef`.** Both were spellings of the same merge; the
  one implementation now lives in `@vegastack/design` and every registry file imports it there
  alongside `cn`. `grep -rn 'typeof ref === "function"' packages/ui/registry/ui` is 0.
  [docs](https://design.vegastack.com/docs/guides/components)

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **`SettingsSection` gained `titleAs`** (`h2`…`h6`, default `h3`). A settings page nests sections
  at different depths, and a hard-coded `<h3>` everywhere breaks heading navigation. The visual size is
  unchanged; only the document structure moves.
  [docs](https://design.vegastack.com/docs/components/settings-row)

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **StaggeredTextReveal waits for the scroll** (`whenVisible`, on by default). A reveal below the
  fold used to finish before anyone scrolled to it. The gate only ever REMOVES the reveal — the
  server-rendered markup animates and the client pulls off-screen words back before the first paint —
  so a page whose JavaScript never runs still shows its text.
  [docs](https://design.vegastack.com/docs/components/staggered-text-reveal)

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Testimonial takes its quotation marks from CSS.** The quote renders inside a `<q>`, so the
  browser inserts the pair the ACTIVE language uses (`„…“`, `« … »`, `「…」`) instead of the hard-coded
  English `“…”` — which also kept the marks out of the copied text.
  [docs](https://design.vegastack.com/docs/components/testimonial)

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`use-media-query`** — the system's one `matchMedia` subscription, on `useSyncExternalStore`
  with a caller-declared `serverFallback`. Five files each hand-rolled the same `useState(false)` +
  `useEffect` shape, and every one of them reported `false` on the server, so a phone rendered the
  DESKTOP branch of every JS-driven layout until an effect ran. Ships `usePrefersReducedMotion` as its
  named reduced-motion reader; `useIsMobile` and `usePlatform`'s touch half are now one-liners over it.
  [docs](https://design.vegastack.com/docs/guides/components)

- [#73](https://github.com/vegastack/vegastack-design/pull/73) [`fdaed05`](https://github.com/vegastack/vegastack-design/commit/fdaed057ba85871fe99849a2cdaea0bdc3d5ee14) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **The collapsed-breadcrumb trigger was a 20×20 pointer target.** Its visible box was the 20px
  `BreadcrumbEllipsis` glyph and nothing expanded it, so the one control that reveals a trail's
  hidden segments sat under the WCAG 2.5.8 24×24 CSS px floor — measured 20.00×20.00 on all three
  breadcrumb fixtures. `BreadcrumbCollapsed`'s trigger now carries a transparent `::before`
  expansion (`relative before:absolute before:-inset-0.5`) that brings the EFFECTIVE target to
  exactly 24×24 with no change to the visible glyph and no change to the trail's line height; 2px per
  side stays inside `BreadcrumbList`'s 6px gap, so it never reaches into a neighbouring segment.
  `BreadcrumbEllipsis` is decorative and stays 20px — its doc comment now says the wrapping trigger
  owns the target, and the manual-composition example demonstrates it.
  [docs](https://design.vegastack.com/docs/components/breadcrumb)

- [#73](https://github.com/vegastack/vegastack-design/pull/73) [`fdaed05`](https://github.com/vegastack/vegastack-design/commit/fdaed057ba85871fe99849a2cdaea0bdc3d5ee14) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Four navigation and layout accessibility defects.** **`BreadcrumbPage` announced the current
  page as a disabled link** — it rendered `<span role="link" aria-disabled="true">`, so screen readers
  described a non-interactive segment as a dimmed link; it is a plain `<span aria-current="page">`,
  and the ARIA misuse was inherited from shadcn. **Focus rings were clipped on scroll viewports** —
  `ScrollArea`'s and `MessageScroller`'s viewports and the sidebar rail offset their focus outline
  OUTWARD under a clipping ancestor, so the ring was cut in half or lost; all three inset it now.
  **Every shell and sidebar docs fixture rendered a duplicate `<main>`** inside the docs page's own,
  failing axe's `landmark-no-duplicate-main`; they render `landmark="region"`. And **`TabsContent`,
  `BreadcrumbCollapsed`'s trigger and `AppShell`'s skip link each restated the global
  `:focus-visible` rule** — two copies of one rule can only drift, so the copies are gone.
  [docs](https://design.vegastack.com/docs/components/breadcrumb)

- [#73](https://github.com/vegastack/vegastack-design/pull/73) [`fdaed05`](https://github.com/vegastack/vegastack-design/commit/fdaed057ba85871fe99849a2cdaea0bdc3d5ee14) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Navigation and layout take one selection recipe and one hover geometry.** **Tabs**,
  **Segmented**, **Toggle** and **ToggleGroup** move onto the shared `selectedChipVariants` recipe
  from `@vegastack/design`, and a **selected** chip now hovers and presses again — it used to be
  excluded from both by `not-data-pressed:*`/`not-data-[active]`, so the one chip a user is most
  likely to click was the one that answered nothing. The **Tabs `line`** trigger's hover wash used to
  end exactly on the rule the underline indicator rides along, in both orientations; it is held one
  4px step off it with a logical margin, so the vertical variant mirrors onto the inline-start rail
  and RTL follows for free. **`SidebarProvider`** gains `persist` (default `true`) around the cookie
  write: `persist={false}` keeps the component out of `document.cookie` entirely and `onOpenChange`
  fires either way, so a host under a consent regime persists the state itself and loses nothing — the
  docs section is renamed from "SSR persistence" to "Persistence". **`ScrollArea`**'s viewport is a
  tab stop only once its content actually overflows, measured on mount and on resize; Board's column
  viewports inherit it. **`AppShellContent`** and **`SidebarInset`** gain `landmark="region"`, which
  renders a `<div role="region">` instead of a `<main>` for a shell embedded in a page that already
  owns one. **`SidebarTrigger`** is an `IconButton` rather than a hand-rolled `useRender` button, so
  it inherits the one box, ink and hover/pressed grammar, and **`PageHeader`**'s back affordance swaps
  its physical `-ml-2` for a logical `-ms-2`. **`PageHeader`**'s active favourite star fills with
  `foreground` instead of `warning` ink, which read as caution on a control that means "I marked
  this".
  [docs](https://design.vegastack.com/docs/components/tabs)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **`AlertDialogContent intent`** — it wrote a `data-intent` hint and nothing else, leaving
  two props named for one concept with one of them inert. `AlertDialogAction intent` is the single
  owner of a confirmation's tone.
  [docs](https://design.vegastack.com/docs/components/alert-dialog)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`floating-surface`** — the shared floating-overlay module every anchored overlay now
  composes: one `Portal → Positioner → Popup (→ Viewport)` composer, one theme-scope hand-off across
  the portal boundary, one arrow, and four painted surfaces (`panel` at the 16px tier, `menu` at list
  density, `tooltip` as the inverted ink chip, `navigation` for the morphing mega-menu). It also owns
  `menuItemVariants` — the one list-item recipe behind menu items, select options, combobox options and
  command rows — and `PanelSearchFrame`, the in-panel search row.
  [docs](https://design.vegastack.com/docs/components/floating-surface)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Menu items take `tone`, not `variant`.** `DropdownMenuItem`, `ContextMenuItem` and
  their checkbox/radio siblings use `tone="destructive"`, matching Button's tone axis. The state
  attribute moves with the prop: items expose `data-tone`, not `data-variant`.
  [docs](https://design.vegastack.com/docs/components/dropdown-menu)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Hand-written `100dvh` overlay height calcs** — replaced by
  `--layout-overlay-max-height` and Base UI's `--available-height`.
  [docs](https://design.vegastack.com/docs/components/dialog)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Popover** and **Select** document their modality. Both are modal by default so the page
  cannot scroll out from under an open panel; pass `modal={false}` for a lightweight one. Combobox
  stays non-modal and says why in its source.
  [docs](https://design.vegastack.com/docs/components/select)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Overlay motion follows one measured scale.** Every floating surface enters and leaves at
  `duration-fast` (150ms); NavigationMenu takes `duration-base` (200ms) because it resizes between
  items rather than simply appearing; the modal family — Dialog, AlertDialog, Sheet — is
  `duration-base`. Timings were measured against Vercel and Linear rather than chosen.
  [docs](https://design.vegastack.com/docs/foundations/motion)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Overlay padding has two tiers, not per-surface literals.** 24px (`p-6`) for Dialog,
  AlertDialog and Sheet; 16px (`p-4`) for Popover and HoverCard; menus keep list density. Panel widths
  come from `--panel-width-*`, and a viewport-capped popup uses Base UI's `--available-height` instead
  of a hand-written `100dvh` calc. `DialogContent` and Command size through `size`.
  [docs](https://design.vegastack.com/docs/components/dialog)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Popover**, **HoverCard**, **Tooltip**, **DropdownMenu**, **ContextMenu**, **Select**,
  **Combobox**, **NavigationMenu** — eight lookalike overlays became one module. Each now composes
  `floating-surface` instead of restating its own portal, positioner, popup surface, arrow and
  theme-scope plumbing. `ContextMenu` is bound to the same item parts as `DropdownMenu` through
  `createMenuParts` (Base UI's `ContextMenu` namespace re-exports `Menu`'s parts verbatim), so the two
  menus can no longer drift.
  [docs](https://design.vegastack.com/docs/components/floating-surface)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **In-panel search fields are a `searchbox`.** Every panel-search row renders
  `type="search"`, so `ShortcutOverlay`'s filter (and any other field inside the shared row) exposes the
  `searchbox` role rather than a generic textbox. Selecting one by role in a test or script must change
  with it.
  [docs](https://design.vegastack.com/docs/components/shortcut-overlay)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Command**, **Combobox**, **EmojiPicker**, **ShortcutOverlay** — the in-panel search row
  is one recipe. A bordered `Input` inside a bordered popup drew two borders; `PanelSearchFrame` is a
  sticky, full-bleed header row with a leading glyph, no box of its own and a hairline below.
  [docs](https://design.vegastack.com/docs/components/command)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`Sheet` runs on Base UI's `Drawer`.** It gains swipe-to-dismiss, snap points (`snapPoints` /
  `snapPoint` / `onSnapPointChange` pass straight through) and `SheetVirtualKeyboardProvider` for
  bottom sheets containing fields. `side` moves from `SheetContent` to the `Sheet` root, because it
  selects the dismiss gesture as well as the pinned edge, and a `side` on the content could disagree
  with the gesture. `SheetContent` now sizes through `size` — `sm · md · lg · full` from the shared
  `--panel-width-*` vocabulary replaces `className` width overrides, and one tier means a width on a
  `left`/`right` sheet and a height on a `top`/`bottom` one. Swipe is always an addition: `Esc`, the
  close button and a backdrop press still close the panel.
  [docs](https://design.vegastack.com/docs/components/sheet)

- [#90](https://github.com/vegastack/vegastack-design/pull/90) [`d5e2de2`](https://github.com/vegastack/vegastack-design/commit/d5e2de2b3ea2f3e74bab8548b0a5e9fd1d4a1d99) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Toasts run on Base UI, and the `toast()` API changed with them.** `sonner` is removed from the
  system and the registry item is renamed `sonner` → `toast`. `toast()` now takes a title plus Base
  UI's options: `action: { label, onClick }` becomes `actionProps: { children, onClick }`, `duration`
  becomes `timeout` (and `0`, not `Infinity`, disables auto-dismiss), and ids are strings.
  `toast.message` is gone — it was `toast()`. `toast.custom` now renders the toast BODY inside a real
  toast, so a custom notification keeps stacking, swipe-to-dismiss, `Escape` and the live region
  instead of opting out of them. Resolving a loading toast is `toast.update(id, …)` rather than
  re-firing with the same id. `Toaster` loses sonner's props: `position` values are logical
  (`bottom-end`, not `bottom-right`), `expand` is gone because the stack expands on hover by design,
  and `offset` / `mobileOffset` / `theme` are gone — the viewport carries the safe-area insets itself
  and reads the theme from the cascade. `VegaStackProvider` always mounts the toast context now:
  `toaster={false}` still suppresses the visible viewport — the part that must not mount twice — but
  the provider `toast()` writes into is unconditional, so a host rendering its own `<Toaster />`
  shares one queue. `@vegastack/design` gains `TIMINGS.tooltipOpenDelayMs` /
  `TIMINGS.tooltipCloseDelayMs`, which the provider applies to `Tooltip.Provider` so every tooltip in
  an app shares one rhythm. `@vegastack/design-tokens` gains a third z band, `--z-toast` (60): the
  toast viewport mounts with the app provider, before any dialog exists, so DOM order alone would put
  every later-opened dialog on top of it — and a toast fired from inside a modal must stay visible.
  Sonner supplied that from its own private z-index, which is why elevation doctrine carried a
  library-shaped exception; it is now a token with exactly one caller.
  [docs](https://design.vegastack.com/docs/components/toast)

- [#75](https://github.com/vegastack/vegastack-design/pull/75) [`45cde26`](https://github.com/vegastack/vegastack-design/commit/45cde26d287595d2a0d4d2413320d004badd1f0d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 The **DatePicker caption dropdown** was a 21px-tall pointer target. `captionLayout="dropdown"`
  renders a transparent `<select>` stretched over the caption root (`absolute inset-0`), and that root
  — an `items-center` child of a 32px row — collapsed to its 21px line box, so the real control
  measured 50.36×21.00 against the system's 24px effective-target floor (WCAG 2.2 §2.5.8). The root now
  takes `self-stretch`, handing the select the row's full height. Nothing in that root paints, so the
  month/year label and its chevron are pixel-identical. Its entry in the geometry lane's `EXCLUDED`
  map is deleted. [docs](/docs/components/date-picker)

- [#75](https://github.com/vegastack/vegastack-design/pull/75) [`45cde26`](https://github.com/vegastack/vegastack-design/commit/45cde26d287595d2a0d4d2413320d004badd1f0d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`CountrySelect` / `RegionSelect` internals.** `COUNTRIES`, `Country`, `getCountryByCode`,
  `REGIONS_BY_COUNTRY`, `Region`, `getRegionsByCountry` and `hasRegions` are no longer exported from
  `country-select` / `region-select`, and `region-select-data.ts` is gone — import `COUNTRIES`,
  `REGIONS`, `getCountryByCode` and `getRegions` from `@/lib/geo-data` (`getRegionsByCountry` →
  `getRegions`; `hasRegions(c)` → `getRegions(c).length > 0`). `RegionSelect` no longer clears by
  re-selecting the current state; clearing is the explicit `clearable` control on the trigger, on by
  default. Both selects now render a wrapper, so `data-slot="country-select"` / `"region-select"` is
  on the wrapper and the trigger carries the `-trigger` suffix.

- [#75](https://github.com/vegastack/vegastack-design/pull/75) [`45cde26`](https://github.com/vegastack/vegastack-design/commit/45cde26d287595d2a0d4d2413320d004badd1f0d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DatePicker, Board and Dropzone.** DatePicker and DateRangePicker triggers are `w-full` like
  every other form control: the fixed `w-56` and `w-72` were the only fixed-width controls in the
  system and overflowed a 320px content area. The calendar caption is now a real `auto 1fr auto` grid
  (`navLayout="around"`) instead of an absolutely positioned nav over a `px-7` clearance, and the
  selected day carries a pressed rung (`hover:bg-primary-hover active:bg-primary-active`) instead of
  pinning its rest fill. Board's grab cursor appears only where a pointer drag can actually start and
  its column body height is the new `columnMaxHeight` prop. Dropzone paints the drag-over state on its
  own surface, so a dropzone wrapping anything other than an `Empty` finally shows one, and a new
  `dragState` prop paints either state for documentation and automated checks.
  [docs](/docs/components/date-picker)

- [#75](https://github.com/vegastack/vegastack-design/pull/75) [`45cde26`](https://github.com/vegastack/vegastack-design/commit/45cde26d287595d2a0d4d2413320d004badd1f0d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`geo-data` and `drag-item`** — the first two `registry:lib` items: plain `.ts` modules that
  install under a consumer's `lib` alias and are pulled in automatically as dependencies. `geo-data`
  holds the ISO 3166-1 country list, the states/provinces map and their two lookups, so a consumer
  installing both geography selects copies the data once (`region-select.json` 67 KB → 7.4 KB).
  `drag-item` holds the one visual recipe for a `use-drag-reorder` item — drop-edge hairlines, lift
  dim, pending shimmer — which `Board` and `SortableList` had each copied.
  [docs](/docs/guides/components)

- [#75](https://github.com/vegastack/vegastack-design/pull/75) [`45cde26`](https://github.com/vegastack/vegastack-design/commit/45cde26d287595d2a0d4d2413320d004badd1f0d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`searchable-select`** — the one Select-shaped Combobox preset: a full-width trigger, the shared
  in-panel search row, a check on the selected row, a `--anchor-width` panel and an optional clear
  control. `CountrySelect` and `RegionSelect` are now thin data-fed wrappers over it. Two rules it
  exists to hold: selection runs through Base UI's `value`/`onValueChange` and nothing else (the old
  `RegionSelect` computed the value inside each row's click handler with the root deliberately
  unwired, so keyboard <kbd>Enter</kbd> and a pointer click reached it by two different paths), and
  the clear control is a SIBLING of the trigger, never a child, because an interactive control may not
  contain another. [docs](/docs/components/searchable-select)

- [#61](https://github.com/vegastack/vegastack-design/pull/61) [`6d25185`](https://github.com/vegastack/vegastack-design/commit/6d2518573d9e375d333d5a88cba2d2969ffd1160) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **A table's selection checkbox did not own its own 24px hit area.** `TableHead` and `TableCell`
  collapsed the trailing padding of a checkbox column to `pe-0`, so the checkbox's 6px `::before`
  overhang fell outside its own cell — the neighbouring header's sort control owned part of the
  centred 24×24 square. Both cells now use `pe-2`, the least that contains the target, and the sort
  control no longer carries a negative inline margin (`SortableHead` narrows its own cell padding
  instead, so the label alignment is unchanged).
  [docs](https://design.vegastack.com/docs/components/table)

- [#61](https://github.com/vegastack/vegastack-design/pull/61) [`6d25185`](https://github.com/vegastack/vegastack-design/commit/6d2518573d9e375d333d5a88cba2d2969ffd1160) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`data-table-parts`** — the chrome `DataList` and `DataGrid` had each grown separately: the sort
  header, the select-all / per-row selection arithmetic, the skeleton rows, the empty row and the
  column class rules, twice each. They now come from one registry item, installed automatically with
  either renderer through `registryDependencies`. `SortableHead` and `SortHeaderButton` compose the
  system `Button` instead of a hand-rolled `<button>`, and emit `aria-sort` on every sortable column
  (`"none"` included). The doctrinal split is unchanged — `DataList` stays presentational, `DataGrid`
  keeps its engines.
  [docs](https://design.vegastack.com/docs/components/data-table-parts)

- [#61](https://github.com/vegastack/vegastack-design/pull/61) [`6d25185`](https://github.com/vegastack/vegastack-design/commit/6d2518573d9e375d333d5a88cba2d2969ffd1160) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Two focus rings that never painted.** Charts were focusable with no visible ring — recharts'
  `accessibilityLayer` makes the plot `<svg>` a tab stop, and `ChartContainer`'s own
  `.recharts-surface` outline reset then poisoned `--tw-outline-style` on the very element that takes
  focus, so even the global `:focus-visible` rule resolved to `outline-style: none`. The reset is now
  scoped to `:not(:focus-visible)`. And the `DataGrid` roving cell's ring was clipped, because the
  cell lives inside the table's scroll viewport, which clips its overflow — it is now inset.
  `PropertyList` values stop truncating for the same reason: the `overflow: hidden` that `truncate`
  implies was clipping the focus ring of any link inside a value.
  [docs](https://design.vegastack.com/docs/components/chart)

- [#61](https://github.com/vegastack/vegastack-design/pull/61) [`6d25185`](https://github.com/vegastack/vegastack-design/commit/6d2518573d9e375d333d5a88cba2d2969ffd1160) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **`Table`, `DataList`, `DataGrid`, `ComparisonMatrix`, `Terminal`** — a scroll viewport is now a
  named, keyboard-reachable region, and it is measured rather than guessed. A wide table could
  previously only be scrolled with a pointer (axe `scrollable-region-focusable` on the Table page and
  the dashboard block), while `ComparisonMatrix` and `Terminal` carried an unconditional tab stop that
  was dead on every instance that fits. Each viewport now measures itself through `useOverflow` and
  takes a tab stop **only while it can actually scroll**; name it with `scrollLabel` (falling back to
  the table's `aria-label`) and it is exposed as `role="region"`, unnamed it stays a plain focusable
  container. Its focus outline is inset, because the viewport clips its own overflow. Names and roles
  do not move with the measurement — `Terminal`'s name and `group` role stay unconditional. `Table`
  and `Terminal` both stay server-safe: the measurement lives in a `'use client'` leaf
  (`table-scroll-region.tsx`, `terminal-body.tsx`).
  [docs](https://design.vegastack.com/docs/components/table)

- [#61](https://github.com/vegastack/vegastack-design/pull/61) [`6d25185`](https://github.com/vegastack/vegastack-design/commit/6d2518573d9e375d333d5a88cba2d2969ffd1160) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **`DataGrid`, `DataList`, `Table`, `PropertyList`, `Chart`** — the rest of the table-family pass.
  `DataGrid` gains `columnPicker` (default `true`): the "Columns" picker used to render whenever the
  grid had any columns — i.e. always, even for a three-column read-only grid — and it now sits in the
  toolbar's trailing slot beside the hidden-columns hint. `DataList` and `DataGrid` gain a `mono`
  column flag (mono numeral face plus `tabular-nums`, `nowrap` by default) and a `nowrap` flag;
  together with the shared chrome that is 249 fewer lines across the two files. `TableRow` no longer
  tints the header row on hover — it styles every row it renders, including the header row the two
  renderers build with it, so hovering a header washed it as if it were actionable. `PropertyList`
  becomes a container query: the label track was a fixed 112px regardless of the pane, and is now
  content-sized above an 80px floor at `@xs` and stacked below it, with values wrapping instead of
  truncating. `Chart` moves axis labels from 11px to 12px (11px is reserved for mono) with the
  numerals on the mono `text-code-sm` tier, and the tooltip follows.
  [docs](https://design.vegastack.com/docs/components/data-grid)

- [#61](https://github.com/vegastack/vegastack-design/pull/61) [`6d25185`](https://github.com/vegastack/vegastack-design/commit/6d2518573d9e375d333d5a88cba2d2969ffd1160) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Table cells wrap by default.** Every head and cell carried `whitespace-nowrap`, so one long
  value forced the whole table to scroll instead of wrapping at a word boundary. Body cells now use
  `overflow-wrap: anywhere` over a `--table-cell-min-width` floor, and scrolling is reserved for
  tables that are genuinely wide. Two column shapes opt back out automatically — `align="end"` figures
  and the new `mono` columns — and `DataListColumn.nowrap` / `DataGridColumn.nowrap` override the
  inference either way. A layout that relied on single-line cells should set `nowrap: true` (or
  `whitespace-nowrap` on a raw `TableCell`). Two further breaks land with it: `DataGrid`'s `mobile`
  posture now defaults to `"merge"` rather than `"hidden"`, so overflow columns stack into the primary
  cell instead of disappearing — `mobile: "hidden"` is still available, and when it drops anything the
  toolbar states "N columns hidden"; and `Table`'s `containerClassName` is removed, because it did
  exactly what `containerProps.className` does.
  [docs](https://design.vegastack.com/docs/components/table)

- [#61](https://github.com/vegastack/vegastack-design/pull/61) [`6d25185`](https://github.com/vegastack/vegastack-design/commit/6d2518573d9e375d333d5a88cba2d2969ffd1160) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`use-overflow`** — the system's one overflow measurement, live across resizes AND content
  growth: it observes the element and its children, so a table widening inside a fixed viewport is not
  missed. It backs `TruncatedText`'s clipping check, the `Table` scroll region's focusability,
  `ComparisonMatrix` and `Terminal`'s command pane.
  [docs](https://design.vegastack.com/docs/components/table)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **EditableCell**, **ChipInput**, **DataGrid**, **CopyButton**, **SortableList**,
  **Board**, **Dropzone** — all announce through `use-announcer`, one live region each, replacing five
  identical hand-rolled `{ text, seq }` regions plus CopyButton's. EditableCell's visible status slot is
  no longer itself a live region, so it stops announcing its own icon swaps. `Pagination`'s
  `PaginationLink` takes its hover and pressed steps from `surfaceInteractive` instead of restated
  `hover:bg-surface-2` / `active:bg-surface-3` literals.
  [docs](https://design.vegastack.com/docs/components/editable-cell)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`useDragReorder` and `useFileDrop` return `Announcer`, not `getLiveRegionProps()`.** Render
  `<reorder.Announcer />` / `<drop.Announcer />` in place of
  `<span {...reorder.getLiveRegionProps()} />`. The props-getter shape could not keep the region
  mounted across an announcement, which is the property that makes it audible.
  [docs](https://design.vegastack.com/docs/components/sortable-list)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Tag**, **FilterChip**, **ComboboxChip**, **ChipInput**, **TagGroup** — all now compose
  the `chip` primitive. Three consequences are visible: a `Tag` is 28px rather than 20px and a
  `FilterChip` is a pill rather than a rounded rectangle (chips are `rounded-full` by doctrine); the
  neutral chip rests on `surface-1` and an applied filter sits on `surface-2` instead of the `accent`
  alias; and every remove control is the same 24×24 target. That last one fixes `ComboboxChipRemove`, a
  bare 16px box with no hit-area expansion at all (a WCAG 2.5.8 failure), and retires `Tag`'s
  `::before` hit area, which a nested native `<button>` clipped and so never actually expanded
  anything. TagGroup's `+N` overflow control is itself a chip, so the whole 28px pill is the pointer
  target and its hover/pressed steps come from the shared `surfaceInteractive` recipe rather than a
  hand-written descendant selector.
  [docs](https://design.vegastack.com/docs/components/chip)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`chip`** — THE labelled pill, and the only one. `hue` (10 decorative tag hues, or neutral) ×
  `size` (`sm` 28px inline · `md` 32px control-scale) × `active` (the neutral chip's promotion to the
  `surface-2` selection rung), with `onRemove` mounting a round ghost `IconButton size="xs"` whose
  **real** border box is 24×24. `Tag`, `FilterChip`, `ComboboxChip` and ChipInput's chips are all this
  one primitive composed through Base UI `render`.
  [docs](https://design.vegastack.com/docs/components/chip)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`Pagination` no longer hard-codes its accessible name.** It renders a plain `<nav>`
  (no `role="navigation"`) and `aria-label` defaults to "Pagination". A page with more than one pager
  must name each one — two identically named landmarks are an axe `landmark-unique` failure.
  [docs](https://design.vegastack.com/docs/components/pagination)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **`TagHue`** — the hue vocabulary moved to the Chip primitive and is exported as
  **`ChipHue`** from `@vegastack/chip`. `Tag`'s `hue` prop is unchanged; only the type's name and home
  moved.
  [docs](https://design.vegastack.com/docs/components/chip)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`use-announcer`** — the one polite live region. Destructure `announce` and `Announcer`
  from `useAnnouncer()` and render the `Announcer` element once per component. It keeps the region
  mounted and observed from first paint, re-keys it per call so an identical consecutive announcement
  is still spoken, and holds its state outside the host so announcing no longer re-renders a whole
  DataGrid.
  [docs](https://design.vegastack.com/docs/guides/components)

### Patch Changes

- [#118](https://github.com/vegastack/vegastack-design/pull/118) [`78ed487`](https://github.com/vegastack/vegastack-design/commit/78ed48741747429211c1ab3a25f914fe348ae076) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 **The `input` and `textarea` summaries no longer promise a focus ring they never had.** Both
  text-entry controls signal focus with a border tint, not an outline — that is the rule in
  [Accessibility](https://design.vegastack.com/docs/foundations/accessibility) and it is what the
  shared field recipe implements — but `component-contracts.json`, the machine authority that feeds
  the shipped design-system skill, still described "a focus-visible ring" for each. Both summaries are
  corrected, so an agent reading the packaged skill roster is told what the components actually do.
  The other 114 component summaries were audited for the same class of claim and hold.

  Doctrine, in the same pass: `react-markdown` and `remark-gfm` are now sanctioned renderer engines
  rather than an undocumented exception, and two version decisions are written down with their
  evidence — TypeScript stays at 6.0.3 while no shipped `typescript-eslint` supports TypeScript 7, and
  `tw-animate-css` stays bundled in `preset.css` because it is consumer-facing API that
  [Quickstart](https://design.vegastack.com/docs/guides/quickstart) and
  [Troubleshooting](https://design.vegastack.com/docs/guides/troubleshooting) both document.

- [#54](https://github.com/vegastack/vegastack-design/pull/54) [`d5c960a`](https://github.com/vegastack/vegastack-design/commit/d5c960a3e704f730893303fe0aef1d4b49812ce3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 **`verify-component-contracts --write-data-attributes`** records each registry part's
  `data-*` attributes and CSS variables in `component-contracts.json`, extracted from the canonical
  source through the TypeScript AST, so the docs API tables and the agent markdown export list them.
  The default mode fails when the contract drifts from the source, and a `--self-test` drifts a
  `dataAttributes` record in memory and requires the reconciliation to reject it — so the gate cannot
  pass by never having run.
  [docs](https://design.vegastack.com/docs/components/dialog)

- [#108](https://github.com/vegastack/vegastack-design/pull/108) [`c352ba9`](https://github.com/vegastack/vegastack-design/commit/c352ba92c213e178d411e435e36fda2eac0e49a8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 **A component page's `status` and `since` are now machine authorities, not hand-typed prose.**
  Both are recorded per component in `packages/ui/component-contracts.json`, written onto the page by
  `pnpm design:derived`, and compared against the contract by `tooling/content-lint.mjs`, so a page
  cannot claim a status or an origin version the contract does not hold. `status` was 116 identical
  `stable` strings with nothing behind them; every component is genuinely `stable` — each has a
  registry item, a docs page, a preview and required test coverage, and no ledger, changelog or source
  records a deprecation or a preview-quality component. `since` was derived once from
  `git log --follow` and is now pinned data, never computed: the values were verified against
  /CHANGELOG.md's enumerated release lists (0.2.0 1/1, 0.3.0 12/12, 0.4.0 12/12, 0.5.0 2/2) and
  against `packages/ui/registry.json` as it stood at each release commit (0.1.0 82/82). That check
  corrected one page — **MediaPlayerControls** now reads `since: 0.7.0`, not 0.5.0: `--follow` had
  walked into the `audio-player` source it was extracted from, while the item itself has never
  shipped. A component authored between releases carries the next version, and
  `tooling/version-sync.mjs` re-stamps it at version time with the version actually being released, so
  a different bump than the author guessed cannot publish a wrong `since`.
  [docs](https://design.vegastack.com/docs/components/media-player-controls)

- [#111](https://github.com/vegastack/vegastack-design/pull/111) [`6a5a49e`](https://github.com/vegastack/vegastack-design/commit/6a5a49e4da7d48bf2ac6ee583e587b4ffccf0e8a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **A `Timeline`'s last row lost the bottom of its pointer target.** `TimelineItem`'s `<li>` uses
  `content-visibility: auto` for render skipping, which brings paint containment with it, so anything
  a child paints outside the box is clipped and stops being hit-testable. `timeline-content` dropped
  its bottom padding on the last item, and a trailing `RelativeTime` — whose 24px pointer target comes
  from a 4px `before:-inset-y-1` overhang — had that overhang fall outside the clip: the effective
  target collapsed to the row's own 23px, under the WCAG 2.2 SC 2.5.8 floor. The last row now keeps
  4px of bottom padding, exactly the depth of that hit area. Trailing whitespace under the final row
  grows by 4px; nothing else moves.

- [#110](https://github.com/vegastack/vegastack-design/pull/110) [`1b11aa1`](https://github.com/vegastack/vegastack-design/commit/1b11aa1f7e65d9e66f9f50f28e8db47a09a6402b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Pointer targets** — nine WCAG 2.2 §2.5.8 misses recorded by the geometry lane are closed at
  the root. `IconText`'s row and a `Marker` rendered as a link or a button each carry an invisible
  hit area, so a clipped row and an action marker measure 24px to the pointer and not one pixel
  differently to the eye. In the docs, the attachment demo composed its actions above the card
  trigger — the reverse of the documented order, which made the remove button unclickable — the
  scroll-fade demos now reflow at 320px instead of scrolling the page sideways, and the
  message-scroller outline entries sit on a target-sized pitch. The lane itself learned two facts it
  was missing: an `inert` control accepts no pointer action, and a `role="tabpanel"` is not a target.
  [docs](https://design.vegastack.com/docs/components/truncated-text)

- [#117](https://github.com/vegastack/vegastack-design/pull/117) [`1e439d9`](https://github.com/vegastack/vegastack-design/commit/1e439d985b8f4b6ac545db76b09c036e2481d804) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Toasts appear again, and three appearance-probe defects close.** The docs site mounted the
  registry copy-in `Toaster` under the package provider's `ToastProvider`, and each toast module owns
  a module-scope manager — so the viewport listened to one store while every preview's `toast()` wrote
  to the other, and the [Toast](https://design.vegastack.com/docs/components/toast) page had been
  silently dead since toasts moved to Base UI. The copy-in now brings its own provider, a gate refuses
  a `Toaster` whose provider comes from a different module, and a browser test pins both halves of the
  rule. [Tabs](https://design.vegastack.com/docs/components/tabs)' count badge stacks its ink wash on
  whatever the trigger paints, which put muted ink at 3.43:1 on a selected pill in dark; it takes body
  ink now, the token gate learned to check a wash painted on a ladder rung, and the rendered-contrast
  lane covers every variant in both themes.
  [DatePicker](https://design.vegastack.com/docs/components/date-picker)'s `data-day` hook is a stable
  `YYYY-MM-DD` instead of a locale-formatted string, which is what made a prerendered calendar throw a
  hydration error in every browser whose locale was not the build host's, and the page now says
  prerendering a formatted date needs an explicit `locale`.
  [NumberField](https://design.vegastack.com/docs/components/number-field)'s addon slots hold an
  interactive control off the field's hairlines and keep its focus ring out of the clip, so the money
  recipe's currency `Select` stops painting into the rule.

- [#86](https://github.com/vegastack/vegastack-design/pull/86) [`af61a44`](https://github.com/vegastack/vegastack-design/commit/af61a4464eae51f8f077e83c8995a3f7b2871173) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 **`release-detect --check-npm` fails closed instead of fail-open, and `docs/RELEASING.md` matches
  reality.** The registry probe spawned `npm view` with cwd = the repo root, where `package.json`
  declares `devEngines.runtime` node 24.20.0; npm enforces that field, does not honour pnpm's
  `onFail: download`, and exits `EBADDEVENGINES` on any other Node before it reaches the network. The
  old `status !== 0` branch read that as "not published", so every push to `main` reported both live
  public packages as unpublished, forced `publish=true`, ran `quality-gate`, and armed the
  OIDC-capable `publish` job on changeset-free pushes (release run 34323665258 shows
  `unpublished: @vegastack/design (none) → 0.3.2` with 0.3.2 live). The query now runs in an empty
  temporary directory carrying a copy of the repo `.npmrc`, out of `devEngines`' reach but still on
  the repo's own registry mapping, and `npm view --json` is parsed into three outcomes: **published**,
  **absent** (a genuine `E404` — the only answer that may mean unpublished), and **unknown** (engine
  refusal, transport, auth, missing npm, unparseable output). An unknown never contributes to
  `publish`, is retried once, and exits non-zero when it was the only thing that could have set
  `publish` — fail-closed and loud rather than a `false` that was never established. Nine cases in
  `tooling/test/release-detect.test.mjs` pin it against a stubbed npm; six of them fail against the
  previous script. `docs/RELEASING.md` no longer calls this public repo private in four places, states
  the real reason provenance is off (npm rejects a self-hosted bundle with E422, not repository
  visibility), describes the merged `build-sign-deploy` job rather than the deleted three-job artifact
  split, and records that releases deliberately create no git tag or GitHub release. `AGENTS.md` gains
  that tag decision and reconciles two deviations from the verification-rebuild plan.
- Updated dependencies [[`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`f1d7d2f`](https://github.com/vegastack/vegastack-design/commit/f1d7d2fbc5f9c52aa13ff9ddfc869cb71c6ae163), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`78ed487`](https://github.com/vegastack/vegastack-design/commit/78ed48741747429211c1ab3a25f914fe348ae076), [`452df99`](https://github.com/vegastack/vegastack-design/commit/452df99a039dc145a801deb9b548458bb993ad41), [`42aa455`](https://github.com/vegastack/vegastack-design/commit/42aa455b00d1a50bb919ecfb7112a1e4f8c5d244), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`9c33dfa`](https://github.com/vegastack/vegastack-design/commit/9c33dfaf6fa8c38dc2e1e009620ecb06d86dc4ff), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`065315d`](https://github.com/vegastack/vegastack-design/commit/065315d56e23fd33614f6c9e9a9965f166c063e1), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`9c33dfa`](https://github.com/vegastack/vegastack-design/commit/9c33dfaf6fa8c38dc2e1e009620ecb06d86dc4ff), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`8ce8de4`](https://github.com/vegastack/vegastack-design/commit/8ce8de4d8b45936c44023e6d3cd39e7494db48cd), [`8ce8de4`](https://github.com/vegastack/vegastack-design/commit/8ce8de4d8b45936c44023e6d3cd39e7494db48cd), [`02ba364`](https://github.com/vegastack/vegastack-design/commit/02ba364991737f7a8222fd6007790269d1e7102f), [`9fbeb65`](https://github.com/vegastack/vegastack-design/commit/9fbeb655379d401a1479212671073bafc7978f64), [`9fbeb65`](https://github.com/vegastack/vegastack-design/commit/9fbeb655379d401a1479212671073bafc7978f64), [`cff5ccb`](https://github.com/vegastack/vegastack-design/commit/cff5ccb0c71af274c3607047ba1dc56247f4251b), [`18e2208`](https://github.com/vegastack/vegastack-design/commit/18e22087c75bdd116554c9cf85523d4be20c7b61), [`2a3fc24`](https://github.com/vegastack/vegastack-design/commit/2a3fc24196b2a94171bce34478cd18a792bdc550), [`2a3fc24`](https://github.com/vegastack/vegastack-design/commit/2a3fc24196b2a94171bce34478cd18a792bdc550), [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b), [`fdaed05`](https://github.com/vegastack/vegastack-design/commit/fdaed057ba85871fe99849a2cdaea0bdc3d5ee14), [`d5e2de2`](https://github.com/vegastack/vegastack-design/commit/d5e2de2b3ea2f3e74bab8548b0a5e9fd1d4a1d99), [`45cde26`](https://github.com/vegastack/vegastack-design/commit/45cde26d287595d2a0d4d2413320d004badd1f0d)]:
  - @vegastack/design@0.4.0
  - @vegastack/design-tokens@0.4.0

## 0.6.0

### Minor Changes

- [#26](https://github.com/vegastack/vegastack-design/pull/26) [`43eb359`](https://github.com/vegastack/vegastack-design/commit/43eb359a9157bce16a361ba929a8bf68e05d44e7) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - Rework AudioPlayer's transport. On a wide player it is a single line: play/pause, rewind/forward (±15s), the combined elapsed/duration readout, a flexible seek bar, and a tappable playback-speed control that cycles rates (1x → 1.25x → 1.5x → 2x → 0.5x), all in subdued secondary emphasis instead of the primary accent, with a smoothed waveform progress edge that fills continuously. Audio carries no volume control — mute stays on the M key. On a narrow, mobile-width player it reflows to two lines: the seek bar with elapsed/duration pinned to either edge in a smaller font on top, and a centred play/pause flanked by rewind/forward on the bottom, with an optional transcript control (new `onTranscriptClick`, lucide `audio-lines`) on the leading edge and the speed control on the trailing edge. VideoPlayer's overlay controls are unchanged.

### Patch Changes

- Updated dependencies [[`43eb359`](https://github.com/vegastack/vegastack-design/commit/43eb359a9157bce16a361ba929a8bf68e05d44e7)]:
  - @vegastack/design@0.3.2

## 0.5.0

### Minor Changes

- [#23](https://github.com/vegastack/vegastack-design/pull/23) [`334cb4c`](https://github.com/vegastack/vegastack-design/commit/334cb4cac069d7998762feae29e9ea61638c237c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - Fix component behavior and responsive presentation found during manual QA, including range selection, compact navigation, overflow handling, and responsive pricing and comparison layouts. Improve the published examples for dropzones, menus, charts, mobile shells, and the dashboard starter.

- [#23](https://github.com/vegastack/vegastack-design/pull/23) [`334cb4c`](https://github.com/vegastack/vegastack-design/commit/334cb4cac069d7998762feae29e9ea61638c237c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - Add AudioPlayer and VideoPlayer registry components with shared custom transport controls, including
  a smoothly expanding video progress rail, contained volume rocker, larger overlay actions, and
  state-aware fullscreen controls. The AudioPlayer mirrors the video control surface statically — a
  full-width solid scrubber, a background-free primary play control with a combined `elapsed / duration`
  readout, and matching settings submenus — and gains a `variant="waveform"` that renders the decoded
  audio as an interactive, seekable waveform.

- [#23](https://github.com/vegastack/vegastack-design/pull/23) [`334cb4c`](https://github.com/vegastack/vegastack-design/commit/334cb4cac069d7998762feae29e9ea61638c237c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - Add ProgressIndicator value display variants for inline and contained percentage labels.

- [#23](https://github.com/vegastack/vegastack-design/pull/23) [`334cb4c`](https://github.com/vegastack/vegastack-design/commit/334cb4cac069d7998762feae29e9ea61638c237c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - Keep the desktop Sidebar and its footer pinned to the viewport while page or navigation content scrolls.

### Patch Changes

- Updated dependencies [[`334cb4c`](https://github.com/vegastack/vegastack-design/commit/334cb4cac069d7998762feae29e9ea61638c237c)]:
  - @vegastack/design@0.3.1

## 0.4.1

### Patch Changes

- [#19](https://github.com/vegastack/vegastack-design/pull/19) [`a3de5ed`](https://github.com/vegastack/vegastack-design/commit/a3de5eded041ad1fdbba537eda9d8510e8fc50ab) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Prevent horizontal Stepper labels from overlapping at narrow container widths.

## 0.4.0

### Minor Changes

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`5f17c36`](https://github.com/vegastack/vegastack-design/commit/5f17c36f042ff39c5e4d1b61f9b593e90ca5e57b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `action-bar` component — a floating contextual bar with a status region and action children.
  Bulk selection ("5 selected · Tag · Archive") is its most common recipe, never its identity: the
  same object serves unsaved-changes and batch-progress bars. It never owns selection (the host's
  list keeps `selectedIds`), announces status changes politely, inerts its actions while `pending`,
  sits flat in the raised band (covered by any dialog), and enters/exits with the CSS-only
  translate/scale/opacity recipe MessageScrollerButton established. `containerRef` switches from
  viewport centring (auto margins — never `left: 50%`) to ResizeObserver-measured centring over a
  content area beside a sidebar.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`cb15077`](https://github.com/vegastack/vegastack-design/commit/cb15077278e9e327b453a185f4e063af2388c9c3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `board` component — kanban columns over the `use-drag-reorder` seam with the reference
  implementation's content/chrome split: the host renders card content only and owns the move command
  (`onMove`, promise-refusable with pending shimmer and announced snap-back); the board owns column
  shells, counts, `Empty bordered` drop targets, collapsed read-only lanes, drag + keyboard models,
  and the lossless per-card "Move to…" menu with visible lock reasons. Below 768px pointer drag
  disables outright — the keyboard move mode and the menu are the only, lossless paths. Cards form
  one roving tab stop (↑/↓ within a column, RTL-aware ←/→ across at a clamped index, M opens the
  menu, Enter activates, Space lifts). A dragged card gains no shadow — flat by doctrine. Selected
  for cross-engine smoke.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`6633fc8`](https://github.com/vegastack/vegastack-design/commit/6633fc866bf50eb6b0501ab46503437e3ee2864e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Remove the `active:translate-y-px` press nudge from `buttonVariants`. Pressed feedback across
  Button and every component composing it (IconButton, SplitButton, toolbars, pickers) is now
  colour-only via the existing `active:bg-*` states — no press motion anywhere in the system. The
  motion foundations doctrine is updated to match.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`cf154ee`](https://github.com/vegastack/vegastack-design/commit/cf154ee2533d36830335a435372d9bb894464cbe) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `chip-input` component — free-token entry for tags, recipients, domains, and webhook events.
  Enter/comma/paste-split commit chips; Backspace in the empty input removes the last one. The field
  chrome is the Combobox input group's (borrowed literally, retargeted at the inner real `Input` — no
  raw `<input>`, no lint exemption), the chips are real `Tag`s with named 24px remove targets.
  Validation is per-chip and non-destructive: invalid entries are added and flagged (`data-invalid` +
  destructive outline-border pair + text description) rather than silently dropped, duplicates are
  rejected and announced, and all outcomes flow through a polite live region.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`019b921`](https://github.com/vegastack/vegastack-design/commit/019b921d0768693736dc877719fafa972556e2f2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New component: `DataGrid` — the full-parity grid DataList's docs always pointed to. TanStack Table computes the sorted row model (multi-key sort with visible ordinals, shift-click additive); TanStack Virtual windows rows behind the `virtualize` flag; the APG grid keyboard layer — roving cell focus with RTL-aware arrows, Enter/F2 into `EditableCell` managed editing, Escape restore — is the component's own. Also: column picker + responsive column revelation (visible/hidden/merge), collapsible per-value grouping as real `tbody` sections, keyboard-continuous load-more, and row selection. Install with `shadcn add @vegastack/data-grid`.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`dc088f5`](https://github.com/vegastack/vegastack-design/commit/dc088f56d3ec83c58089230935fc3337c20567d6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `editable-cell` component — an inline-editable value with an async commit lifecycle. Composes
  `FieldInline` as the text leaf and reuses `AutoSaveInput`'s `AutoSaveStatus` vocabulary
  (`idle | saving | saved | error`) for its status indicator. A promise-returning `onCommit` shows the
  committed value optimistically, then flips to saved — or reverts to `value` and politely announces
  the revert on rejection (the version-conflict path). Editors are typed and open:
  `text` (FieldInline), `select` (a Select whose popover is the editor), and `custom` for app editors.
  `focusMode: "standalone" | "managed"` decides whether the cell owns its tab stop or defers to a
  grid's roving focus model.

  `FieldInline` gains three additive props to support this without being forked: controlled
  `editing` / `onEditingChange`, and a `tabIndex` override for the display element. No behaviour
  change for existing consumers.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`42427ad`](https://github.com/vegastack/vegastack-design/commit/42427ad24313e6cc83842bae741829dce6cb6f3f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `filter-bar-managed` component (`FilterBuilder`) — the stateful nested and/or filter builder
  the `filter-bar` docs recorded as deferred. The grammar is host-injected: the component owns the
  tree shape (`FilterNode` groups and conditions) and its editing surface, while the app supplies the
  field `vocabulary` (operators per field, `requiresValue`, formatting) and a per-type `editors`
  registry (text is built in). Nested groups render as fieldset/legend — deliberately not
  `role="tree"` — with depth and condition caps whose disabled add affordances carry readable
  reasons, a missing-value check with visible text, focus-managed removal (next sibling, else the
  group's add button), and a `readOnly` summary of removable `FilterChip`s. It never validates field
  semantics, never serialises, and never executes the filter — that would adopt one app's AST.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`49a0519`](https://github.com/vegastack/vegastack-design/commit/49a0519db34238685c163374de8a3309dd54ffd5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `number-field` component — the roster's first numeric input. Wraps Base UI's NumberField
  (locale-aware Intl parsing/formatting, `min`/`max`/`step` with `snapOnStep`, keyboard stepping,
  wheel scrub) in `Input`'s exact addon-group chrome, with full-height − / + steppers whose pointer
  targets meet the 24px floor without hit-area expansion. Money is a `format` prop
  (`{ style: "currency", currency }`) plus a documented minor-units recipe — deliberately not a
  separate money-input. Like `Input`, the `size` prop replaces the native numeric `size` attribute.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`488cc09`](https://github.com/vegastack/vegastack-design/commit/488cc091ae5304d1377271bfd03ecbe57f158da1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `shortcut-overlay` component — the `?`-triggered dialog listing keyboard shortcuts, rendered
  from a declaration registry (keys, label, category, optional `when`) instead of hand-listed markup,
  so the surface cannot go stale. Shortcuts group by category in declaration order, render as
  description-list pairs with real `Kbd` keys whose modifier glyphs follow the user's platform via
  `use-platform`, and large sets get an automatic filter. The global binding never fires from a text
  field and defers to a `shouldHandle` predicate while another overlay owns the keyboard.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`c183905`](https://github.com/vegastack/vegastack-design/commit/c18390507ac7e5970be148264d613576d757022a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `sortable-list` component — reorderable rows on `ItemGroup`/`Item`, driven by
  `use-drag-reorder`: pointer drag with 2px closest-edge drop indicators, the keyboard move mode,
  per-step polite announcements, and the required lossless Move menu (up / down / to top / to
  bottom). Controlled — the host owns the order and can refuse a move by rejecting the `onReorder`
  promise (pending shimmer, announced snap-back). Deliberately owns no selection: reordering and
  multi-select on one surface make drag intent ambiguous. The `data-list` scope table's
  "drag-and-drop reordering" row is reconciled: the persisted order stays app-coupled, the mechanism
  now lives in the system. Selected for cross-engine smoke.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`accf555`](https://github.com/vegastack/vegastack-design/commit/accf555aef523991f582b52f15f10891f180df28) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `stepper` component — a bounded linear process as an ordered list with
  `aria-current="step"`, deliberately not `Tabs` (tab semantics promise free navigation a wizard
  doesn't offer). Per-step complete/current/upcoming/**error** states map 1:1 onto `StatusIcon`'s
  vocabulary and always carry icon shape plus visually hidden text; a `blockedReason` renders against
  the current step, announces politely, and wires to the host's Next button via `aria-describedby`;
  focus moves to the new current step's label on change (never on mount); horizontal and vertical
  orientations share one DOM order; `navigable` mode turns completed steps into real buttons.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`6ce022d`](https://github.com/vegastack/vegastack-design/commit/6ce022d7ee12d72abbdd80c48404fa12f29239ae) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Give `Table` a styling hook for its scroll container, and let `DataList` pass the whole Table
  surface through.

  - `Table` gains `containerClassName` and `containerProps` (including `ref`), both forwarded to the
    existing `data-slot="table-container"` element that owns `overflow-x-auto`. Sticky headers,
    fixed-height viewports, and virtualizers finally have somewhere to attach — the `<table>` itself
    cannot own a scroll viewport.
  - `DataListProps` now extends `Omit<TableProps, "children">` instead of the raw `<table>` props, so
    `grid`, `headerTone`, `density`, and the new container hooks type-check on `DataList` (they always
    reached `Table` at runtime; TypeScript rejected them).
  - `DataListColumn` gains `cellClassName?: (row, index) => string | undefined` — a per-cell class
    hook merged after the per-column `className`.
  - A column `render` now receives an optional third argument, `DataListCellContext`
    (`{ rowId, columnKey, selected }`). Existing two-argument render functions are unaffected.

  All additive; no behaviour or visual change for existing consumers.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`2d1707f`](https://github.com/vegastack/vegastack-design/commit/2d1707ffb624196cd912513fa15258ef1efc68e8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `timeline` component — rail geometry only, deliberately: a continuous vertical connector with a
  node per entry (`Timeline`/`TimelineItem`/`TimelineSeparator`), while rows compose the existing
  `Item` parts, timestamps are `RelativeTime`, and group headers render through `Marker`'s separator
  variant. No `TimelineTitle`/`TimelineDescription` — that would fork `Item`'s vocabulary. Entries
  carry the `content-visibility` render-skipping recipe for long feeds with zero dependencies, the
  rail is `aria-hidden` decorative geometry, and the whole family is server-safe (no `'use client'`).

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`37d31dd`](https://github.com/vegastack/vegastack-design/commit/37d31ddb57c179d5afdc0cc07aa176a265585335) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `use-drag-reorder` registry hook — the system's one drag-engine seam, wrapping the newly
  sanctioned `@atlaskit/pragmatic-drag-and-drop` (D3). Pragmatic owns pointer/touch mechanics and
  closest-edge hit-testing; the hook owns what must match this system's voice: a keyboard move mode
  (Space/Enter lifts, arrows commit one announced step at a time, Escape ends — Atlassian's own
  user-tested commit-per-step pattern), an overridable live-region vocabulary
  (lifted/moved/ended/rejected), a `requestMove` entry point for the mandatory menu equivalents, and
  the async drop contract no drag library models: a promise-returning `onReorder` is `pending` until
  it settles and a rejection announces + clears, so server-refused moves snap back. One API covers a
  single list and cross-container boards. Selected for cross-engine smoke.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`abe32d8`](https://github.com/vegastack/vegastack-design/commit/abe32d8187b4783da987e7e2070f602e9281a9e7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `use-file-drop` hook and `dropzone` component (D4). The hook is the one file importing the
  sanctioned `react-dropzone` engine — drag-depth handling, directory traversal, accept matching,
  keyboard activation of the drop surface — and adds the system's vocabulary on top: the paste
  path (`clipboardData.files`, the composer case) under the same accept/size/count constraints as
  drop, typed `FileDropRejection` reasons aligned with `AttachmentState`, a polite announcement
  payload that states WHY a file was refused, and a ref-counted document-level missed-drop guard
  scoped to file-bearing drags (`preventWindowDrop`). `Dropzone` is a deliberately thin shell over it: the surface is the named
  focusable control (`role="button"`), the real `<input type="file">` behind it is the picker
  bridge (the one reviewed raw-interactive exemption),
  `data-dragging`/`data-drag-invalid` styling flags, and children compose `Empty bordered` for the
  classic drop-zone look. No `attachments` prop by design — acquisition ends at a plain `File[]`
  callback where `Attachment`'s state machine takes over. Dropzone is selected for cross-engine
  smoke.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`296b3fe`](https://github.com/vegastack/vegastack-design/commit/296b3fedf005cbc13c19211279e3d1f23d16f906) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `use-list-nav` registry hook — roving-tabindex keyboard navigation for a list or grid of
  focusable items. One Tab stop per collection, RTL-aware ArrowLeft/Right (direction read live from
  the container), ArrowUp/Down by row via `columns`, and Home/End jumps scoped by
  `homeEndScope: "collection" | "row"` (default `"collection"`, matching the shipped pickers). A
  `shouldHandle` predicate suppresses navigation while an overlay above the list owns the arrow keys.
  Extracts the block color-picker and emoji-picker each hand-rolled; they adopt it in a follow-up.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`eb857f3`](https://github.com/vegastack/vegastack-design/commit/eb857f31a08dcbe976c8c302f91655f1b440c091) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `use-platform` registry hook — SSR-safe platform detection returning `{ os, isTouch }`
  (`os: "mac" | "windows" | "linux" | "other"`, touch from the `(pointer: coarse)` media query). The
  server render and hydration render report caller-supplied fallbacks so markup agrees on first
  paint; the real value lands in a client-only effect. Fills the hole behind `Kbd`'s manual `os`
  prop: callers run the hook and pass `os === "mac" ? "mac" : "other"` down — `Kbd` itself stays
  server-safe and unchanged.

### Patch Changes

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`76acdca`](https://github.com/vegastack/vegastack-design/commit/76acdcaa2f67d26c989ced01058f3e9bb074a4cc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - `Kbd` mac modifier glyphs now pair the visual glyph with visually hidden spoken names ("Command",
  "Shift", "Option", "Control", "Return", "Delete") while the glyph itself goes `aria-hidden` — screen
  readers no longer hear "place of interest sign" (or nothing) for `⌘`. Non-mac word rewriting is
  unchanged. Surfaced by shortcut-overlay, the one surface built on the real `Kbd`; fixed at the root.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`ff66002`](https://github.com/vegastack/vegastack-design/commit/ff660024e11358b44698b954cf59d08230c2755a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - `color-picker` and `emoji-picker` adopt the shared `use-list-nav` hook for their roving-tabindex
  grids — internal refactor, no visual or API change. Both items gain `@vegastack/use-list-nav` in
  `registryDependencies`, so `check-updates` will report an update for each; it is safe to take or
  skip. Home/End behaviour is unchanged (whole-grid, the hook's default). One correction rides along:
  emoji-picker's ArrowLeft/ArrowRight are now RTL-aware, matching color-picker — previously they were
  LTR-only in RTL contexts.
- Updated dependencies [[`9d0a2ef`](https://github.com/vegastack/vegastack-design/commit/9d0a2efae46de237bf1a9f54a99bdebc4badc840), [`630ca84`](https://github.com/vegastack/vegastack-design/commit/630ca84084199e75c5a0a80184aa726552070994), [`6633fc8`](https://github.com/vegastack/vegastack-design/commit/6633fc866bf50eb6b0501ab46503437e3ee2864e)]:
  - @vegastack/design@0.3.0

## 0.3.0

### Minor Changes

- [#2](https://github.com/vegastack/vegastack-design/pull/2) [`ae0d024`](https://github.com/vegastack/vegastack-design/commit/ae0d02428b5adb63f5584e2d988d006d1b7c736f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Add AnnouncementBanner, CodeBlock, ComparisonMatrix, NavigationMenu, OnboardingChecklist,
  PricingSection, PropertyList, RuledBand, Segmented, Stat, TagGroup, and ToolCallChip, and reconcile all
  96 registry components, 439 animated icons, two hooks, and the dashboard block across styling, portal
  theming, accessibility, responsive behavior, documentation, tests, and generated registry integrity.

- [#2](https://github.com/vegastack/vegastack-design/pull/2) [`ae0d024`](https://github.com/vegastack/vegastack-design/commit/ae0d02428b5adb63f5584e2d988d006d1b7c736f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - **Breaking (both packages — `minor` is the breaking position pre-1.0).** Two changes here alter
  existing behaviour and were previously filed as `patch`, which would have broken consumers on an
  upgrade they had no reason to review:

  - `vegastack-design verify --post-write` now **requires** `--expected-integrity <sha256-base64>`,
    a flag that did not exist before. Any existing consumer CI step invoking `--post-write` with just
    `--item`/`--target-dir` now exits 2. Take the value from the pre-write run, which prints the exact
    integrity-pinned command to use.
  - `MarkdownView` images are **same-origin by default**. Remote `<img>` sources previously rendered
    unconditionally and are now dropped unless their origin is listed in the new `allowedImageOrigins`
    prop. Consumers rendering markdown that references remote images must opt those origins in.

  Constrain registry credentials and copied-file verification to trusted origins and contained paths,
  pin post-write checks to a digest retained before copy-in, match shadcn's inherited TypeScript alias
  resolution, and make Markdown images same-origin by default with an explicit remote-origin allowlist.

  Refuse to place credential material in a registry URL, and redact it from CLI output. The
  trusted-origin check only inspected request HEADERS, so a `components.json` registry entry such as
  `"@vegastack": "http://host/r/{name}.json?k=${CF_ACCESS_CLIENT_SECRET}"` declared no headers, skipped
  the check entirely, and sent the Cloudflare Access service token to an arbitrary origin over plain
  http — while `check-updates` exited 0. The token was also echoed verbatim into stderr, and therefore
  into CI logs. Credentials now must travel as headers: a URL is recorded in server access, proxy and
  CDN logs even when the origin is fully trusted, so the refusal is unconditional rather than
  origin-scoped. Applied identically in `check-updates`, `verify`, and the shared internal helper so
  the three do not diverge on this boundary. Uncredentialed registries (including plain-http localhost
  mirrors) are unaffected.

- [#4](https://github.com/vegastack/vegastack-design/pull/4) [`09fa52c`](https://github.com/vegastack/vegastack-design/commit/09fa52ce0838cd8b3a48e6dd1abc29b6e47c2d0c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Fix `Terminal`'s scrollable command pane having no visible focus indicator under
  `forced-colors: active`.

  The pane is keyboard-focusable and signalled focus with a border tint plus `outline-none`. Forced
  colors replaces `border-color` outright, so the tint vanished, and Tailwind v4's `outline-none`
  suppresses the shared `:focus-visible` outline with no forced-colors carve-out — leaving no
  indicator at all in the forced palette. The affordance is now that shared outline, inset with a
  negative offset so neither the terminal's `overflow-hidden` root nor `scroll-fade-x`'s mask can clip
  it. The layout-reserving transparent border is removed with the tint it existed for, so the pane
  renders 2px shorter.

- [#4](https://github.com/vegastack/vegastack-design/pull/4) [`7595cfd`](https://github.com/vegastack/vegastack-design/commit/7595cfd7c7eeaaafa95c7bd8d621cd4e5cb5087f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Give `Terminal`'s scrollable command pane an accessible name, and accept `aria-label` /
  `aria-labelledby` to override it.

  The pane is keyboard-focusable — a scrollable region has to be reachable without a pointer — but it
  was a bare `<div tabIndex={0}>` with no role and no name, so a screen reader announced it as an
  unnamed stop in the tab order (WCAG 4.1.2). It is now a `group` labelled by the visible `title`, so
  `title="Install"` reads as "Install, group" with no caller changes. `group` rather than `region`
  because `region` is a landmark and a page with several install snippets should not gain several
  landmarks.

  `aria-label` and `aria-labelledby` passed to `Terminal` now apply to that pane instead of the outer
  block, matching `ScrollArea`. On the outer block they had no effect — it carries no role — so nothing
  that previously worked stops working.

### Patch Changes

- Updated dependencies [[`ae0d024`](https://github.com/vegastack/vegastack-design/commit/ae0d02428b5adb63f5584e2d988d006d1b7c736f), [`ae0d024`](https://github.com/vegastack/vegastack-design/commit/ae0d02428b5adb63f5584e2d988d006d1b7c736f), [`ae0d024`](https://github.com/vegastack/vegastack-design/commit/ae0d02428b5adb63f5584e2d988d006d1b7c736f)]:
  - @vegastack/design@0.2.0
  - @vegastack/design-tokens@0.2.0

## 0.2.0

### Minor Changes

- [`c7de692`](https://github.com/vegastack/vegastack-design/commit/c7de6929416086bd0d4c6ca0b1957247c6b202a7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - New `provider` registry item — `VegaStackProvider` + `useVegaStackTheme` ship as a copy-in
  (`shadcn add @vegastack/provider`, composing the `sonner` Toaster item), closing the gap where
  downstream projects had no sanctioned install path for the app-root wiring (theme, toasts,
  tooltip coordination, direction). The private package's provider is now a documented mirror of
  the canonical registry source.

### Patch Changes

- Updated dependencies [[`9532d42`](https://github.com/vegastack/vegastack-design/commit/9532d4295807dd4f37ddefb514641249e1002911)]:
  - @vegastack/design@0.1.1

## 0.1.0 — first release (2026-07-18)

Private package — components are distributed via the **signed shadcn registry**
(`design.vegastack.com/r`), never npm. This changelog is the consumer-facing record per version;
per-component change signals are the `// @vegastack <name>@<version> sha256-…` provenance headers.

83 components on Base UI 1.6 + Tailwind v4, 525 registry items (incl. 440 animated-icon mirrors,
2 hooks, the `dashboard-01` block):

- Actions/forms: 15-variant Button family (icon-proportional ladder, in-ink loading spinner),
  full form suite with border-tint focus (no rings) and auto shake-on-invalid.
- Combobox + Command rebuilt data-driven on Base UI (cmdk removed); Select-style popup search
  (`ComboboxPopupInput`); pickers (date/color/emoji/country/region).
- Display/data: badges, cards, tables, DataList, charts (mono numerals), Empty, Item, Attachment,
  AnimatedNumber, Resizable.
- Shell: AppShell + Sidebar (Sheet mode, rail, cookie persistence), PageHeader, breadcrumbs.
- Chat: Marker, Message, Bubble, MessageScroller. Marketing: 8 `.vs-marketing` primitives.
- Every component: token-only styling, WCAG 2.1 AA, both themes, ref-as-prop, flat exports —
  audit-swept with per-variant screenshot evidence before this release.
