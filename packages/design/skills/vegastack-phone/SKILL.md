---
name: vegastack-phone
description: Build Flutter screens for the VegaStack phone app on the design system's phone layer — the lib/ds widgets and their web twins, Design* tokens only, the haptics table, the phone patterns (root and pushed headers, drawer, bottom search, sheets, glass menus), the raw-widget bans and the headless capture. Use before writing or changing any phone UI, adding a lib/ds widget, or checking a phone screen against its web twin. Not for web or desktop UI (vegastack-ui), pulling a release into the phone (vegastack-setup), drawing illustrations (vegastack-illustrations) or product copy (vegastack-words).
---

# VegaStack on the phone

The design system owns the **contract, not the code**: tokens, illustrations, haptics and a phone
spec per part are generated into the phone by its pull script; the phone owns its widgets in
`lib/ds/`, each named `App` + the web part's name, and a parity gate keeps the two in step. Web and
phone are one product: the same words, behaviour and data, shaped for the device.

[references/widgets.md](references/widgets.md) maps every `lib/ds` widget to its web twin; read it
before composing a screen or adding a widget. The authority is the generated `lib/ds/contract.g.dart`.

## Compose from `lib/ds`

- Screens compose `lib/ds` widgets (`import 'package:…/ds/ds.dart'`). If a screen needs something
  `lib/ds` lacks, the widget is added to `lib/ds` with its web twin (or marked phone-only in the
  contract), never drawn in the screen.
- Widgets in `lib/ds` are presentational: data and services come in through parameters and
  callbacks; no `import '../services/…'` inside `lib/ds`.
- A new widget keeps the web twin's name, variants, sizes, states and copy keys from the contract.
  Where it reworks an existing widget (`AppButton`, `AppSheet`, `AppCard`, `AppIconButton`), it keeps
  that name.
- Words come from vegastack-words; a string the web shows is the same string on the phone.

## Tokens: `Design*` only

The pull writes `lib/theme/design_*.dart`; never edit those files. Read values only from:

| Family                                        | Class                                |
| --------------------------------------------- | ------------------------------------ |
| Colours (all semantic + tags, both themes)    | `DesignColors`                       |
| Type steps (incl. display serif, chat, quote) | `DesignType` (through `AppText`)     |
| Spacing and named gaps                        | `DesignSpace`                        |
| Shadows                                       | `DesignShadows`                      |
| Layout measures                               | `DesignLayout`                       |
| Corners                                       | `DesignCorners`                      |
| Motion: durations, eases, springs, loops      | `DesignMotion` (through `AppMotion`) |
| Behaviour timings (debounce, hold)            | `DesignBehaviour`                    |
| File kinds                                    | `DesignFileColors`                   |
| Hero stops and periods                        | `DesignHero`                         |
| Glass: fill, blur, edge, inks, solid          | `DesignGlass` (through `AppGlass`)   |
| Haptics                                       | `DesignHaptics`                      |

- No `Color(0x…)` outside the generated theme files, no hand-typed duration for an animation, no
  hand-typed font size, corner or shadow. Debounces, toast holds and timeouts read
  `DesignBehaviour`.
- Type: the display serif (`displaySm`, `displayMd`, `displayLg`, `sheetTitle`, `quote`) only at
  display moments: the greeting line, the check-in question, the end-of-page quote, sheet titles,
  Library document titles; never a label. Chat text is 16/24.
- Motion: sheets ride `spring-sheet`, the drawer `spring-drawer`; enter 180–240 ms, exit faster;
  lists stagger once on first load (20 ms steps, 8 items at most) and never on refresh. Every loop
  stops under `MediaQuery.disableAnimations` or when `TickerMode` is off.

## Haptics

Call by moment through the haptics service, which reads `DesignHaptics`; never call
`HapticFeedback` directly.

| Moment                                  | Haptic                               |
| --------------------------------------- | ------------------------------------ |
| Toggle, picker, segment, chip           | `selection`                          |
| Swipe crosses its threshold             | `selection` (nothing more on commit) |
| Send (message, request, invite)         | `success`                            |
| Complete or approve                     | `success`                            |
| Destructive confirm (the tap on Delete) | `warning`, at the tap                |
| Rollback or error                       | `error`                              |
| Pull-to-refresh armed                   | `selection`                          |
| Recording start / stop                  | `heavy` / `medium`                   |
| Scroll, page change, typing             | never                                |

`success`, `warning` and `error` are the OS notification haptics (a platform channel), not two
light taps.

## Phone patterns

- **Root page:** floating glass circles at the top — the menu circle on the left (opens the drawer),
  up to two actions in one capsule on the right — then a large left-aligned title (30/36 bold) that
  scrolls with the page. `AppRootHeader`.
- **Pushed page:** back circle, centred title (17/22 semibold), actions in one capsule.
  `AppPushHeader`. A sheet uses a close circle instead of back (`AppSheetHeader`).
- **Drawer:** the screen slides right, scales to 0.92 and rounds (28), dimmed; the drawer underneath
  has an ambient glow, the workspace name, plain-text rows (~52 tall, no dividers, trailing unread
  dot, working ring or type glyph), muted section labels and "Show more"; the bottom row holds the
  avatar, a search capsule and the compose circle. `AppDrawer`.
- **Lists:** navigation lists are plain rows with no dividers; typed lists lead with a tinted tile, a
  title and a muted meta line; settings are grouped cards with inset dividers, a single-row group a
  capsule card; a muted label above each group and a footnote below where needed.
- **Bottom reach:** search is a floating field at the bottom with filter and close circles
  (`AppSearchInput`); the composer is a capsule that grows into a card with chips when focused
  (`AppComposer`).
- **Menus:** glass pull-down menus with a check on the current item, icons and a divider before the
  secondary action (`AppDropdownMenu`).
- **Sheets:** illustration, display title, muted body, a full-width inverted primary pill and a grey
  secondary pill (`AppSheet`). A form or a record's editor is an `AppFormDrawer`, `dirty` while there
  are unsaved changes.
- **Scroll edge:** content fades and blurs under the floating header (`AppScrollEdge`); never a hard
  line.
- **Status:** a blue dot for unread, a ring for running, a check for done, "Needs you" in amber.
  Badges are rare.
- **Tab bar:** icons with labels, the current tab in a soft pill (`AppTabBar`).
- **Sizes:** gutter 16; rows 52–56; row title 16/22, meta 13/18; corners by role from
  `DesignCorners` (tile, card, overlay), never a number. Every control, not only icon buttons
  (`AppButton`, chips, switches, row actions, the ⋯ trigger), reaches a 44 × 44 hit area through
  padding or hit slop (A11Y-24); the visible size stays compact (buttons 32 by default, 36
  standard, 52 only for the one hero CTA and a sheet's buttons, P56).

## Glass

Glass is only floating chrome: header circles and capsules, the bottom bar and its floating field,
the current tab's pill, menus and toasts. Never on content, cards or rows. When the OS asks to
reduce transparency, glass falls back to a solid surface fill with the same edge; check both. Text on
glass is `DesignGlass` `ink` and `inkMuted` (gated over any content), never `mutedForeground`.

## Banned outside `lib/ds`

The boundary gate in the phone's guards fails on these outside `lib/ds/` (a shrinking allowlist
holds today's users until their screens move):

- `AppBar(`, `ListTile(`, `IconButton(`, `showModalBottomSheet(` — use the headers, `AppItem`,
  `AppIconButton`, `AppSheet`.
- Raw `Switch`, `Divider(` between settings rows, Material `Drawer`, `flutter_slidable` — use
  `AppSettingsRow`, `AppDrawer`, `AppSwipeRow`.
- Hand-built circles (`BoxShape.circle` buttons), hand tiles (`AppRadii.tile(` boxes), `Text('No …')`
  empties — use `AppIconButton`, `AppIconTile`, `AppEmpty` (one sentence, at most one action).
- More than one `AppButton` `lg` per screen file.
- Colours, durations, radii and icon sizes not from the tokens (the colour, motion, radius and
  icon-size guards).

## Check it headless

Never open a simulator for a check. Capture with the headless tour:

```bash
fvm flutter test tool/ds_capture --plain-name <Widget>
```

It writes one PNG per widget state, light and dark, in the default accent and teal, to a scratch
folder (never committed). Compare each with the web twin's docs preview (its **Phone** tab) and the
design state: size, radius, colour, spacing, state. Fix the difference or record why the design is
wrong. Then run `sh scripts/guards.sh` and `fvm flutter analyze`.
