# Design refresh contract (DS-1.1)

Every name the refresh builds against: tokens, renames, parts. Source: the refresh plan `ds.md` DS-2.1–2.46 and DS-3.1–3.8, decisions P27–P50, the design file (wins on values, P29). Status: **new**, **changed** (value or API), **kept** (moved into DTCG or Dart only).
Old names ship beside new ones in their release and retire in the next (P43). "Decided here" rows close a name or value the plan left open. A change after merge is a contract PR on `ds/r1` naming every task it touches.
Dart: generated `lib/theme/design_*.dart` (`DesignType`, `DesignColors`, `DesignSpace`, `DesignShadows`, `DesignLayout`, `DesignBehaviour`, `DesignFileColors`, `DesignHero`, `DesignMotion`, `DesignHaptics`). Values are px unless marked; "web · phone" where they differ.
Rename map: `packages/design/bin/rename-map.json` (`maps.r1`; later phases append `maps.r2`, `maps.r3`; `vegastack-design rename --map r1`).
Parts: files are `packages/ui/registry/ui/<item>.tsx` unless a path is given; phone twins are `lib/ds/<file>.dart` in the phone repo.

## 1. Tokens

### 1.1 Type (DS-2.1; `typography` composites + `type-platforms.json`)

| Token | Web | Phone | Dart (`DesignType.`) | Status |
|---|---|---|---|---|
| `text-2xs` | 11/14 500 | 11/14 500 | `xxs` | new, decided here (rail labels, DS-2.34) |
| `text-xs` | 12/16 | 12/16 | `xs` | kept |
| `text-small` | 13/20 | 13/20 | `small` | new |
| `text-sm` | 14/20 | 14/20 | `sm` | kept |
| `text-chat` | 15/24, 12 between paragraphs | 16/24, 12 between paragraphs | `chat` | new |
| `text-base` | 16/24 | 16/24 | `base` | kept |
| `text-lg` | 18/26 600 | 18/24 600 | `lg` | kept (phone value changed) |
| `text-page-title` | 26/32 600 | 26/32 600 | `pageTitle` | kept |
| `text-document` | 16/28 | 17/28 | `document` | new |
| `text-quote` | serif 17/28, `muted-foreground` | serif 17/28, muted | `quote` | new |
| `text-display-sm` | serif 28/34 | serif 30/36 | `displaySm` | new |
| `text-display-md` | serif 30/36 | serif 30/36 | `displayMd` | new |
| `text-display-lg` | serif 34/42 | serif 30/36 | `displayLg` | new |
| `text-display-xl` | serif 46/52 | serif 34/42 | `displayXl` | new |
| `text-sheet-title` | = `text-display-md` | serif 26/32 | `sheetTitle` | new |
| `prose-document` (utility, DS-3.3) | body `text-document`, H1 22/30, H2 18/26, H3 16/24, width 680 | same | `documentH1/H2/H3` | new |
| `text-reading-title` (32/40) | retired → `text-display-lg` | — | `serifReadingTitle` retired | retired R2 |

### 1.2 Colour (DS-2.2, DS-2.35, DS-2.42; light and dark; Dart `DesignColors.light/dark.<camel>`)

| Token | Value | Status |
|---|---|---|
| every existing semantic colour and `tag-*` | as today | kept (now also in Dart) |
| `task-overdue`, `-subtle`, `-text` | `tag-red` trio | new, decided here (names) |
| `task-upcoming`, `-subtle`, `-text` | `tag-gray` trio | new, decided here |
| `task-done`, `-subtle`, `-text` | `tag-green` trio | new, decided here |
| `task-in-progress`, `-subtle`, `-text` | `tag-blue` trio | new, decided here |
| `priority-low`, `-subtle`, `-text` | `tag-gray` trio | new, decided here |
| `priority-medium`, `-subtle`, `-text` | `tag-blue` trio | new, decided here |
| `priority-high`, `-subtle`, `-text` | `tag-orange` trio | new, decided here |
| `priority-urgent`, `-subtle`, `-text` | `tag-red` trio | new, decided here |
| `on-ink` | not created: the existing `ink-foreground` is that colour; phone `onInk` reads `DesignColors.inkForeground` | decided here |
| `scrim-palette` | black 40% | new |
| `thread-hairline` | light `oklch(0.145 0 0 / 0.1)`, dark `oklch(0.985 0 0 / 0.1)` | new (renamed from `chat-hairline`) |
| `chat-hairline` | → `thread-hairline` | retired R2 |
| `chat-card` | deleted (DS-2.42) | retired R2 |
| `bubble-tint` | the agent colour (`--agent` light, `--agent-hi` dark) at 8% light / 15% dark over `background`; outside an agent scope the accent (`primary`) | new |

### 1.3 Space, shadow, layout, rows, threads (DS-2.3)

| Token | Web | Phone | Dart | Status |
|---|---|---|---|---|
| `spacing` (base) | 4 | 4 | `DesignSpace.unit` | kept |
| spacing steps | 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 | same | `DesignSpace.xxs` … `xxxl` (phone `AppSpace` names) | new in DTCG, decided here (names) |
| `space-row` | 8 | 8 | `DesignSpace.row` | new, decided here |
| `space-card` | 16 | 16 | `DesignSpace.card` | new, decided here |
| `space-section` | 32 | 24 | `DesignSpace.section` | new, decided here |
| `space-gutter` | 24, 40 from 1280 wide | 16 | `DesignSpace.gutter` | new (design reference "page 24–40 / 16") |
| `shadow-sm` | `0 1 3` black 6% · dark: 1 px `thread-hairline` ring | same | `DesignShadows.sm` | new, decided here (dark hairline per T16) |
| `shadow-field` | today's `field-shadow` (`0 1 2` 4% + `0 4 12 -2` 8%) · dark: hairline | same | `DesignShadows.field` | new (utility kept, reads token) |
| `shadow-lift` | `0 2 12` black 6% · dark: hairline | same | `DesignShadows.lift` | new, decided here |
| `shadow-overlay` | `0 4 16` 8% + `0 1 3` 6% · dark: hairline + `0 4 16` 40% | same | `DesignShadows.overlay` | new, decided here |
| `shadow-floating` | `0 4 12` 14% + `0 1 3` 8% · dark: hairline + `0 4 12` 45% | same | `DesignShadows.floating` | new, decided here |
| `container-reading` | 45rem (720) | 720 | `DesignLayout.readingWidth` | kept (DTCG) |
| `container-page` | 75rem (1200) | — | `DesignLayout.pageWidth` | new |
| `spacing-panel` | 20rem (320) | 320 | `DesignLayout.panelWidth` | kept (DTCG) |
| `spacing-page-bar` | 3rem (48) | 48 | `DesignLayout.pageBarHeight` | kept (DTCG) |
| `row-inset` | 8 | 8 | `DesignSpace.rowInset` | new |
| `row-inset-card` | 6 (rows in a settings card) | 6 | `DesignSpace.rowInsetCard` | new, decided here |
| `thread-turn` | 40 | 40 | `DesignSpace.threadTurn` | new |
| `thread-same` | 8 | 8 | `DesignSpace.threadSame` | new |
| `thread-more` | 14 | 14 | `DesignSpace.threadMore` | new |
| `thread-day-after` | 16 | 16 | `DesignSpace.threadDayAfter` | new |
| `bubble-padding-x` | 16 | 16 | `DesignSpace.bubblePaddingX` | new |
| `bubble-padding-y` | 10 | 10 | `DesignSpace.bubblePaddingY` | new |
| `corner-bubble` | 20 | 20 | `DesignCorners.bubble` | kept |
| `corner-composer-inner` | 14 | 16 | `DesignCorners.composerInner` | new, decided here (plan's `radius-composer-inner`, named in the `corner-*` family; value from the design's attachment tile) |

### 1.4 Behaviour (DS-2.3; from `TIMINGS`/`FLOATING`; TS `TIMINGS`/`FLOATING` read the generated values; Dart `DesignBehaviour.` as `Duration`/`double`)

| Token | Value | Dart | Status |
|---|---|---|---|
| `behaviour-feedback-revert` | 1500 ms | `feedbackRevert` | new (DTCG) |
| `behaviour-autosave-debounce` | 800 ms | `autosaveDebounce` | new (DTCG) |
| `behaviour-search-debounce` | 300 ms (phone 250 goes) | `searchDebounce` | new (DTCG) |
| `behaviour-hover-open-delay` | 700 ms | `hoverOpenDelay` | new (DTCG) |
| `behaviour-hover-close-delay` | 300 ms | `hoverCloseDelay` | new (DTCG) |
| `behaviour-tooltip-open-delay` | 250 ms | `tooltipOpenDelay` | new (DTCG) |
| `behaviour-tooltip-close-delay` | 0 ms | `tooltipCloseDelay` | new (DTCG) |
| `behaviour-offset-attached` | 4 | `offsetAttached` | new (DTCG) |
| `behaviour-offset-detached` | 8 | `offsetDetached` | new (DTCG) |
| `behaviour-collision-padding` | 8 | `collisionPadding` | new (DTCG) |

### 1.5 File colours (DS-2.4; each kind has `file-<kind>` ink, `-subtle` fill, `-text`, light and dark, AA-gated; Dart `DesignFileColors.<kind>` with `ink`, `subtle`, `text`)

| Kind | Alias of | Design kinds it covers (DS-2.21 table) | Status |
|---|---|---|---|
| `sheet` | `tag-green` | spreadsheet, data | new |
| `pdf` | `tag-red` | pdf | new |
| `doc` | `tag-blue` | document, text, ebook | new |
| `slides` | `tag-orange` | presentation | new |
| `image` | `tag-purple` | image | new |
| `audio` | `tag-pink` | audio | new |
| `video` | `tag-magenta` | video | new |
| `page` | `tag-gray` | Library page | new |
| `table` | `tag-cyan` | Library table | new |
| `archive` | `tag-yellow` | archive (design `zip`) | new |
| `code` | `tag-lime` | code, json, config, script | new |
| `link` | `tag-blue` | Library link | new |
| `folder` | `tag-gray` | folder | new |
| `skill` | `tag-purple` | skill | new |
| `other` | `tag-gray` | cad, photometric, design, email, calendar, contact, key, encrypted, font, other | new |
| `file-mono` (+`-ink`) | fill foreground 5% light / 8% dark; ink `muted-foreground` | `FileTile mono` | new |

### 1.6 Hero, pattern, skeleton, shimmer, illustration (DS-2.5; Dart `DesignHero.`)

| Token | Light | Dark | Status |
|---|---|---|---|
| `hero-a` | default accent `tag-blue` at 55%; a colour accent's `primary` at 55% | same rule | new, decided here (per-accent rule) |
| `hero-b` | `tag-purple` 45% | same | new |
| `hero-c` | `tag-cyan` 40% | same | new |
| `hero-ink`, `hero-ink-muted` | `foreground`, `muted-foreground` (gated on every stop) | same | new |
| `hero-lilac-a/b/c` (`tone="lilac"`) | `oklch(0.96 0.022 297.4)`, `(0.906 0.049 295.6)`, `(0.843 0.084 295.2)` | `(0.252 0.05 292.6)`, mid-mix, `(0.376 0.126 290.2)` | new |
| `hero-warm-a/b/c` (`tone="warm"`) | `tag-orange` 30%, `tag-pink` 26%, `tag-purple` 26% | same | new, decided here |
| aurora geometry | fields at 20% 30% (60×80%), 80% 20% (50×70%), 60% 100% (70×60%), transparent at 70%, sizes 180/160/170%, saturate 1.05, grain overlay 18% `overlay` | same | utility parameters |
| conic geometry | ring orange → pink → purple → blue → orange; centre `surface`, closest-side at 50% 55%, solid to 62%; sizes 140%×220% / 100% | same | utility parameters |
| grain-soft geometry | washes 120%×90% at 0 0 and 100% 100%, transparent at 60%; still | same | utility parameters |
| `pattern-grain-alpha` / `pattern-grain-opacity` | 0.35 / 30%, `multiply` | 0.35 / 30%, `screen` | new |
| `pattern-dots-ink`, `pattern-dot`, `pattern-dots-gap` | foreground 14%, 1, 14; mask 135° to 70% | same | new |
| `pattern-iso-ink`, `pattern-iso-gap` | foreground 8%, 18 (30°/150°, 1 px); mask 225° to 65% | same | new |
| `skeleton` | foreground 7% | foreground 9% | new |
| `skeleton-highlight` | foreground 2.5% | foreground 17% (was 11%) | changed |
| skeleton recipe | 100° gradient, stops 44/50/56%, 100vw fixed band, `--sk-x` 0 → 100vw on `:root` | same | utility |
| `scroll-edge` / `scroll-edge-x` | 28 top / 16 both ends | same | new |
| `illustration-accent` | the tone's `-subtle` | the tone's `-text` at 30% | new |
| `illustration-fill-offset` | 4 down-right, no stroke | same | new |

### 1.7 Motion (DS-2.6; Dart `DesignMotion.`; springs as CSS `linear()` and Dart `SpringDescription`)

| Token | Value | Dart | Status |
|---|---|---|---|
| `duration-instant` / `-quick-exit` / `-state` / `-state-exit` / `-layout` / `-panel` / `-stream-word` / `-loader-frame` / `-loader-dots` / `-indeterminate` | 100 / 120 / 220 / 160 / 280 / 120 / 180 / 80 / 300 / 1200 | existing names | kept |
| `duration-quick` | 180 (was 160) | `quickMs` | changed |
| `duration-stagger-step` | 20, `stagger-max` 8 items | `staggerStepMs`, `staggerMax` | new |
| `duration-page` | 200, `page-lift` 4 (content only) | `pageMs`, `pageLift` | new |
| `spring-sheet` | mass 1, stiffness 420, damping 40 | `springSheet` | new |
| `spring-drawer` | mass 1, stiffness 360, damping 34; `drawer-scale` 0.92, `drawer-radius` 28 | `springDrawer`, `drawerScale`, `drawerRadius` | new |
| `hero-period` | 18 s (one name; DS-2.6's `duration-hero` is this token) | `heroPeriod` | new, decided here |
| `hero-conic-period` | 14 s | `heroConicPeriod` | new |
| `skeleton-period` | 1.6 s | `skeletonPeriod` | new |
| `working-shimmer-period` | 2.4 s; stops 35/50/65%, 200% size; none under reduced motion | `workingShimmerPeriod` | new |
| `spin-period` | 1 s | `spinPeriod` | new, decided here (today's `animate-spin`) |
| `breath-period` | 2.4 s (8 × `duration-loader-dots`) | `breathPeriod` | new, decided here (today's `motion-breathe`) |
| eases `standard`, `enter`, `exit`, `emphasized`, `spring` | as today | as today | kept |
| `duration-fast` / `-base` / `-slow` and `--transition-duration-fast/base/slow` | → `quick` / `state` / `layout` | `AppMotion.fast/base/slow` deleted | retired R2 |

### 1.8 Haptics (DS-2.7; `tokens/haptics.json`; Dart `DesignHaptics.<moment>` → `HapticKind`)

| Moment | Haptic | Moment | Haptic |
|---|---|---|---|
| `toggle`, `picker`, `segment`, `chip` | selection | `destructiveConfirm` | warning (at the confirm tap) |
| `swipeThreshold` | selection | `error` (rollback or error) | error |
| `swipeCommit` | none | `pullToRefreshArmed` | selection |
| `send` | success | `recordingStart` / `recordingStop` | heavy / medium |
| `complete` (complete or approve) | success | `scroll`, `pageChange`, `typing` | none |
| `sheetSnap` | light (design style page, P29; decided here) | `drawerOpen` | light (design style page, P29; decided here) |

## 2. Rename map (DS-2.9 → `rename-map.json` `maps.r1`)

| Old item | New item | Export renames (old → new) | Note |
|---|---|---|---|
| `chat-composer` | `composer` | every `ChatComposer*` → `Composer*` | |
| `chat-skeleton` | `thread-skeleton` | `ChatSkeleton(Props)` → `ThreadSkeleton(Props)` | decided here (exports) |
| `chat-chip` | `work-chip` | `ChatChip(Props)` → `WorkChip(Props)` | |
| `chat-work-log` | `work-log` | `ChatClock(Props)` → `WorkTimer(Props)` | `Chat*` data types keep names, decided here |
| `chat-subagents` | `helpers` | `SubagentsBlock(Props)` → `HelpersBlock(Props)` | |
| `chat-task-list` | `thread-task-list` | `ChatTaskList(Props)` → `ThreadTaskList(Props)` | |
| `chat-message-parts` | merged into `message-parts` | `MessageParts` and its types move | |
| `thread-block-rows` | same | `ChatGroup(Props)` → `ThreadBlockGroup(Props)`, `ChatRow(Props)` → `ThreadBlockRow(Props)`, `formatChatDuration` → `formatThreadDuration` | last one decided here |
| `identity-mark` | `place-icon` | `IdentityMark*` → `PlaceIcon*`, `IDENTITY_DEFAULT_ICON` → `PLACE_ICON_DEFAULT_ICON`, `identityMarkOf` → `placeIconOf` | `markFromLegacyEmoji`, `suggestMark` keep |
| `identity-mark-picker` | `place-icon-picker` | `IdentityMark*` → `PlaceIcon*` | |
| `meeting-icon` | `recording-icon` | `MeetingIcon*` → `RecordingIcon*`, `meetingIconKind` → `recordingIconKind`, `MEETING_LIVE_STATUSES` → `RECORDING_LIVE_STATUSES` | decided here (exports) |
| `touchpoint-item` | `activity-item` | `TouchpointItem*` → `ActivityItem*`, `TouchpointName(Props)` → `ActivityName(Props)` | decided here (exports) |
| `status-picker` | `status-chip` | none (`StatusChip`, `StatusPicker`) | |
| `svg-block` | `svg-image` | none | |
| `shell-assistant` | `assistant-panel` | `AssistantCard(Props)` → `AssistantPanel(Props)` | decided here |
| `record-aside` | `record-details` | `RecordAside*` → `RecordDetails*` | `ActionList*`, `Property*` keep; decided here |
| `record-layout-side` | `record-panel` | none (`RecordPanel*` already) | |
| `agent-name-lazy` | `names` | none: `LazyAgentName`, `LazyPersonName` keep | decided here (`AgentName`/`PersonName` are taken by `person-hover-card`) |
| `respond` | `answer-menu` | `RespondMenu(Props)` → `AnswerMenu(Props)`, `RespondStep(Props)` → `AnswerStep(Props)` | decided here |
| `data-cells` | `number-cells` | none | |
| `accent` | `accent-scope` | none | |
| `status-icon` | `workflow-icon` | `StatusIcon(Props)` → `WorkflowIcon(Props)`, `statusIconVariants` → `workflowIconVariants` | decided here |
| `filter-bar-managed` | `filter-builder` | none | |
| `basis-badge` | `number-source` | `BasisBadge(Props)` → `NumberSource(Props)` | decided here |
| `cohort-grid` | `retention-table` | `CohortGrid(Props)` → `RetentionTable(Props)`, `CohortRow` → `RetentionRow` | decided here |
| `interaction-summary` | `contact-history` | `InteractionSummary(Props/Labels/Skeleton)` → `ContactHistory(…)` | other exports keep; decided here |
| `change-line` | `period-summary` | `ChangeLine(Props/Item)` → `PeriodSummary(…)` | decided here |
| `context-ring` + `context-panel` | `context-usage` | none (`ContextRing`, `ContextPanel` in one file) | decided here |
| `picker-panel` | `picker-row` (internal) | `PickerPanel(Props/Entry)` → `PickerRow(…)` | decided here |
| `global-bar` | `top-bar` | every `GlobalBar*` → `TopBar*` | |
| block `make-01` | block `start-page-01` | — | |
| token / class | `chat-hairline` → `thread-hairline`; `duration-fast/base/slow` → `duration-quick/state/layout`; `text-reading-title` → `text-display-lg`; `capsule-scope` → `corner-scope` | — | duration mapping decided here (DS-2.17's phone mapping) |
| export (DS-2.38) | `message-parts` `MessageActions` → `ReplyRow` | — | |

## 3. Parts

Columns: task · item (file) · exports · props added or changed (`type = default`; existing props keep) · replaces (published beside, retired next release; † = waits for a page or backend owner, retire queue) · phone twin.

### 3.1 R1 base parts (DS-2.12–2.32)

| Task | Item | Exports | Props | Replaces | Phone |
|---|---|---|---|---|---|
| 2.12 | `tooltip`, `hover-card` | as today | none (`data-instant` → no fade) | dead Radix selectors | n/a |
| 2.14 | `skeleton` | `Skeleton` | none (one viewport band, root clock) | per-part shimmers | `AppSkeleton` (`app_skeleton.dart`) |
| 2.15 | `use-delayed-pending` (new, `.ts`) | `useDelayedPending` | `(pending: boolean, { delayMs = 300, minMs = 500 }?) => boolean` (decided here) | — | n/a |
| 2.15 | `shell`, `record-panel`, `peek`, `dialog`, `toast`, `command`, `multi-step-form`, `input-group` | as today | `Toaster`: `data-lift` contract; `InputGroupTextarea`: `field-sizing: content` | `data-motion=enter` JS | n/a |
| 2.21 | `icon-tile` (new) | `IconTile`, `IconTileProps`, `IconTileTone`, `TagHue` (the 11 tag hues, `ChipHue` without `neutral`; decided here) | `icon: ReactNode`; `tone: TagHue \| \`file:${FileKind}\` \| "neutral" \| "accent" = "neutral"`; `size: 20 \| 28 \| 32 \| 36 \| 40 \| 44 = 36` (px steps, decided here) | 19 DS hand tiles | `AppIconTile` |
| 2.21 | `file-tile` (new) | `FileTile`, `FileGlyph` | `kind?: FileKind`; `contentType?: string`; `name?: string`; `mono: boolean = false`; `thumbnail?: string`; `size` as `IconTile` | `FileTypeIcon` → `FileGlyph`; `FileKindTile`; `Thumbnail`'s hue placeholder | `AppFileTile` |
| 2.21 | `file-kind` (`registry/lib/file-kind.ts`) | `fileKindOf`, `fileTone`, `FileKind`, `FILE_KINDS` (kind → glyph, mono glyph, label) | `fileTone(kind): \`file:${FileKind}\`` | `FILE_KIND_HUE`, `FILE_KIND_FILL`, `KINDS[].tint` | generated `file_kinds.g.dart` |
| 2.22 | `logo` (new) | `Logo`, `LogoProps` | `provider?: string`; `domain?: string`; `name: string`; `src?: string` (stored logo URL); `shape: "tile" \| "circle" = "tile"`; `size: 16 \| 20 \| 24 \| 28 \| 32 \| 40 \| 56 = 24` | `BrandLogo`, `BrandFavicon`, `SiteIcon`, `link-chip` favicon, app `ProviderMark`, "LogoTile" | `AppLogo` |
| 2.22 | `connection-icon` | `ConnectionIcon` | none (wrapper over `Logo provider`) | — | inside `AppLogo` |
| 2.23 | `illustration` (new) | `Illustration`, `IllustrationName` | `name: IllustrationName` (17 ids: `sketch-tasks`, `-inbox`, `-library`, `-recordings`, `-agent`, `-search`, `-permission`, `-connect`, `-sales`, `-spaces`, `checkin-morning`, `-evening`, `-done`, `-question`, `thread-brief`, `-result`, `-question`); `size: number = 150`; `accent?: TagHue` (else `--illustration-accent`, agent scope `--agent`) | — | `AppIllustration` |
| 2.24 | `empty` | `Empty` (+ existing slots) | `tier: "hero" \| "page" \| "section" \| "inline" = "section"`; `art?: IllustrationName \| ReactNode`; `preset?: "no-results" \| "error"`; `title`; `description?`; `action?: ReactNode` | `EmptyHero`, `EmptyHeroMark`, `DataListEmptyState`, `NoResultsEmpty`, `InboxEmpty`, `ThreadListEmpty`, `ActionListEmpty`, `RecordPanelEmpty`, `StatEmpty`, `EmptyRow` | `AppEmpty` (from `empty_state.dart`) |
| 2.25 | `members-stack` | `MembersStack` | `size: 20 \| 24 = 24`; `variant: "faces" \| "assignee" = "faces"` (decided here); mask cut-out overlap 6 | hand stacks in `overview-grid`, `people-picker`, `media-player-controls`; `AvatarGroup*` public | `AppMembersStack` (absorbs `avatar_stack.dart`) |
| 2.25 | `person-avatar` | `PersonAvatar` | `size` adds `"md"` (28); others unchanged | `IdentityTile` (public) | `AppPersonAvatar` |
| 2.25 | `place-icon` (renamed) | `PlaceIcon` | `variant: "tile" \| "glyph" = "tile"`; emoji branch removed | `IconGlyph` (`icon-glyph`) | `AppPlaceIcon` (from `space_avatar.dart`, `workspace_avatar.dart`) |
| 2.26 | `status-glyph` | `StatusGlyph` | `state: "working" \| "needs" \| "suggested" \| "done" \| "queued" \| "failed"`; `size: number = 16` | — | `AppStatusGlyph` |
| 2.26 | `meta-line` | `MetaLine`, `MetaLineItem` | `status?: { state: StatusGlyphState; word: string; reason?: ReactNode }` | — | `AppMetaLine` (absorbs `status_circle`, `meta_item`, `page_badge`) |
| 2.26 | `status-chip` (renamed) | `StatusChip` | `variant` adds `"meta"` | app `status-badge.tsx`; `request-status-chip` | via `AppMetaLine` |
| 2.27 | `card` | `Card` | `surface: "tonal" \| "plain" = "tonal"`; `pattern?: "grain" \| "dots" \| "iso" \| "mesh"`; `media?: ReactNode`; `href?: string` (+`press`); `lift: boolean = false`; `size` as today | `PreviewCard` (+ `mini-calendar`, `-list`, `-chart`, `-doc`, `-thread`, `-route`, `-faces`); `agent-directory-card` | `AppCard`, `AppPattern` |
| 2.27 | `media-card`, `template-card` | `MediaCard`, `TemplateCard` | presets on `Card` | — | n/a |
| 2.27 | `mini-stages` (own item, split from `preview-card`) | `MiniStages` | none | — | n/a |
| 2.27 | `hero-surface` (new) | `HeroSurface` | `variant: "aurora" \| "conic" \| "grain-soft" = "aurora"`; `tone: "accent" \| "lilac" \| "warm" = "accent"`; `moving: boolean = true` | — | `AppHeroSurface` (+ `variant: glowBottom`) |
| 2.27 | `hero-panel` | `HeroPanel` | built on `HeroSurface` | violet clause | n/a |
| 2.28 | `file-card` | `FileCard` | `state: "idle" \| "uploading" \| "failed" = "idle"`; `size: "row" \| "grid" \| "lg" = "row"` | `UploadCard`, `Attachment` uses, `FilePreview` (lg) | n/a |
| 2.28 | `file-chip` | `FileChip` | absorbs `ResourcePill` | `resource-pill` | n/a |
| 2.28 | `record-files`, `frame-strip`, `deck-preview` | as today | onto `thread-block` | `chat-card` ground | n/a |
| 2.29 | `item` | `ItemGroup` | `size` adds `"xs"` | `entry-list` | `AppItem` (DS-2.44) |
| 2.29 | `select` | `Select` | `search: boolean = false` | `searchable-select`; app `native-select` callers | n/a |
| 2.29 | `record-picker` | `RecordPicker` | `kinds: RecordKind[]` | `DestinationPicker` | n/a |
| 2.29 | `place-icon-picker` | `PlaceIconPicker` | — | app `IconPicker`, `EmojiPicker` uses | n/a |
| 2.29 | `scope-tabs` | `ScopeTabs` (one public switcher) | `mode: "links" \| "state" = "state"`; `overflow: "menu" \| "none" = "menu"`; `variant: "default" \| "capsule" = "default"`; items `href`, `count` | `view-tabs`, `TabsList overflow="menu"`, `RouteTabs` (internal) | `AppScopeTabs` (absorbs `quiet_tabs`, `tab_switcher`, `scope_tabs`) |
| 2.29 | `use-media-query` | `useMediaQuery` | `(query: "phone" \| "tablet" \| "laptop" \| string) => boolean` | `use-mobile` | n/a |
| 2.29 | `use-overflow` | `useOverflow` | `({ fold?: boolean })` | `use-overflow-fold` | n/a |
| 2.29 | `dropdown-menu` | `DropdownMenu` | `density: "default" \| "compact" = "default"` | `chat-menu` | `AppDropdownMenu` (DS-2.44) |
| 2.29 | `shell-scripts` | `TimeZoneScript` (canonical) | — | `relative-time`'s copy | n/a |
| 2.29 | `section-header` (phone only) | — | — | — | `AppSectionHeader` (absorbs `section_header`, `list_group_header`, `editable_section_header`) |
| 2.30 | `shortcut-keys` (own item, split from `shortcuts`) | `ShortcutKeys` | none | — | n/a |
| 2.31 | `page-header` | `PageHeader`, `PageHeaderSkeleton` | — | `ListPageHeader` (`list-page-header`) | n/a |
| 2.31 | `item` | `ItemSkeleton`, `ItemContent`, `ItemTitle` | `ItemContent` `min-w-0` built in; `ItemTitle lines: 1 \| 2 = 1` | app `truncate`/`min-w-0` overrides | n/a |
| 2.31 | `card`, `responsive-dialog`, `sheet`, `collapsible`, `tabs` | `CardSkeleton`; body slots | body slots `gap: 0 \| 2 \| 3 \| 4 \| 6 = 4` (flex column) | app re-stacks | n/a |
| 2.31 | `table`, `skeleton`, `record-panel` | `TableSkeleton`, `SkeletonText`, `RecordPanelSkeleton`, `RowPageSkeleton` | `TableCell`/`TableHead numeric: boolean = false`; `TableSkeleton rows: number = 5`; `SkeletonText size: TextStep = "sm"`, `lines: number = 1` | fixed-height app skeletons (ratchet) | n/a |
| 2.31 | `button` | `Button` | `variant` adds `"inline"`; `shape: "default" \| "pill" = "default"`; `loading` uses `useDelayedPending` | 37 inline-link buttons | `AppButton` (DS-2.44) |
| 2.31 | `alert` | `Alert`, `AlertAction` | `variant` adds `"banner"`; `AlertAction` gap 2 | — | n/a |
| 2.31 | `field` | `FieldCounter` | self-end by default | — | n/a |
| 2.31 | `collapsible` | `CollapsibleTrigger` (+ `lib/disclosure-trigger.ts`) | `variant: "default" \| "disclosure" = "default"` | 32 hand disclosure triggers | n/a |
| 2.31 | `link-provider` | `AppLink` | `variant: "default" \| "quiet" = "default"` | 7 quiet overrides | n/a |
| 2.31 | `data-list` | `DataList` | `stagger: boolean = false` (once) | `[&_tbody]:motion-stagger` | n/a |
| 2.31 | `settings-row` | `SettingsCard`, `SettingsCardContent` | `SettingsCard` loses `variant` | `[data-surface]` outline | `AppSettingsSection` |
| 2.31 | `info-hint` | `InfoHint` | — | `TooltipTrigger inline-flex text-muted-foreground` | n/a |

### 3.2 R1 parts for shell, Home, Inbox, threads, Agents, Place, Smart input (DS-2.33–2.46)

| Task | Item | Exports | Props | Replaces | Phone |
|---|---|---|---|---|---|
| 2.33 | `item` | `ItemTrailing` | `swap: boolean = false` (trailing fact and ⋯ share one box; shown on hover, focus, open) | reserved `opacity-0` slots | swipe / long-press in `AppItem` |
| 2.33 | `thread-row`, `inbox`, `nav-tree`, `settings-row`, `data-table-parts` | as today | wear `row-surface` and `ItemTrailing swap` | `min-w-6 opacity-0` slot | n/a |
| 2.33 | `data-list` | `DataList` | `variant: "default" \| "sections" = "default"`; `trailing` slot | `rowActionsColumn` | n/a |
| 2.34 | `rail` | `Rail`, `RailTop`, `RailItem` | `RailTop primary?: ReactNode`; `RailItem dot: boolean = false`; labels `text-2xs` | Inbox badge | n/a |
| 2.34 | `nav-tree` | `NavTreeSection`, `NavTreeItem` | `NavTreeSection title?` (none → no gap); `NavTreeItem trail?: ReactNode`; `mark?: ReactNode` (depth 1, 14) | — | n/a |
| 2.34 | `top-bar` (renamed) | `TopBar*` | one capsule "Search" with Ask as the inner chip | `global-bar` | n/a |
| 2.35 | `search-field` (new) | `SearchField` | `size: "sm" \| "default" \| "lg" = "default"`; `variant: "default" \| "capsule" \| "command" = "default"`; `value`, `onValueChange`, `debounceMs = behaviour-search-debounce` | `search-input`, `panel-search`, `command-search`; block `command-search-01` moves on | `AppSearchInput` (replaces `AppSearchField`) |
| 2.35 | `item` | `Item` | `media?: ReactNode` (IconTile, FileTile, Logo) | — | n/a |
| 2.35 | `command` | `Command` | opaque `popover` surface over `scrim-palette` | — | n/a |
| 2.36 | `home` | `HomeFrame`, `WorkCard`, `CheckInCard`, `YourWeekCard`, `EndQuote` | `HomeFrame endQuote?: ReactNode` (sticky aside and `-mt-6` slot removed); `WorkCard` one title style, `StatusGlyph` + `MetaLine`; `CheckInCard tone: "default" \| "hero" = "hero"` (no mic, no "Speak or type"); `EndQuote { quote: string; author: string; actions?: ReactNode }` | kind tile and label tag; `quickActions` † (BE-5.3) | composed in P2 (`AppHeroSurface`, `AppCard`) |
| 2.36 | `check-in-mic` | `CheckInMic` | glow layer: idle 45%, listening 90% | — | n/a |
| 2.36 | `question-option-row` (new) | `QuestionOptionRow` | `index?: number` (number key on web); `selected: boolean = false`; `onSelect`; height 48 web / 52 phone | — | `AppQuestionOptionRow` |
| 2.37 | `inbox` | `InboxSplit`, `InboxStepper`, `InboxDetailEmpty`, `InboxRow` | `InboxSplit { list; detail; }` (collapses under 48rem); `InboxStepper { index: number; total: number; onPrev; onNext }`; `InboxRow lead?: ReactNode`, `status?: MetaLine status`, title 1 line web / 2 phone | kind line, label tags, `InboxEmpty` | n/a |
| 2.37 | `answer-bar` (new) | `AnswerBar` | `answers: { label: string; onSelect }[]`; `placement: "top" \| "floating" = "top"` | — | `AppAnswerBar` (floating glass) |
| 2.37 | `snooze-menu` | `SnoozeMenu` | `defaultOpen: boolean = false` | — | n/a |
| 2.37 | `scan-review` (new) | `ScanReview` | `image: string`; `fields: { key; label; value; uncertain?: boolean }[]`; `duplicate?: ReactNode`; `onSave`; `onDiscard` | app `CardReview`, `ConfirmStrip` grouping (DS-3.5) | `AppScanReview` |
| 2.38 | `thread-message` | `ThreadMessage`, `AgentScope` (decided here) | `typeScale: "default" \| "chat" = "chat"`; `clampLines: number = 9` (phone 5); `queued: boolean = false`; `AgentScope agent` sets `--agent`/`--agent-hi` | `ThreadReplyActions` | `AppBubble` |
| 2.38 | `message-parts` | `ReplyRow`, `MessageParts` | `ReplyRow` one per reply, 6 under content | `MessageActions`, `chat-message-parts` | n/a |
| 2.38 | `day-line` (new) | `DayLine`, `NewLine` | `DayLine date: Date`; `NewLine` "New · Today" replaces the day line it lands on | second day line | thread list in P3 |
| 2.38 | `thread-rhythm` (utility) | — | `data-turn: "you" \| "agent" \| "day"`; gaps `thread-*` | per-message margins | `DesignSpace.thread*` |
| 2.38 | `inline-chip` | `InlineChip` | `kind: "person" \| "agent" \| "company" \| "record" \| "file"`; `icon?`; `plain: boolean = false`; 1.34em, corners 6 | record tile + text pairs | `AppInlineChip` |
| 2.38 | `chip` | `Chip`, `ComposerChipRow` | `variant` adds `"value" \| "placeholder" \| "suggested"` | `composer-chip`, `suggestion-chip` | `AppChip` |
| 2.39 | `work-log` (renamed) | `WorkLog`, `WorkTimer`, `StepRow`, `StepError`, `StreamText` | header `DotRing` + label swap (`motion-swap` + `text-working`); `WorkTimer` from 5 s ("12s", "1m 04s"); `folded: boolean`; results plain text; records as `InlineChip plain` | `LiveLine`, `WorkSummary`, `StuckRow`, `thread-task-list`, working word, `font-pixel` | `AppWorkLog` |
| 2.40 | `draft-block` | `DraftBlock` | `editable: DraftField[]`; `actions` (host); `state: "open" \| "kept" \| "reopened" = "open"`; Send disabled while a `Placeholder` is left ("1 placeholder left · Fill it") | app open-draft Send | `AppDraft` |
| 2.40 | `request-card` (new) | `RequestCard` | `kind: "permission" \| "reminder" \| "blocked" \| "agent-ask" = "permission"`; `Allow ▾` / `Deny ▾` as `Button size="sm" shape="pill"`; hairline, no tint | `thread-request-card`, `chat-request-card`, `ask-card`; app `task-reminder-card`, `task-blocked-card`, `TaskAgentRequests` † (P5) | `AppRequestCard` |
| 2.40 | `answer-menu` (renamed) | `AnswerMenu` | `size="sm"` pills | — | n/a |
| 2.40 | `question-card` (new) | `QuestionCard` | `questions: Question[]`; "2 of 3", Skip, Next, Send / Send all, "Something else"; rows `QuestionOptionRow` | `chat-question-card`, `agent-question-form` | `AppQuestionCard` |
| 2.40 | `plan-card` | `PlanCard` | `effects?: Effect[]` (merged) | `chat-plan-card`, `effect-pill` | n/a |
| 2.40 | `placeholder` (new) | `Placeholder` | `field: string`; `value?: ReactNode`; `onFill` (opens its `Pick`) | — | inside `AppDraft` |
| 2.41 | `composer` (renamed) | `Composer*`, `TypingPlaceholder`, `ComposerMeta` (decided here: `TypingPlaceholder` in `composer.tsx`, also used by `InputGroup`) | `target?: Agent` (first in the picker); `ComposerMeta { agent; model; scope }`; `typePlaceholder examples: string[]`; attachments one tile 56 web / 64 phone, `FileTile mono`, `ProgressRing`, "Try again"; capsule → card morph | `ComposerAgent` chrome (stays as menu item), working strip, `outside` placement, 32 px file chip, `WorkChip` for files | `AppComposer` (replaces `composer`, `thread_composer`, `ask_bar`) |
| 2.42 | `media-group` | `MediaGroup`, `MediaTile` | corners 14 + inner hairline; one action row | — | n/a |
| 2.42 | `record-changes` (new) | `RecordChanges` | `changes: { record; summary; onUndo? }[]` | app `ChatRecordCard` | n/a |
| 2.42 | `made-card` (new) | `MadeCard` | `title`; `kind: FileKind`; `preview: ReactNode` (first lines or rows); `href` | `FilePreview` in threads (`file-preview`) | n/a |
| 2.42 | `thread-block` | `ThreadBlock` | `surface: "none" \| "tonal" = "none"` | `ChatCard`, `bg-chat-card` | n/a |
| 2.43 | `agent-card` (new) | `AgentCard` | `variant: "card" \| "row" \| "template" = "card"`; `agent`; `role`; `week?`; `needs?` | `agent-directory-card`, `LivingCard` pane; app `directory-card` † (P4) | `AppAgentCard` |
| 2.43 | `thread-block-rows` | `ThreadLine` | compact: title, status word + reason, Open | — | n/a |
| 2.43 | `thread-row` | `ThreadRow` | leading `StatusGlyph`; `suggested` → Start pill | — | n/a |
| 2.44 | phone shell set | — | — | `app_top_bar`, `tab_header`, `tab_toolbar`, raw `AppBar`; `app_list_row`, `ListTile`; `SettingsSection`, `row_switch`, `radio_list_row`, `Divider(`; `AppMenuButton`; `confirm_dialog`; `pill`; `app_sidebar`, Material `Drawer`; `glass_tab_bar`; `create_card`; `swipe_actions`, `flutter_slidable`; `edge_fade` | `AppIconButton`, `AppCapsuleGroup`, `AppRootHeader`, `AppPushHeader`, `AppSheetHeader`, `AppScrollEdge`, `AppItem` (`plain`, `typed`), `AppSettingsSection`, `AppSettingsRow`, `AppFootnote`, `AppDropdownMenu`, `AppSheet`, `AppButton` (`primary`, `secondary`; `sm` 32 default, `standard` 36, `lg` 48), `AppDrawer`, `AppTabBar`, `AppCreateMenu`, `AppInAppBrowser`, `AppSwipeRow`, `AppToast` |
| 2.45 | `project-ring` (new) | `ProjectRing` | `done: number`; `total: number`; `hue: TagHue = "blue"`; `size: number = 20`; `paused: boolean = false` | `PlaceIcon` project kind †, `ProgressCell` bar | `AppProjectRing` |
| 2.45 | `place-chip` (new) | `PlaceChip` | `value?: PlaceRef`; `onValueChange`; `kinds: ("space" \| "project")[] = ["space","project"]` | space and project pickers | `AppPlaceChip` |
| 2.45 | `place-tree` (new) | `PlaceTree` | `spaces: PlaceNode[]`; favourites open; All spaces, All projects | — | `AppPlaceTree` |
| 2.46 | `fill-value` (new) | `FillValue`, `SuggestionMark` (type) | `mark: "sure" \| "check" \| "set" \| "empty"`; `aiOff: boolean = false` | app `Suggested` (`src/shared/smart-input/suggested.tsx`) | `AppFillValue` |
| 2.46 | `underline` (new) | `Underline` | `mark: "sure" \| "check" \| "set"`; `open: boolean = false` | — | n/a |
| 2.46 | `form-row` (new) | `FormRow` (decided here; design's `FRow`) | `label`; `children` (a `Chip variant="value"`) | — | n/a |
| 2.46 | `fill-from-text` (new) | `FillFromText` | `onFill(text: string)`; fills empty fields only | — | n/a |
| 2.46 | `decision-line` (new) | `DecisionLine` | `decisions: Decision[]`; `max: number = 3` ("+n more"); amber "Check this" | app `DecisionLine` | `AppDecisionLine` |
| 2.46 | `leave-empty` (new) | `LeaveEmpty` | `label = "None fits"` | — | n/a |
| 2.46 | `pick` (new) | `Pick`, `PickPerson`, `PickRecord`, `PickChoice`, `PickDate`, `PickAmount`, `PickScale`, `PickTone`, `PickStyle`, `PickColour` (decided here) | `question`; `value`; `onValueChange`; "Something else" | — | n/a |
| 2.46 | `pick-sheet` (new) | `PickSheet` | as `Pick`, phone-web sheet | — | `AppPickSheet` |
| 2.46 | `decisions-sent` (new) | `DecisionsSent` | `decisions: Decision[]` | — | n/a |
| 2.46 | `first-line` (new) | `FirstLine` | `activity: ReactNode` | — | n/a |

### 3.3 R2 parts (DS-3.1–3.8)

| Task | Item | Exports | Props | Replaces | Phone |
|---|---|---|---|---|---|
| 3.1 | `board-card` | `BoardCard` | `ask?: { word: string; action: ReactNode }`; `faded: boolean = false` (35%); `landed: boolean = false`; one Needs you slot + "+N more" | Kanban card variants | `AppBoardCard` |
| 3.1 | `board` | `BoardLane` | `quiet: boolean = false`; `action?: ReactNode`; plain lanes | column slab | `AppBoardLane` |
| 3.1 | `suggested` (new) | `SuggestedCard`, `SuggestedRail`, `NeedsChip` | `SuggestedRail collapsed: boolean`; `NeedsChip pressed: boolean` (dims the rest) | — | sheet in P5 |
| 3.1 | `agent-activity` | `AgentActivity` | face + state ring + shimmer line | `AgentStateBadge` †, `contributor-row` †, `ContributorSummary` † (P5) | `AppAgentActivity` |
| 3.1 | `people-row` (new) | `PeopleRow` | `assignee`; `contributors` | — | `AppPeopleRow` |
| 3.1 | `task-list` | `TaskList` | `groupBy` adds `"milestone"`; `DataList variant="sections"` | app `PLAIN_SECTION_ROWS`, `FOLD_OPEN_ROW` | n/a |
| 3.2 | `place-card` (new) | `PlaceCard` | `place`; wash, grain, mark, faces, projects line; `ItemTrailing swap` | `join-row` †, app `directory-card` † (P7) | n/a |
| 3.2 | `comments` | `CommentStream` | `filter: "all" \| "comments" \| "changes" = "all"` | — | n/a |
| 3.2 | `update-stream` (new) | `UpdateStream` | `updates: Update[]` (author, date, health word, replies) | — | `AppUpdateStream` |
| 3.2 | `health-picker` (new) | `HealthPicker` | `value: Health` (existing `health-indicator` type: `on_track`, `at_risk`, `off_track`, `none`); `onValueChange` | — | `AppHealthPicker` |
| 3.2 | `member-list` | `MemberList` | space row stands for its members; **Also on this project** group, meta "{name} · {team}" | "From <space>" line | `AppMemberList` |
| 3.2 | `milestone-list` | `MilestoneList` | `editable: boolean = false`; "Add milestone" row | — | n/a |
| 3.2 | `feature-intro` | `FeatureIntro` | `compact: boolean = false` | app `SpaceStartCard` | n/a |
| 3.2 | `choice-card` | `ChoiceCard` | filled when selected, corner check | — | n/a |
| 3.2 | `field` | `Field` | `width: "sm" \| "md" \| "full" = "full"` (decided here: prop name) | — | n/a |
| 3.2 | `overview-grid` | — | — | `LivingCard`, `OverviewGrid` † (P7) | n/a |
| 3.3 | `hero-band` (new) | `HeroBand` | `title`; `input?: ReactNode`; `art?: IllustrationName`; collapses on search | — | n/a |
| 3.3 | `media-card` | `MediaCard` | `variant` adds `"thumbnail"`; no badge slot | — | n/a |
| 3.3 | `template-card` | `TemplateCard` | `preview?: ReactNode` | — | n/a |
| 3.3 | `recent-strip` | `RecentStrip` | collapse control removed | — | n/a |
| 3.3 | `document-layout` | `DocumentLayout` | `prose-document`; emoji controls removed | — | n/a |
| 3.3 | `version-list` | `VersionList` | rows who, when, current, Restore | — | `AppVersionList` |
| 3.3 | `data-grid`, `file-viewer` | `DataGrid`, `FileViewer` | `DataGrid bare: boolean = false`; `FileViewer fill: boolean = false` | — | n/a |
| 3.4 | `media-dock` (new) | `MediaDock` | `variant: "inline" \| "floating" = "inline"`; `timeline: boolean = false`; on `AudioPlayerProvider` | `audio-player` †, `media-player-controls` † (P6) | `AppMediaDock` |
| 3.4 | `review-block` | `ReviewBlock` | row `warning?: ReactNode`; one sticky action | — | n/a |
| 3.5 | `mini-stages` | `MiniStages` | `variant: "default" \| "names" = "default"` | — | n/a |
| 3.5 | `record-brief` | `RecordBrief` | 2 px leading rule; changes as one-line notice | `bg-surface`/`surface-grain` | n/a |
| 3.5 | `activity-item` | `ActivityItem` | kind tile via `IconTile` | grey glyph | n/a |
| 3.5 | `record-panel` | `RecordPanel`, `RecordPanelSkeleton` | width animates with a View Transition | `people-strip` † (P8), `confirm-row` | n/a |
| 3.6 | `multi-step-form` | `MultiStepFormNav` | `orientation: "horizontal" \| "vertical" = "horizontal"` (numbered, ≥1024) | — | n/a |
| 3.6 | `dropzone` | `Dropzone` | dashed drop target | `Empty` with a border | n/a |
| 3.6 | `reference-chip` (new) | `ReferenceChip` | `value: string` (full reference; shows the short form; copies the full one with a toast) | — | n/a |
| 3.6 | `selection-bar` (new) | `SelectionBar` | `count: number`; `onSelectAllMatching?`; `actions: ReactNode` (two primary + ⋯); `onClose` | — | n/a |
| 3.6 | `change-review` (new) | `ChangeReview` | `tabs: { label; count; rows }[]`; answers as `ToggleGroup size="sm"` | — | n/a |
| 3.7 | `settings-row` | `SettingsRow`, `SettingsSection`, `SettingsMatrix` | `SettingsRow layout: "default" \| "inline" = "default"` (120 label); `tone: "default" \| "destructive" = "default"`; inset dividers; `ItemTrailing swap`; `SettingsSection footnote?: ReactNode` | — | `AppSettingsRow` |
| 3.7 | `settings-capsule` (new) | `SettingsCapsule` | `items` (column and phone root) | — | n/a |
| 3.7 | `settings-account-card` (new) | `SettingsAccountCard` | `person`; `workspace` | — | n/a |
| 3.7 | `meter` | `MeterRow` | `label`; `value`; `max` | — | n/a |
| 3.7 | `truncated-text` | `TruncatedText` | `position: "end" \| "middle" = "end"` (decided here: prop name) | — | n/a |
| 3.7 | `choice-carousel` (new) | `ChoiceCarousel` | `options`; `value`; `onValueChange` | — | `AppChoiceCarousel` |
| 3.7 | `day-toggle-group` (new) | `DayToggleGroup` | `value: number[]`; `onValueChange` | — | `AppDayToggleGroup` |
| 3.8 | `connect-notice` (new) | `ConnectNotice` | `from: LogoProps`; `to: LogoProps`; `title`; `description`; `primary`; `secondary?` | — | n/a |
| 3.8 | block `download-01` (new) | `PlatformRow`, `EmailLink` | `HeroSurface aurora`; `PlatformRow { icon; name; meta; action }`; `EmailLink` signed-in only | block `get-app-01` † (P10) | n/a |
| 3.8 | `marquee` (new) | `Marquee` | `children`; paused under reduced motion and off-screen | — | n/a |
