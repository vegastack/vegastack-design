# Design refresh contract (DS-1.1)

Every name the refresh builds against: tokens, renames, parts. Source: the refresh plan `ds.md` DS-2.1–2.46 and DS-3.1–3.8, decisions P27–P55, the design file (wins on values, P29), the Codex read (`plan/reviews/ds-contract-r1.md`, rulings in §5). Status: **new**, **changed** (value or API), **kept** (moved into DTCG or Dart only).
Old names ship beside new ones in their release and retire in the next (P43): "old: kept until R2" marks an old API that stays unchanged beside the new one; † marks one that waits for a page or backend owner (retire queue). No adapters beyond that. A change after merge is a contract PR on `ds/r1` naming every task it touches; where this contract and the plan differ, §4 says which wins.
Dart: generated `lib/theme/design_*.dart` (`DesignType`, `DesignColors`, `DesignSpace`, `DesignCorners`, `DesignShadows`, `DesignLayout`, `DesignBehaviour`, `DesignFileColors`, `DesignHero`, `DesignMotion`, `DesignHaptics`). Values are px unless marked; "web · phone" where they differ.
Rename map: `packages/design/bin/rename-map.json` (`maps.r1` with `parts`, `files`, `exports`, `jsx`, `tokens`, `classes`; later phases append `maps.r2`, `maps.r3`; `vegastack-design rename --map r1`). Register IDs: API-64 naming, TYP-21 type ramp, COL-35 bubble tint, LAY-33 thread rhythm, ICO-12 emoji.
Parts: files are `packages/ui/registry/ui/<file>.tsx` unless a path is given; every new file has an export starting with its name (API-64, `tooling/check-retired-names.mjs:133-134`); phone twins are `lib/ds/<file>.dart` in the phone repo.

## 1. Tokens

### 1.1 Type (DS-2.1, TYP-21; `typography` composites + `type-platforms.json`)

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
| `prose-document` (utility, DS-3.3) | body `text-document`, H1 22/30, H2 18/26, H3 16/24, width 680 | same | `documentH1`, `documentH2`, `documentH3` | new |
| `text-reading-title` (32/40) | → `text-display-lg`; DS-internal `home.tsx:524` (the greeting) moves to `text-display-sm` by hand in DS-2.1 before the codemod runs | — | `serifReadingTitle` retired | old: kept until R2 |

### 1.2 Colour (DS-2.2, DS-2.35, DS-2.42; light and dark; Dart `DesignColors.light/dark.<camelName>`)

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
| `ink-foreground` | as today; phone `onInk` reads `DesignColors.inkForeground` (§4: no `on-ink`) | kept |
| `scrim-menu` | black 20% (under a phone menu, `kit/phone.tsx:357`) | new |
| `scrim-drawer` | black 15% · dark black 40% (over the pushed screen, `kit/phone.tsx:375-377`, `screens/shell-parts.tsx:298-300`) | new |
| `scrim-sheet` | black 35% (under a sheet, `kit/phone.tsx:325`) | new |
| `scrim-palette` | black 40% (command search) | new |
| `glass-fill` | `background` 70% · dark `neutral-800` 60%; blur 24, saturate 1.8 | new (phone glass, `kit/phone.tsx:15-18`) |
| `glass-edge` | 0.5 px, black 7% · dark white 7% | changed (was 12%) |
| `glass-highlight` | inset top 0.5 px, white 90% · dark white 12% | new |
| `glass-shadow` | `0 8 24 -8` black 16% · dark black 60% | new |
| `thread-hairline` | light `oklch(0.145 0 0 / 0.1)`, dark `oklch(0.985 0 0 / 0.1)` | new (renamed from `chat-hairline`) |
| `chat-hairline` | → `thread-hairline` | old: kept until R2 |
| `chat-card` | deleted (DS-2.42) | old: kept until R2 |
| `bubble-tint` (COL-35) | the agent colour (`--agent` light, `--agent-hi` dark) at 8% light / 15% dark over `background`; outside an agent scope `unread` at the same mix; the clamp fade uses the same colour; web and phone | new |

### 1.3 Space, corners, shadow, layout, rows, threads (DS-2.3, LAY-33)

| Token | Web | Phone | Dart | Status |
|---|---|---|---|---|
| `spacing` (base) | 4 | 4 | `DesignSpace.unit` | kept |
| spacing steps | 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 | same | `DesignSpace.xxs` … `xxxl` (phone `AppSpace` names) | new in DTCG, decided here (names) |
| `space-row` | 8 | 8 | `DesignSpace.row` | new, decided here |
| `space-card` | 16 | 16 | `DesignSpace.card` | new, decided here |
| `space-section` | 32 | 24 | `DesignSpace.section` | new, decided here |
| `space-gutter` | 24, 40 from 1280 wide | 16 | `DesignSpace.gutter` | new (design reference "page 24–40 / 16") |
| `corner-card` | 16 | 20 (grouped card, `kit/phone.tsx:251-254`) | `DesignCorners.card` | changed (phone) |
| `corner-overlay` | 24 | 34 (bottom sheet, `kit/phone.tsx:326`) | `DesignCorners.overlay` | changed (phone) |
| `corner-popover` | 24 (= `corner-overlay`) | 26 (menu, `kit/phone.tsx:342`) | `DesignCorners.popover` | new, decided here |
| `corner-tile` | 28% (was 25%) | 28% | `DesignCorners.tileFraction` 0.28 | changed (`kit/style.tsx:48,73`) |
| `corner-bubble` | 20 | 20 | `DesignCorners.bubble` | kept |
| `corner-composer-inner` | 14 | 16 | `DesignCorners.composerInner` | new (attachment tile, `screens/thread-parts.tsx:937`) |
| `shadow-sm` | `0 1 3` black 6% · dark: 1 px `thread-hairline` ring | same | `DesignShadows.sm` | new, decided here |
| `shadow-field` | today's `field-shadow` (`0 1 2` 4% + `0 4 12 -2` 8%) · dark: hairline | same | `DesignShadows.field` | new (utility reads it) |
| `shadow-lift` | `0 2 12` black 6% · dark: hairline | same | `DesignShadows.lift` | new, decided here |
| `shadow-overlay` | `0 4 16` 8% + `0 1 3` 6% · dark: hairline only | same | `DesignShadows.overlay` | new, decided here |
| `shadow-floating` | `0 4 12` 14% + `0 1 3` 8% · dark: hairline only | same | `DesignShadows.floating` | new, decided here |
| glass (phone chrome) | — | `glass-*` of §1.2 | `DesignShadows.glass` | new |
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
| `bubble-padding-x` / `-y` | 16 / 10 | 16 / 10 | `DesignSpace.bubblePaddingX/Y` | new |

### 1.4 Behaviour (DS-2.3; TS `TIMINGS`/`FLOATING` read the generated values; Dart `DesignBehaviour.` as `Duration` or `double`)

| Token | Value | Dart | Status |
|---|---|---|---|
| `behaviour-feedback-revert` | 1500 ms | `feedbackRevert` | new (DTCG) |
| `behaviour-autosave-debounce` | 800 ms | `autosaveDebounce` | new (DTCG) |
| `behaviour-search-debounce` | 300 ms (phone 250 goes) | `searchDebounce` | new (DTCG) |
| `behaviour-hover-open-delay` / `-close-delay` | 700 / 300 ms | `hoverOpenDelay`, `hoverCloseDelay` | new (DTCG) |
| `behaviour-tooltip-open-delay` / `-close-delay` | 250 / 0 ms | `tooltipOpenDelay`, `tooltipCloseDelay` | new (DTCG) |
| `behaviour-offset-attached` / `-detached` | 4 / 8 | `offsetAttached`, `offsetDetached` | new (DTCG) |
| `behaviour-collision-padding` | 8 | `collisionPadding` | new (DTCG) |

### 1.5 File colours (DS-2.4; `file-<kind>` ink, `-subtle` fill, `-text`, light and dark; ink 3:1 on subtle, text 4.5:1; Dart `DesignFileColors.<kind>` with `ink`, `subtle`, `text`)

| `FileTileKind` | Alias of | Classifier kinds (`FileKind`, `lib/file-kind.ts:79-104`) or Library type | Status |
|---|---|---|---|
| `sheet` | `tag-green` | spreadsheet, data | new |
| `pdf` | `tag-red` | pdf | new |
| `doc` | `tag-blue` | document, text, ebook | new |
| `slides` | `tag-orange` | presentation | new |
| `image` | `tag-purple` | image | new |
| `audio` | `tag-pink` | audio | new |
| `video` | `tag-magenta` | video | new |
| `archive` | `tag-yellow` | archive (design `zip`) | new |
| `code` | `tag-lime`; light ink `oklch(0.62 0.16 128)` (lime 2.96:1 fails the gate) | code, json, config, script | new |
| `other` | `tag-gray` | cad, photometric, design, email, calendar, contact, key, encrypted, font, other | new |
| `page`, `table`, `link`, `folder`, `skill` | `tag-gray`, `tag-cyan`, `tag-blue`, `tag-gray`, `tag-purple` | Library item types, passed directly | new |
| `file-mono` (+`-ink`) | fill foreground 5% light / 8% dark; ink `muted-foreground` | `FileTile mono` | new |

### 1.6 Hero, pattern, skeleton, shimmer, illustration (DS-2.5; Dart `DesignHero.<camelName>`)

| Token | Light | Dark | Dart | Status |
|---|---|---|---|---|
| `hero-a` / `hero-b` / `hero-c` | `tag-blue` 55% / `tag-purple` 45% / `tag-cyan` 40% on every accent | same (dark tag values) | `a`, `b`, `c` | new |
| `hero-ink` | `foreground` | `foreground` | `ink` | new |
| `hero-ink-muted` | `neutral-800` (= `glass-ink-muted`); gated 4.5:1 on every composed stop, else `hero-ink` | `neutral-200` | `inkMuted` | new |
| `hero-lilac-a/b/c` (`tone="lilac"`) | `oklch(0.96 0.022 297.4)`, `(0.906 0.049 295.6)`, `(0.843 0.084 295.2)` | `(0.252 0.05 292.6)`, mid-mix, `(0.376 0.126 290.2)` | `lilacA/B/C` | new |
| `hero-warm-a/b/c` (`tone="warm"`) | `tag-orange` 30%, `tag-pink` 26%, `tag-purple` 26% | same | `warmA/B/C` | new, decided here |
| aurora geometry | fields at 20% 30% (60×80%), 80% 20% (50×70%), 60% 100% (70×60%), transparent at 70%; sizes 180/160/170%; saturate 1.05; grain overlay 18% `overlay` | same | `auroraFields`, `auroraGrain` | utility parameters |
| conic geometry | ring orange → pink → purple → blue → orange; centre `surface`, closest-side at 50% 55%, solid to 62%; sizes 140%×220% / 100% | same | `conicStops` | utility parameters |
| grain-soft geometry | washes 120%×90% at 0 0 and 100% 100%, transparent at 60%; still | same | `grainSoftWashes` | utility parameters |
| `pattern-grain-alpha` / `-opacity` | 0.35 / 30%, `multiply` | 0.35 / 30%, `screen` | `grainAlpha`, `grainOpacity` | new |
| `pattern-dots-ink`, `pattern-dot`, `pattern-dots-gap` | foreground 14%, 1, 14; mask 135° to 70% | same | `dotsInk`, `dot`, `dotsGap` | new |
| `pattern-iso-ink`, `pattern-iso-gap` | foreground 8%, 18 (30°/150°, 1 px); mask 225° to 65% | same | `isoInk`, `isoGap` | new |
| `skeleton` | foreground 7% | foreground 9% | `DesignColors.skeleton` | new |
| `skeleton-highlight` | foreground 2.5% | foreground 17% (was 11%) | `DesignColors.skeletonHighlight` | changed |
| skeleton recipe | 100° gradient, stops 44/50/56%, 100vw fixed band, `--sk-x` 0 → 100vw on `:root`; plain fill under reduced motion | one shared controller | `DesignMotion.skeletonPeriod` | utility |
| `scroll-edge` / `scroll-edge-x` | 28 top / 16 both ends | same | `DesignSpace.scrollEdge`, `scrollEdgeX` | new |
| `illustration-accent` | the tone's `-subtle` | the tone's `-text` at 30% | `illustrationAccent` | new |
| `illustration-fill-offset` | 4 down-right, no stroke | same | `illustrationFillOffset` | new |

### 1.7 Motion (DS-2.6; Dart `DesignMotion.`; springs as CSS `linear()` and Dart `SpringDescription`)

| Token | Value | Dart | Status |
|---|---|---|---|
| `duration-instant` / `-quick-exit` / `-state` / `-state-exit` / `-layout` / `-stream-word` | 100 / 120 / 220 / 160 / 280 / 180 | `instantMs`, `quickExitMs`, `stateMs`, `stateExitMs`, `layoutMs`, `streamWordMs` (exist) | kept |
| `duration-loader-frame` / `-loader-dots` / `-indeterminate` | 80 / 300 / 1200 | `loaderFrameMs`, `loaderDotsMs`, `indeterminateMs` | kept (Dart new) |
| eases `standard`, `enter`, `exit`, `emphasized` | as today | `standard`, `enter`, `exit`, `emphasized` (exist) | kept |
| `motion-ease-spring` | as today (`linear(0, 0.5 60%, 1.05 80%, 0.98 90%, 1)`) | `springEase` (a `Curve` over the same points) | kept (Dart new) |
| `duration-quick` | 180 (was 160) | `quickMs` | changed |
| `duration-panel` / `duration-panel-exit` | 280 with `spring-sheet` / 160 (peek, panel, sheet; `viewer/style-page.tsx:243`) | `panelMs`, `panelExitMs` | changed (was 120) / new |
| `duration-complete-hold` | 600 (a done row collapses after it, `style-page.tsx:246`) | `completeHoldMs` | new |
| `duration-stagger-step` | 20, `stagger-max` 8 items | `staggerStepMs`, `staggerMax` | new |
| `duration-page` | 200, `page-lift` 4 (content only) | `pageMs`, `pageLift` | new |
| `spring-sheet` | mass 1, stiffness 420, damping 40 | `springSheet` | new |
| `spring-drawer` | mass 1, stiffness 360, damping 34; `drawer-scale` 0.92, `drawer-radius` 44 (`kit/phone.tsx:374`) | `springDrawer`, `drawerScale`, `drawerRadius` | new |
| `hero-period` / `hero-conic-period` | 18 s / 14 s | `heroPeriod`, `heroConicPeriod` | new |
| `skeleton-period` | 1.6 s | `skeletonPeriod` | new |
| `working-shimmer-period` | 2.4 s; stops 35/50/65%, 200% size; still under reduced motion | `workingShimmerPeriod` | new |
| `spin-period` / `breath-period` | 1 s (`animate-spin`) / 2.4 s (8 × `duration-loader-dots`) | `spinPeriod`, `breathPeriod` | new, decided here |
| `duration-fast` / `-base` / `-slow` and `--transition-duration-fast/base/slow` | → `quick` / `state` / `layout` | `AppMotion.fast/base/slow` deleted | old: kept until R2 |

### 1.8 Haptics (DS-2.7; `tokens/haptics.json`; Dart `DesignHaptics.<moment>` → `HapticKind`)

| Moment | Haptic | Moment | Haptic |
|---|---|---|---|
| `toggle`, `picker`, `segment`, `chip` | selection | `destructiveConfirm` | warning (at the confirm tap) |
| `swipeThreshold` | selection | `error` (rollback or error) | error |
| `swipeCommit` | none | `pullToRefreshArmed` | selection |
| `send` | success | `recordingStart` / `recordingStop` | heavy / medium |
| `complete` (complete or approve) | success | `scroll`, `pageChange`, `typing` | none |
| `sheetSnap` | light (`style-page.tsx:244`) | `drawerOpen` | light (`style-page.tsx:245`) |

## 2. Rename map (DS-2.9 → `rename-map.json` `maps.r1`)

### 2.1 Items, files and exports

| Old | New | Export renames (old → new; every other export moves with its name) | Kind |
|---|---|---|---|
| `chat-composer` | `composer` | every `ChatComposer*` → `Composer*` | item |
| `chat-skeleton` | `thread-skeleton` | `ChatSkeleton(Props)` → `ThreadSkeleton(Props)` | item |
| `chat-chip` | `work-chip` | `ChatChip(Props)` → `WorkChip(Props)` | item |
| `chat-work-log` | `work-log` | `ChatClock(Props)` → `WorkTimer(Props)`; `Chat*` data types keep names (decided here) | item |
| `chat-subagents` | `helpers` | `SubagentsBlock(Props)` → `HelpersBlock(Props)` | item |
| `chat-task-list` | `thread-task-list` | `ChatTaskList(Props)` → `ThreadTaskList(Props)` | item |
| `chat-message-parts` | `message-parts` (merged) | none | item |
| `thread-block-rows` (file in `thread-block`) | same | `ChatGroup(Props)` → `ThreadBlockGroup(Props)`, `ChatRow(Props)` → `ThreadBlockRow(Props)`, `formatChatDuration` → `formatThreadDuration` | exports |
| `identity-mark` | `place-icon` | `IdentityMark*` → `PlaceIcon*`, `IDENTITY_DEFAULT_ICON` → `PLACE_ICON_DEFAULT_ICON`, `identityMarkOf` → `placeIconOf` | item |
| `identity-mark-picker` | `place-icon-picker` | `IdentityMark*` → `PlaceIcon*` | item |
| `meeting-icon` | `recording-icon` | `MeetingIcon*` → `RecordingIcon*`, `meetingIconKind` → `recordingIconKind`, `MEETING_LIVE_STATUSES` → `RECORDING_LIVE_STATUSES` | item |
| `touchpoint-item` | `activity-item` | `TouchpointItem*` → `ActivityItem*`, `TouchpointName(Props)` → `ActivityName(Props)` | item |
| `status-picker` | `status-chip` | none | item |
| `svg-block` | `svg-image` | none | item |
| `shell-assistant` | `assistant-panel` | `AssistantCard(Props)` → `AssistantPanel(Props)` | item |
| `record-aside` | `record-details` | `RecordAsideCard(Props)` → `RecordDetails(Props)`; other `RecordAside*` → `RecordDetails*` | item |
| `record-layout-side` (file in `record-layout`) | `record-panel.tsx` in the same item; the `record-layout.tsx` barrel re-exports from it | none | file |
| `agent-name-lazy` | `person-name` | `LazyAgentName` → `AgentName` (JSX gains `lazy` and `variant="compact"` where absent), `LazyPersonName` → `PersonName` (same), `Lazy*Props` → `AgentNameProps`/`PersonNameProps` | item |
| `person-hover-card` exports `AgentName`, `PersonName`, `AgentNameProps`, `PersonNameProps`, `PersonNameVariant` | `person-name` (same names; `person-hover-card` keeps the cards, re-exports none) | none | exports |
| `respond` | `answer-menu` | `RespondMenu(Props)` → `AnswerMenu(Props)`, `RespondStep(Props)` → `AnswerStep(Props)` | item |
| `data-cells` | `number-cells` (family module, export-name allowlist) | none | item |
| `accent` (`accent.tsx`) | `accent-scope` (`accent-scope.tsx`; `accent-picker`, `-preview`, `-script` keep their files) | none | item |
| `status-icon` | `workflow-icon` | `StatusIcon(Props)` → `WorkflowIcon(Props)`, `statusIconVariants` → `workflowIconVariants` | item |
| `filter-bar-managed` | `filter-builder` | none | item |
| `basis-badge` | `number-source` | `BasisBadge(Props)` → `NumberSource(Props)` | item |
| `cohort-grid` | `retention-table` | `CohortGrid(Props)` → `RetentionTable(Props)`, `CohortRow` → `RetentionRow` | item |
| `interaction-summary` | `contact-history` | `InteractionSummary(Props/Labels/Skeleton)` → `ContactHistory(…)` | item |
| `change-line` | `period-summary` | `ChangeLine(Props/Item)` → `PeriodSummary(…)` | item |
| `context-ring` + `context-panel` | `context-usage` (one file) | `ContextPanel(Props/Labels)` → `ContextUsage(…)`; `ContextRing` keeps | item |
| `picker-panel` | `picker-row` (internal) | `PickerPanel(Props/Entry)` → `PickerRow(…)` | item |
| `global-bar` | `top-bar` | every `GlobalBar*` → `TopBar*` | item |
| `global-bar-client` (file in `global-bar`) | `top-bar-client.tsx` (export-name allowlist: client half) | `GlobalBarSearch(Props)` → `TopBarSearch(Props)`, `GlobalBarSearchAsk` → `TopBarSearchAsk` | file |
| block `make-01` | block `start-page-01` | — | block |
| `message-parts` | same | `MessageActions(Props)` → `ReplyRow(Props)`; old: kept until R2 | exports |

### 2.2 Tokens and classes

| Old | New | Rule |
|---|---|---|
| `chat-hairline` | `thread-hairline` | every utility ending `-chat-hairline` with any variant prefix (`border-`, `ring-`, `bg-`, `divide-`, `before:bg-` …), `var(--chat-hairline)`, `--color-chat-hairline` |
| `duration-fast` / `-base` / `-slow` | `duration-quick` / `-state` / `-layout` | class and `var(--duration-*)` alike |
| `text-reading-title` | `text-display-lg` | after DS-2.1's hand move of `home.tsx:524` (no web caller) |
| `capsule-scope` | `corner-scope` | class |

### 2.3 Codemod rules (DS-2.10)

| Case | Rule |
|---|---|
| Resolution | an import is rewritten only when it resolves to the old DS module (registry copy path), static or dynamic (`import("@/components/ui/agent-name-lazy")`, e.g. `file-card.tsx:55-58`) |
| New name already bound in the file | import as an alias that keeps the file's names: `import { RecordDetailsSection as RecordAsideSection }` (web `src/core/record-page/details.tsx:4,10,19` declares its own `RecordDetailsSection`) |
| `jsx` entries | add the listed props to each JSX use when absent (`LazyAgentName` → `<AgentName lazy variant="compact">`) |
| Local aliases | `import { X as Y }` keeps `Y`; only the specifier changes |

## 3. Parts

Columns: task · file (item) · exports · props added or changed (`type = default`; existing props keep) · replaces · phone twin.

### 3.1 R1 base parts (DS-2.12–2.32)

| Task | File | Exports | Props | Replaces | Phone |
|---|---|---|---|---|---|
| 2.12 | `tooltip`, `hover-card` | as today | none (`data-instant` → no fade) | dead Radix selectors | n/a |
| 2.14 | `skeleton` | `Skeleton` | none (one viewport band, root clock) | per-part shimmers | `AppSkeleton` (`app_skeleton.dart`) |
| 2.15 | `use-delayed-pending` (new `.ts`) | `useDelayedPending` | `(pending: boolean, { delayMs = 300, minMs = 500 }?) => boolean` | — | n/a |
| 2.15 | `shell`, `record-panel`, `peek`, `dialog`, `toast`, `command`, `multi-step-form`, `input-group` | as today | `Toaster` `data-lift`; `InputGroupTextarea` `field-sizing: content` | `data-motion=enter` | n/a |
| 2.21 | `icon-tile` (new) | `IconTile`, `IconTileProps`, `IconTileTone`, `TagHue` (the 11 tag hues) | `icon: ReactNode`; `tone: TagHue \| \`file:${FileTileKind}\` \| "neutral" \| "accent" = "neutral"`; `size: 18 \| 20 \| 24 \| 28 \| 32 \| 36 \| 40 \| 44 = 36`; corner `corner-tile` (28%) | 19 DS hand tiles | `AppIconTile` |
| 2.21 | `file-tile` (new) | `FileTile`, `FileGlyph` | `FileTile`: `kind?: FileShownKind`; `contentType?: string`; `name?: string`; `mono: boolean = false`; `thumbnail?: string`; `size` as `IconTile`, default 40. `FileGlyph`: `kind?: FileShownKind`; `contentType?: string`; `name?: string`; `mono: boolean = true`; `size: number = 16` (glyph only, current colour) | `FileTypeIcon` → `FileGlyph`; `FileKindTile`; `Thumbnail` hue placeholder (old: kept until R2) | `AppFileTile`, `AppFileGlyph` |
| 2.21 | `file-kind` (`registry/lib/file-kind.ts`) | `FileKind` (25 classifier values, kept), `FileTileKind` (15 colour roles, §1.5), `FileShownKind = FileKind \| "page" \| "table" \| "link" \| "folder" \| "skill"`, `fileTileKindOf(kind: FileShownKind): FileTileKind` (colour only), `fileTone`, `fileGlyphOf(kind: FileShownKind)`, `fileLabelOf(kind: FileShownKind)` | glyph and label stay keyed by the original kind (CAD, photometric, calendar, contact, encrypted keep theirs, `file-kind.ts:270-330`); only the colour maps to `other`; `fileTone(kind): \`file:${FileTileKind}\`` | `FILE_KIND_HUE`, `FILE_KIND_FILL`, `KINDS[].tint` (old: kept until R2) | generated `file_kinds.g.dart` (`FileKind` and `FileTileKind` enums; glyph and label by `FileKind`, colour by `FileTileKind`) |
| 2.22 | `logo` (new) | `Logo`, `LogoProps` | `provider?: string`; `domain?: string`; `name: string`; `src?: string`; `shape: "tile" \| "circle" = "tile"`; `size: 12 \| 14 \| 16 \| 18 \| 20 \| 24 \| 28 \| 32 \| 36 \| 40 \| 56 = 24` (12: the ConnectionIcon badge, P29); corner `corner-tile` | `BrandLogo`, `BrandFavicon`, `SiteIcon`, `link-chip` favicon, app `ProviderMark` (old: kept until R2) | `AppLogo` |
| 2.22 | `connection-icon` | `ConnectionIcon` | none (wrapper over `Logo provider`) | — | inside `AppLogo` |
| 2.23 | `illustration` (new) | `Illustration`, `IllustrationName` | `name: IllustrationName` (17: `sketch-tasks`, `-inbox`, `-library`, `-recordings`, `-agent`, `-search`, `-permission`, `-connect`, `-sales`, `-spaces`, `checkin-morning`, `-evening`, `-done`, `-question`, `thread-brief`, `-result`, `-question`); `size: number = 150`; `accent?: TagHue` (else `--illustration-accent`; agent scope `--agent`) | — | `AppIllustration`: ink and accent layers; `flutter_svg` ignores SVG filters, so `gen-illustrations.mjs` bakes the sketch displacement into the phone paths |
| 2.24 | `empty` | `Empty` (+ existing slots) | `tier: "hero" \| "page" \| "section" \| "inline" = "section"`; `art?: IllustrationName \| ReactNode`; `preset?: "no-results" \| "error"`; `title`; `description?`; `action?: ReactNode`; old `size` kept until R2 | `EmptyHero`, `EmptyHeroMark`, `DataListEmptyState`, `NoResultsEmpty`, `InboxEmpty`, `ThreadListEmpty`, `ActionListEmpty`, `RecordPanelEmpty`, `StatEmpty`, `EmptyRow` | `AppEmpty` (from `empty_state.dart`) |
| 2.25 | `members-stack` | `MembersStack` | `size: 20 \| 24 = 24`; `variant: "faces" \| "assignee" = "faces"`; `assignee?: Person` (whole, on top); `contributors?: Person[]` (host order: people, then agents); `maxContributors: number = 2` (board card 1); "+N" counts hidden contributors; overlap 6, 2 px surface-colour cut-out; mirrored initials shift (`screens/tasks.tsx:74,396,537`) | hand stacks in `overview-grid`, `people-picker`, `media-player-controls`; `AvatarGroup*` public | `AppMembersStack` (same props; absorbs `avatar_stack.dart`) |
| 2.25 | `person-avatar` | `PersonAvatar` | `size` adds `"md"` (28) | `IdentityTile` (public) | `AppPersonAvatar` |
| 2.25 | `place-icon` (renamed) | `PlaceIcon` | `variant: "tile" \| "glyph" = "tile"`; emoji branch removed (ICO-12) | `IconGlyph` | `AppPlaceIcon` (from `space_avatar.dart`, `workspace_avatar.dart`) |
| 2.26 | `status-glyph` | `StatusGlyph`, `StatusGlyphState` | `state: "working" \| "needs" \| "suggested" \| "done" \| "queued" \| "failed" \| "unread"` (unread: the blue dot); `size: number = 16`; old `ChatStatus` kept until R2 | — | `AppStatusGlyph` (incl. `unread`, `kit/phone.tsx:384`) |
| 2.26 | `meta-line` | `MetaLine`, `MetaLineItem`, `MetaState` | `status?: { state?: MetaState; word: string; reason?: ReactNode; tone?: "warning" \| "info" \| "success" \| "destructive" \| "muted" \| TagHue; icon?: ReactNode }`, `MetaState = "needs" \| "working" \| "done" \| "failed" \| "muted"`; `tone` overrides the state's colour (Products: purple R&D, blue custom statuses, amber Not ready), `icon` leads the word | — | `AppMetaLine` (absorbs `status_circle`, `meta_item`, `page_badge`) |
| 2.26 | `status-chip` (renamed) | `StatusChip` | `variant` adds `"meta"`, which takes the `MetaLine` status shape (`tone`, `icon`) and needs no workflow status group | app `status-badge.tsx`; `request-status-chip` | via `AppMetaLine` |
| 2.27 | `card` | `Card` | `surface: "tonal" \| "plain" = "tonal"`; `pattern?: "grain" \| "dots" \| "iso" \| "mesh"`; `media?: ReactNode`; `href?: string` (+`press`); `lift: boolean = false`; old `variant` kept until R2 | `PreviewCard` (+ `mini-calendar`, `-list`, `-chart`, `-doc`, `-thread`, `-route`, `-faces`); `agent-directory-card` | `AppCard`, `AppPattern` |
| 2.27 | `media-card`, `template-card` | `MediaCard`, `TemplateCard` | presets on `Card` | — | n/a |
| 2.27 | `mini-stages` (own item, split from `preview-card`) | `MiniStages` | none | — | n/a |
| 2.27 | `hero-surface` (new) | `HeroSurface` | `variant: "aurora" \| "conic" \| "grain-soft" = "aurora"`; `tone: "accent" \| "lilac" \| "warm" = "accent"` (`accent` = `hero-a/b/c`); `moving: boolean = true` | — | `AppHeroSurface` (+ `variant: glowBottom`) |
| 2.27 | `hero-panel` | `HeroPanel` | built on `HeroSurface` | violet clause | n/a |
| 2.28 | `file-card` | `FileCard` | `size: "row" \| "grid" \| "lg" = "row"`; `lg` carries `FilePreviewProps` (`file-preview.tsx:186-229`): `url`, `mediaType`, `filename?`, `size?`, `pages?`, `poster?` (preview source), `downloadHref?`, `onOpen?` (viewer), `fileId?`, `menu?`, `actions?` (Library actions slot), `madeBy?`; thread documents, sheets, video, audio and deck fallbacks use it (`chat-artifacts.tsx:385-438`) (`Attachment` `xs`/`sm`/`default` → `row`, `lg` → `grid`); `upload?: { progress: number \| null` (null = indeterminate)`; finishing?: boolean; error?: string \| null; onCancel?: () => void; onRetry?: () => void }` | `UploadCard`, `Attachment` uses, `FilePreview` (lg) (old: kept until R2) | n/a |
| 2.28 | `file-chip` | `FileChip` | absorbs `ResourcePill` | `resource-pill` | n/a |
| 2.28 | `record-files`, `frame-strip`, `deck-preview` | as today | onto `thread-block` | `chat-card` ground | n/a |
| 2.29 | `item` | `ItemGroup` | `size` adds `"xs"` | `entry-list` | `AppItem` (DS-2.44) |
| 2.29 | `select` | `Select` | `search: boolean = false` | `searchable-select`; app `native-select` callers | n/a |
| 2.29 | `record-picker` | `RecordPicker` | `kinds: RecordKind[]` | `DestinationPicker` | n/a |
| 2.29 | `place-icon-picker` | `PlaceIconPicker` | — | app `IconPicker`, `EmojiPicker` uses | n/a |
| 2.29 | `scope-tabs` | `ScopeTabs` (the one public switcher) | `mode: "links" \| "state" = "state"`; `overflow: "menu" \| "none" = "menu"`; `variant: "default" \| "capsule" = "default"`; items `href?`, `count?`, `locked?`, `changed?`; `onCreate?: (kind) => void`; `getItemActions?: (item) => ReactNode` (shown in the overflow row too) | `view-tabs` (incl. `onCreate`, `getViewActions`, web `table-toolbar.tsx:479`), `TabsList overflow="menu"`, `RouteTabs` (internal) | `AppScopeTabs` (absorbs `quiet_tabs`, `tab_switcher`, `scope_tabs`) |
| 2.29 | `use-media-query` | `useMediaQuery` | `(query: "phone" \| "tablet" \| "laptop" \| string) => boolean` | `use-mobile` | n/a |
| 2.29 | `use-overflow` | `useOverflow` | `(el: HTMLElement \| null) => boolean` (today) and `({ fold: true, reserve?, hysteresis?, disabled?, deps? }) => { rootRef, contentRef, folded }` | `use-overflow-fold` | n/a |
| 2.29 | `dropdown-menu` | `DropdownMenu` | `density: "default" \| "compact" = "default"` | `chat-menu` | `AppDropdownMenu` (DS-2.44) |
| 2.29 | `shell-scripts` | `TimeZoneScript` (canonical) | — | `relative-time`'s copy | n/a |
| 2.29 | phone only | — | — | `section_header`, `list_group_header`, `editable_section_header`, private labels | `AppSectionHeader` |
| 2.30 | `shortcut-keys` (own item, split from `shortcuts`) | `ShortcutKeys` | none | — | n/a |
| 2.31 | `page-header` | `PageHeader`, `PageHeaderSkeleton` | — | `ListPageHeader` | n/a |
| 2.31 | `item` | `ItemSkeleton`, `ItemContent`, `ItemTitle` | `ItemContent` `min-w-0` built in; `ItemTitle lines: 1 \| 2 = 1` | app `truncate`/`min-w-0` overrides | n/a |
| 2.31 | `card`, `responsive-dialog`, `sheet`, `collapsible`, `tabs` | `CardSkeleton`; body slots | body slots `gap: 0 \| 2 \| 3 \| 4 \| 6 = 4` (flex column) | app re-stacks | n/a |
| 2.31 | `table`, `skeleton`, `record-panel` | `TableSkeleton`, `SkeletonText`, `RecordPanelSkeleton`, `RowPageSkeleton` | `TableCell`/`TableHead numeric: boolean = false`; `TableSkeleton rows: number = 5`; `SkeletonText size = "sm"`, `lines: number = 1` | fixed-height app skeletons (ratchet) | n/a |
| 2.31 | `button` | `Button` | `variant` adds `"inline"`; `shape: "default" \| "pill" = "default"`; `loading` uses `useDelayedPending` | 37 inline-link buttons | `AppButton` (DS-2.44) |
| 2.31 | `alert` | `Alert`, `AlertAction` | `variant` adds `"banner"`; `AlertAction` gap 2 | — | n/a |
| 2.31 | `field` | `FieldCounter` | self-end by default | — | n/a |
| 2.31 | `collapsible` | `CollapsibleTrigger` (+ `lib/disclosure-trigger.ts`) | `variant: "default" \| "disclosure" = "default"` | 32 hand disclosure triggers | n/a |
| 2.31 | `link-provider` | `AppLink` | `variant: "default" \| "quiet" = "default"` | 7 quiet overrides | n/a |
| 2.31 | `data-list` | `DataList` | `stagger: boolean = false` (once) | `[&_tbody]:motion-stagger` | n/a |
| 2.31 | `settings-row` | `SettingsCard`, `SettingsCardContent` | `SettingsCard` `variant` ignored, old: kept until R2 | `[data-surface]` outline | `AppSettingsSection` |
| 2.31 | `info-hint` | `InfoHint` | — | `TooltipTrigger inline-flex text-muted-foreground` | n/a |

### 3.2 R1 parts for shell, Home, Inbox, threads, Agents, Place, Smart input (DS-2.33–2.46)

| Task | File | Exports | Props | Replaces | Phone |
|---|---|---|---|---|---|
| 2.33 | `item` | `ItemTrailing` | `swap: boolean = false` (fact and ⋯ share one box; shown on hover, focus, open) | reserved `opacity-0` slots | swipe / long-press in `AppItem` |
| 2.33 | `thread-row`, `inbox`, `nav-tree`, `settings-row`, `data-table-parts` | as today | wear `row-surface` and `ItemTrailing swap` | `min-w-6 opacity-0` slot | n/a |
| 2.33 | `data-list` | `DataList` | `variant: "default" \| "sections" = "default"`; `trailing` slot | `rowActionsColumn` (old: kept until R2) | n/a |
| 2.34 | `rail` | `Rail`, `RailTop`, `RailItem` | `RailTop primary?: ReactNode`; `RailItem dot: boolean = false`; labels `text-2xs` | Inbox badge | n/a |
| 2.34 | `nav-tree` | `NavTreeSection`, `NavTreeItem` | `NavTreeSection title?` (none → no gap); `NavTreeItem trail?: ReactNode`; `mark?: ReactNode` (depth 1, 14) | — | n/a |
| 2.34 | `top-bar` (renamed) | `TopBar*` | one capsule "Search" with Ask as the inner chip | `global-bar` | n/a |
| 2.35 | `search-field` (new) | `SearchField` | `size: "sm" \| "default" \| "lg" = "default"`; `variant: "default" \| "capsule" \| "command" = "default"`; `value`; `onValueChange`; `debounceMs = behaviour-search-debounce` | `search-input`, `panel-search`, `command-search`; block `command-search-01` moves on | `AppSearchInput` (replaces `AppSearchField`) |
| 2.35 | `item` | `Item` | `media?: ReactNode` (IconTile, FileTile, Logo) | — | n/a |
| 2.35 | `command` | `Command` | opaque `popover` surface over `scrim-palette` | — | n/a |
| 2.36 | `home` | `HomeFrame`, `WorkRow` (new), `CheckInCard`, `YourWeekCard`, `EndQuote` | `HomeFrame endQuote?: ReactNode`; `WorkRow { title; lead?: ReactNode; status?: MetaLine status; trailing?: ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void; children` (body)` }`, one title style open and closed; `CheckInCard tone: "default" \| "hero" = "hero"` (no mic, no "Speak or type"); `EndQuote { quote: string; author: string; actions?: ReactNode }` | `WorkCard` † (P2), kind tile and label tag; `quickActions` † (BE-5.3) | composed in P2 (`AppHeroSurface`, `AppCard`) |
| 2.36 | `check-in-mic` | `CheckInMic` | glow layer: idle 45%, listening 90% | — | n/a |
| 2.36 | `question-option-row` (new) | `QuestionOptionRow` | `index?: number` (number key on web); `selected: boolean = false`; `onSelect`; height 48 web / 52 phone | — | `AppQuestionOptionRow` |
| 2.37 | `inbox` | `InboxSplit`, `InboxStepper`, `InboxDetailEmpty`, `InboxRow` | `InboxSplit { list; detail }` (collapses under 48rem); `InboxStepper { index: number; total: number; onPrev; onNext }`; `InboxRow lead?: ReactNode`, `status?: MetaLine status`, title 1 line web / 2 phone | kind line, label tags, `InboxEmpty` | n/a |
| 2.37 | `answer-bar` (new) | `AnswerBar` | `answers: { id: string; label: string }[]`; `onAnswer(id)`; `placement: "top" \| "floating" = "top"` | — | `AppAnswerBar` (floating glass) |
| 2.37 | `snooze-menu` | `SnoozeMenu` | `defaultOpen: boolean = false` | — | n/a |
| 2.37 | `scan-review` (new) | `ScanReview` | `image: string`; `state: "reading" \| "review" \| "saving" \| "error" \| "unreadable" = "review"`; `fields: { key: string; label: string; value: string; uncertain?: boolean; error?: string }[]`; `onFieldChange(key, value)`; `duplicate?: { name: string; company?: string; changes: { label: string; before?: string; after: string }[]; stale?: boolean }`; `resolution: "update" \| "new"`; `onResolutionChange`; `onSave(values, resolution, as: "contact" \| "lead")`; `onDiscard`; `onRetry`; `onEnterDetails`; `error?: ReactNode` | app `CardReview`, `ConfirmStrip` grouping (DS-3.5) | `AppScanReview` (same props) |
| 2.38 | `thread-message` | `ThreadMessage`, `AgentScope` | `typeScale: "default" \| "chat" = "chat"`; `clampLines: number = 9` (phone 5); `queued: boolean = false`; `AgentScope agent` sets `--agent`/`--agent-hi` | `ThreadReplyActions` | `AppBubble` |
| 2.38 | `message-parts` | `ReplyRow`, `ReplyRowProps`, `MessageParts` | `ReplyRow` one per reply, 6 under content | `MessageActions(Props)` (old: kept until R2), `chat-message-parts` | n/a |
| 2.38 | `day-line` (new) | `DayLine`, `NewLine` | `DayLine date: Date`; `NewLine` "New · Today" replaces the day line it lands on | second day line | thread list in P3 |
| 2.38 | `thread-rhythm` (utility, LAY-33) | — | `data-turn: "you" \| "agent" \| "day"`; gaps `thread-*` | per-message margins | `DesignSpace.thread*` |
| 2.38 | `inline-chip` | `InlineChip` | `kind: "person" \| "agent" \| "company" \| "record" \| "file"`; `icon?`; `plain: boolean = false`; 1.34em, corners 6 | record tile + text pairs | `AppInlineChip` |
| 2.38 | `chip` | `Chip`, `ComposerChipRow` | `variant` adds `"value" \| "placeholder" \| "suggested"` (the design's `FChip` is `Chip variant="value"` with a `FillValue`) | `composer-chip`, `suggestion-chip` | `AppChip` |
| 2.39 | `work-log` (renamed) | `WorkLog`, `WorkTimer`, `StepRow`, `StepError`, `StreamText`, `WorkStep`, `formatElapsed`; internal: `DotRing`, `LabelSwap` | data input stays `parts: ChatPart[]` (steps, verbs live/past, status, details derived); `open?: boolean`, `onOpenChange?` (controlled fold; no `folded`); `startedAt?: number` (timer from 5 s: "12s", "1m 04s"); header `DotRing` + label swap (`motion-swap` + `text-working`); `WorkStep { id; kind: "search" \| "read" \| "check" \| "update" \| "draft" \| "send" \| "run"; text: { live: string; past: string }; status: "queued" \| "working" \| "done" \| "failed"; record?: ReactNode; result?: ReactNode; detail?: ReactNode }` for `StepRow` | `LiveLine`, `WorkSummary`, `StuckRow`, `thread-task-list`, working word, `font-pixel` | `AppWorkLog` |
| 2.40 | `draft-block` | `DraftBlock`, `DraftFieldId` | additive: `state: DraftState` kept (8 values); `reopened?: boolean`; `editableFields?: readonly DraftFieldId[]` (email `to`, `cc`, `bcc`, `from`, `subject`, `body`; slack `channel` = `SlackDraft.to`, `body` = `SlackDraft.text`); `actions?: readonly ("send" \| "save" \| "discard")[]` (host-decided); placeholders are inline anchors in the field text, `{{ph:<id>}}`, resolved through `placeholders?: readonly { id: string; field: DraftFieldId; label: string; value: string \| null }[]` (null = empty); `onFill?(id)` opens its picker; `onPlaceholderChange?(id, value: string \| null)` edits a filled one; Send disabled while any `value` is null ("1 placeholder left · Fill it") | app open-draft Send | `AppDraft` |
| 2.40 | `request-card` (new) | `RequestCard` | `ThreadRequestCard`'s props (`label`, `title`, `facts`, `answers: ThreadRequestAnswer[]` from the server, `state: "open" \| "settled"`, `settledWords`, `result`, `retryable`, `onRetry`, `pending`, `error`, `onAnswer(id, note?)`) plus `kind: "permission" \| "reminder" \| "blocked" \| "agent-ask" = "permission"`; permission groups its answers into `Allow ▾` / `Deny ▾` (`Button size="sm" shape="pill"`); other kinds show the server's answers as small pills; hairline, no tint | `thread-request-card`, `chat-request-card`, `ask-card` (old: kept until R2); app `task-reminder-card`, `task-blocked-card`, `TaskAgentRequests` † (P5) | `AppRequestCard` |
| 2.40 | `answer-menu` (renamed) | `AnswerMenu` | `size="sm"` pills | — | n/a |
| 2.40 | `question-card` (new) | `QuestionCard`, `QuestionAnswers`, `QuestionData`, `QuestionItem`, `QuestionFormQuestion`, `QuestionFormAnswer` | `mode: "thread"`: `data: QuestionData` (state open, answered, skipped), `onSubmit(answers: Record<string, string>)`, `onSkip`; `mode: "form"`: `questions: QuestionFormQuestion[]` (multi-select, Something else, note), `onSubmit(answers: QuestionFormAnswer[])`, `disabled: boolean = false` (readers who may not answer, already answered), `recommended: boolean = false`; `QuestionAnswers { questions; answers: QuestionFormAnswer[]; labels? }` renders settled answers read-only; both: `pending?: boolean`, `error?: ReactNode`; "2 of 3", Skip, Next, Send / Send all; rows `QuestionOptionRow`; `question-form-lazy` imports it lazily | `chat-question-card`, `agent-question-form` (old: kept until R2; `AgentQuestionForm*` types → `QuestionForm*`, `AgentQuestionAnswers(Props)` → `QuestionAnswers(Props)`) | `AppQuestionCard` |
| 2.40 | `plan-card` | `PlanCard`, `PlanData` | discriminated `mode`: `"thread"` — `data: PlanData` (steps gain `effect?: PlanEffect`, `touches?: string`), `onApprove(mode: "run" \| "ask_before_changes")`, `onKeepPlanning(note?)`; `"permission"` — today's `PlanCard` props kept for good (`plan: PlanSpec`, `state: PlanCardState` (pending, accepted, accepted_allowed, changes_requested, rejected, replaced, expired), `answeredBy`, `replacedBy`, `statusText`, `busy`, `error`, `canAnswer`, `waitingFor`, `onAccept`, `onAcceptAndAllow`, `onRequestChanges(request: PlanChangeRequest)` with per-step notes, `onReject`); a call without `mode` is `permission` until R2, then `mode` is required | `chat-plan-card`, `effect-pill` | n/a |
| 2.40 | `placeholder` (new) | `Placeholder` | `id: string`; `label: string`; `value?: ReactNode`; `onFill(id)` (opens its `Pick`) | — | inside `AppDraft` |
| 2.41 | `composer` (renamed) | `Composer*`, `ComposerMeta` | `target?: Agent` (first in the picker); `ComposerMeta { agent; model; scope }`; `typePlaceholder?: string \| { examples: readonly string[] }` (string kept until R2); attachments one tile 56 web / 64 phone, `corner-composer-inner`, `FileTile mono`, `ProgressRing`, "Try again"; capsule → card morph | `ComposerAgent` chrome (stays as menu item), working strip, `outside` placement, 32 px file chip, `WorkChip` for files | `AppComposer` (replaces `composer`, `thread_composer`, `ask_bar`) |
| 2.41 | `typing-placeholder` (new) | `TypingPlaceholder` | `examples: readonly string[]` (empty → nothing; reduced motion → the first example, still); used by `Composer` and `InputGroup typePlaceholder` | — | inside `AppComposer` |
| 2.42 | `media-group` | `MediaGroup`, `MediaTile` | corners 14 + inner hairline; one action row | — | n/a |
| 2.42 | `record-changes` (new) | `RecordChanges` | `changes: { id: string; record: ReactNode; summary: ReactNode; onUndo?: () => void }[]` | app `ChatRecordCard` | n/a |
| 2.42 | `made-card` (new) | `MadeCard` | `title`; `kind: "page" \| "table"`; `preview: ReactNode` (first lines or rows); `href` | `FilePreview` for generated pages and tables only (real files go to `FileCard size="lg"`) | n/a |
| 2.42 | `thread-block` | `ThreadBlock` | `surface: "none" \| "tonal" = "none"` | `ChatCard`, `bg-chat-card` | n/a |
| 2.43 | `agent-card` (new) | `AgentCard` | `variant: "card" \| "row" \| "template" = "card"`; `agent`; `role`; `week?`; `needs?` | `agent-directory-card`, `LivingCard` pane; app `directory-card` † (P4) | `AppAgentCard` |
| 2.43 | `thread-block-rows` | `ThreadLine` | compact: title, status word + reason, Open | — | n/a |
| 2.43 | `thread-row`, `thread-block-rows` | `ThreadRow`, `ThreadState` | leading `StatusGlyph`; `ThreadState` adds `{ kind: "suggested"; onStart: () => void; onDismiss: () => void; starting?: boolean }` (no `href` until a thread exists; Start opens it) | — | n/a |
| 2.44 | phone | — | glass or `solid` circle 44 (visual 44, hit 44) | `app_icon_button` (reworked) | `AppIconButton` (`app_icon_button.dart`) |
| 2.44 | phone | — | 2–3 actions in one glass capsule, height 44, items 40 | — | `AppCapsuleGroup` (`app_capsule_group.dart`) |
| 2.44 | phone | — | `AppRootHeader { title?; sub?; actions? }` (menu circle, title 30/36 700); `AppPushHeader { title?; meta?; actions?; close: bool = false; backLabel = "Back" }`; `AppSheetHeader { title; serif: bool = false; close: bool = false }` | `app_top_bar`, `tab_header`, `tab_toolbar`, raw `AppBar` | `app_root_header.dart`, `app_push_header.dart`, `app_sheet_header.dart` |
| 2.44 | phone | — | `axis: Axis.vertical` (top `scroll-edge` 28 + header blur) or `horizontal` (`scroll-edge-x` 16) | `edge_fade`, 7 `ShaderMask` sites | `AppScrollEdge` (`app_scroll_edge.dart`) |
| 2.44 | phone | — | `AppItem { lead?; tile: bool; title; sub?; trail?; chevron; check; toggle: bool?; menu; danger; selected; wrap; variant: plain \| typed }`, min height 52, divider inset to the text | `app_list_row`, raw `ListTile`, row bodies of `home_row`, `meeting_row`, `task_row` | `AppItem` (`app_item.dart`) |
| 2.44 | phone | — | `AppSettingsSection { label?; footnote?; children }` (white card on the grouped canvas in light, `corner-card` 20, inset dividers); `AppSettingsRow` = `AppItem` + toggle, radio, value; `AppFootnote` | `SettingsSection`, `row_switch`, `radio_list_row`, 61 `Divider(` | `app_settings_section.dart`, `app_settings_row.dart`, `app_footnote.dart` |
| 2.44 | phone | — | `items: { label; icon?; sub?; trail?; checked?; danger? } \| divider \| header`; glass, `corner-popover` 26, over `scrim-menu` | `AppMenuButton` | `AppDropdownMenu` (`app_dropdown_menu.dart`) |
| 2.44 | phone | — | `AppSheet { title?; serif; art?: IllustrationName; close: bool; actions; child }`, `corner-overlay` 34, over `scrim-sheet` | `confirm_dialog` | `AppSheet` (`app_sheet.dart`) |
| 2.44 | phone | — | `variant: primary (inverted) \| secondary (grey) \| ghost (blue text) \| destructive`; pill; `size: sm 32 (default) \| md 40 \| lg 52` (one full-width hero CTA per screen, lint in `check_ds_boundary.dart`) | `pill.dart`, old sizes | `AppButton` (`app_button.dart`) |
| 2.44 | phone | — | push-and-scale `drawer-scale` 0.92, `drawer-radius` 44, `spring-drawer`, `scrim-drawer` dim, `drawerOpen` haptic; items `{ title; lead?; trail?; active }` | `app_sidebar`, Material `Drawer`, `_SearchRow` | `AppDrawer` (`app_drawer.dart`) |
| 2.44 | phone | — | `current: Tab`; `labels: bool = true`; `inboxUnread: bool` (dot); current tab in a soft pill | `glass_tab_bar` | `AppTabBar` (`app_tab_bar.dart`) |
| 2.44 | phone | — | glass drop-down from the + beside Ask; items from `lib/state/create_actions.dart` | `create_card` (`CreateCard`, `CreateButton`, `CreateActions`) | `AppCreateMenu` (`app_create_menu.dart`) |
| 2.44 | phone | — | glass bar, `progress: double?`, `error` (Try again), share, open in browser; logic stays in `web_page_screen.dart` | — | `AppInAppBrowser` (`app_in_app_browser.dart`) |
| 2.44 | phone | — | `leading`/`trailing: [{ label; icon; tone; onTap }]`, compact tinted actions, selection tick at the threshold | `swipe_actions`, `flutter_slidable` | `AppSwipeRow` (`app_swipe_row.dart`) |
| 2.44 | phone | — | `message; action?: { label; onTap }` (Undo), glass capsule | — | `AppToast` (`app_toast.dart`) |
| 2.45 | `project-ring` (new) | `ProjectRing` | `done: number`; `total: number`; `hue: TagHue = "blue"`; `size: number = 20`; `paused: boolean = false` | `PlaceIcon` project kind †, `ProgressCell` bar | `AppProjectRing` |
| 2.45 | `place-chip` (new) | `PlaceChip` | `value?: PlaceRef`; `onValueChange`; `kinds: ("space" \| "project")[] = ["space", "project"]` | space and project pickers | `AppPlaceChip` |
| 2.45 | `place-tree` (new) | `PlaceTree` | `spaces: PlaceNode[]`; favourites open; All spaces, All projects | — | `AppPlaceTree` |
| 2.46 | `fill-value` (new) | `FillValue`, `SuggestionMark`, `Fill` | `fill: "sure" \| "check" \| "set" \| "empty" \| "plain"`; `open: boolean = false`; `placeholder: ReactNode = "None"`; `compact: boolean = false` (in a chip: the amber icon instead of "Check this"); `aiOff: boolean = false` | app `Suggested` | `AppFillValue` |
| 2.46 | `underline` (new) | `Underline` | `mark: "sure" \| "check" \| "set"`; `open: boolean = false` (spread shadow, text never shifts) | — | n/a |
| 2.46 | `form-row` (new) | `FormRow` | `label`; `children` (a `Chip variant="value"`) | — | n/a |
| 2.46 | `fill-from-text` (new) | `FillFromText` | `onFill(text: string)`; fills empty fields only | — | n/a |
| 2.46 | `decision-line` (new) | `DecisionLine` | `decisions: { id; glyph?; sentence: ReactNode; fill: Fill }[]`; `max: number = 3` ("+n more"); amber "Check this" | app `DecisionLine` | `AppDecisionLine` |
| 2.46 | `leave-empty` (new) | `LeaveEmpty` | `label = "None fits"`; `onSelect` | — | n/a |
| 2.46 | `pick` (new) | `Pick`, `PickRows`, `PickChoice`, `PickDate`, `PickAmount`, `PickScale`, `PickTone`, `PickStyle`, `PickColour` | `Pick { trigger: ReactNode; question; current?: ReactNode; open?; onOpenChange?; onSomethingElse?(text); allowEmpty: boolean = false; children` (one body)` }`; `PickRows { options: { id; label; meta?; lead? }[]; value: string \| string[]; multiple: boolean = false; onValueChange }` (people and records); `PickChoice { options: { id; label }[]; value; multiple; onValueChange }`; `PickDate { presets: { label; value: Date }[]; value: Date \| { from: Date; to: Date } \| null; range: boolean = false; onValueChange }`; `PickAmount { presets: number[]; currency = "INR"; value: number \| null; onValueChange }`; `PickScale { stops: { value: number; label }[]; value; onValueChange }`; `PickTone { axes: [{ label; low; high }, { label; low; high }]; value: { x: number; y: number }; preview: (v) => ReactNode; onValueChange }`; `PickStyle { options: { id; label; thumbnail: string }[]; value; onValueChange }`; `PickColour { options: { id: string; colour: string; label: string }[]; value: string` (an id; the selected label shows)`; onValueChange }` | — | n/a |
| 2.46 | `pick-sheet` (new) | `PickSheet` | as `Pick`, a sheet on phone web | — | `AppPickSheet` (same bodies; colour swatches `{ id, colour, label }`) |
| 2.46 | `decisions-sent` (new) | `DecisionsSent` | `decisions` as `DecisionLine` | — | n/a |
| 2.46 | `first-line` (new) | `FirstLine` | `activity: ReactNode` | — | n/a |

### 3.3 R2 parts (DS-3.1–3.8)

| Task | File | Exports | Props | Replaces | Phone |
|---|---|---|---|---|---|
| 3.1 | `board-card` | `BoardCard` | `ask?: { word: string; action?: ReactNode; moreCount?: number; onOpen?: () => void }` (host passes the first eligible ask in P38 order; "+N more"; `onOpen` opens the peek); `faded: boolean = false` (35%); `landed: boolean = false` | Kanban card variants | `AppBoardCard` |
| 3.1 | `board` | `BoardLane` | `quiet: boolean = false`; `action?: ReactNode`; plain lanes | column slab | `AppBoardLane` |
| 3.1 | `suggested` (new) | `SuggestedCard`, `SuggestedRail`, `NeedsChip` | `SuggestedCard { onStart; onDismiss; pending? }`; `SuggestedRail { count; open; onOpenChange }`; `NeedsChip { count; pressed; onPressedChange }` (dims the rest) | — | sheet in P5 |
| 3.1 | `agent-activity` | `AgentActivity` | face + state ring + shimmer line | `AgentStateBadge` †, `contributor-row` †, `ContributorSummary` † (P5) | `AppAgentActivity` |
| 3.1 | `people-row` (new) | `PeopleRow` | `assignee`; `contributors` (`MembersStack` rules) | — | `AppPeopleRow` |
| 3.1 | `task-list` | `TaskList` | `groupBy` adds `"milestone"`; `DataList variant="sections"` | app `PLAIN_SECTION_ROWS`, `FOLD_OPEN_ROW` | n/a |
| 3.1 | `repeat-chip` (new, P55, for PA-6.7) | `RepeatChip`, `RepeatPresets`, `RepeatCustom` | `RepeatChip { face: "none" \| "live" \| "stopped" \| "ended"; sentence?: string` ("Every week on Wednesday"; none "Doesn't repeat", stopped "Stopped repeating", ended "Ended")`; open?: boolean; onOpenChange? }`; `RepeatPresets { presets: { id; label }[]` (anchored on the due day, then "Custom…")`; value?: string; createEach: string; createNext: string; next: Date[]; timeZone: string; onChangeTimeZone?; onSave(id); onCustom }`; `RepeatCustom { every: number; unit: "day" \| "week" \| "month" \| "year"; days?: number[]; ends: { kind: "never" } \| { kind: "on"; date: Date } \| { kind: "after"; count: number }; dueNotice?: string; next: Date[]; onSave(rule); onBack }`; Repeat settings is page work on the DS `Sheet` (`screens/tasks.tsx:87,1500-1535`) | — (no local copy, P55) | `AppRepeatChip` (presets as an `AppSheet`; settings a pushed page in P5, `tasks.tsx:1631-1643`) |
| 3.2 | `place-card` (new) | `PlaceCard` | `place`; wash, grain, mark, faces, projects line; `ItemTrailing swap` | `join-row` †, app `directory-card` † (P7) | n/a |
| 3.2 | `comments` | `CommentStream` (new export) | `filter: "all" \| "comments" \| "changes" = "all"`; `onFilterChange` | — | n/a |
| 3.2 | `update-stream` (new) | `UpdateStream` | `updates: { id; author; date; health?: Health; body: ReactNode; replies: { id; author; date; body }[]; agentWork?: ReactNode }[]`; `onReply(updateId, text)` | — | `AppUpdateStream` |
| 3.2 | `health-picker` (new) | `HealthPicker` | `value: "on_track" \| "at_risk" \| "off_track" \| null` (null = `none`, unset); `onValueChange` | — | `AppHealthPicker` |
| 3.2 | `member-list` | `MemberList` | `rows: ({ type: "space"; space; memberCount } \| { type: "person"; person; meta?: string; group: "members" \| "also" })[]` (**Also on this project**, meta "{name} · {team}"); `selectable: boolean = false`; `selected?: string[]`; `onSelectedChange` (private list ticks); old props kept until R2 | "From <space>" line | `AppMemberList` (same) |
| 3.2 | `milestone-list` | `MilestoneList` | `editable: boolean = false`; "Add milestone" row | — | n/a |
| 3.2 | `feature-intro` | `FeatureIntro` | `compact: boolean = false` | app `SpaceStartCard` | n/a |
| 3.2 | `choice-card` | `ChoiceCard` | filled when selected, corner check | — | n/a |
| 3.2 | `field` | `Field` | `width: "sm" \| "md" \| "full" = "full"` | — | n/a |
| 3.2 | `overview-grid` | — | — | `LivingCard`, `OverviewGrid` † (P7) | n/a |
| 3.3 | `hero-band` (new) | `HeroBand` | `title`; `input?: ReactNode`; `art?: IllustrationName`; collapses on search | — | n/a |
| 3.3 | `media-card` | `MediaCard` | `variant` adds `"thumbnail"`; no badge slot | — | n/a |
| 3.3 | `template-card` | `TemplateCard` | `preview?: ReactNode` | — | n/a |
| 3.3 | `recent-strip` | `RecentStrip` | collapse control removed | — | n/a |
| 3.3 | `document-layout` | `DocumentLayout` | `prose-document`; emoji controls removed (ICO-12) | — | n/a |
| 3.3 | `version-list` | `VersionList` | `onRestore?(id)` (no Restore on the current version); `restoringId?: string` | — | `AppVersionList` (same) |
| 3.3 | `comments`, `text-edit` (no new part) | `CommentThread`, `CommentThreadData`, `TextEditAnnotation` | anchored threads in `RecordPanel`: `TextEdit annotations: TextEditAnnotation[]`, `onAnnotationsLayout`, highlight `data-annotation` = thread id | — | n/a |
| 3.3 | `data-grid`, `file-viewer` | `DataGrid`, `FileViewer` | `DataGrid bare: boolean = false`; `FileViewer fill: boolean = false` | — | n/a |
| 3.4 | `media-dock` (new) | `MediaDock`, `MediaDockControls`, `MediaDockTimeline` | `variant: "inline" \| "floating" = "inline"` (floating reads `AudioPlayerProvider`; inline takes `source: { src: string; kind: "audio" \| "video"; title }`); `markers?: { at: number; label: string }[]`; `timeline: boolean = false`; `onSeek?(seconds)`; skip ±10 s; keys J/K/L, space | `audio-player` †, `media-player-controls` † (P6) | `AppMediaDock` (same inputs) |
| 3.4 | `review-block` | `ReviewBlock` | row `warning?: ReactNode`; one sticky action | — | n/a |
| 3.5 | `mini-stages` | `MiniStages` | `variant: "default" \| "names" = "default"` | — | n/a |
| 3.5 | `record-brief` | `RecordBrief` | 2 px leading rule; changes as one-line notice | `bg-surface`/`surface-grain` | n/a |
| 3.5 | `activity-item` | `ActivityItem` | kind tile via `IconTile` | grey glyph | n/a |
| 3.5 | `record-panel` | `RecordPanel`, `RecordPanelSkeleton` | width animates with a View Transition | `people-strip` † (P8), `confirm-row` | n/a |
| 3.6 | `multi-step-form` | `MultiStepFormNav` | `orientation: "horizontal" \| "vertical" = "horizontal"` (numbered, ≥1024) | — | n/a |
| 3.6 | `dropzone` | `Dropzone` | dashed drop target | `Empty` with a border | n/a |
| 3.6 | `reference-chip` (new) | `ReferenceChip` | `value: string` (shows the short form; copies the full one, with a toast) | — | n/a |
| 3.6 | `selection-bar` (new) | `SelectionBar` | `count: number`; `matchingCount?: number` (eligible rows only); `allMatching: boolean`; `onSelectAllMatching?`; `actions: ReactNode` (two primary + ⋯); `onClose` | — | n/a |
| 3.6 | `change-review` (new) | `ChangeReview` | `tabs: { id; label; count: number; rows: { id; title; detail?; answers: { value; label }[]; value?: string; disabledReason?: string }[] }[]`; `onAnswer(rowId, value)`; answers as `ToggleGroup size="sm"` | — | n/a |
| 3.7 | `settings-row` | `SettingsRow`, `SettingsSection`, `SettingsMatrix` | `SettingsRow layout: "default" \| "inline" = "default"` (120 label); `tone: "default" \| "destructive" = "default"`; inset dividers; `row-inset-card`; `ItemTrailing swap`; `SettingsSection footnote?: ReactNode` | — | `AppSettingsRow` |
| 3.7 | `illustration` (R2 additions, P59 #6) | `IllustrationName` gains 4 | `sketch-people` (groups, orange), `sketch-disconnected` (failed sign-in, unplugged plugs, red), `sketch-expired` (expired link, hourglass, yellow), `sketch-cancelled` (cancelled, door, purple), drawn as `screens/settings-parts.tsx:421-436`. The other three proposals map to the set: answers → `sketch-tasks`, envelope (email protection) → `sketch-permission`, funnel (empty pipeline) → `sketch-sales` | — | `AppIllustration` (same names, displacement baked into paths) |
| 3.7 | `settings-capsule` (new) | `SettingsCapsule` | `items` (column and phone root) | — | n/a |
| 3.7 | `settings-account-card` (new) | `SettingsAccountCard` | `person`; `workspace` | — | n/a |
| 3.7 | `meter` | `MeterRow` | `label`; `value`; `max` | — | n/a |
| 3.7 | `truncated-text` | `TruncatedText` | `position: "end" \| "middle" = "end"` | — | n/a |
| 3.7 | `choice-carousel` (new) | `ChoiceCarousel` | `options`; `value`; `onValueChange` | — | `AppChoiceCarousel` |
| 3.7 | `day-toggle-group` (new) | `DayToggleGroup` | `value: number[]`; `onValueChange` | — | `AppDayToggleGroup` |
| 3.8 | `connect-notice` (new) | `ConnectNotice` | `from: LogoProps`; `to: LogoProps`; `title`; `description`; `primary`; `secondary?` | — | n/a |
| 3.8 | block `download-01` (new) | `PlatformRow`, `EmailLink` | `HeroSurface aurora`; `hero: ReactNode` (platform hero slot); `platforms: { icon; name; meta; action }[]`; `qr: { url: string; shortLink: string }`; `signedIn: boolean` (signed out: short link and QR only); `EmailLink { onSend: () => Promise<void>; state: "idle" \| "sending" \| "sent" \| "error" }` | block `get-app-01` † (P10) | n/a |
| 3.8 | `marquee` (new) | `Marquee` | `children`; paused under reduced motion and off-screen | — | n/a |

## 4. Supersedes plan names (the contract wins; builders follow these)

| Plan name | Contract name | Tasks |
|---|---|---|
| `on-ink` | `ink-foreground` (exists) | DS-2.2, DS-2.17 |
| `radius-composer-inner` | `corner-composer-inner` | DS-2.3, DS-2.41 |
| `duration-hero` | `hero-period` | DS-2.5, DS-2.6 |
| `names` (`AgentName`, `PersonName`) | `person-name` (API-64: a file's export starts with its name) | DS-2.9 |
| `context-usage` exports `ContextRing`, `ContextPanel` | `ContextRing`, `ContextUsage` | DS-2.9 |
| `record-layout-side` → item `record-panel` | file `record-panel.tsx` inside `record-layout` | DS-2.9, DS-2.15 |
| `FileKind` for tiles | `FileTileKind` (15); `FileKind` stays the classifier | DS-2.21, DS-2.42 |
| `rounded-tile` 25% | `corner-tile` 28% | DS-2.21, DS-2.22 |
| "11 px labels via a `text-xs`-tier token" | `text-2xs` | DS-2.34 |
| `spring-drawer` radius 28 | `drawer-radius` 44 | DS-2.6, DS-2.44 |
| `AppButton` `standard` 36, `lg` 48 | `md` 40, `lg` 52 | DS-2.31, DS-2.44 |
| `Row` (Home) | `WorkRow` | DS-2.36 |
| `FRow`, `FChip` | `FormRow`, `Chip variant="value"` | DS-2.46, DS-2.38 |
| `Pick` bodies Person/Record | `PickRows` | DS-2.46 |
| `duration-panel` 120 | 280 entry, `duration-panel-exit` 160 | DS-2.6, DS-2.15 |

## 5. Review rulings (Codex read, `plan/reviews/ds-contract-r1.md`)

| # | Ruling | Evidence or tasks |
|---|---|---|
| 1, 3–11, 13–40 | accepted and fixed above | — |
| 2 | accepted as a merge: `person-hover-card`'s `AgentName`/`PersonName` are the same concept (the lazy pair renders them, `agent-name-lazy.tsx:20-29`), so `person-name` owns one of each with `lazy`; file named `person-name`, not `names` | `tooling/check-retired-names.mjs:133-134,259-263` (API-64) |
| 12 | rejected by the coordinator: no compatibility duplicates; §4 names the replacements | operator rule, decisions 50, 79 |
| 16 | button sizes follow the design file (32 / 40 / 52), not the plan's 36 / 48 | `kit/phone.tsx:303-306` |
| r2-1 | added `global-bar#GlobalBarSearch(Props/Ask)` → `top-bar#TopBarSearch(Props/Ask)` (barrel re-exports, web `app-frame.tsx:12-20`) | DS-2.9 |
| r2-2 | draft placeholders are inline `{{ph:<id>}}` anchors with value and edit callback; Slack field mapping | DS-2.40, DS-2.46 |
| r2-3 | `QuestionAnswers` kept beside `QuestionCard`; form `disabled`, `recommended` | DS-2.40 |
| r2-4 | `PlanCard mode: "thread" \| "permission"`; permission keeps its four answers and settled states | DS-2.40 |
| r2-5 | glyph and label keyed by the original `FileKind`; only colour maps to `other` | DS-2.21 |
| r2-6 | real thread files → `FileCard size="lg"` with `FilePreviewProps`; `MadeCard` for pages and tables | DS-2.28, DS-2.42 |
| r2-7 | `PickColour` swatches `{ id, colour, label }` | DS-2.46 |
| r2-8 | `MetaLine`/`StatusChip` status takes `tone` and `icon` | DS-2.26 |
| r2-9 | `scrim-drawer` 15% / 40%; `scrim-menu` for menus only | DS-2.6, DS-2.44 |
| 18 | the tile corner is one token, `corner-tile` 28%, for `IconTile`, `FileTile` and `Logo` tiles (rather than a per-part calculation) | `kit/style.tsx:48,73` |
