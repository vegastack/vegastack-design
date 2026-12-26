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
- `AppIconButton.soft` is a round button on a soft fill: a sheet's ✕ or ‹ (44), and the call, message,
  email, map and open beside a value (34, still 44 to the finger). `AppIconButton.glass` is for floating
  chrome only.
- `AppPopover`, opened with `showAppPopover`, is the web's `Popover` as a small card: a whole name and one
  quiet line on it, for words the page cuts. Nothing dims; a tap closes it.
- `AppBoardCard`: `work` for a task or a deal; `record` for a table's row, with a hairline edge, a `photo`
  on top when there is one, and a foot that reads person, date, then the figure at the end.
- `AppBoardLane`: `mark` and a written name, or `chip`, the choice's own coloured chip, with no dot.
  `AppBoardLanes(dots: false)` leaves the page dots out where the next lane shows at the edge.
- `AppDropdownItem`: `current` ends the open one's row with a check and `lock` ends a row only the reader
  has with a lock. `checked` keeps its column at the start, for a list whose rows have no icons.
- `AppEditPanel` is the web's `EditableCell` on a phone: the value's icon and name, ‹ ›, ✓, and the
  keyboard or picker of its kind. It is part of the page and dims nothing; `plain` and `steps: false` put
  it on a sheet, for several rows or a form's field. `AppEditOption` is a row to choose (a chip, a face, a
  record), `AppActionTile` a square that takes a photo or adds a file.
- `AppSelectionBar` is the web's `SelectionBar`: how many are ticked and up to three actions, on glass in
  the bottom bar's place.
- `AppPushHeader.editing` (`AppHeaderEditing`): undo, redo and Done while the page is being changed.
- `AppTextField`: `labelHidden` where the panel already names the field (a screen reader still hears it),
  `sign` for a currency's sign inside it.
- `AppSearchInput.trailing`: a mic in the ✕'s place while there is nothing to clear.
- `SheetHeaderEnd`: a filled action at a sheet header's end (a round +, Done), as far in as the ✕.
- `AppItem`: `plain` for navigation, `typed` for a tile, a title and a muted meta line.

## Same as the web part of that name

- **Things and people:** `AppIconTile`, `AppFileTile`, `AppLogo`, `AppPersonAvatar`, `AppMembersStack`,
  `AppPlaceIcon`, `AppProjectRing`, `AppCover`, `AppIllustration`.
- **State:** `AppStatusGlyph`, `AppMetaLine`, `AppEmpty`, `AppSkeleton`, `AppToast`.
- **Threads:** `AppComposer`, `AppWorkLog`, `AppRequestCard`, `AppQuestionCard`, `AppQuestionOptionRow`,
  `AppAnswerBar`, `AppAgentCard`, `AppChip`, `AppInlineChip`.
- **Places and smart input:** `AppPlaceChip`, `AppPlaceTree`, `AppFillValue`, `AppPickSheet`,
  `AppDecisionLine`.
- **Switching and surfaces:** `AppScopeTabs` (with `icons`, as the web's `icon`), `AppCard`, `AppHeroSurface`.
