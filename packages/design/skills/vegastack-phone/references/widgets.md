# Which `lib/ds` widget

`lib/ds/contract.g.dart` and the files in `lib/ds/` are the full, current list. Below: the widgets
people reach past, and what isn't clear from the name.

## Phone-only (no web twin)

- `AppCapsuleGroup`: two or three actions in one glass capsule.
- `AppTabBar`: icons and labels on one glass layer, the current tab in a soft pill.
- `AppSwipeRow`: tinted row actions with the haptic built in.
- `AppInAppBrowser`: our own web pages, signed in; other sites open in the system browser.

## A different name or shape from the web

- `AppSheet` is the web's `ResponsiveDialog` and `AlertDialog`; `AppFormDrawer` is its `Drawer`, opened
  with `showAppFormDrawer`. With `dirty` it asks before a swipe, a tap outside, Back, ✕ or Cancel loses
  changes; `Navigator.pop` after a save never asks.
- `AppSettingsSection` covers `SettingsCard` and `SettingsCapsule`; `AppFootnote` is the helper line.
- `AppSearchInput` is `SearchField`; `AppBubble` is your message; `AppDraft` is `DraftBlock`.
- `AppGroundHeader` is `PageHeader ground`: a main page's title on a still ground with one drawing.
- `AppPattern` is `Card pattern`; `AppScrollEdge` is `scroll-edge-t`, with `axis` for sideways strips.
- `AppCreateMenu` drops from the + beside Ask; `AppScanReview` is the Inbox's "cards to finish".
- `AppButton`: `primary` is inverted, `secondary` grey; both are pills.
- `AppItem`: `plain` for navigation, `typed` for a tile, a title and a muted meta line.

## Same as the web part of that name

- **Things and people:** `AppIconTile`, `AppFileTile`, `AppLogo`, `AppPersonAvatar`, `AppMembersStack`,
  `AppPlaceIcon`, `AppProjectRing`, `AppCover`, `AppIllustration`.
- **State:** `AppStatusGlyph`, `AppMetaLine`, `AppEmpty`, `AppSkeleton`, `AppToast`.
- **Threads:** `AppComposer`, `AppWorkLog`, `AppRequestCard`, `AppQuestionCard`, `AppQuestionOptionRow`,
  `AppAnswerBar`, `AppAgentCard`, `AppChip`, `AppInlineChip`.
- **Places and smart input:** `AppPlaceChip`, `AppPlaceTree`, `AppFillValue`, `AppPickSheet`,
  `AppDecisionLine`.
- **Switching and surfaces:** `AppScopeTabs`, `AppCard`, `AppHeroSurface`.
