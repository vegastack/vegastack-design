---
name: vegastack-phone
description: Build Flutter screens for the VegaStack phone app from the lib/ds widgets and Design* tokens — phone patterns, haptics, glass, the raw-widget bans and the headless capture. Use before writing or changing phone UI, adding a lib/ds widget, or checking a phone screen against its web twin. Not for web or desktop UI (vegastack-ui), pulling a design-system release into the phone (vegastack-setup), drawing illustrations (vegastack-illustrations) or copy (vegastack-words).
---

# VegaStack on the phone

The design system generates tokens, illustrations, haptics and a contract per part into the phone; the
phone owns its widgets in `lib/ds/`, named `App` + the web part's name. Web and phone have the same
words, behaviour and data, shaped for the device.

`lib/ds/contract.g.dart` maps each web part to its phone widget, with variants, sizes, states and copy
keys. [references/widgets.md](references/widgets.md) says which widget fits which job and lists the
phone-only ones.

## Compose from `lib/ds`

- Screens compose `lib/ds` widgets (`import 'package:…/ds/ds.dart'`). When one is missing, add it to
  `lib/ds` with its web twin's name, variants and copy keys (or mark it phone-only in the contract),
  rather than drawing it in the screen.
- `lib/ds` widgets are presentational: data comes in through parameters and callbacks, with no import
  from `services/`.

Outside `lib/ds/`. The boundary guard fails the first four and the last, with an allowlist of old uses
that only shrinks; nothing checks the rest, so look for them yourself:

| Don't write                                     | Use                                            |
| ----------------------------------------------- | ---------------------------------------------- |
| `AppBar(`                                       | `AppRootHeader`, `AppPushHeader`               |
| `ListTile(`                                     | `AppItem`, `AppSettingsRow`                    |
| `IconButton(`, a hand-built circle              | `AppIconButton` (`.glass`, `.soft`)            |
| `showModalBottomSheet(`                         | `AppSheet`, or `showAppFormDrawer` for a form  |
| Raw `Switch`, `Divider(` between settings rows  | `AppSettingsRow`                               |
| Material `Drawer`, `flutter_slidable`           | `AppDrawer`, `AppSwipeRow`                     |
| `AppRadii.tile(` boxes, `Text('No …')`          | `AppIconTile`, `AppEmpty` (at most one action) |
| More than one `AppButton` `lg` in a screen file | the default `sm`                               |

## Tokens

The pull writes `lib/theme/design_*.dart`; don't edit those files. Read every colour, size, padding,
corner, shadow and duration from the `Design*` classes: `DesignColors`, `DesignType` (through `AppText`),
`DesignSpace`, `DesignShadows`, `DesignLayout`, `DesignCorners`, `DesignMotion` (through `AppMotion`),
`DesignBehaviour` (debounce, toast and hold times), `DesignFileColors`, `DesignHero`, `DesignGlass`
(through `AppGlass`), `DesignHaptics`.

- The display serif (`displaySm`, `displayMd`, `displayLg`, `sheetTitle`, `quote`) is only for the
  greeting line, the check-in question, the end-of-page quote, sheet titles and Library document titles.
- Sheets move on `spring-sheet`, the drawer on `spring-drawer`. Lists stagger once on first load, not on
  refresh. Every loop stops under `MediaQuery.disableAnimations` or when `TickerMode` is off.

## Haptics

Call the haptics service by moment, not `HapticFeedback`:

| Moment                        | Haptic                                        |
| ----------------------------- | --------------------------------------------- |
| Toggle, picker, segment, chip | `selection`                                   |
| Swipe crosses its threshold   | `selection`, and nothing more on commit       |
| Send, complete, approve       | `success`                                     |
| Destructive confirm           | `warning`, at the tap on Delete, not after it |
| Rollback or error             | `error`                                       |
| Pull-to-refresh armed         | `selection`                                   |
| Recording start / stop        | `heavy` / `medium`                            |
| Scroll, page change, typing   | none                                          |

## Phone patterns

- **Root page:** `AppRootHeader`: the menu circle on the left opens the drawer, up to two actions share
  one capsule on the right, then a large left-aligned title that scrolls with the page.
- **Pushed page:** `AppPushHeader`: back circle, centred title, actions in one capsule. A sheet has a
  close circle instead (`AppSheetHeader`). While the page is being changed it has `editing`: undo and
  redo, then a solid Done; back is Done.
- **Drawer** (`AppDrawer`): the screen slides right, shrinks and dims; plain-text rows with no dividers;
  the bottom row holds the avatar, search and compose.
- **Lists:** navigation rows are plain with no dividers; typed lists lead with a tinted tile. Settings
  are grouped cards with inset dividers, a muted label above each group (`AppSectionHeader`) and an
  `AppFootnote` below where needed; one row alone is a capsule.
- **Bottom reach:** search floats at the bottom (`AppSearchInput`); the composer is a capsule that grows
  into a card when focused (`AppComposer`).
- **Sheets** (`AppSheet`): illustration, display title, muted body, a full-width inverted primary and a
  grey secondary. A form or a record's editor is an `AppFormDrawer`, `dirty` while there are unsaved
  changes.
- **Changing a value:** the page opens to read; while it is being changed a tap opens an `AppEditPanel` at
  its foot, the value kept in view above it. Ticked rows are changed together from an `AppSelectionBar`.
- **Boards:** a row of a table is an `AppBoardCard` `record` in lanes headed by the choice's chip; a task
  or a deal is a `work` card in lanes with a mark, a name and page dots (`AppBoardLanes`).
- **Menus** are `AppDropdownMenu`: in a list of views the open one ends with a check, your own with a lock; content fades under a floating header with `AppScrollEdge`.
- **Status:** a blue dot for unread, a ring for running, a check for done, "Needs you" in amber. Badges
  are rare.
- **Sizes:** gutter 16, rows 52–56. Buttons are 32 (`sm`, the default), 40 (`md`), or 52 (`lg`) only for the one hero
  CTA and a sheet's buttons. Every control reaches a 44 × 44 hit area through padding or hit slop while
  the visible size stays compact (A11Y-24).

## Glass

Only floating chrome: header circles and capsules, the bottom bar and its field, the current tab's
pill, menus and toasts. Not content, cards or rows. Under the OS's reduce-transparency setting it falls
back to a solid fill with the same edge; check both. Text on glass is `DesignGlass` `ink` or
`inkMuted`, not `mutedForeground`.

## Check it headless

```bash
fvm flutter test tool/ds_capture --plain-name <Widget>
```

This writes a PNG per state, light and dark, default accent and teal, to a scratch folder; don't open a
simulator or commit the images. Compare each with the web twin's docs preview (its Phone tab) and the
design state, and fix the difference or record why the design is wrong. Then run `sh scripts/guards.sh`
and `fvm flutter analyze`.
