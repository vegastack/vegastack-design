# The `lib/ds` widgets and their web twins

A reading aid. The authority is the generated contract, `lib/ds/contract.g.dart` (name, variants,
sizes, states and copy keys per part with a phone twin); the phone's boundary gate fails when it
names a widget `lib/ds` lacks. If this table and the contract disagree, the contract wins: report
the table. Every row names its web twin; the few with none say _phone-only_.

## Contents

- [Chrome and navigation](#chrome-and-navigation)
- [Lists, rows and settings](#lists-rows-and-settings)
- [Actions, menus and sheets](#actions-menus-and-sheets)
- [Typed items, people and status](#typed-items-people-and-status)
- [Surfaces, empty and loading](#surfaces-empty-and-loading)
- [Threads and asks](#threads-and-asks)
- [Places and smart input](#places-and-smart-input)

## Chrome and navigation

| Widget            | Web twin               | Notes                                                                                   |
| ----------------- | ---------------------- | --------------------------------------------------------------------------------------- |
| `AppRootHeader`   | `PageHeader`           | menu circle left, actions in one capsule right, then the large left-aligned title       |
| `AppPushHeader`   | `PageHeader` (back)    | back circle, centred title (and meta), actions in one capsule                           |
| `AppSheetHeader`  | sheet header           | close circle instead of back                                                            |
| `AppIconButton`   | `Button size="icon"`   | the glass circle; visual size free, hit 44                                              |
| `AppCapsuleGroup` | phone-only             | two or three actions in one glass capsule                                               |
| `AppScrollEdge`   | `scroll-edge-t` / `-x` | content fades and blurs under the floating header; `axis` for sideways strips           |
| `AppDrawer`       | `Shell` column         | push-and-scale drawer (`spring-drawer`, scale 0.92, radius 28); never Material `Drawer` |
| `AppTabBar`       | phone-only             | icons and labels on one glass layer, the current tab in a soft pill                     |
| `AppCreateMenu`   | the Create menu        | glass drop-down from the + beside Ask                                                   |
| `AppSearchInput`  | `SearchField`          | the floating field at the bottom, with filter and close circles                         |
| `AppScopeTabs`    | `ScopeTabs`            | the one switcher                                                                        |
| `AppInAppBrowser` | phone-only             | our own web pages, signed in; other sites open in the system browser                    |

## Lists, rows and settings

| Widget               | Web twin             | Notes                                                                            |
| -------------------- | -------------------- | -------------------------------------------------------------------------------- |
| `AppItem`            | `Item`               | `plain` (navigation, no dividers, ~52 tall) or `typed` (tile, title, muted meta) |
| `AppSwipeRow`        | phone-only           | compact tinted actions; selection haptic at the threshold, nothing on commit     |
| `AppSectionHeader`   | section label        | muted sentence-case label above a group, optional action or count                |
| `AppSettingsSection` | `SettingsSection`    | grouped card on the grouped canvas (white card in light)                         |
| `AppSettingsRow`     | `SettingsRow`        | inset dividers between rows; a single-row group is a capsule card                |
| `AppFootnote`        | settings helper line | muted, under a group, an accent link allowed                                     |

## Actions, menus and sheets

| Widget            | Web twin                          | Notes                                                                                                                                                                                                              |
| ----------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AppButton`       | `Button`                          | pill; `primary` inverted, `secondary` grey; `sm` 32 (default), `standard` 36, `lg` 52 for the one hero CTA or a sheet's buttons (P56)                                                                              |
| `AppDropdownMenu` | `DropdownMenu`                    | glass pull-down: check on the current item, icons, a divider before the secondary action                                                                                                                           |
| `AppSheet`        | `ResponsiveDialog`, `AlertDialog` | illustration, display title, muted body, primary and secondary pills                                                                                                                                               |
| `AppFormDrawer`   | `Drawer`                          | every form and record editor, opened with `showAppFormDrawer`: a header and footer that stay, `dirty` asks before a swipe, a tap outside, Back, ✕ or Cancel loses changes; `Navigator.pop` after a save never asks |
| `AppToast`        | `toast`                           | glass capsule, Undo in the accent                                                                                                                                                                                  |

## Typed items, people and status

| Widget            | Web twin       | Notes                                                       |
| ----------------- | -------------- | ----------------------------------------------------------- |
| `AppIconTile`     | `IconTile`     | tone: a tag hue, a file kind, neutral, accent               |
| `AppFileTile`     | `FileTile`     | `DesignFileColors.<kind>`                                   |
| `AppLogo`         | `Logo`         | provider mark, or domain favicon with a monogram fallback   |
| `AppPersonAvatar` | `PersonAvatar` | same steps and pixel sizes                                  |
| `AppMembersStack` | `MembersStack` | same-size faces, first on top, mask cut-out overlap         |
| `AppPlaceIcon`    | `PlaceIcon`    | no emoji                                                    |
| `AppStatusGlyph`  | `StatusGlyph`  | unread dot, working ring, needs, suggested bulb, done check |
| `AppMetaLine`     | `MetaLine`     | the status word in its colour ("Needs you · reason")        |

## Surfaces, empty and loading

| Widget            | Web twin            | Notes                                                                                         |
| ----------------- | ------------------- | --------------------------------------------------------------------------------------------- |
| `AppCard`         | `Card`              | tonal or plain                                                                                |
| `AppPattern`      | `Card pattern`      | grain, dots, iso                                                                              |
| `AppHeroSurface`  | `HeroSurface`       | `CustomPainter` loop; stops when `TickerMode` is off or animations are disabled; `glowBottom` |
| `AppGroundHeader` | `PageHeader ground` | a main page's title on a still ground with one drawing beside it                              |
| `AppCover`        | `Cover`             | `tile` or `band`; picture, drawing or ground                                                  |
| `AppIllustration` | `Illustration`      | two layers, ink and accent (vegastack-illustrations)                                          |
| `AppEmpty`        | `Empty`             | `tier`, `art`, one action at most                                                             |
| `AppSkeleton`     | `Skeleton`          | one shared clock drives every shimmer; still under disabled animations                        |

## Threads and asks

| Widget                     | Web twin             | Notes                                                    |
| -------------------------- | -------------------- | -------------------------------------------------------- |
| `AppComposer`              | `Composer`           | a capsule that grows into a card with chips when focused |
| `AppBubble`                | your message bubble  | the agent's colour as the tint                           |
| `AppChip`, `AppInlineChip` | `Chip`, `InlineChip` |                                                          |
| `AppWorkLog`               | `WorkLog`            | a plain live step; the timer after 5 s                   |
| `AppDraft`                 | `DraftBlock`         | Send stays disabled while a placeholder is left          |
| `AppRequestCard`           | `RequestCard`        | small Allow and Deny pills, hairline, no tint            |
| `AppQuestionCard`          | `QuestionCard`       | Skip, Next, then Send or Send all                        |
| `AppQuestionOptionRow`     | `QuestionOptionRow`  | full width, 52 tall                                      |
| `AppAnswerBar`             | `AnswerBar`          | floating glass                                           |
| `AppScanReview`            | `ScanReview`         | the Inbox's "cards to finish"                            |
| `AppAgentCard`             | `AgentCard`          |                                                          |

## Places and smart input

| Widget            | Web twin       |
| ----------------- | -------------- |
| `AppProjectRing`  | `ProjectRing`  |
| `AppPlaceChip`    | `PlaceChip`    |
| `AppPlaceTree`    | `PlaceTree`    |
| `AppFillValue`    | `FillValue`    |
| `AppPickSheet`    | `PickSheet`    |
| `AppDecisionLine` | `DecisionLine` |
