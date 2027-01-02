# @vegastack/design-tokens

## 0.65.0

### Minor Changes

- [#1393](https://github.com/vegastack/vegastack-design/pull/1393) [`bea400d`](https://github.com/vegastack/vegastack-design/commit/bea400d394b6511a464ab5c3048b727fec596d5c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 SignedOutFrame and SignedOutLine: the app's own ground, a clean hairline and a smooth light

  - The page is the app's own ground in both themes: the faint aurora under the dark page is gone, so dark reads near-black, not navy.
  - The stroke under the line is a thin hairline with no glow. `motion-glow-breathe` is removed.
  - `motion-light-pass` is a soft band whose edges fade along an ease, sized to the words (`--light-span`, which `SignedOutLine` measures) and off them at both ends of its pass, so it never jumps as it loops. It glides across in `light-pass`, now 3.4s of the 9s period, easing in and out. Reduced motion shows the words plain.

## 0.64.1

### Patch Changes

- [#1381](https://github.com/vegastack/vegastack-design/pull/1381) [`6047829`](https://github.com/vegastack/vegastack-design/commit/6047829617f31f5a1730f6fcbf74dfcee21bde01) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Media Dock, Media Player Controls and Comment Popover: the recording player's comments as drawn (CMT-6 v3)

  - The dock's bar is glass (`surface-chrome chrome-float`), floating at the foot of its column over what scrolls under it; its time and length read `text-glass-ink-muted`. Under Reduce Transparency and Increase Contrast it is solid.
  - Under 28rem (a phone) the dock stacks: the rail across the whole width with its pins above it, then one row with the time at the start, back 10 seconds, a 44 px play button and forward 10 seconds in the middle, and "21:40 · 1.2×" at the end, where 1.2× is still the speed button. From 28rem it is the one row it was, back, forward and the chapters menu included. Where that row has no room for the length too (with chapters, an hour or longer, or under 20rem), the length steps aside so play stays in the middle and the row never wraps.
  - A comment pin is one bubble round its faces and its "+4": the page's colour, a hairline edge, a short drop and a 2 × 6 px line down to its moment; over video a dark see-through bubble with a light edge and a white line. A marker with `active` (its thread is open) wears the link ring.
  - The dashed pin of a comment being written is the size of a pin (white over video), and a pin or stack it touches steps aside until it goes, so no count is half hidden. A pin that steps aside stays in place, unseen and out of the tab order; one that has focus or its list open never does.
  - On a player under 28rem with `onCommentAt`, a round comment button rides the playhead ("Comment at 6:52", `data-slot="media-player-comment-at"`) and calls `onCommentAt` at the moment playback is at, as C does (`MediaSeekRail` takes `readPlayhead` for that). Over a pin it takes the pin's place and opens that moment instead: its thread, or a stack's list. It is hidden while a comment is being written, while a thread or a stack's list is open, and while the pin just pressed sits under the playhead.
  - A stack's list is 360 px wide, with 40 px rows, 22 px faces, the time at 12 px in the link colour and the words at 13 px.
  - `CommentPopover` takes `arrow`: a 14 px caret on the side facing the anchor, in the popover's own surface (its space to the anchor grows to 12 px).

## 0.64.0

### Minor Changes

- [#1374](https://github.com/vegastack/vegastack-design/pull/1374) [`dcaf25f`](https://github.com/vegastack/vegastack-design/commit/dcaf25f13821e9749f2288afd0799ad4f7c46090) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Signed Out Frame: one large serif line, a passing light and a stroke

  - `SignedOutFrame` takes `line`, a `SignedOutLine`: one sentence in the display serif saying what the page is for, beside the form on a wide screen and above it on a phone. Every 9 seconds a band of light in the three hero colours passes through its words in 2.6 seconds; one thin stroke of the same colours sits under it, its glow breathing on the same beat. The light rests while the tab is hidden and under reduced motion; a new line fades in as the one before fades out.
  - `SignedOutLine` `status`: the moment after sign-in. The line greets, the stroke runs across, and the status ("Opening your workspace.") stands under it with a thin line that fills. The greeting carries no light.
  - With `line`, dark mode lays the page on a very faint aurora. The fields stay solid, an empty field's edge reads at 3:1 on the page in both themes, a focused field takes the soft focus tint, and a refused field keeps its red edge without it. Fields and the form's action are 40px beside the line, 50 and 52 under it. Such a page gives back the scrollbar's gutter, so the aurora reaches the window's edge.
  - `moment` and `SignedOutMoment` (a drawing on a ground beside the panel) are deprecated and go once no page uses them.
  - One Time Code Input: six boxes standing apart, three and three with a wider gap between, digits at 24px, across the field's width; a refused code gives them a small shake (none under reduced motion).
  - Tokens: `text-display-statement` (84/82 serif on web, 38/39 on the phone), `light-pass-period` (9s) and `light-pass` (2.6s), and the `motion-light-pass`, `motion-glow-breathe`, `motion-fill`, `motion-fade-out` and `signed-out-fields` utilities.

## 0.63.0

### Minor Changes

- [#1368](https://github.com/vegastack/vegastack-design/pull/1368) [`4192b18`](https://github.com/vegastack/vegastack-design/commit/4192b18b4bf0f0bbbcebf0795cc8aaad4227d788) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Drawer: a phone sheet's ×, ‹ and actions on one circle, and Save or Done as a green ✓

  - Below 640px a sheet's header is the phone app's: a 56px bar (new `--sheet-bar` token) whose × (and a `DrawerBack` ‹) is a 44px glass circle (new `--sheet-control` token, `surface-chrome`) 12px in from the side, with a 22px glyph; the whole circle is the touch. The × stays at the start, and the title stays centred: 20/26 semibold, up to three lines.
  - A footer primary whose only text is "Save" or "Done" gives way to a green ✓ (`success`, grey glass while disabled) on the same circle at the header's end, unless the footer keeps another full-width button: one way to save, named by those words. Pressing it presses that button, so its `onClick`, a form's submit, `disabled` and `loading` (a spinner in the circle) hold. "Create", "Add", "Export" and other words stay in the footer, and so does every footer at 640px and up. A footer left with nothing to show goes.
  - A Done drawn as a close (`DrawerClose render={<Button />}`) becomes the ✓ too and closes. A Save or Done that holds the focus as it goes (an `autoFocus` Done) hands it to the ✓, and Enter in a field still submits through the hidden Save. A line that shows in the footer (an error) brings the footer back.
  - Everything about the controls follows `--sheet-control`: the edge inset, the title's room beside the × or ‹, the room an action leaves the ✓, and a 44px touch that a neighbouring button no longer trims on a touch screen. A `DrawerHeader` with a `DrawerBack` no longer needs `[--start:3.25rem]`. Icon actions draw in full ink at the ×'s glyph size.
  - `ListToolbarSheetDone` takes its ✓'s name from its words, or a `label`.
  - New `DrawerCheck`, the ✓ itself, for a head that draws its own Done. The list toolbar's sheet Done is one.
  - In a phone header an icon action (`aria-label`, an icon) stands on the ×'s glass circle, and an action in words is a glass capsule of the same height with 16px words, never bare text.
  - `AlertDialog` and `ConfirmDialog` below 640px centre their title and message: they have no × to stand beside.
  - Docs: the Drawer and Responsive Dialog pages, three new Drawer previews (a person's drawer, a head action in words, a second page), and the `vegastack-ui`, `vegastack-pages` and `vegastack-screen-review` skills.
  - On a phone the glass circles' glyphs are in full ink, a long title's third line is centred with its ellipsis, a face's name and email truncate on one line, the body stands 8px under the bar, and a ✓ that gives way back to its Save hands the Save its focus.

## 0.62.1

### Patch Changes

- [#1369](https://github.com/vegastack/vegastack-design/pull/1369) [`0441a3f`](https://github.com/vegastack/vegastack-design/commit/0441a3f1fb0b02bdfb9b584ef2954285b63ff022) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 The phone's illustrations carry their movement

  - `illustrations.g.dart` gains `IllustrationName.motion` (`IllustrationMotion`: pivot, duration, plays, whether the accent moves, and its keys) for every sketch, and `assets/illustrations` the `rest` and `move` layers beside each whole drawing, the same numbers `Illustration` plays on the web. The illustrations' movement was released in the registry before; this release brings it to the phone's design-system pull.

## 0.61.1

### Patch Changes

- [#1336](https://github.com/vegastack/vegastack-design/pull/1336) [`504cb79`](https://github.com/vegastack/vegastack-design/commit/504cb79404a0ec7789fe3068c7f64eee16be5104) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Menus, dropdowns and table cells open sooner: a press no longer makes the browser restyle nearly the whole page

  - Selectors with `:has()` in front of the element they style are written another way in `ButtonGroup`, `Field`, `SettingsRow`, `DataList`, `Drawer`, `AlertDialog`, `ShareDialog`, `MultiValueField`, `OptionListEditor`, `AgentStateRing`, `Shell`, `WorkLog`, `InputGroup`, `Empty`, `SortableList`, `RadioGroup`, the media player and the `title-hint` utility. Everything looks the same.

## 0.60.0

### Minor Changes

- [#1339](https://github.com/vegastack/vegastack-design/pull/1339) [`6171daa`](https://github.com/vegastack/vegastack-design/commit/6171daa2e98ff798d02374b16ede2c37bed7d402) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Table menus follow one dropdown standard, and Advanced filter is a condition list.** Every select, combobox, menu and popover opens in 100ms. A list shows a search row from nine options on, exactly ten whole rows (28px, 44px on touch) and then scrolls. While it loads it keeps that height. On touch a menu hides its key shortcuts and a row led by a plus starts on the line of the rows above it.

  - `FilterBuilder` is one condition list. A head with `title` and **Match all | Match any** (from two conditions on). One row per condition in even columns, with a ⋯ menu (Duplicate, Turn into group, Ungroup) and an × always shown. A foot with **Add condition** and your `actions`. `emptyState` replaces the rows while there are none. New groups go one level deep; saved deeper groups open whole and stay editable. Below 448px the rows become summaries that open an edit page (Field, Condition, Value, Duplicate, Turn into group, Remove), each group keeping its Match switch. A value no longer in the options stays chosen until removed. `labels.addGroup` is no longer used.
  - `AddFilterMenu` searches all fields, shows each field's values in place and applies them at once, with Advanced filter at the foot. New: `trigger`, and on a field `section`, `summary`, `operators`, `operator` and `onOperatorChange`. New parts: `FilterValueList` (checks or checkboxes, extra rows, loading, Try again) and `FilterValueInput`. The search reads "Search fields", or "Filter by…" while the AI filter is on.
  - `SortBuilder`: `SortField.directions` is removed; every field reads Ascending and Descending. With nothing sorted it is the field list. With sorts there is one row per field (direction, ×), a grip from two rows on, and **Add sort** and **Clear** (from two rows) at the foot.
  - `SearchableSelect` shows its search row from nine options, with `defaultSearch`, while loading, paging or failed (`searchable` still decides when set); once shown it stays until the list closes. A shorter list is a plain Select with the full keys. On a phone (a phone's width and a finger) it opens as a bottom sheet with ×, its name and Clear; `inline` draws the list in place, as Advanced filter's phone pages do. `clearOption` keeps its clear row. Every head shows the same loading, failed and paging states, also with `searchable={false}`; a failed load waits for Try again. In a sheet the form control stays in the form (posts under `name`, honours `required`). A value the list no longer holds stays chosen until removed.
  - `PopoverContent` takes `collisionBoundary="page"`, which keeps a panel inside the page and off the side navigation.
  - `select` exports `OptionSkeletons`, `LIST_VISIBLE_ROWS` and `LIST_SEARCH_FROM`. On touch the default-size trigger's words are 16px.
  - `PanelList` scrolls after ten whole rows.
  - New utility `scrollbar-shown`: a list past ten rows shows its thin bar at rest, also with macOS overlay bars.
  - `FilterBuilderLabels`, `SortBuilderLabels` and `AddFilterMenuLabels` members added in this release are optional.
  - `ListToolbarPopover` takes `anchor` (its `trigger` is optional), and so does `AddFilterMenu`: a table column's own menu opens Filter or Sort beside it with `open` and `onOpenChange`.
  - On a phone, a list of several choices draws a checkbox before each option. A sheet keeps its height while you type, says when nothing matches in a 44px row, and its Try again is a 44px target. Nothing in a phone sheet reaches past its edges.
  - Add condition and Add sort read at 12px medium. At narrow widths a group stands 8px inside its panel and its Add condition is as large as the rows.
  - **Every phone menu and list changes:** a row under a finger (`touch-row`: menus, selects, comboboxes, command lists, the filter menu) now reads at 16px, not 17px (A11Y-24).
  - **Every segmented switch changes:** `ToggleGroup variant="segmented"` (Match all | Match any, Layout, Row height) reads at 12px medium with a mouse; under a finger it stays 16px.
  - On a phone, a field's page, Advanced filter and each condition page show **Done** at the end of the sheet's one head; it closes the sheet with the choices already applied. A page inside a page (a condition, its value) takes the head over and gives it back on ‹. New: `ListToolbarDrillHeader` `sheetAction` and `useInListToolbarSheet()`. A page's search row in a toolbar sheet reaches the sheet's edges, Filter's too (`PanelSearch` carries `data-panel-search`, kept when a caller renames its slot); a condition page still loading hands the keys to the sheet head's ‹.
  - `SearchableSelect`: one list of options feeds rows, search, the add row, Select all, counts and the empty line, so a kept chosen value is never offered to be created again and Select all clears it. `SortBuilder`: a direction waiting for the host's row gives way to any press or focus elsewhere.
  - New `ListToolbarSheetDone` (Done, closes the sheet) and `ListToolbarSheetClear` (Clear; the keys go to the page's search while the sheet stays open), the head actions of a phone sheet. `AddFilterMenu`'s pages use Done, and a host's own drilled-in page gets the same with `sheetAction={<ListToolbarSheetDone />}`.
  - `SortBuilder` in a phone's sheet: the sheet's title is the only "Sort", **Clear** stands at the head's end while a sort is set (a page's title and ‹ stay as they are), the rows show the field's name without its icon and the direction in grey, Add sort is one more row with no line over it, and its field list is a drilled-in page ("‹ Add sort") whose icons are 16px.
  - `ScopeTabs`: in a phone's views menu the icons are 16px and each view's name starts where "New view" does.
  - Panel rows (`panelRowClasses`) keep their touch target inside the 44px row, so a list of them no longer scrolls by a few pixels on a phone (View options › Fields, Group).
  - The touch-row rule is written once at 16px: the A11Y-24 lines in the menu, select, combobox, command, menubar and filter-menu docs, and the touch-target test, now say 16px (height 44px and whole words unchanged). The component contracts' copy lists match what the parts say now (View options, Sort, Choose a value, No results found, Done, Clear, Save view and the rest).

## 0.59.0

### Minor Changes

- [#1347](https://github.com/vegastack/vegastack-design/pull/1347) [`6d892db`](https://github.com/vegastack/vegastack-design/commit/6d892db8571cf98efdc00e613816bc50d15a28de) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **A page's comments can stand beside its text.** New looks for it; what you already use stays as it is.

  - `CommentThread variant="panel"` fills a card of its own: every comment in one column with a 26px face and no lines, and a grey pill that says "Reply", with an @ button when the thread has `composer.mentions`. With a height limit only the comments scroll, so the reply box is always in sight, and so is a reply just posted.
  - `CommentPopover variant="panel"` is 364px wide with 20px corners and a wide, soft shadow. With `side="inline-end"` it stands beside the words and moves up only as far as the window needs. `CommentPopoverHeader` is its head, and `sideOffset` the space to the text.
  - `CommentComposer variant="quiet"` is a grey 40px pill at rest.
  - `PopoverContent size="panel"` (392px), `PopoverTitle size="lg"` and `ScopeTabs variant="pill"` make the list of comments; `surface-chrome chrome-clear` is the glass of the button that opens it.

  Commented words now lie on amber, the new `comment-mark` token, in light and dark. Those of the open thread (`activeAnnotationId`) are clearly stronger than the others and always in the page's ink.

- [#1347](https://github.com/vegastack/vegastack-design/pull/1347) [`6d892db`](https://github.com/vegastack/vegastack-design/commit/6d892db8571cf98efdc00e613816bc50d15a28de) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **The page covers come to the phone.** The tokens build writes the 54 drawings of `cover-art` into the phone's pull: `assets/covers/<name>.svg` (the four soft glows as `.jpg`, whose blur `flutter_svg` can't run), one grain tile, and `lib/ds/covers.g.dart` with each drawing's name, label, group, tone, ground, strip cut and grain. Written from the drawings' own code (`tooling/gen-covers.mjs`), so the phone draws exactly the web's.

## 0.58.0

### Minor Changes

- [#1337](https://github.com/vegastack/vegastack-design/pull/1337) [`53d14d1`](https://github.com/vegastack/vegastack-design/commit/53d14d16faae83a06dda911ecffad0bec5ca6a51) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Toaster**: one action (Undo, Try again) stands in the toast's row, before the close, so a short message is one line high; two actions go under the text, the first `secondary`, the second `ghost` in the muted ink. The row is 48px high, 60 with two lines; longer text pads 12 and keeps the icon, the action and the close on its first line. On touch, a tap beside the action never reaches the close. `ToastAction` composed by hand gets the same small `secondary` look. Present calls need no change.
  - **Toaster**: `data.progress` draws a ring that fills in place of the glyph, and `ProgressToast({ label, value, max, onStop })` writes a progress toast: "Filling 3 of 14" with Stop and no close, until it is updated or closed. Counts use even-width digits, so they don't shift.
  - **Toaster**: the close is 15px with a 1.75 stroke, and the toast lifts off the page with the new `shadow-toast`.

## 0.57.1

### Patch Changes

- [#1330](https://github.com/vegastack/vegastack-design/pull/1330) [`87b9515`](https://github.com/vegastack/vegastack-design/commit/87b951520095a3a274dcbe9810abfb63db7c9f89) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 With reduced motion a page no longer keeps a processor core busy: the scrollbar's colour is mixed in oklab, the space the browser moves it in, so each element moves once instead of starting the ones inside it again and again. The colour itself is the same.

## 0.57.0

### Minor Changes

- [#1325](https://github.com/vegastack/vegastack-design/pull/1325) [`bba70ab`](https://github.com/vegastack/vegastack-design/commit/bba70ab89592b6b5aa127d686a690006044e8e74) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 npm

  - **`paper-mark`**: the yellow of a marked line on a picture of a paper (a scan, a photo, a PDF page). Paper stays light in both themes, so the colour does too. Paint it with `mix-blend-multiply`; words on the page's own ground keep `mark`.

## 0.56.0

### Minor Changes

- [#1322](https://github.com/vegastack/vegastack-design/pull/1322) [`0e21212`](https://github.com/vegastack/vegastack-design/commit/0e21212b75cb9a54ccdce912556e39dd21c91beb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **PageCover, and 54 drawings to choose from.** `PageCover` is the band above a page's title: one of
  the catalogue's drawings or the person's own picture. It opens from the top as it arrives, fades to the
  next, closes when it goes, and holds Change, Shuffle and Remove in a capsule. `Cover` takes a `drawing`
  too, with two new shapes: `strip` for the top of a card and `wide` for a picker. A drawing's code loads
  only when it is shown. A picture that can't be loaded shows a neutral ground, and taking the cover away by
  keyboard moves the focus on to the title (`finalFocus` for another place). Everything `Cover` did stays as it was.

## 0.55.18

### Patch Changes

- [#1319](https://github.com/vegastack/vegastack-design/pull/1319) [`3ebd0f5`](https://github.com/vegastack/vegastack-design/commit/3ebd0f5b438fde735a502af02ae54c6785edbf9b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Popover**: has a phone twin, `AppPopover`, a small card that shows a cut name whole.
  - **Board card and lanes**: a table's rows get their own card on the phone, with a photo on top, a hairline edge and person, date and number at its foot; the lane's head is the choice's chip and the page dots can go.
  - **Menus, tabs and icon buttons**: a menu row can end with a check or a lock, tabs take icons, and a soft round button closes a sheet or calls, emails and opens beside a value.
  - **Editable cell**: has a phone twin, `AppEditPanel`: a panel at the page's foot with the value's name, arrows to the values beside it, a check, and the keyboard or picker of its kind.
  - **Selection bar**: has a phone twin, `AppSelectionBar`, on glass in the bottom bar's place.
  - **Phone header, fields and search**: a page being changed heads with undo, redo and Done; a text field can hide its label or lead with a sign; a search field can end with a mic.

## 0.55.12

### Patch Changes

- [#1312](https://github.com/vegastack/vegastack-design/pull/1312) [`b09ed9c`](https://github.com/vegastack/vegastack-design/commit/b09ed9c3679f669ca2579ae83f5763578dbea33b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Record panel**: a docked panel slides the whole way as it opens and closes, also right to left. Before, it jumped open and shut.
  - **Rail**: Create stands 5px closer to Settings, as far from its icon as the label is from the avatar.
  - **Composer**: words the app puts in (a saved draft, a starter prompt) stand in their place at once. Before, they glided across the model's name on a phone.

## 0.55.10

### Patch Changes

- [#1309](https://github.com/vegastack/vegastack-design/pull/1309) [`c237745`](https://github.com/vegastack/vegastack-design/commit/c2377458f1f9ae66c0dec9ee22c43921d3745b6b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Labels are pills again** (BRD-12): badges, tags, statuses, value, record and file chips, combobox chips and the × inside one, wherever they sit (`rounded-chip`, `--corner-chip`). The 6px chip of 15 December is withdrawn. The field that holds a value keeps its 10px corner; a mention or code in running text its 6px. `corner-scope` no longer changes a chip's corner.
  - **Record chip**: the parts inside a split chip are pills and circles too.
  - **Composer**: while someone speaks, the line of sound reaches from ✕ to the stop square, 8px from each, in one line and in the open box alike. Its first marks no longer fade away.
  - **KPI card**: a notice too long for one line sits in a 10px rounded rectangle, so the corner never cuts into its words.
  - **Tables**: a badge that wraps in a narrow column takes the same 10px corner.
  - **Number source**: the small size has a little more room at both ends.

## 0.53.1

### Patch Changes

- [#1293](https://github.com/vegastack/vegastack-design/pull/1293) [`f3812f6`](https://github.com/vegastack/vegastack-design/commit/f3812f6fb34e29d2ca6754369d429e78b4cf51a6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 The aurora ground (check-in card, first-run heroes) keeps its colour in dark, has a finer grain, and drifts at one even speed where it used to stop and start. `hero.dart` carries the same path for the phone: play it with linear time between the stops, because easing there would stop at each one.

## 0.53.0

### Minor Changes

- [#1291](https://github.com/vegastack/vegastack-design/pull/1291) [`315fb3e`](https://github.com/vegastack/vegastack-design/commit/315fb3e8e7d5e72419673ed4036639fd2c4f9c39) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed

  - **No click effect** (INT-4, amended): nothing shrinks, sinks, shifts or darkens under a click. Buttons, cards, rows and tabs keep their hover fill while pressed. Button's `press` and Card's `press` props and the `press` utility are removed; delete them where you pass them. Keyboard focus is unchanged.
  - **Skeletons breathe** (MOT-19, amended): the light that crossed each block on its own is gone. Every skeleton fades down and up in one slow, shared time, and a block that mounts later joins in step. The fill is lighter (one layer, not two). `skeleton-period` is 2.2s, also in the phone's `DesignMotion.skeletonPeriod`: a phone that still sweeps slows down until it breathes too. `skeleton-sweep` is now `skeleton-breathe`.
  - **Settings rows keep their lines** (BRD-12, BRD-14): a hovered row that opens something fills from edge to edge between its two lines, clipped by the card's corners. No line moves or fades, and the card has no extra room at its top and bottom.
  - **One look per kind of tab** (API-50): `ScopeTabs variant="track"` takes the segmented control's own corners at 28px instead of pills, and the tabs inside ChangeReview, FileViewer, ShareDialog, TextEdit's insert panel and the `review-split-01` block are that same small segmented control instead of underlined words. `/docs/components/scope-tabs#which-look` says which look each job takes.
  - **Shell** (LAY-22): the module column is 264px, not 240, so fewer names wrap. Its cookie is `vs_shell_column` and keeps a width only after a drag; double-clicking the edge forgets it. `RailTop` gives the primary action 12px above and below.
  - **The Settings module's icon is the gear** (`Settings`) again.

## 0.52.0

### Minor Changes

- [#1289](https://github.com/vegastack/vegastack-design/pull/1289) [`e97924a`](https://github.com/vegastack/vegastack-design/commit/e97924a0cd76866525e0f6e9995d5a30bc0115d3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A focused text field shows its darker border alone: `Input`, `Textarea`, `InputGroup`, `Combobox`, `TextEdit`, `TemplateEditor` and the `Questionnaire` answer carry no shadow. ⚠ The utility `field-shadow` is gone.

  `formatDateTime` takes `weekday`: "Monday, 4:05 PM" for the past week.

### Patch Changes

- [#1289](https://github.com/vegastack/vegastack-design/pull/1289) [`e97924a`](https://github.com/vegastack/vegastack-design/commit/e97924a0cd76866525e0f6e9995d5a30bc0115d3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ One composer, in your app:

  - `Composer`'s `variant` and `rest` are gone: it always rests when empty, unless `holdOpen`. `composerSurfaceVariants` takes no focus fill.
  - `ComposerMeta`, `ComposerMetaButton` and `ComposerMentionButton` are gone: put `ModelEffortMenu` in `ComposerActionsStart` and `ComposerMentionItem` in `ComposerAddButton`'s `menu`.
  - A steer is `{ id, text }`; `onCancelSteer` is `onTakeBack`.
  - `ComposerLabels` loses `mention`, `steers`, `steerQueued`, `steerRead` and `cancelSteer`: the strip's words are `next` and `takeBack`.
  - `ComposerInput`'s `typePlaceholder` takes `{ examples }` only, and it ignores `mentions.submenus`: the list is one level.
  - `ModelOption` is `{ id, name, line, provider, isDefault }`; `readOnly` is a boolean. `available`, `offReason` and the number keys are gone: leave out a model someone can't use.
  - `ModelEffortMenu`'s `maxWarning` is `maxNote`. `recommended` is gone, and with it the effort it fell back to: pass `effort`, or none shows. `labels` loses `effortNote`, `recommended` and `off`.
  - `FileTile` and `FileGlyph` have no `mono`.
  - The `glow-presence` utility is gone, and `composer-glass` is `composer-narrow`.
  - `CommentComposer`'s `compact`, `viewer`, `replyingTo`, `onCancelReply` and `hasFiles` are gone (it always rests); `files` is data (`ComposerAttachment[]`), not elements. Cancel shows only with `onCancel`. `UpdateComposer` follows, its Cancel too.

- [#1289](https://github.com/vegastack/vegastack-design/pull/1289) [`e97924a`](https://github.com/vegastack/vegastack-design/commit/e97924a0cd76866525e0f6e9995d5a30bc0115d3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 One composer. `Composer` is a plain white box that rests at one line and opens to the text over one row: +, the model and effort, the mic and Send. It is one box that changes size: it grows from its foot, the row stays put and the text glides to its place; under reduced motion it fades in place. No purple, grain or glow, and nothing under it.

  - **+** opens your rows with `ComposerMentionItem`, which opens the mention list beside the menu, from the same `mentions` that typing `@` reads. Both stand over the box and never cover it.
  - **Model and effort:** `ModelEffortMenu` stands after + (`ComposerActionsStart`) while the box is open: the provider's logo, a line, the Default tag, More models by provider, and the effort in one row. Max is purple, with `maxNote`.
  - **Files:** a picture is a thumbnail; any other file is a card with its coloured type icon, name, type and size, "Uploading 62%", or "Didn't upload" with Try again. Sent messages use the same card (`FileLine`), with the `size` of a `ThreadMessageFile`.
  - **What goes next:** `steers` stand in a strip behind the top of the box, with `onTakeBack`; `ComposerHandle.prepend` puts the words back ahead of what is half typed.
  - **Speaking:** words not settled yet are grey, never italic, here and in `CheckInMic`.
  - **A box that posts:** `lead`, `hint`, `maxLength`, `size="sm"`, `ComposerCancel` and words in `ComposerSubmit`.
  - `ComposerAddButton rest="hide"` shows only once the box is open. `composerRestClasses` is the resting line's size, for a plain field in its place.

## 0.51.0

### Minor Changes

- [#1287](https://github.com/vegastack/vegastack-design/pull/1287) [`fe33dde`](https://github.com/vegastack/vegastack-design/commit/fe33dde87219922c257d1b1d3aade5a9abbc11ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ The utilities `motion-breathe` and `motion-breathe-think` are gone: an agent's face stays plain while it works, with the dotted bolt beside it. The screen-review checklist says so.

### Patch Changes

- [#1287](https://github.com/vegastack/vegastack-design/pull/1287) [`fe33dde`](https://github.com/vegastack/vegastack-design/commit/fe33dde87219922c257d1b1d3aade5a9abbc11ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 On a phone, the thread fades out over the 24px above a docked `Composer` and is the page's own colour from the card's top edge, with no blur. No line of text is cut by the card any more.

## 0.50.0

### Minor Changes

- [#1280](https://github.com/vegastack/vegastack-design/pull/1280) [`c3b9314`](https://github.com/vegastack/vegastack-design/commit/c3b9314a67858262b16122f0b3ad322c0fc36ec3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Menu rows are at least 44px on touch.** `DropdownMenu` with its sub-menus, checkbox, radio and switch rows, `ContextMenu`, `Menubar`, `Select`, `Combobox`, `CommandItem` and `AddFilterMenu`, and what is built on them.

  - By the pointer, never the width: 44px or taller, 17px text, 20px icons. With a mouse nothing changes.
  - A `Select` opened from a narrow trigger is as wide on touch as its longest option, so no option is cut.
  - The new `touch-row` utility holds the size; wear it as `pointer-coarse:touch-row` on a menu row of your own.
  - A row of yours with two lines and `flex-col` adds `justify-center`, so a single line stands in the middle of its 44px.
  - Delete an app's own rule that makes these rows 44px on touch.

## 0.49.1

### Patch Changes

- [#1277](https://github.com/vegastack/vegastack-design/pull/1277) [`96a66e2`](https://github.com/vegastack/vegastack-design/commit/96a66e22d981fe943b7477f4b504bb98861ca15c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Defaults that changed, and one prop to swap.** Check these where you use them.

  - **Choosing a radio item closes its menu**: `DropdownMenuRadioItem`, `ContextMenuRadioItem` and `MenubarRadioItem` now default to `closeOnClick={true}`, so a menu no longer stays open behind the question its choice opened. Drop a `closeOnClick` set by hand. A menu with several settings a person sets one after another says `closeOnClick={false}` on each. Checkbox items stay open, as before.
  - **`ChoiceCardGroup` stands two across on a phone as well.** A group that forced one column with a class must say `columns={1}`; `columns={3}` replaces `@sm/choice-cards:grid-cols-3`.
  - **`ConfirmDialog` turns into a sheet at 640px**, like every other dialog. It was 768px, so a small tablet now gets the centred dialog.
  - **`SortableList`: `orderLocked` instead of `disabled` to hold the order.** `disabled` works as before and takes each row's × and menu away too; an app that used it only to stop the reordering moves over and drops the menu it drew itself.
  - **Firefox shows no fade at the top or bottom of a scrolling area.** It can't tell when nothing is left to scroll, so the fade covered the last row.

- [#1277](https://github.com/vegastack/vegastack-design/pull/1277) [`96a66e2`](https://github.com/vegastack/vegastack-design/commit/96a66e22d981fe943b7477f4b504bb98861ca15c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **A question on a phone is the phone app's sheet.** Below 640px `ConfirmDialog` and `AlertDialog` are inset from the edges with large corners and a grabber, the title on the left, and full-width round buttons: Cancel in grey above, the action last. Pulling the grabber down cancels; while a confirm runs, neither that nor Escape closes the sheet.

  **A question taller than the screen keeps its title and its buttons in view.** Only what stands between them scrolls, a long description too, above a phone's keyboard as well. Where that would leave less than about four lines to read (200% text, a low window, a very long title), the whole question scrolls and opens at its title. What you write between `AlertDialogHeader` and `AlertDialogFooter` needs nothing, in a Fragment too; inside a form or a part of your own, put it in the new `AlertDialogBody`. Drop your own `max-h` and scroll around it. A popup of your own takes `alertDialogSheet`, `AlertDialogViewport` and `AlertDialogGrabber`.

  **`closeDisabled`** on `DialogContent`, `DrawerContent` and `ResponsiveDialogContent` holds the ✕ while a save runs: it looks like a disabled Cancel, reads as unavailable, keeps the focus and does nothing. It covers the ✕ alone: Escape, a press outside and a swipe stay yours, in `onOpenChange`. An app that marked the ✕ by searching the page for it can stop.

  **`Empty`** built from its parts keeps the design's distances, inside a `tier` too, and an `inline` one now has the same 20px over its action.

  **Dialogs and sheets.** The bottom fade never covers the last row when nothing is left to scroll. An info mark in or beside a title follows its last word when the title wraps, centred on that line; the app can delete its own `flex` around the two.

  **`ChoiceCard`** no longer has 26px too much under its text, and one that can't be chosen dims as a whole.

  **`MemberListAdd`**, where it stacks, ends in a full-width button 44px high.

  **`SortableList orderLocked`** stops the reordering alone, as while a search is typed: rows keep their × and their own menu.

  **Why a value was filled in** opens for the pointer, the keyboard and touch (hold the control; a tap still does its work), and describes the control. `Decision` takes `reason`; the new `FillControl` marks a picker that draws its own value.

  **A menu or a popover opened from a point stands at it with reduced motion on too.** An app can delete its own `[&>[data-slot=dropdown-menu-point]]:transition-none` wrapper.

  **A `Kbd` on a primary or a destructive `Button`** takes the button's own colour; an app can delete the colours it set by hand. **`RecordingDot`** shows in a forced-colours theme: a steady dot live, a square for a warning, a ring paused.

  **`DraftBlock`** takes `sendLabel` ("Schedule") and `sendingLabel` for its main button. While it sends, a screen reader hears "Sending", no longer "Send Sending".

  **A closing dialog lets shortcuts pass.** Ctrl and ⌘ chords (copy, reload, ⌘K) work while a dialog, a sheet or a drawer closes; ⌘Enter still submits nothing. The slides full screen (`DeckPresenter`) now take no presses while they close either.

## 0.49.0

### Minor Changes

- [#1271](https://github.com/vegastack/vegastack-design/pull/1271) [`8933453`](https://github.com/vegastack/vegastack-design/commit/8933453347f1fadee9db04cef9bc97533fbb0ffa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **A large field keeps its size on a phone.** Under a finger every text field was set to 16px, which stops iOS from zooming in, but also shrank a 30px title as soon as it was typed. 16px is now only the least size: a field in a smaller step (`text-sm`, `text-chat`) is 16px, larger ones stay as they are, in inputs, text areas and editable text, at larger text settings too. The app changes nothing. A size written as a number (`text-[13px]`) is not raised, so use the steps.

  **The phone's tab bar has no box.** `ShellBottomBar` drops its fill and its line, which showed as a flat grey band in dark. The tabs stand on one soft layer that starts 32px above them, blurs the page and fades in to its colour, and the current tab's pill holds its icon and its name. The app can delete its own fade above the bar (`[data-slot="shell-bottombar"]::before`). An app that styles the bar's `border-t` or `surface-chrome` finds them gone; the layer is the new `tabbar-veil` utility.

  **The icon and emoji pickers no longer scroll sideways** on a phone: categories, colours and quick picks take a second row when they don't fit.

### Patch Changes

- [#1271](https://github.com/vegastack/vegastack-design/pull/1271) [`8933453`](https://github.com/vegastack/vegastack-design/commit/8933453347f1fadee9db04cef9bc97533fbb0ffa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`RecordChip` is filled.** The default chip is 28px of light fill (32px under a finger) with 13px text: no border, no ▾ and no dashed edge while empty, where the placeholder is muted instead. A chip with no ↗ link is one button and tints whole. `SplitChip`, `SuggestionChip` and `variant="ghost"` look as before. `StatusPicker variant="outline"` is this chip, so it is filled too: no border, no ▾. The app can delete any classes that take the border or the ▾ off a chip.

  **A list's row is right from the first paint.** `ListToolbar` now folds in CSS until the page is live, so a phone's first paint shows the phone's row: the search as an icon, Sort and Layout inside Display, the primary button on screen. Nothing moves when the page comes alive, at any width, and a folded search icon or undo/redo's ⋯ reached before then keeps the focus. It answers a tap too, except in Safari, which doesn't focus a tapped button. A tap on any other tool before the page is live is still lost. The row keeps 160px for `state`; pass `stateWidth` for a wider one. The primary button now sits beside `list-toolbar-tools`, not inside it, for anyone who selects on that slot.

  **`Board` shows more lanes.** Lanes share the board's width: 320px each while there is room, giving way together to 212px, then scrolling. Four lanes and the hidden list, now 160px, stand side by side on a laptop. `columnWidth` still fixes every lane at one width; before, leaving it out meant 320px always. A card's status glyph has its place already: pass `status` to `BoardCard` and it leads the title's line, with `titleWeight="medium"` for the design's weight.

  **Decisions open their own picker.** `DecisionLine onAccept` and the new `DecisionsSent onSelect` are called with the decision's `id` and the pressed phrase, so a picker can open under it. The app can delete the click capture around `DecisionLine` and the link `Button` it puts in each `DecisionsSent` sentence. `underlineValueClass` dots the value inside a phrase of your own.

  **`MultiStepForm` takes one press as one move.** A double click on Next, a second Enter or a held key could pass the next step, or press the finish button that took the arrow's place. For half a second after a move or a finish the form now ignores another, from any control that moves it, and a held key counts once. Going back straight after Next still works, and so does Enter after a newly typed answer. The keyboard's focus stays as the arrow becomes the finish button. An app test that presses Next twice in a row waits for that moment first. `Questionnaire` and `AgentQuestionForm` do the same: a double click on Next or Review no longer submits or sends, and Submit, Send all or a compact form's option pressed twice sends once. A flow of your own can take the rule from the new `use-one-press` (`useOnePress`).

  **Two drawings:** `sketch-space-home` for a space's empty page and `sketch-trash` for an empty Trash, on the web and in the phone's assets.

  **Smaller**

  - `PriorityIcon`: Urgent is the solid red and High the solid orange, no longer a dark red and a brown.
  - The row open beside a `DataList` or `DataGrid` (`PEEK_ACTIVE_ROW_CLASS`) is the tint alone, with no dark bar at its start.
  - `Empty`: the icon's tile has its rounded corner back (`rounded-tile`); it was a sharp square.
  - `download-01` keeps to the 1200px page width, and a brief's words and a streamed reply's blocks fade in over 180ms, as designed: all named a token as if it were a class.
  - `SignedOutFrame`, its moment, panel and skeleton work in a server component; only a step's title, the ground and the form controls are client parts. Imports stay the same; the copy has a second file, `signed-out-step-title.tsx`.
  - `BrandLogo`: a site icon has no ground until it has loaded, then the soft tile `Logo` uses, so dark mode no longer shows a white block or a white plate. `BrandFavicon` takes `known` for a service named by `isServiceSite`; without it an unknown site's icon keeps a dimmed light ground in dark. Where the app draws `BrandFavicon` itself (the consent card), pass `known={isServiceSite(host)}`.

- [#1271](https://github.com/vegastack/vegastack-design/pull/1271) [`8933453`](https://github.com/vegastack/vegastack-design/commit/8933453347f1fadee9db04cef9bc97533fbb0ffa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`ThemePicker`, and `AccentPicker` as one line.** `ThemePicker` is System, Light and Dark as three small pictures of the app; `value={null}` marks nothing until the browser's theme is known. In a `SettingsRow` it goes under the row's words by itself. `AccentPicker` is one line of 24px dots named by their tooltips, the workspace's marked with a building, at a settings row's end and spread under its words on a phone; `AccentPickerSkeleton` holds its place. Same props. Inside a `Field` both take the field's own label. `AccentPreview` is gone: nothing used it.

  **`ChoiceChip`.** One of a few short words in a form, as chips: `ChoiceChipGroup` and `ChoiceChip` are radios, one tab stop, named by their own words inside a `Field`, and 36px tall on a phone.

  **`ImageTile`.** An image picked for a form, as a square with its ✕ always in the corner. `position="left top"` shows a screenshot by its top. `ImageTileGroup` moves focus to the next tile's ✕ when one goes, and to `finalFocus` after the last; a tile that goes later never takes focus from another tile's ✕.

  **`DataList` keeps its column fit.** Columns and rows written inline no longer make the list fit its columns again on every render. The fit follows what the columns say and how wide the cells are, so a list folded by a long value unfolds when it gets short again. New words or new rows alone never mount a folded cell again: a half-typed field, an open menu and a loaded photo stay, and while someone is in the table the list waits to refit. No `useMemo` needed around `columns`.

  **Settings lists sit in one card**

  - `SortableList layout="settings"` draws its rows as `SettingsRow`s in a `SettingsCard`: a row drags by its whole self, one that opens a link included, and its ⋯ has Move up and Move down. `renderItem` gets those as its second argument for a menu of your own; `footer` is the card's last row.
  - `StatusGroupEditor`: each group is a heading over its card, the count sits under the status's name, and Add status is the last row. Drop a section title of your own above it, and pass `usage` in words ("22 tasks").
  - `OptionListEditor variant="page"` is the same card. `onAdd` opens your own dialog instead of adding an empty option.

  **Smaller**

  - `InboxSplit open` lets the opened item cover the list where only one pane fits, and `InboxDetailPane header="beside"` leaves its header out there.
  - `CollapsibleTrigger variant="row"`: the quiet toggle across the whole line, its chevron at the end.
  - `FieldCounter last={200}` shows the count for the last 200 characters of a long limit.
  - `MessageParts`: the live line comes back when the model thinks again after some of its reply, never once `turn.state` says the turn is over or while it waits on a person. A `renderData` card gets `{ liveLine }` as its second argument: a card with progress of its own (a compaction row) draws it only when that is false. An app that works this out from the parts will show the progress twice until it reads `liveLine`.
  - `ChartCard`: "Since 3 Dec" stands above the plot, never over the first bar.
  - `AnswerBar`: at the top of a record the question wraps and is read whole on a phone, and answers that don't fit wrap inside the bar. The floating bar keeps one line. `MetaStatus wrap` does the same for a bar of your own.

## 0.48.0

### Minor Changes

- [#1265](https://github.com/vegastack/vegastack-design/pull/1265) [`0c9de9e`](https://github.com/vegastack/vegastack-design/commit/0c9de9e55d1bd9ca6637908d2a063126237863eb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **One phone-width page header.** `ShellTopBar` floats at phone width: no ground, no hairline. `ShellTopBarStart` (new) is one glass circle for the menu or the way back, `ShellTopBarActions` (new) puts the slots after the title in one glass capsule, and the title is centred. `phone="root"` keeps the page's own large title; `phone="pushed"` makes the bar's title the page's, and its `PageHeader` hides its own. `ShellColumnSwitch` without children is the menu glyph. Tokens: `chrome-float` (utility), the edge, light and drop of a floating piece of phone chrome.

  **The same thing looks the same everywhere**

  - `module-icons` (new lib): `MODULE_ICONS` and `MODULE_TONES`, one icon and one hue per module for the rail, the column, the tab bar, the drawer and the command palette.
  - `Logo` sits on one soft tile in light and dark, with the mark's dark-surface file in dark: no white squares.
  - `Empty tier="compact"` is the drawn empty at a menu's size; `CommandEmpty` makes room for it.
  - A thread's status word takes the shared status ink, so "Done" is green in its header too.
  - Docs: list rows say when with `RelativeTime`'s one ladder; every palette row starts with a tinted tile, a logo or a face.

  **Move your bar.** Wrap the slots after `ShellTopBarTitle` in `ShellTopBarActions`, and put the menu or back button in `ShellTopBarStart`.

- [#1265](https://github.com/vegastack/vegastack-design/pull/1265) [`0c9de9e`](https://github.com/vegastack/vegastack-design/commit/0c9de9e55d1bd9ca6637908d2a063126237863eb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **A phone menu's corner and shadow come from one place.** `--drawer-shadow` joins `--drawer-radius` (44px) and `--drawer-scale`: the `shadow-drawer` utility and Dart's `DesignShadows.drawer` both read it, and dark draws the hairline. A page that moves aside over its menu uses these instead of values of its own.

## 0.47.1

### Patch Changes

- [#1264](https://github.com/vegastack/vegastack-design/pull/1264) [`576702c`](https://github.com/vegastack/vegastack-design/commit/576702c44344752d9d29a5c500dc3831d827bd21) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **One row under every reply:** in `ReplyRow` every action is 28px with a 16px glyph, 4px apart, the first glyph is flush with the text, and `time` stands on the same line. `align="end"` is the row under your own bubble. An older reply's row now keeps its place in the flow instead of hanging below the message, so a list that clips its items no longer cuts it.

  - **Your app:** remove any inset or wrapper you put round `ReplyRow` and pass it the time. Give a clipping item `-mx-1.5 px-1.5`, and an older reply's item `-mb-8.5` with the row last in it, so the row sits inside the 40px gap between turns.

  **A quote reads as one:** `ComposerQuote` shows what the message quotes inside the card, above the text, behind a rule: three lines, the last fading, with a ✕ that puts the caret back in the text.

  - **Your app:** replace `QuotedReplyChip` in `ComposerAttachments` with `<ComposerQuote author text onRemove />` as a direct part of `Composer`. The chip still works and is deprecated.

  `ComposerMeta` takes `note`, a line at its start in line with the card's text, with the model at its end; `agent={null}` leaves the agent out. On a narrow card the note keeps its words and the model's name shortens first, on one line.

  The composer's text glides between the resting capsule and the open card on the same motion as the height, and the buttons hold the card's foot, where the text used to jump and Send used to vanish for a moment.

  **Speaking keeps the composer's shape:** while `ComposerMic` listens, + becomes ✕, a line of dots and bars moves with the voice, the mic becomes a stop square and Send stays bright; with words it is the open card. ✕ takes back what was said and keeps what was typed, stop keeps the words, and Send stops the mic, waits for the last words and sends once. The red pulsing button is gone.

  - **Your app:** pass `onCancel` to `ComposerMic` and let go of the microphone there; without it ✕ calls `onToggle`. As a dictation ends, call `clearInterim({ finished: !error })` on the composer's handle, just before `state` goes `idle`: Send calls `onToggle` and then sends only on `finished: true`, since a message that ended any other way may be cut off (its text stays in the box). Your own submit must no longer stop the mic or collect its words. `TextEdit`'s handle gains `beginDictation` and `discardDictation`; `Composer` calls them for you.

  **The composer floats on a phone:** under 640px, and in a panel under 24rem, the chat composer is glass over its conversation, which fades out behind it. `ComposerDock` stands it at the scroller's foot at every width, keeps a reader at the end there while it grows, and carries the ↓ button 8px above it.

  - **Your app:** put `<ThreadJumpToLatest count />` and `<Composer>` in `<ComposerDock className="px-2 pb-2">`, inside `MessageScrollerViewport` straight after `MessageScrollerContent`, and drop your own sticky wrapper. Its padding is the gap round the card. The content leaves 24px above it by itself, whatever `p-*`, `py-*` or `pb-*` it has.

  **The jump button is glass:** `ThreadJumpToLatest` and `MessageScrollerButton` read over any message in both themes, "↓ 3 new" with a `count` and the arrow alone without one. The button's default variant is `ghost`; one you pass with a solid fill (`default`, `secondary`) replaces the glass and keeps its own ink.

  **Submenus in the `@` menu:** `TextEdit`'s `mentions.submenus` opens kinds from one row each before anything is typed ("Agents ›", "People ›"); typing is still one flat list. Escape goes back one level at a time. `SuggestionMenu` rows take `options`, with `activeSubIndex` and `suggestionMenuControls` for your own editor.

  The @ button closes the menu it opened and never types a second "@".

  Send with nothing to send is a quiet fill with no outline.

  **On a phone the web composer is the phone app's:** in a window under 640px the card stands alone, its circles filled, and `ComposerMeta`'s `model` is a pill beside + while the card is open. From 640px the note and the model stay on the line under the card.

  - **Your app:** pass the model menu once, as `ComposerMeta`'s `model`, with `ComposerActionsStart` in the card and `agent={null}`. The note is not drawn on a phone: put it under the last reply there, with `sm:hidden`.

  `ReplyRow` takes `usage` ("1 min · 2.4M tokens"), after the time on the action row; where it has no room it is in ⋯, which always says it.

  - **Your app:** pass `usage` to the last reply's row and drop your own line under the thread.

  `FeedbackChoices` is 28px with a 16px glyph, and `pressed` keeps it on. `useStickToBottom` returns `scrollElement`, what scrolls: the attached viewport or, with `scroller: "page"`, the page's own scroller.

## 0.47.0

### Minor Changes

- [#1261](https://github.com/vegastack/vegastack-design/pull/1261) [`8beb0df`](https://github.com/vegastack/vegastack-design/commit/8beb0dfc58aafcfefc1eabdb367d878d10b30f13) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **The pages outside the app, and drawings at any size.**

  - `SignedOutFrame` is new: the one frame for signing in, a new password, a second step, a connection or an unsubscribe. `SignedOutMoment` is its drawing and line, `SignedOutPanel` the title and form, `SignedOutPanelSkeleton` the wait. The Login block uses it.
  - `OneTimeCodeInput` is new: a six-digit code in one field. A code pastes with the words and spaces around it, a phone offers it from the message, and the `Field`'s label and error reach it.
  - `Illustration` draws crisp at any size: the hand wobble is in the paths, not a filter that tore lines when they grew, and the line keeps its weight past a drawing's use size. New sketches: key, phone and door. An animated drawing now takes a width from CSS.
  - `HeroBand` is a preset of `HeroPanel` (its `children` goes; use `HeroPanel`). `HeroPanel titleAs` also takes `h3` and `p`.
  - `PlaceCard`'s wash is its `Cover`; give a place its `id` so its cover is the same on every screen. A `MediaCard variant="thumbnail"` with no `kind` is a `Cover` too, with a `seed`. A `Cover` whose picture fails shows its `art`.
  - `surface-mesh-wash` is gone: `surface-mesh-faint` is the mesh under a card's own words (`Card pattern="mesh"`), and any still ground lies over a fill of your own with `--wash-ground: transparent`.

- [#1261](https://github.com/vegastack/vegastack-design/pull/1261) [`8beb0df`](https://github.com/vegastack/vegastack-design/commit/8beb0dfc58aafcfefc1eabdb367d878d10b30f13) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Page character: a look of its own for each main page, from one family.**

  - `PageHeader` takes a `ground`, a `tone` and one `art`: the title, facts and actions sit on a still ground with a drawing at its end, at every width. Without `ground` nothing changes. `PageHeaderSkeleton ground` holds its height.
  - `HeroSurface` has three new still grounds, `mesh`, `daylight` and `dots`, and `tone` takes a tag hue (any but lime and gray). Every ground in every tone keeps both hero inks at 4.5:1. The grounds are written from one file, `tokens/grounds.json`, for CSS, Dart and the contrast gate.
  - `Cover` is new: one picture for a space, a project, a collection or a product (an image, a drawing, or a ground of its hue), as a 4:3 tile or a band across a card. `AgentCard`'s band is now a `Cover`.
  - `HeroPanel` takes `art` (a strip along the bottom edge) and `searching` (the strip fades and the ground holds still).
  - Nine sketches: projects, products, lost, closed, broken, offline, invite, morning and done.
  - The phone chrome has one token set: `glass-blur`, `glass-saturate`, `glass-edge-width` and `glass-solid` join the `glass-*` colours, in CSS (`surface-chrome`, worn by the shell's phone bottom bar) and in Dart (`DesignGlass`). The dark fill goes from 60% to 72%, so secondary text reads over white content; a gate now proves both inks over white, black, photo colours and every tag hue.
  - `surface-mesh` is drawn by the new ground and now sets `hero-ink`.
  - `ListPageHeader` is deprecated: `PageHeader` with `tabs` and `toolbar` draws the same head.

  The page table is in Foundations › Page character and in the `vegastack-pages` skill.

### Patch Changes

- [#1261](https://github.com/vegastack/vegastack-design/pull/1261) [`8beb0df`](https://github.com/vegastack/vegastack-design/commit/8beb0dfc58aafcfefc1eabdb367d878d10b30f13) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `FormDialog` takes `error`: why a save failed, one line above the buttons, in view however far the form is scrolled. Its submit button spins in place while `pending`, and a form opened from inside another form submits only itself.

  **Email kit:** a white card with the app's type and spacing, long names and addresses that break instead of widening the mail, and `art`, one drawing above the heading.

  A focused `InputGroup` draws one shadow. The field inside it used to draw a second one across the group's border.

  A drawer with unsaved changes can still be closed with no connection: if its question can't load, the browser asks instead. `ChangeReview` sends text that isn't a number once, not after every check. On a phone, a cut title in an `ActivityItem` that opens is no longer a button inside the row's button.

  A stat card names its basis ("Written by the agent") only when it differs from the chart's, which stands by the title. In a chart's table, long words wrap, so the numbers beside them stay in view on a phone.

  **The clip timeline holds still:** ⌘ or Ctrl scroll zooms around the pointer wherever the playhead is, a dragged edge stays within the recording and never lands on the other one, Escape ends a drag that is scrolling, and a key steps the range that shows, also after the page has set another.

  `OneTimeCodeInput` calls `onComplete` for a corrected code pasted or autofilled over a full one, once each time it is filled in. A pasted whole code replaces what was there. `MediaDock`'s "Try again" loads a lazy source again when its URL is the same. `login-01` submits with `method="post"`, so a password never lands in the address before the page is ready.

  `TabsList variant="line"` (and `RouteTabs`) stands its tabs at the start, as wide as their words, over the full-width line: drop your own `flex-none`. A pressed patterned `Card` keeps the hover fill, so its muted words stay readable, and `HeroBandSkeleton` is as tall as the band when its title wraps. The design audit no longer reports `section-header`, which the registry ships.

  A drawer with no footer leaves room under its last field.

  **On a phone, nothing is cut.** `MediaDock` gives its rail the row beside play and puts the time, the length and the buttons under it, and the floating player does the same. `ReviewBlock layout="list"` wraps its titles, shows each row's due date under the title (`narrowTrailing` is `"below"` unless you say `"hidden"`), and its bar never runs past the edge. `PeopleRow` names wrap instead of running out of the page, an `AgentCard` row puts its status under a whole name, and a stat's label takes a second line. `SignedOutFrame`'s line keeps to two rows, and its band grows with a large text size.

  Icons over a video are white in the light theme too, at rest, hovered and open. `FrameStrip`'s expand button is white over its still. On a small player the centre play button is smaller and stays clear of the pins and the bar.

  The clip timeline shows a word whole or not at all, clear of its handles, and keeps In and Out together.

  Keyboard focus reads as focus: a focused primary button turns blue (it was a grey that looked disabled; `--primary-focus`), and a focused row or card tints all of itself, never only its title.

  Dates written on the server never differ from the browser's: with no `referenceNow`, `ThreadRow`, `DayLine` and `ThreadDayDivider` show the plain date until the browser's clock is known, so "Today" no longer breaks hydration.

  In `ChangeReview`, a question that has its answer goes quiet, so the ones still to decide stand out.

  A `NavTree` inside something inert no longer scrolls the page to its current row, so a page with an `AccentPreview` opens at its top.

## 0.46.1

### Patch Changes

- [#1262](https://github.com/vegastack/vegastack-design/pull/1262) [`41df6c9`](https://github.com/vegastack/vegastack-design/commit/41df6c9a1b3b8e1b5d994196cd77569fd165c6b4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `Logo` and `ConnectionIcon` show Google Workspace, Gmail, Google Drive, Google Calendar, Google Contacts, Microsoft 365, Outlook and OneDrive as their own logo only: while it loads or if it fails there is no letter and no blank plate, and the space keeps its size and accessible name (`data-state="empty"` on `Logo` for a site icon). `ConnectionIcon` takes `google`, `google_workspace`, `microsoft_365`, `outlook`, `outlook_contacts`, `microsoft_calendar` and `microsoft_contacts`; the suites draw Google's and Microsoft's official marks. Those two marks are now transparent PNGs, artwork unchanged, so they sit on any background; the phone gets `assets/brands/google.png` and `assets/brands/microsoft.png` with `kBrandPngMarks` to name them, and keeps their SVGs. Every other provider, company and custom connection keeps its fallback.

## 0.46.0

### Minor Changes

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Each official mark in `BrandLogo`, `Logo` and `ConnectionIcon` (GitHub, Slack, Google, Microsoft, OpenAI, OpenRouter) is a module of its own that loads where it is drawn, so a page carries only the marks it shows. Google Meet, Microsoft Teams, OneDrive, Zoom and Perplexity join as brands named by their own site icon, and `ConnectionIcon` takes `google_meet`, `microsoft_teams`, `onedrive`, `zoom`, `claude`, `claude_code`, `chatgpt`, `cursor`, `gemini` and `perplexity`. The phone pull carries the same marks as `assets/brands` with `brand_marks.g.dart`. `brandSource` returns `hasMark` in place of `mark`; a page's Content Security Policy must allow `img-src data:`.

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Settings and system parts (R2 slice 2, DS-3.7 and DS-3.8). **SettingsRow** opens something with `href` or `render`: the whole row is the one link or button, with a hover fill 6px inside the card, `meta` before a chevron (`affordance` for a pick-list or an action) and `lead` for an icon, logo or avatar. `tone="destructive"` writes a red row, `layout="inline"` a muted 120px label with its value beside it. Rows and `SettingsMatrix` part by inset dividers that start at the text. `SettingsSection` takes a `footnote`, and `SettingsCardSkeleton` is the card while it loads. New: **SettingsCapsule**, **SettingsAccountCard**, **MeterRow**, **ChoiceCarousel** with `ThemePreview`, **DayToggleGroup** (ISO days, 1 to 7), **ConnectNotice**, **Marquee** and the block **download-01**, which replaces `get-app-01` (kept until `/download` moves). `TruncatedText position="middle"` keeps both ends of an address. **Illustration** gains `sketch-people`, `sketch-disconnected`, `sketch-expired` and `sketch-cancelled`, and `animate`: `draw` draws a drawing on once and `erase` runs it back as it leaves, with `onAnimateEnd` (tokens `duration-draw` 800ms and `duration-draw-exit` 400ms; `DesignMotion.drawMs` and `drawExitMs`). `SortableList handle="row"` replaces `handle="hover"`: the whole row drags with no handle, and Move up and Move down sit in its ⋯ for the keyboard; `OptionListEditor` pages and `StatusGroupEditor` use it, and `OptionListEditor` loses its own `handle` prop.

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Spaces and Library parts (R2 slice 4, DS-3.2 and DS-3.3). New **PlaceCard**: a space as a card (a wash of its hue, its mark, two lines about it, its active projects as rings, its people and when it last moved, with ⋯ or a Join that answers at once and offers Undo); `useJoin` is that join on its own, and **JoinRow**, **OverviewGrid** and **LivingCard** are deprecated for them. New **UpdateStream** and `UpdateComposer`: posted updates with their health, each with its own replies and agent work in place, older ones folded. New **HealthPicker**: On track, At risk or Off track as pills. New **HeroBand** and `HeroBandInput`: how a module's home opens, one line and one field that finds or makes; its height never changes while someone searches. **Comments** gains `CommentStream` (a record's comments and changes in one column, with All · Comments · Changes), `CommentThread` `variant="plain"`, `foldReplies` and `meta`, and `CommentComposer` `viewer` (the writer's face on the resting line), `lead`, `submitVariant="text"` and `onCancel`; every action a comment has today stays. **MemberList** takes `rows` (a space as one row, then "Also on this project") and `selectable` for a private list, with the same roles, locks, Remove and Leave. **MilestoneList** `editable` names, dates and adds milestones in place. **FeatureIntro** `compact` is an empty place's start card. **ChoiceCard** fills when chosen, with a check in its corner. **Field** takes `width` (`sm` 256px, `md` 384px; LAY-34). **TemplateCard** takes a `preview` of the template's own content and fills on hover, nothing else. **DataGrid** `bare` and **FileViewer** `fill` drop the frame when the table or file is the page. **VersionList** rows lead with the author's face, and `PlaceTree` and `PlaceChip` match the design's sizes. **RecentStrip**'s collapse props and `DocumentLayoutIcon`'s `reveal` are deprecated.

  📄 A page read as a document (`typeScale="document"`, `DocumentLayout`) is now 16/28 at every width in a 680px column, with headings at 22/30, 18/26 and 16/24 (TYP-20, LAY-27). It was 14/24 in 720px with 24, 20 and 16px headings. New tokens: `max-w-document`, `text-document-h1`, `-h2`, `-h3` and the `prose-document` utility. Words with a comment on them wear a marker's yellow wash.

### Patch Changes

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **The check-in hero no longer turns black.** Half way through each loop `surface-aurora` had slid its colour fields off the card, which left the bare surface. The hero grounds are rebuilt: a solid tinted base, and moving layers that never leave the card and move by `transform` alone, with no filter or blend mode. The ground is its own element behind the content, so the host keeps its `::before` and `::after`. `surface-conic` turns the same way, a little softer so text in its corners reads. In dark the fields are laid a little lighter, so secondary text keeps 4.5:1 where they overlap. The phone gets the same geometry (`DesignHero.auroraDrift`, `auroraOverhang`, `auroraMixLight`, `auroraMixDark`); `auroraSizes` and `auroraSaturate` are gone.

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Cards answer hover with a background fill only** (MOT-20, operator 2026-12-22). `Card`, `PreviewCard`, `TemplateCard`, `AgentCard`, Home's starter cards and `get-app-01` no longer widen, lift, move or gain a shadow. The `lift` props of `Card` and `PreviewCard`, and the `hover-lift` and `hover-lift-fill` utilities, are deprecated: they give the same plain fill and go in R3. `MediaCard` keeps the place of its ⋯, so the title no longer shifts when it shows.

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `Shell` animates the page only on a route change. Before, every refresh, revalidation and loading state that finished faded the whole page out and slid it back in, which looked like a flicker. Pass the pathname as the new `routeKey` prop to keep the page's entrance; without it the page simply swaps. It now animates `ShellMain` itself instead of running a view transition, so the rail, column, bars, toasts and open drawers never move, and it works in every browser.

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Text you type is never lost.** A reply being written stays through a newer update, a refetch and the Changes filter (`UpdateStream`, `CommentStream`, `CommentList`). `TextEdit` commits what you typed before its editor came in, even when you have already moved on. `ChangeReview` sends a value typed during a hold when the hold ends, and sends text that isn't a number too, so the review never shows a value your app doesn't have. `MilestoneList` `onRename` can return a promise: a refused name stays in its field.

  **A form in a drawer closes only when you mean it.** A form that never says `dirty` closes on a swipe only from its handle or header, a row dragged with a finger no longer drags the drawer, and Android's Back on "Discard changes?" keeps the form. The question loads with the first change, so a page whose drawers never ask is 11 KB (gzip) lighter. `ResponsiveDialog` takes `dirty` and `discard` for its phone form, and the drawer `FormDialog` honours every root prop it takes.

  `Shell` no longer fades the page when `routeKey` goes from `undefined` to its first value. `ChangeReview` stays on the tab you answered in. `SideChat` closes on the second Escape from its composer. `Board` names its `leading` lane in a phone's lane strip. `UpdateStream` says when earlier updates don't load, and a failed agent shows while replies are folded. A `SettingsRow` link keeps its `href`, `Dropzone` reads `error={false}` as no error, and a brand mark that failed to load loads again later.

  `surface-mesh` and the wash on commented words are fainter, so muted text and links on them read at 4.5:1. `Card pattern="mesh"` wears the same.

  **Parts hold their shape on a phone.** In a narrow list a milestone's or member's facts move under the name, an inline `SettingsRow` puts its field under the label, a small `MediaCard`'s title takes two lines with its menu on the image, and `DayToggleGroup` keeps seven days on one line. Long names and addresses wrap or show whole in a tooltip.

  Server-rendered dates no longer cause a hydration error when the server is in another time zone or the day has changed (`RelativeTime`, `DateTime`, `DueLabel`, `BoardCard`). The new `useDueLabel` hook gives the same words and tone to a due chip of your own.

  `HeroSurface` reads pale blue, as designed, and its conic variant is softer. Sketch illustrations draw unbroken lines on a 1x screen, single-colour brand icons follow the text colour in dark mode, `HealthPicker` keeps each status colour when chosen, and both meters share one set of colours. A focused scroll area shows a line at its edge.

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 `vegastack-design rename --map r2` says where each `sheet-cancel` button stood and what to add, since the Drawer footer no longer holds it at the start. 19 registry items that import an npm package without naming it (`input` and `textarea` among them) now name it, and `verify-registry-deps` checks it. The contrast gate and the phone's `hero.dart` read the hero grounds from `utilities.css`, so an edit there is the one that is checked.

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Recordings parts (R2 slice 1, DS-3.3–3.6). New **SelectionBar**: the floating bar of a list selection (the count, "Select all `{n}`" or "Select all matching", then "All matching selected", the host's actions and × to clear), a recipe over `ActionBar` that takes counts and handlers and owns no selection. **VersionList** previews before it restores: `onRestore` offers "Restore this version" under the list for a previewed version that is not the current one (`restoringId` while it runs; leave it unset for someone who can't edit), and `hint` says "Preview a version before restoring it · last 10"; its "Named only" switch is named from the server's first paint. **ReviewBlock** `layout="list"` is the To-confirm list: "To confirm · 4 of 5 selected" with Select all, plain rows with a `detail` line, the host's `trailing` columns and a row's own `warning` (amber, on that row), and one sticky bar (the host's `barStart`, "4 selected", Discard, Confirm); a card row shows its `warning` too, and an item's `icon` is now optional; `canApply={false}` shows the suggestions with no picks or actions to someone who can't confirm, the list announces its count and outcome, and settling moves focus to its heading. SelectionBar holds Select all matching while `pending`. **RecordingTile** (in `recording-icon`) leads a recordings row with its kind: meeting the audio file tile, clip the video file tile, voice note a pink microphone tile. **RecordPanel** opens and closes its docked width in a View Transition (`.vs-record-panel` in the tokens' base CSS), never a snap. `startViewTransition` and `useViewTransition` take `onFinished`.

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **`skeleton-sweep`** moves its band by `transform`: its clock on the root repainted the whole page on every frame while one skeleton showed. Skeletons that load together still sweep together. `--vs-sweep-x` is gone. A linked `Card pattern="mesh"` shows its hover and focus fill again.

## 0.45.2

### Patch Changes

- [#1250](https://github.com/vegastack/vegastack-design/pull/1250) [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **The check-in hero no longer turns black.** Half way through each loop `surface-aurora` had slid its colour fields off the card, which left the bare surface. The hero grounds are rebuilt: a solid tinted base, and moving layers that never leave the card and move by `transform` alone, with no filter or blend mode. The ground is its own element behind the content, so the host keeps its `::before` and `::after`. `surface-conic` turns the same way, a little softer so text in its corners reads. In dark the fields are laid a little lighter, so secondary text keeps 4.5:1 where they overlap. The phone gets the same geometry (`DesignHero.auroraDrift`, `auroraOverhang`, `auroraMixLight`, `auroraMixDark`); `auroraSizes` and `auroraSaturate` are gone.

- [#1250](https://github.com/vegastack/vegastack-design/pull/1250) [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Cards answer hover with a background fill only** (MOT-20, operator 2026-12-22). `Card`, `PreviewCard`, `TemplateCard`, `AgentCard`, Home's starter cards and `get-app-01` no longer widen, lift, move or gain a shadow. The `lift` props of `Card` and `PreviewCard`, and the `hover-lift` and `hover-lift-fill` utilities, are deprecated: they give the same plain fill and go in R3. `MediaCard` keeps the place of its ⋯, so the title no longer shifts when it shows.

- [#1250](https://github.com/vegastack/vegastack-design/pull/1250) [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `Shell` animates the page only on a route change. Before, every refresh, revalidation and loading state that finished faded the whole page out and slid it back in, which looked like a flicker. Pass the pathname as the new `routeKey` prop to keep the page's entrance; without it the page simply swaps. It now animates `ShellMain` itself instead of running a view transition, so the rail, column, bars, toasts and open drawers never move, and it works in every browser.

- [#1250](https://github.com/vegastack/vegastack-design/pull/1250) [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **`skeleton-sweep`** moves its band by `transform`: its clock on the root repainted the whole page on every frame while one skeleton showed. Skeletons that load together still sweep together. `--vs-sweep-x` is gone. A linked `Card pattern="mesh"` shows its hover and focus fill again.

## 0.45.0

### Minor Changes

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 The type ramp gains `text-small` (13/20), `text-chat` (15/24; 16/24 on phone), `text-2xs` (11/14), `text-document` (16/28), and the serif steps `text-quote`, `text-display-sm` (28/34), `text-display-md` (30/36), `text-display-lg` (34/42), `text-display-xl` (46/52) and `text-sheet-title`, all from one source (`tokens/type-platforms.json`) that also writes the phone's `DesignType`. `cn()` keeps each one beside a text colour. Home's greeting reads `text-display-sm` and a Library title `text-display-lg`; `text-reading-title` ships until R2. See [Typography](/docs/foundations/typography).

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `base.css` sets the defaults parts used to restate: `interpolate-size: allow-keywords` on the root (heights animate to `auto`), `text-wrap: pretty` on paragraphs and list items, `text-wrap: balance` on `h1`–`h3`, and `scrollbar-gutter: stable` on the page. Parts drop their own copies.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Reduced motion keeps fades and stops movement (MOT-5): an overlay, popup, toast or list still fades in at its own duration, but nothing travels, scales or turns; transitions, springs and smooth scroll settle at once; the working shimmer holds a still frame; aurora and conic grounds pause; a skeleton is a plain fill. The page transition (`.vs-page`, rising 4 px over 200 ms) now ships in `base.css` and only fades under reduced motion. See [Motion helpers](/docs/utilities/motion).

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Utilities for the refresh: `corner-scope` (concentric corners: the roles inside take `--corner-inner`, the outer corner less the `--inset`, so a 20px card's rows 6px in are 14px; `capsule-scope` ships until R2), `row-surface`, `press`, `hit-slop` (44px targets on a coarse pointer), `scroll-edge-t` and `scroll-edge-x`, the hero grounds `surface-aurora`, `surface-conic`, `surface-grain-soft`, `surface-mesh` and the patterns `surface-dots` and `surface-iso`, `text-working`, `motion-swap`, the `shadow-lift`, `shadow-overlay` and `shadow-floating` elevations (a hairline in dark), and `motion-stagger` on 20 ms steps capped at 8, run once. See [Motion helpers](/docs/utilities/motion).

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 One shimmer for every skeleton, as drawn: the `skeleton` fill (7% light, 9% dark) with one viewport-wide band (100°, stops 44/50/56%, fixed to the viewport) moved by a single clock on the root over `skeleton-period` (1.6 s) while any skeleton is on the page; a plain fill under reduced motion.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Overlays and lists: a closing dialog's backdrop stays faded out until the popup's exit ends; a popover and the command list keep their scroll to themselves (`overscroll-contain`); `InputGroupTextarea` grows with its text (`field-sizing: content`); DataList and ThreadRow rows skip rendering off screen (`content-visibility: auto`); a pinned footer (`data-toaster-lift`, MultiStepForm's sticky actions) lifts the Toaster. New `bubble-tint` utility: your bubble's ground in the agent's colour (8% light, 15% dark; `unread` outside an agent scope), exposed as `--bubble-tint` for a fade inside.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 `@vegastack/design-tokens` ships `dist/phone-manifest.json`: every artifact the Flutter app pulls from one release (the Dart token files, the chart contract, the agent face spec, the retired names, and the phone contract, illustrations and phone skill as they arrive), each with its package, version and destination. The mobile app's one pull script reads it, so a pinned release never expects an artifact it doesn't carry. The generated Dart headers now name `scripts/pull-design-system.sh`.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 Every part in the component contracts names its phone twin (`phone`: the `App*` widget, `planned` or `n/a`), and `@vegastack/design-tokens` ships `dist/contract.g.dart` for the Flutter app: each part with a built twin, its widgets, variants, sizes and states, and the planned list. The mobile app's boundary check fails when a widget it names is missing.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Design-refresh tokens for every platform. Colours: `task-*` and `priority-*` (aliases of the tag hues), `scrim-menu`, `scrim-drawer`, `scrim-sheet`, `scrim-palette`, `glass-fill`, `glass-highlight`, `glass-shadow` (`glass-edge` is now 7%), and `thread-hairline` (`chat-hairline` ships until R2). File tiles: `file-<kind>` with `-subtle` and `-text` for 15 kinds plus `file-mono`, each gated by contrast-check. Heroes and patterns: `hero-a/b/c`, `hero-ink`, `hero-ink-muted`, the lilac and warm tones, `pattern-*`, `skeleton` and `skeleton-highlight` (dark 17%). Space and behaviour: `space-*`, `row-inset`, `thread-*` rhythm, `bubble-padding-*`, `container-page`, `corner-popover`, `corner-composer-inner`, `corner-tile` at 28%, and `behaviour-*` timings, which `TIMINGS` and `FLOATING` now read. The phone gets `DesignColors`, `DesignFileColors`, `DesignHero`, `DesignSpace`, `DesignShadows` and `DesignBehaviour`; email tokens composite through the same converter.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Illustration** (new): the hand-drawn set as one part — ten sketches for empty states (`sketch-tasks`, `-inbox`, `-library`, `-recordings`, `-agent`, `-search`, `-permission`, `-connect`, `-sales`, `-spaces`), four check-in drawings and three thread drawings, `name`, `size` (150) and `accent`; generated from `registry/illustrations/*.svg` by `tooling/gen-illustrations.mjs`. The tokens build ships the phone's set: two layers per drawing with the sketch wobble baked into the paths, and `illustrations.g.dart`, both in the phone manifest (DS-2.23).

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Thread messages, rhythm and chips (DS-2.38). `ThreadMessage` reads at the chat size (`typeScale="chat"`, 15/24) in a bubble padded 16 × 10 with 20 px corners, at most 82% wide; your own take the agent's colour at 8% light and 15% dark (COL-35) from the new `AgentScope`, which sets `--agent` and `--agent-hi` from the agent's face (the accent outside one). A long message clamps at `clampLines` (9, was `maxLines`) with a fade in its own tint and Show more opens it in place; a queued message is a transparent bubble with a hairline and "Read at its next step · Take back" (`onTakeBack`); time · Copy · Edit show on hover under the bubble without reserving a row. New `day-line` (`DayLine`, `NewLine`: "New · Today" replaces the day line it lands on) and the `thread-rhythm` utility (LAY-33: `data-turn` you, agent, day; 40 between turns, 8 and 14 within, 16 after a day line). `InlineChip` is 1.34em tall on the sentence's baseline with 6 px corners on a softer wash, takes `kind` `person`, `company` and `record`, an `icon` and `plain` for the work log. `Chip` adds `variant` `value`, `placeholder` and `suggested` and `ComposerChipRow`; `ComposerChip` and `SuggestionChip` stay unchanged until R2.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Motion tokens for the refresh: `duration-quick` is 180 ms, `duration-panel` 280 ms in with `duration-panel-exit` 160 ms out, and new `duration-complete-hold`, `duration-stagger-step` (20 ms, up to `stagger-max` 8), `duration-page` with `page-lift`, `duration-spin` and `duration-breath`. The sheet and drawer springs ship as `ease-spring-sheet` and `ease-spring-drawer` (CSS `linear()`), with `drawer-scale` and `drawer-radius`; the phone's `DesignMotion` gets the same springs and every loop period. Registry parts move off `duration-fast`, `-base` and `-slow`, which ship until R2. See [Motion](/docs/foundations/motion).

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 The haptics table (`tokens/haptics.json`): which haptic each phone moment plays — selection for toggles, pickers, chips and a swipe's threshold; success for send and complete; a warning at a destructive confirm; heavy and medium for recording start and stop; light for a sheet snap and a drawer opening; nothing for scroll, page changes and typing. The phone reads it as `DesignHaptics`.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 `gradient-spark` is gone (no part or app used it; `stop-spark-from` and `stop-spark-to` stay). Tailwind is pinned at 4.3.5 across the workspace.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Foundations match the design file** (R1 foundations comparison, P29): `field-shadow` and `shadow-sm` draw a 1 px hairline in dark, and `shadow-sm` comes from the tokens (black 6%) instead of Tailwind's stock pair; new `shadow-composer` and `shadow-drawer` (web and `DesignShadows`); `surface-grain` is the design's grain (alpha 0.35 laid at 30%, `pattern-grain-alpha`, `pattern-grain-opacity`; COL-31 amended) and `surface-aurora` carries it at 18% in overlay (`pattern-aurora-grain`); the page transition eases on the standard curve; serif display steps track −0.025 em; `text-lg` is 18/26 600.

### Patch Changes

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A sheet springs in from its edge (`duration-panel` on `ease-spring-sheet`, out on `duration-panel-exit`), not a 40 px slide. Under reduced motion a sheet, a drawer and a stacked toast now fade in and out at their own duration with no travel, instead of appearing at once: they mark themselves `data-reduced-motion="fade"`, which `base.css` honours. The docs site loads `base.css` like every consumer. See [Motion helpers](/docs/utilities/motion).

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Thread and Home parts read the landed tokens (DS-2.36, DS-2.38, DS-2.42): `ThreadMessage` and `Chip` use `text-chat` and `text-small`, the bubble pads with `bubble-padding-x`/`-y`, and the `thread-rhythm` utility reads the `thread-*` gaps with no fallbacks. `ThreadMessage`, `QuestionOptionRow`, `MediaGroup`, `MadeCard`, `RecordChanges` and `ThreadBlock` draw their hairline in `thread-hairline` (was `chat-hairline`). Home's quote is `text-quote`; `CheckInCard`'s hero is the aurora ground (`surface-aurora`) in `hero-ink` and `hero-ink-muted`; `WorkRow`'s status is `MetaStatus`, so its word takes MetaLine's state inks.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 The conic hero rests at the design's frame (blue left, pink right, the orange stop hidden under the calm centre), and in dark its warm stop leans towards red so the fade darkens it to salmon, not brown. Orange illustration accents (the morning check-in) follow the same dark tint. See [Hero surfaces](/docs/foundations/hero-surfaces).

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 Each part's built-in English strings are in its contract: `component-contracts.json` records gain `copy` (camelCase key → default string), verify-component-contracts fails a default that isn't one of the part's own string literals or JSX texts, and `contract.g.dart`'s `DsPart.copy` carries them to the phone (DS-2.19).

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 Phone tokens match the contract: `DesignMotion.springEase` is a `Curve` (`DesignLinearCurve`, built from the `motion-ease-spring` token), `DesignShadows.glass(brightness)` picks the light or dark glass shadow, and `contract.g.dart`'s `DsPart` carries `accessibilityStates` and `visualStates` beside the behaviour `states`.

## 0.43.0

### Minor Changes

- [#1199](https://github.com/vegastack/vegastack-design/pull/1199) [`0243aa1`](https://github.com/vegastack/vegastack-design/commit/0243aa1bd1b44f48b89af9a040c493e16e53c1f9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 UI character, Round 4, the five approved artifacts (MOT-20, API-53 to API-56): the hover lift (`hover-lift`, `hover-lift-fill`; `PreviewCard lift`) widens a card's surface on the inline axis only, never its height; `TemplateCard` and `TemplateSheet` draw starters as scenes from real parts on one toned stage; `HeroPanel` and `HeroArtifact` put a headline, the prompt and real artifacts at one scale on a neutral or ink panel; three new blocks — `make-01` (the hero over four template cards), `feature-intro-01` (a feature's first visit) and `get-app-01` (the download page: real product slices on toned stages, one line through all three, the current device's button primary). New utilities `stage-tone`, `stage-glow` and `thread-line`.

- [#1199](https://github.com/vegastack/vegastack-design/pull/1199) [`0243aa1`](https://github.com/vegastack/vegastack-design/commit/0243aa1bd1b44f48b89af9a040c493e16e53c1f9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 UI character, Round 4 (FOC-18, MOT-18, COL-33): a text field lifts one soft shadow step while it holds the caret (`field-shadow`, beside the `input-focus` border; the border alone at rest); `ChatComposerInput typePlaceholder="<surface>"` types a start page's placeholder out once on the surface's first view, then holds it still (whole under reduced motion); and `Thumbnail`, `MediaCard` and `DataList`'s `thumbnail` take a `hue`, so an image waits in its type's colour, a flat tag-hue fill with the type icon. `file-kind` adds `FILE_KIND_HUE` and `FILE_KIND_FILL`, and `FileKindTile` and `FileCard`'s icon tile wait in it.

- [#1199](https://github.com/vegastack/vegastack-design/pull/1199) [`0243aa1`](https://github.com/vegastack/vegastack-design/commit/0243aa1bd1b44f48b89af9a040c493e16e53c1f9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **The live sweep** (MOT-19, operator 16-12-2026). Two utilities in `@vegastack/design-tokens`: `shimmer-live`, a soft band of the new `shimmer-highlight` token through muted ink every 2.1s for the words of a live agent state, and `skeleton-sweep`, the `state-tile` fill with a barely-there `skeleton-highlight` band laid in viewport space so every skeleton on a page sweeps together. Both are paint-only `background-position`, with no JavaScript, and still under reduced motion and forced colours. `contrast-check` gates the words at AA at both ends of the sweep and at nine points between, on every tone, row state and accent.

  Adopted by `LiveLine` ("Thinking" and every step verb, held still while paused), `AgentActivity` (inline words while thinking or working, so `ThreadRow`, `RunTimeline`, `PreviewCard` and `AgentDirectoryCard` follow), `SubagentsBlock` (a running Subagent's verb), `MessageActivity` and `MessageStatus` (the Assistant's "Reading…"), `AgentPanel`'s live step, `RecordBrief` (reading and a live change), the chat group summaries in `ChatCard` and `ThreadBlock`, `ThreadRequestCard`'s "Running", `MiniThread`'s running step, `ChatComposerNotice` at `tone="progress"`. `Attachment`'s uploading and processing title moves from upstream's `shimmer` (below AA on muted text in light) to `shimmer-live`. `Skeleton` drops upstream's `animate-pulse` for `skeleton-sweep`, as do `Image`'s placeholder and `Timeline`'s loading rows; the band's position is one clock on the root (`--vs-sweep-x`), so a skeleton mounted late sweeps in phase with the rest. Upstream's `shimmer` utility stays, for upstream's own Marker and Message examples. `AgentFace` no longer draws a badge: a working agent's presence dot is `AgentActivity`'s.

## 0.42.2

### Patch Changes

- [#1201](https://github.com/vegastack/vegastack-design/pull/1201) [`bb04dd6`](https://github.com/vegastack/vegastack-design/commit/bb04dd61fcb5104148e92bc992ba1f4f041d3acd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Sales screen-check fixes (polish Phase B, 16-12-2026).

  - [Contact Value](/docs/components/contact-value): an email breaks after `@` and before each `.`, and
    mid-word only where a single part still can't fit, wherever it is shown.
  - [Record Overview](/docs/components/record-overview)'s People Strip: a person with no role is one centred line — name,
    last touch and strength — never an empty role row.
  - [Breadcrumb](/docs/components/breadcrumb-cascade): a step marked `tab` is a tab of the step before
    it, so the compact trail's way back goes past that record ("‹ Leads" on a lead's Activity).
  - Tokens: `dist/stages.dart` (`DesignStages`), the pipeline stage hues and Won's green for the
    Flutter app.

## 0.42.1

### Patch Changes

- [#1196](https://github.com/vegastack/vegastack-design/pull/1196) [`1aa2d53`](https://github.com/vegastack/vegastack-design/commit/1aa2d53a9964ffe005b75861c0d6cae01b43ce25) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Delegation, Away and old Inbox parts the web app stopped using are removed, with no aliases** (catch-up DS-9). Registry items: `delegate-popover`, `delegate-row` and `coverage-banner`. Exports: `AgentSlot`, `AgentChip`, the `delegateAgain` label and `onDelegateAgain` from `agent-panel`; `InboxItem`, `InboxItemProps`, `InboxItemEvent`, `InboxItemAction`, `InboxActor`, `InboxEmphasis`, `InboxError` and `InboxMarkAllRead` from `inbox` (use `InboxRow`, `InboxUpdateGroup`, `ListError` and an `InboxHeaderAction`). Renamed: `ActivityKind` `delegated` → `contributor-added` and `undelegated` → `contributor-removed`; `tool-permission-list` exports its own `ToolClass` and no longer depends on `ask-card`. The `notifications-01` block is rebuilt on `InboxRow`, `InboxUpdateGroup` and `ListError`, and `list-page-01`'s files are `company-list.tsx` and `sample-companies.ts` with Mine | My reports. Examples, docs and token descriptions say company, project and group instead of customer, initiative and team (a sample email in the kept chat parts excepted). A consumer that still holds a copy of a removed item deletes it before `ds:pull`.

## 0.42.0

### Minor Changes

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

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Sales pages polish: 6px chips, panel values that never truncate, a form dialog, one id chip and one section header.** A tag, badge or value chip in a form, panel or row is now a 6px rounded rectangle: `--corner-chip` is 0.375rem (BRD-12 amended 2026-12-15). Badge, Chip, Tag, `StatusChip variant="chip"`, RecordChip and combobox chips follow it, and a chip's remove × takes the chip's corner. Counts, reactions, citation markers, the filter row's chips, rail counts and floating labels move to `rounded-capsule` and stay pills. `PropertyList` `inline` and `panel` share one key column down the list (80–128px, sized to the longest key), and a long key wraps to two lines before it truncates. Values wrap and never truncate. `PropertyValue` gains `kind="code"` (breaks anywhere) and `copyValue` (a quiet copy button). An empty editable value is the muted prompt alone, with no dashed pill, and that includes ghost RecordChips. `MetaLineItem` centres a dot, an icon or a 20px avatar on the text's line. `RecordHeader` gains `primary` (the record's one primary on the title row) and draws its id chip with the new `RecordKey`. `ResponsiveDialog` gains `FormDialog`, `FormDialogFields` and `FormDialogOptional` for create forms; its body is the one scroller, ends where the footer starts, and shows a hairline scroll edge while there is more below. `MultiValueField` puts each value on one row: value · kind · ⋯. Primary is a state, not a control: a quiet "Primary" tag on the primary row, none when there is one value, and Make primary in the other rows' ⋯. The new `itemLabel` prop names the menu after its value. Below 20rem the value takes its own line. The new `SectionHeader` puts a section's title, count and create action on one row.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Surfaces no longer melt into their parent (BRD-14 amended). `contrast-check` now measures every adjacent tone pair, state fill and ink on them in OKLCH lightness, both themes and all seven accents (`--steps` prints the table). A resting surface with `data-surface` draws a new `--surface-edge` (6% light, 4% dark) as a 1px outline, because light's page-to-card step (ΔL 0.018) cannot grow without status text losing AA. `state-focus` eases to 13% light and 18% dark so every ink holds AA on a focused row. A nested surface is `data-surface="nested"` on `bg-raised`, and nesting stops two deep; design-lint's new `surface-edge` and `surface-depth` rules hold both.

### Patch Changes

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

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Phase A final read: edge fades and quiet fills.** `Board` drops its own overlay fade (a page-white band that, on a phone, sat over the one full-width lane and cut its cards' edge) for the shared `scroll-fade-x` mask, side-by-side lanes only, so an edge fades only while lanes run past it; the phone's lane strip fades at its overflowing edge. COL-24: the `Slider` and `Progress` track, `Skeleton` (and the `Image` placeholder and `Timeline` loading bar that spell its recipe) and the `QuickActions` card fill with translucent `state-tile` instead of opaque `muted`, which melted into the `surface` tone a card is; `contrast-check` now gates a progress status fill on that track over every resting tone.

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

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `KpiCard`: a `tone` (success, warning, danger) now draws a status glyph in the family's ink beside the label (before the notice when there is one) and puts its word in the tile's name ("Error rate, Failing: 12%"); it no longer tints the value or the sparkline, which keeps the metric's hue, so a tile shows its metric colour once and the value stays ink. The API is unchanged. A value never wraps or truncates: a tile too narrow for it grows to hold it, and a `KpiGrid` column is never narrower than its widest value. `MultiValueField`: in a field narrower than 20rem the kind (Mobile, Work…) moves to its own line under the input, so a phone number is never cut. `OptionListEditor`: a row's usage count is never cut; its note truncates instead. `InputGroup`: a read-only field and its addons share one read-only fill (no seam at the addon). `TextEdit`: the empty placeholder takes the field placeholder ink (`muted-foreground`). ⚠ Tokens: `--tag-lime` leaves the olive band for a clean leaf lime in both themes (light oklch(0.63 0.16 128), dark oklch(0.78 0.19 128), with its `-text` and `-subtle` steps), and the dark `--chart-2` is the teal it is in light (hue 185, was an emerald that read as the success green).

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Polish Phase A release blockers from the in-app gate** (TYP-21 and BRD-14 amended). `text-page-title` now carries its weight, 600 (`--text-page-title--font-weight`), so every page title is 26/600 from the one utility: `RecordHeader`'s title rendered at 400 because the step carried no weight, and `PageHeader` drops its now-redundant `font-semibold`. The docked record panel keeps the surface tone and draws one hairline on its inner side only (`border-s`, facing the work), with nothing at the top bar or the frame's edge (R2). A tone step large enough to read alone fails AA in light: 0.968 fails 27 ink gates and 0.979 fails 9. So, per R1, it carries an edge, and `contrast-check` gates it. Floating below its dock width, the panel is a raised layer: `bg-raised`, its hairline and `shadow-lg`. `BreadcrumbTrail compact` shows the parent's name whole or not at all: when its room is too tight for the name, the link drops to ‹ alone, still named "Back to …", never "Projec…". A phone's top bar draws no divider before ▥. `RecordHeader`'s `description` is what the record is for, never a fact the side panel shows (type, place, status, owner, source, dates); the company and lead previews move "Contractor · Pune" and "Inbound from the website" out of the header. Nothing was removed from the API: `meta` and `chips` were already removed in this release.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Phase A: status editor padding, lighter field borders, one-line defaults, no repeated pills.** `StatusGroupEditor`: group and Defaults cards have one inline padding (`px-3`) on both sides — no reserved grip slot — so status glyphs, group names and Defaults words start 24px in and the ⋯ and pickers end 16px in (was 38–40px left, 12–13px right). `SortableList` `handle="hover"` takes no handle column: the grip hangs absolutely in the 16px before the row's content, shows on hover or focus (still a tab stop with the focus tint), and a row that can't move shows none; `OptionListEditor` drops its matching spacer. Defaults labels sit in a max-content column (min 4rem) so none wraps at 390; the review binding reads "On review" (hint "Default on review"). A semantic key is said once in the row's hint line — its word, or "System" when the name already says it, or nothing more when a binding tag already does — never as an outline pill beside the name (`OptionListEditor` drops its semantic-key badge; new `system` label in both parts). FOC-17 amended: a field at rest is identified by its fill, content and chevron, so text inputs, textarea, field groups (and `MultiValueField`, `PhoneInput`), OTP slots, select, native-select and combobox triggers, `TextEdit` `boxed`, the template editor, the questionnaire field and choices, choice cards and the chat composer rest on the standard `border`; `input-hover` returns to `oklch(0.145 0 0 / 0.31)` (`/ 0.25` dark) and `input-focus` to `/ 0.46` (`/ 0.37` dark, still ≥3:1); invalid keeps the destructive border. `control-boundary` stays, now only for the sole-cue marks (unchecked checkbox and radio, off switch), still gated at 3:1; `contrast-check` drops the field rest-step floor and keeps the focus floor and rest < hover < focus order.

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Phase A fix wave 2: control boundaries, rows and narrow layouts.** FOC-17: a new `control-boundary` token (3:1 on every surface, both themes, every accent; gated by `contrast-check`) draws the resting edge of text inputs, textarea, field groups, select/native-select/combobox triggers, OTP slots, the bordered `TextEdit` and template editor, the unchecked `Checkbox` and `RadioGroupItem`, the off `Switch` track and an unselected choice card or questionnaire choice (checked steps up to `ink/70`); text entry's `input-hover` and `input-focus` rise with it so the three steps stay in order. `Tabs`: the dark segmented thumb is tone only, and a segmented list now scrolls with an edge fade by default (`overflow="scroll"`). `ThreadRow` puts the time over the status in one right-aligned meta column, the ⋯ after it; on phones a later wait reads "Until Fri". `FileCard` row actions keep their 24px box at rest (opacity only). `DateTimePicker` on a phone caps its popup at the room available and scrolls the time list inside it. `ResponsiveDialogFooter` on a phone: a full-width primary with the close as a quiet text action below it, 12px under the body. `ChatComposer` under 384px keeps every control whole: the agent shows its face, the context ring its ring, the model its name. `MemberList` rows are 40px. `Kbd` sits on `bg-state-tile`; `CardFooter` on `bg-state-tile`; `Sheet` is a raised popup (`surface-popup`, `border-popover-border`). `MiniCalendar` highlights are a tint and a narrow card shows three days.

## 0.41.0

### Minor Changes

- [#1175](https://github.com/vegastack/vegastack-design/pull/1175) [`987325d`](https://github.com/vegastack/vegastack-design/commit/987325d377a9b8acc66c13ff08a8289edc9b080a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A primary button shows where the keyboard is. On a solid primary fill the focus tint barely showed (about 1.2:1), so a primary `Button`, a pressed `solid` `Toggle` and a `Badge` link now step to a new `primary-focus` fill on keyboard focus: 3:1 or more against the resting fill, with the label still at AA, and still no ring (FOC-13). Black steps to a lighter grey in light and a darker grey in dark; each colour accent steps to a deep shade of its own hue. The solid Toggle's focus bar is gone; an unpressed solid chip takes the tint like everything else. New token `--primary-focus` (an accent role, authored per accent and mode; contrast-check gates it against `primary` and under the label).

## 0.40.0

### Minor Changes

- [#1142](https://github.com/vegastack/vegastack-design/pull/1142) [`8c9c45e`](https://github.com/vegastack/vegastack-design/commit/8c9c45e84457419ef48222e1ed22a6f523d161a6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **StatusIcon** draws a status by its group, in its colour (COL-30): `group` (triage, backlog, unstarted, planned, started, completed, canceled, open, won, lost, new, working, qualified, disqualified, active, inactive), `semanticKey` (`in_review`, `duplicate`, `paused` draw their own glyph) and `hue` (the glyph takes `text-tag-{hue}-text`). The `status` prop and its keys are gone, `blocked` and `cancelled` with them: `todo` is `group="unstarted"`, `progress` `group="started"`, `review` `group="started" semanticKey="in_review"`, `done` `group="completed"`, `duplicate` `group="canceled" semanticKey="duplicate"`, `paused` `group="planned" semanticKey="paused"`. 🧩 **OptionListEditor** is the one editor for every option list: `variant="page"`, `reorderable`, option states (selectable, inactive, retired), usage, semantic-key badges, the row menu (Rename, Colour, Deactivate, Merge into…, See what uses it, Delete) through `onOptionAction`, `locked`, `minOne`, `error`, loading, empty and disabled; today's props render as before. New **OptionMergeDialog**, **StatusGroupEditor** with **StatusDeleteDialog**, and **StageDot** (an 8px stage dot). 🔧 Gray is a hue (COL-29): new `tag-gray`, `tag-gray-subtle` and `tag-gray-text` tokens, `ChipHue` and `HUE_COLORS` gain `gray`.

## 0.39.0

### Minor Changes

- [#1141](https://github.com/vegastack/vegastack-design/pull/1141) [`167e8d7`](https://github.com/vegastack/vegastack-design/commit/167e8d7339021f05ec9e9e1482b1952b475e03bc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **Geist Serif and the Check-in gradient**: the serif is Geist Serif, with two named steps, `text-opening` (34/40, Home's opening) and `text-quote` (22/30, the thought for the day), each carrying the serif itself (TYP-21 amended). The Check-in card's gradient is `bg-check-in` over six `check-in-*` tokens in light and dark, contrast-gated (COL-28). The Flutter app gets `dist/type.dart` and `dist/checkin_gradient.dart`, and every Dart file's header names `scripts/pull-design-tokens.sh`. `cn` merges the two new steps as font sizes.

## 0.38.3

### Patch Changes

- [#1135](https://github.com/vegastack/vegastack-design/pull/1135) [`e313bd8`](https://github.com/vegastack/vegastack-design/commit/e313bd884dccd2a3e05985fe00aa67e638d1539d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **KPI Card**: the (i) hint follows the label's last word, so a label that fits keeps one line, and nothing on a tile is cut (a long label wraps at its words while the row's values stay on one line). A `notice` beside a value ("Since 3 Dec", "Comparison partly counted") sits after the basis badge on the tile's last line — badge and notice read as one line — and wraps at its words instead of being ellipsised; the `empty` reason stays a chip under the dash. The KPI basis badge (`BasisBadge size="sm"`) is 4px tighter. **Chart Card**: in a card narrower than 28rem Ask AI is its icon alone, so a narrow card's title, (i) and basis badge keep one line; a long title wraps at its words with its (i) after it, and the sub-line wraps instead of being clamped. **Charts**: a duration axis steps in whole time units (`0, 1m, 2m`; `0, 1h, 2h`), never raw seconds; a date axis that can't label every bucket labels days a week apart (weeks two or four, months a quarter); a line shades its area only under three or more points, and a lone point draws a dot; a split into named `series` keeps its legend even with one series left; spec series take the measure tones `tokens` and `cost`, so a one-series cost chart draws in cost's hue. **Data tables**: a cell's squeeze and strain release rules move into the stylesheet (`cell-squeeze`, `cell-strain` in `@vegastack/design-tokens`' utilities), so a cell carries ~150 bytes of classes instead of ~4 KB — a 300-row page's HTML shrinks by about 1 MB, with the same rendering.

## 0.38.1

### Patch Changes

- [#1124](https://github.com/vegastack/vegastack-design/pull/1124) [`09f9fc7`](https://github.com/vegastack/vegastack-design/commit/09f9fc70eaf41ef80f65b258d3f643a1b1bacdf1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Charts read better at chat width. Chart View's plot takes the soft keyboard-focus tint on its wrapper (FOC-13) and draws no outline rectangle. A chart's stat cards sit two a row from 17rem in a new `KpiGrid density="compact"` (an odd last tile spans the row; three-line tiles, no sparkline, 10px above and below and a 20px value), so two to six cards no longer stack one a row with empty height. Ranked bars give the label column what its longest name needs from the room the value and change columns leave (both now sized to their text, set flush right in tabular figures), keeping at least a third for the bars, so "Tower Fitout 2 — handover…" is no longer cut to "Tower Fitou…"; tooltips and the table name each row in full. `charts.dart` gains `state-focus` and `warning-text`, so the phone's plot takes the same tint.

## 0.38.0

### Minor Changes

- [`01878f4`](https://github.com/vegastack/vegastack-design/commit/01878f468c85e7424e40fabe877bf82dbe66ddfb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `@vegastack/design-tokens/charts.dart`: the chart colours for the Flutter app, generated with the other tokens. `DesignChartColors.light` and `.dark` hold every token a chart draws with (`chart-1…8`, `chart-single`, `chart-muted`, `chart-unknown`, `chart-seq-1…7`, `chart-div-1…7`, the ink, grid, well, card and page, the status inks and the basis badge's tag hues), converted to sRGB like `accents.dart`, alpha kept; `byToken('chart-1')` looks one up by the name `chart-scene` writes, so the phone's port of the scene draws the web's exact values in both themes. The mobile app pulls it with `scripts/pull-design-corners.sh`.

## 0.37.0

### Minor Changes

- [#1117](https://github.com/vegastack/vegastack-design/pull/1117) [`ad56894`](https://github.com/vegastack/vegastack-design/commit/ad568945eaba350a15b5a633061dca2dd94e3d89) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Chart colour and number foundations for analytics. New tokens `--chart-muted` (the comparison period's dashed grey), `--chart-unknown` (a value with no basis), `--chart-seq-1…7` (sequential, heatmaps and cohort grids) and `--chart-div-1…7` (diverging, change maps); `chart-muted` and `chart-unknown` are gated at 3:1 like the hues. New lib **chart-tones**: `OUTCOME_TONES` and `OUTCOME_LABELS` (Finished, Failed, Stopped, Needs approval), `seriesTone(i)` (the calm order 1, 2, 7, 3, 8, 4, never a red for a plain category), `MEASURE_TONES`, `TOKEN_TONES`, `COST_TONES`, `successTone`, `errorRateTone`, `allowanceTone`, `specSeriesColors` for a ChartSpec's series, and `sequentialStep`/`divergingStep`. New lib **chart-format**: `formatUsd` (micro-USD; never "$0.00" for a charge), `percentOf` and `formatPercent` (rounded once, half up on the decimal written; never 0% for a share or 100% for a part), `formatBytes`, `formatSeconds`, `formatChartDate` (calendar days in the workspace's date order), `formatChartValue` and `chartChange`, plus `BASIS_LABELS` and `BASIS_DESCRIPTIONS` (Measured, Estimated, Billed, Included, Unknown, "Estimated, price missing", Written by the agent).

## 0.36.3

### Patch Changes

- [#1115](https://github.com/vegastack/vegastack-design/pull/1115) [`2d73c3b`](https://github.com/vegastack/vegastack-design/commit/2d73c3b268a93253fe9fda04a72b3275f29387c8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 An open fold now shows hover. The `state-layer` hover still skips an open menu, popover or select trigger. An inline disclosure that carries `data-disclosure` now keeps the layer while expanded. This covers `ChatGroup` ("Learned from this chat", "Remembered N things"), the chat plan, task-list and work-log folds, `MessageSteps`, `RecordAside` and record panel sections, `SectionToggle`, `AgentPanel`'s header, `ShareDialog`'s audience toggle, `RecentStrip`, `NavTree` folds, `RunTimeline`, `UploadPanel`, the tool-permission and permission-table chevrons, and the editor's toggle chevron. `disclosureTriggerClasses` is now `aria-expanded:bg-transparent` and goes with `data-disclosure`. A table row that holds an expanded disclosure is no longer painted selected.

## 0.33.0

### Minor Changes

- [#1092](https://github.com/vegastack/vegastack-design/pull/1092) [`272434b`](https://github.com/vegastack/vegastack-design/commit/272434ba45a8820a53dab8acecd404032f381766) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Agent faces are Pebbles only: the Dot family is removed, a Pebble is one colour throughout, and its eyes and mouth stay on its face.

  - 🗑 Removed: `AgentFaceSpec.family`, `FaceFamily`, `FACE_FAMILIES`, the Dot renderer, `data-family` and `data-form="dot"` (`data-form` is now `"pebble"` or `"mini"`), the `face-dot-ink` token and the `motion-face-chase` and `motion-face-wave` utilities. A stored face that still carries `family` draws as a Pebble; drop the field from your types.
  - 🔧 Every part of a Pebble is its own palette: a Stack's lower layers and a Cairn's top stone no longer take a second colour (a blue Stack showed green discs). Lower layers step a little deeper in the same palette so the layers still read. Palettes lose `companion`; the phone's JSON keeps `companion` naming the palette itself, so a phone build draws one colour too.
  - 🔧 The eyes, brows and mouth never leave the face: the generator works out each preset's face area (`pebble.face`: a Stack's or Cairn's top layer, a Prism's lit side, else the body), and each state's look moves the features only as far as that area holds them, eye motion included. Where a face is small, the glance, drift, scan and read travel less (`--face-room`).
  - 🔧 Mist and Glass give the thought cloud a deeper edge on a light page, so it no longer vanishes into white; dark mode is unchanged. Palettes flag the neutrals with `neutral`.

## 0.32.0

### Minor Changes

- [#1090](https://github.com/vegastack/vegastack-design/pull/1090) [`5dbdd25`](https://github.com/vegastack/vegastack-design/commit/5dbdd2546d408b19819d0fb780d5b4eed1b3dd9a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Agent faces come in two families: Pebbles and Dots.

  - `AgentFaceSpec.family` (`"pebble"` | `"dot"`, new and optional; absent means Pebble) and `FACE_FAMILIES` with their names.
  - A Dot draws the preset's silhouette with a 5 × 5 dot face at every size: unlit dots show faintly from 40px, the lit dots grow below 24px, states are dot patterns with a light round the edge (thinking), a wave (working) and typing dots (writing), its eyes blink when idle, and it keeps the badges. It moves with the same body rhythms as a Pebble. `data-family` and `data-form="dot"` mark it.
  - Back: the `face-dot-ink` token and the `motion-face-chase` and `motion-face-wave` utilities.

## 0.31.0

### Minor Changes

- [#1089](https://github.com/vegastack/vegastack-design/pull/1089) [`a9554b7`](https://github.com/vegastack/vegastack-design/commit/a9554b71a0ecb935adc916c00e03b092c687d10c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ Agent faces show each busy state with its own shape, and small faces draw the character's own eyes instead of a dot grid.

  - The Pebble (40px and up): thinking shows a thought cloud joined to the head by two beads, working a turning gear, writing a speech bubble with the dots typing inside. Cues are made of the face's own lit material with no dark backing chip, move with the head (its pose, rock and slide), and spring once on a state change (`motion-face-pop`). The thinking eyes look clearly up and over at the cloud; working looks down at the work.
  - The Mini replaces the Dot below 40px: the same character in its own silhouette with its eyes and mouth drawn bolder and centred (no brows; no mouth below 24px). It keeps the Pebble's body rhythm while busy and the amber, blue and red badges. `data-form` is now `"mini"` (was `"dot"`).
  - Polish: Ink's thought cloud is light, never dark smoke; the needs-you warmth is a light amber instead of a brown cast; the thinking light inside an Ink face is soft white; working bobs slower and writing's mouth talks in step with its body; Moon box keeps its cube when small.
  - Removed: the `face-dot-ink` token and the `motion-face-chase` and `motion-face-wave` utilities. `agent-face-spec`: every preset's `dot.fit` is now set (it also places the Mini's eyes).

## 0.30.2

### Patch Changes

- [#1088](https://github.com/vegastack/vegastack-design/pull/1088) [`5868b75`](https://github.com/vegastack/vegastack-design/commit/5868b7539c99f635463360f412bb836225dc6529) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 An agent face keeps its size inside a button, and Ink faces stay visible in the dark theme.

  - `AgentFace` sets its width and height inline, so a button's rule for unsized icons (`[&_svg]:size-4`) no longer shrinks a face in a trigger such as a colour picker or a hover card.
  - `face-ink-a`, `face-ink-b` and `face-ink-deep` are lighter in the dark theme, so an Ink face no longer sinks into the page; the phone's `agent-face-spec.json` carries them as `onDark`.

## 0.30.1

### Patch Changes

- [#1087](https://github.com/vegastack/vegastack-design/pull/1087) [`db1a53e`](https://github.com/vegastack/vegastack-design/commit/db1a53e8dbd467b6e526207ca7651970ab43ea94) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Agent faces load on demand and weigh less, so they stay out of every page's first bundle.

  - `PersonAvatar` loads `AgentFace` lazily: the server still renders the face into the HTML, which stays on screen until its chunk arrives.
  - `AgentFace` takes `name` and picks a face from it when `face` is missing. `agentFaceFor` moved from `person-avatar` to `agent-face`: import it from there (re-exporting it would pull the face back into every bundle).
  - The face spec stores a Dot drawn from its body as a fit (`dot.fit`, drawn by `dotPath`) instead of a second path, with leaner outlines: about 8 KB gzipped, down from 17 KB. The phone's `agent-face-spec.json` keeps every path whole.

## 0.30.0

### Minor Changes

- [#1086](https://github.com/vegastack/vegastack-design/pull/1086) [`e48c460`](https://github.com/vegastack/vegastack-design/commit/e48c4607bc38a8fdfdd70dd8e79f60ab33afd121) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ Agents are faces, not hexagons: a new `AgentFace` draws every agent as one of 18 preset characters in one of 9 palettes, and `PersonAvatar` draws agents with it.

  - `AgentFace` (new, BRD-13): the Pebble from 40px and the Dot (a 5 × 5 dot face in the preset's own silhouette) below; nine states (`FaceState`) with a cue on the head's shoulder (thought bubbles while it thinks), badges on the Dot for the states that need a person, and CSS-only `motion-face-*` motion (MOT-15) that is still under reduced motion and without `motion`.
  - `agent-face-spec` (new lib, generated by `tooling/agent-face-spec.mjs`): the presets and palettes; the generator fails the build on a silhouette that reads as a circle or a rounded square.
  - Tokens: `face-<palette>-a|b|deep|mark|ink` for blue, violet, pink, orange, green, teal, ink, mist and glass, plus `face-glass-1..3`, `face-ring-a|b`, `face-shadow`, `face-grey-*`, `face-highlight` and `face-dot-ink`.
  - `PersonAvatar`: `person.face`, `faceState` and `motion`; `agentFaceFor` and `AgentFaceStateProvider`. Removed: the agent hexagon, `mark`, `agentFallback`, `PersonMark`, `agentShapeStyle`, `agentShapeMask`, `agentShapeTarget` and `AgentShapeLayer`.
  - `AgentStateRing` hands its state to the face (`faceStateOfAgentState`) instead of ringing it; `AgentPanelAgent`, `AgentEditBannerAgent`, `PlanAgent` and `DelegatePopoverAgent` take `face` instead of `image`, `mark` and `hue`.

## 0.29.0

### Minor Changes

- [#1079](https://github.com/vegastack/vegastack-design/pull/1079) [`c5774ef`](https://github.com/vegastack/vegastack-design/commit/c5774ef5490487a5e425c67873027bcfefd15c80) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Accent themes (COL-27): a person picks one of seven colours and Black, the default, changes nothing. New `accent` item (`setAccent`, `useAccent`, `restoreAccent`, `AccentScope`, `AccentPicker`, `AccentPreview`, `AccentScript`), `data-accent` token blocks for Blue, Violet, Pink, Orange, Green and Teal in light and dark, `@vegastack/design-tokens/accents`, `accents.json` and `accents.dart`. New roles `primary-hover`, `primary-pressed`, `primary-text`, `link`, `link-hover`, `unread`, `nav-selected`, `nav-selected-foreground`, `nav-selected-icon`, and `check`, `mark`, `ink`, `ink-foreground`, which no accent changes; every component names its role, and design-lint `accent-role` refuses `text-primary` and opacity hovers of a primary fill. Email kit templates, `EmailLayout` and `EmailButton` take `accent`. An app that overrides `--primary` overrides `--primary-hover`, `--primary-pressed` and `--primary-text` too.

## 0.28.2

### Patch Changes

- [#1062](https://github.com/vegastack/vegastack-design/pull/1062) [`e29a9ad`](https://github.com/vegastack/vegastack-design/commit/e29a9adfe80507371436fa7192f4cf254728146d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A popup's edge is the standard hairline again in dark (BRD-1, Regent operator 22-11-2026: "border of popovers is darker color, not standard border color"). `popover-border` in dark is now `border` (white at 10%) instead of 0.52 L, so menus, popovers, selects, tooltips and the floating bars no longer draw a heavier line than every other surface. The raised fill (`popover-raised`, through `surface-popup`) still lifts a popup over a dialog; `contrast-check` now holds `popover-border` equal to `border` in both themes in place of the 3:1 edge gate. Light is unchanged.

## 0.28.1

### Patch Changes

- [#1058](https://github.com/vegastack/vegastack-design/pull/1058) [`709cf54`](https://github.com/vegastack/vegastack-design/commit/709cf549345eaf26ee2683b492188f2a668e6bb6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A popup over a dialog reads as a raised surface in dark (BRD-1, Regent F32). New tokens `popover-raised` (the popup's fill: 0.225 L in dark over the modal's 0.205, white in light) and `popover-border` (its edge: 0.52 L in dark, 3.25:1 on a dialog and 3.59:1 on the page; the `border` hairline in light), and a new `surface-popup` utility that sets `--popover` to `popover-raised` on the popup itself, so the popup and everything inside it that paints the popover surface follow wherever it renders. Every anchored popup and floating bar wears `border-popover-border surface-popup`: `popover`, `select`, `combobox`, the three menus, `hover-card`, `tooltip`, `navigation-menu`, `toast`, and the editor, find, dock, upload, audio, PDF, zoom and drag-preview bars. `contrast-check` gates the dark edge at 3:1 on every surface a popup opens over and the lift's order. Light is unchanged.

## 0.28.0

### Minor Changes

- [#1055](https://github.com/vegastack/vegastack-design/pull/1055) [`8ef7303`](https://github.com/vegastack/vegastack-design/commit/8ef73039d967d6c05f9a90dab012b5af0cb74669) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 Corners on touch follow the web's thesis (BRD-12, amended 2026-11-20): in `corners.dart` and `corners.json`, touch `control`, `icon` and `field` are 12pt rounded rectangles and `segment` is 8pt (it was 6). Buttons, icon buttons, inputs and segmented controls on the phone stop being capsules; the frame, the tab bar and floating controls read `capsule`. Web and desktop values are unchanged.

## 0.27.0

### Minor Changes

- [#1045](https://github.com/vegastack/vegastack-design/pull/1045) [`17acb08`](https://github.com/vegastack/vegastack-design/commit/17acb0842e4b2ea3cf1e946a2b7201ccd967fe43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Corners: the shape says what the thing is (BRD-12, round 2), and one scrollbar everywhere (BRD-SCR). Tokens and states are pills (chips, badges, reactions, filter chips, quick-filter toggles); the app frame and anything floating are capsules — `GlobalBar` now carries `capsule-scope`, and its search is a capsule whose search and Ask fills sit 3px in on every side; actions and inputs in the page are rounded rectangles. `--corner-control` and `--corner-icon` move from 8px to 10px (the same corner as a row), `--corner-segment` from 6px to 8px, and the 24px compact tier (Button `xs`, `icon-xs`, inline cell editors) takes `rounded-segment`; touch keeps `segment` at 6px. Table rows (`row-fill`: Table, DataList, DataGrid) fill as a square band, edge to edge and hairline to hairline, instead of an inset rounded shape. New `shape="rect" | "pill"` on `Button`, `Input`, `InputGroup` (`pill` → `rounded-capsule capsule-scope`) and `ToggleGroup` (quick filters that read as chips), for one shape per row. The filter row is one chip tier: every facet, chip, + Filter and Clear is a 28px pill with 12px medium text (new `FILTER_ROW_ACTION` export from `add-filter-menu`); filter chips no longer follow the toolbar's 32px height. Scrolling: `base.css` gives every scroller one thin scrollbar (`--scrollbar-thumb`, `--scrollbar-thumb-hover`); `ScrollArea`'s bar is an overlay and it gains `viewportClassName`, `viewportRender` and `viewportProps`; `ShellColumn` scrolls in a `ScrollArea`; `shell-content` and RecordLayout's main are positioned, ending the task page's double scroll; `Board height="fill"` measures its page's real scroll area and `fillOffset` defaults to `0px`. design-lint gains `scroller-positioned`. New page [Foundations › Scrolling](/docs/foundations/scrolling); [Foundations › Radius](/docs/foundations/radius) leads with "Choosing a shape".

## 0.26.0

### Minor Changes

- [#1039](https://github.com/vegastack/vegastack-design/pull/1039) [`e491484`](https://github.com/vegastack/vegastack-design/commit/e491484ff88e4fa40831fc741b9013971dffb7ef) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Shell, Peek and Record Layout: the top bar ends in a hairline (`border-b`), so the record side panel's divider meets it instead of being cut across, and its controls sit 4px apart (an empty slot, or one holding only an empty portal target, now takes no room or gap) (8px either side of the ▥ divider; the phone's Help and avatar keep 8px), the same rhythm as `PeekActions` and the assistant's header. `RecordPanel` now paints the page's own ground (`bg-background`) behind its start-edge hairline, and its phone sheet the same ground (COL-26, revised). **Breaking:** the `--panel` token (`bg-panel`) is removed, with no alias: use `bg-background`.

## 0.25.0

### Minor Changes

- [#1038](https://github.com/vegastack/vegastack-design/pull/1038) [`1a7f046`](https://github.com/vegastack/vegastack-design/commit/1a7f046aa915cb7099e8db678a3bc6be32c9829b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Corners: capsule or rounded rectangle (BRD-12, amended). Controls in the page are now rounded rectangles: `--corner-control` and `--corner-icon` are 8px, so Button at every size, icon buttons, Input, Select, InputGroup, search fields, Toggle, ToggleGroup, TabsList and Menubar read as one family with rows and cards. Two new roles: `rounded-segment` (6px, a control inside a control — tab triggers, Menubar items, buttons inside a field, kept concentric with a 2px inset) and `rounded-capsule` (only what floats or stands alone — `ActionBar`, the sticky audio bar, block, image and PDF hover toolbars, floating editor and markdown toolbars, controls over video — and the buttons inside them, which are circles). A new `capsule-scope` utility re-points the control roles to the capsule for everything inside a floating bar, so composed buttons, tooltip and menu triggers become circles; the chat composer takes it too (24px card, controls 7px in: 24 − 7 = 17, round on 32px). A floating panel that wraps or holds a form stays a card. Calendar days, colour swatches, chip and combobox remove buttons, the split chip's icon segment, carousel and file-viewer arrows, scroll-to-latest and floating document buttons are circles or capsules; clear buttons inside fields are `rounded-segment`. `cn()` merges the new roles. design-lint gains `floating-capsule`: a `fixed`, `sticky` or shadowed `absolute` part can't wear `rounded-control` or `rounded-icon`. Foundations › Radius gains "Capsule or rounded rectangle". Concentric to the pixel, counted from the outer edge (border plus padding): bordered menus, Select and Combobox lists, the menubar and navigation menus go from `p-1.5` to `p-1.25` (16 − 1 − 5 = 10, the `item` row); the command palette's rows and search box are `rounded-item` at a 10px inset (20 − 10); the Dialog's close is a circle (24 − 9 = 15 on 28px). `@vegastack/design-tokens` exports `corners.json` (pointer and touch tables) and `corners.dart` (`DesignCorners`, for the Flutter app) from one source, `tokens/corner-platforms.json`. Foundations › Radius gains "The arithmetic" and "One source on every platform".

## 0.24.2

### Patch Changes

- [#1037](https://github.com/vegastack/vegastack-design/pull/1037) [`9059856`](https://github.com/vegastack/vegastack-design/commit/9059856f500c78f7138ed5b79fc632fd3c1cf55f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Shell: the rounded-card frame follows one rule in dark — the page is the extreme and each step out from the work moves one notch toward the middle (LAY-26). `--shell-card` (the page card and the docked assistant) moves from `oklch(0.185 0 0)` to `oklch(0.145 0 0)`, the value of `--background`; `--panel` (the record side panel) from `oklch(0.125 0 0)` to `oklch(0.165 0 0)`, the step of `--shell-column`; `--shell-canvas` (under the global bar and the rail) from `oklch(0.235 0 0)` to `oklch(0.205 0 0)`. Cards and menus stay at `oklch(0.205 0 0)`, lifted on the page. Light is unchanged.

## 0.24.1

### Patch Changes

- [#1036](https://github.com/vegastack/vegastack-design/pull/1036) [`3ca59b6`](https://github.com/vegastack/vegastack-design/commit/3ca59b6f8cd31fba83c4b1492812ba2ba38f5f8b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Shell: in dark the rounded-card frame's canvas is lighter than its page card (LAY-26). `--shell-canvas` moves from `oklch(0.145 0 0)` to `oklch(0.235 0 0)` (about `#1E1E1E`) under the global bar and the rail, one step above the card's `oklch(0.185 0 0)`; light is unchanged.

## 0.24.0

### Minor Changes

- [#1034](https://github.com/vegastack/vegastack-design/pull/1034) [`2ebda20`](https://github.com/vegastack/vegastack-design/commit/2ebda20c4260a9bfb4c1272f3450064f282bfeac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Shell: the rounded-card frame (LAY-26). From 40rem the global bar and the rail sit on the window's canvas and the column and the page share one rounded card, inset 8px from the window's end and bottom; new tokens `--shell-canvas`, `--shell-card`, `--shell-column`, `--shell-card-inset`, `--shell-card-radius` and `--shell-assistant-width`. `Shell` takes an `assistant`: an `AssistantCard` with `place="dock"` is a second card beside the page. `AssistantCard` gains `place` (`float`, `dock`, `popout`: a window the person drags by its header) and `AssistantCardHeader` offers the other places (`place`, `onPlaceChange`, `places`). The rail's two ends are new: `RailTop` and `RailTile` (the workspace's logo tile; `shape="avatar"` for the person's avatar under Settings). `GlobalBarSearch` gains `ask`, one search-or-ask box with an `Ask {name}` chip (⌘J); `GlobalBarHelp` is "? Help" with the brand-blue dot; `CommandSearch` gains `placement="bar"` and `CommandSearchInput` a `trailing` control. **Breaking:** `GlobalBarAsk` is removed, with no compatibility export: the box's Ask chip replaces it.

## 0.23.0

### Minor Changes

- [#1032](https://github.com/vegastack/vegastack-design/pull/1032) [`4a223a9`](https://github.com/vegastack/vegastack-design/commit/4a223a9be01b027bd0dea6c9081c469bd8178e38) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 A page title is 26/600 (TYP-21). `@vegastack/design-tokens` adds the one named type step, `--text-page-title` (26px, 32px leading, −0.04em), read as `text-page-title`; `PageHeader`'s title wears it with `font-semibold` in place of `text-2xl`. `cn` teaches tailwind-merge the name as a font size, so `cn("text-page-title", "text-foreground")` keeps both. Every other size stays stock.

## 0.22.1

### Patch Changes

- [#1031](https://github.com/vegastack/vegastack-design/pull/1031) [`8ab5d6a`](https://github.com/vegastack/vegastack-design/commit/8ab5d6a4b11b97277634ed94a89fbd8ae3ef9ca4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 The `--panel` token's description names the record width the side panel floats below (68rem).

## 0.22.0

### Minor Changes

- [#1030](https://github.com/vegastack/vegastack-design/pull/1030) [`46877c8`](https://github.com/vegastack/vegastack-design/commit/46877c803a7ef1578c58dbb2e8172cf9b8e81863) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Record Layout: one side panel of stacked sections replaces the strip of icons (record side panel R1–R5). `RecordPanelProvider`, `RecordPanel`, `RecordPanelSection`, `RecordPanelAction`, `RecordPanelList`, `RecordPanelItem`, `RecordPanelEmpty`, `RecordPanelToggle` (▥, ⌘.) and `RecordPanelTrigger` (the phone's Details button) are new. The panel is 320px, flush to the page's right edge, docked from 1088px (68rem) of record width and open as the person last left it, floating over the page below that, and a bottom sheet on a phone. `RecordLayout` now fills the shell page edge to edge and `RecordLayoutMain` pads and scrolls itself. **Breaking:** `RecordLayoutSide`, `RecordLayoutStrip`, `RecordLayoutStripItem`, `RecordLayoutStripSlot`, `RecordLayoutPanel` and the `RECORD_PANEL_*` width constants are removed, with no compatibility exports (the panel no longer resizes). `PropertyList` gains `variant="panel"` (a 92px key, 30px rows), `ShellTopBarPanel` holds ▥ after ⋯, and the new `--panel` token (`bg-panel`, COL-26) is the panel's surface.

## 0.21.0

### Minor Changes

- [#1019](https://github.com/vegastack/vegastack-design/pull/1019) [`058d416`](https://github.com/vegastack/vegastack-design/commit/058d4164dd16a69418af4358f95476c3784a4d5d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 Shell Panel and Panel Tabs are removed (layout v2, D11): `ShellPanel` and its parts (`ShellPanelHeader`, `ShellPanelTabs`, `ShellPanelTab`, `ShellPanelTabMenu`, `ShellPanelOverflow` with Recently closed, `ShellPanelClose`, `ShellPanelBody`, `ShellPanelView`, `ShellPanelSkeleton`, `ShellPanelEmpty`, `usePanelTabs`) and the `panel-tabs` lib (the tab reducer, preview tabs, the cap, auto-close, Recently closed, the saved tabs and the `?panel=` codec), with their docs page, previews and tests. A record opens in `Peek` from a list, or on its page, where `RecordLayout`'s side panel holds the reference material. Record Aside and Document Layout now point at the record page's side panel. `AssistantPill` is removed too (the global bar's Ask opens the card now), and `AssistantCardHeader` loses `onMoveToPanel` and `moveToPanelLabel` (there is no panel tab to move a chat into). The shell's own panel goes with them: `Shell` loses `panel`, `panelOpen`, `panelWidth` and `pageMin` (and `data-panel`, `data-page-min`, `data-panel-mode`, `data-panel-anim`), `ShellPanelToggle` and `requestShellPanelOpen` are removed, `useShellLayout()` reports `tier` and `column` only, `ShellStateScript` reads the `vs_shell_col` cookie alone, and `@/lib/shell-layout` drops `SHELL_PAGE_MIN`, `ShellPageMin`, `ShellPanelMode`, `clampPanelWidth`, the panel sizes and cookie, and the panel branch of `resolveShellLayout`; `parseShellCookie(value)` takes the column cookie's value only. The `--shell-panel-width` tokens (`-min`, `-max`) are deleted. `shell-01` opens a task in a `Peek`.

## 0.20.0

### Minor Changes

- [#1018](https://github.com/vegastack/vegastack-design/pull/1018) [`84f44f4`](https://github.com/vegastack/vegastack-design/commit/84f44f488e2b9b8a724ed5655664fca6c4940e74) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Layout v2's frame parts** (Regent Layout v2, D1, D2, D9): [`GlobalBar`](/docs/components/global-bar), the 44px bar across the top of every page (column toggle, back and forward, workspace · search with ⌘K · Ask with ⌘J, Help, account), which is also the desktop app's draggable title row and is hidden on phones; [`Rail`](/docs/components/rail), the module rail with a bottom group and `RailBadge`, a compact 14px count of 10px tabular numerals that bites only the icon's corner (TYP-18's one exception, operator 17-11-2026); and [`NavTree`](/docs/components/nav-tree), a column's navigation with titled sections, items level with their title, children one 12px step in and threaded to their parent like the Inbox's events, counts, a fold control at a parent's end, arrow keys and a 44px touch size. New token `--shell-globalbar-height` (2.75rem).

## 0.19.0

### Minor Changes

- [#1011](https://github.com/vegastack/vegastack-design/pull/1011) [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **A text field's rest, hover and focus borders are three even steps in both themes** (FOC-14). New token `input-focus` carries the focus border that `border-ring/50` drew; `input` at rest is firmer in light (1.44:1, was 1.26:1, so the unchecked Switch track and ButtonGroup separators darken with it) and `input-hover` sits between: rest 1.44, hover 2.10, focus 3.26:1 on the page in light and 1.47, 2.10, 3.29:1 in dark. Focus holds 3:1 on every neutral surface, and `contrast-check` now gates the three steps in order. Input, Textarea, InputGroup, Combobox, InputOTP, Questionnaire, TextEdit and the composers use `border-input-focus`.

- [#1011](https://github.com/vegastack/vegastack-design/pull/1011) [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **The shell panel opens in 120 ms** (`shell`). New token `duration-panel` (120ms, on `ease-enter`'s ease-out curve) times the panel sliding in and the page making room; it closes on `duration-quick-exit` with `ease-exit`. Reduced motion still drops both.

## 0.18.0

### Minor Changes

- [#997](https://github.com/vegastack/vegastack-design/pull/997) [`d0aa848`](https://github.com/vegastack/vegastack-design/commit/d0aa848581647c614c5ab3a85d2b5170d6a56496) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Shell tokens (LAY-22): the sizes of the new app shell's regions as `--shell-*` tokens, so the shell, its panel and its assistant read one source. `--shell-rail-width` 4rem, `--shell-column-width` 15rem (`-min` 12.5rem, `-max` 22.5rem), `--shell-topbar-height` 3rem, `--shell-panel-width` 26.25rem (`-min` 22.5rem, `-max` 45rem), `--shell-bottombar-height` 3.5rem, and the desktop app's title-row insets `--shell-titlebar-mac-inset` 4.875rem and `--shell-titlebar-win-inset` 8.625rem. Additive: nothing existing changes.

## 0.17.0

### Minor Changes

- [#995](https://github.com/vegastack/vegastack-design/pull/995) [`4470fba`](https://github.com/vegastack/vegastack-design/commit/4470fba36a3fe6bbba887eaec0aebe68df29c20b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Corners are a role, not a size (BRD-12). Eleven corner tokens (`--corner-*`, read as `rounded-control`, `rounded-icon`, `rounded-chip`, `rounded-inline`, `rounded-mark`, `rounded-item`, `rounded-block`, `rounded-card`, `rounded-bubble`, `rounded-overlay`, `rounded-tile`) replace the size ramp in every component. Single-line controls are pills at every size (Button, Input, Select, InputGroup, Toggle, ToggleGroup, segmented Tabs), icon-only buttons are circles, tokens inside text keep a 6px corner, rows with a fill are 10px inside 16px menus padded 6px, blocks in content 12px, cards, popovers, menus and toasts 16px, bubbles and the command palette 20px, dialogs, drawers and sheets 24px, square media 25%. Table rows take the new `row-fill` utility, so their hover, pressed, selected and focus fills are an inset 10px shape like a select option. The `@vegastack/design` prose recipe follows them too (images, code blocks and tables 12px, inline code 6px, highlights 4px), and so do emails and the docs site. `rounded-chat-card` and `--chat-card-radius` are removed (use `rounded-card`). `design-lint` gains `no-radius-ramp`, and `vegastack-design doctor` reports `rounded-chat-card` and off-role corners (`rounded-sm|md|lg|xl…`, `rounded-[…]`) in app code.

## 0.16.1

### Patch Changes

- [#994](https://github.com/vegastack/vegastack-design/pull/994) [`6620ac8`](https://github.com/vegastack/vegastack-design/commit/6620ac8ed81a17c612b70a61d1640f18e5124f2a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `TextSpinner`'s bolt keeps its text size (0.72em × 0.48em) inside containers that size their icons with `[&_svg:not([class*='size-'])]:size-*`: a Button such as Send, `LiveLine`'s trigger and a `ChatComposerNotice` lead. It had grown to 16px there, so a striking bolt looked bigger than the pulsing "Thinking" one. Pulse now steps .75 → .45 → .45 → .75 → 1 → 1 (was .65 → .3 …), so a waiting bolt reads as clearly as a striking one.

## 0.16.0

### Minor Changes

- [#993](https://github.com/vegastack/vegastack-design/pull/993) [`7e9f5a8`](https://github.com/vegastack/vegastack-design/commit/7e9f5a8b900718bc5d7248093625096466fba089) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ `TextSpinner` is now a dot-matrix bolt, the bolt of the VegaStack V in 13 dots, as tall as capital letters (`0.72em`) in a fixed `0.6em` slot, replacing the braille frames. `variant` is `"working" | "waiting"` (default `"working"`), replacing `"braille" | "dots"` with no alias. `working` is Strike: the bolt fills top to bottom, holds and clears. `waiting` is Pulse: the whole bolt fades through six slower frames. Under reduced motion it is a still bolt, not `…`. The design tokens replace `motion-frames` with `motion-strike` (per dot, reading `--vs-row`) and `motion-pulse`. Both keyframes end on the full bolt, so the global reduced-motion reset leaves it still with no override. `LiveLine` gains `waiting`, and `MessageParts` sets it while the turn is still Thinking or is paused on a person or a limit. A `ChatComposerNotice` with `tone="progress"` (Reconnecting, Stopping) now leads with the pulsing bolt. `text-spinner` joins design-lint's inline-SVG graphic allowlist (ICO-8, amended 2026-11-15).

## 0.15.3

### Patch Changes

- [#987](https://github.com/vegastack/vegastack-design/pull/987) [`32ada8b`](https://github.com/vegastack/vegastack-design/commit/32ada8b937a4ab722851e5e3b90094696cae6a88) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The viewport's `maximumScale: 1` is back in the install docs, the consume guide and INT-13's note in `base.css` (operator's ruling): it pairs with the 16px touch rule to stop iOS focus zoom while pinch-zoom keeps working on iOS. The 16px rule and its `contenteditable="plaintext-only"` coverage are unchanged.

## 0.15.2

### Patch Changes

- [#983](https://github.com/vegastack/vegastack-design/pull/983) [`6c5af56`](https://github.com/vegastack/vegastack-design/commit/6c5af56176ebba6229034c63108530a96b92e31d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 INT-13's 16px text-entry rule on touch pointers also covers `contenteditable="plaintext-only"`, so a plain-text editor can't bring back iOS focus zoom now that the viewport's scale stays uncapped. `@vegastack/design` ships beside it, so its `@vegastack/design-tokens` range names the tokens it is released with.

## 0.15.1

### Patch Changes

- [#982](https://github.com/vegastack/vegastack-design/pull/982) [`25dd2a3`](https://github.com/vegastack/vegastack-design/commit/25dd2a3bfe46571640836a48ed090afa15d1f1e9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 INT-13's 16px text-entry rule on touch pointers stops iOS focus zoom by itself, so the install docs and `base.css` no longer advise a viewport `maximumScale: 1`: keep the viewport's scale uncapped (no `maximumScale`, no `user-scalable=no`), since a cap blocks pinch-zoom where browsers honour it (WCAG 1.4.4). Apps that set it should remove it.

## 0.15.0

### Minor Changes

- [#979](https://github.com/vegastack/vegastack-design/pull/979) [`38bb7b0`](https://github.com/vegastack/vegastack-design/commit/38bb7b0bddf87c99a6ddc08b29d9ba6568042da3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Desktop glass, for the VegaStack desktop app's floating windows that sit on the operating system's own glass. `surface-glass` is an opaque `popover` fill everywhere, transparent only when the host sets `<html data-native-glass>`, and opaque again under Reduce Transparency and Increase Contrast (with a 1px `--glass-edge` border). Tokens: `--glass-ink`, `--glass-ink-muted`, `--glass-edge` and a reserved `--glass-dim`; `contrast-check` gates both inks at AA on `popover` and on a worst-case native backdrop. It is not a CSS blur and not a return of the retired frosted glass: `doctor` still flags `backdrop-blur-glass`. See Foundations › Desktop glass.

## 0.14.0

### Minor Changes

- [#971](https://github.com/vegastack/vegastack-design/pull/971) [`3927569`](https://github.com/vegastack/vegastack-design/commit/3927569659f85365781d4d746a3b09841213f42a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Agent chat foundations. `TextSpinner` is the one inline text loader: a braille spinner (⠋ ⠙ ⠹ …) or three dots, CSS only, a still `…` under reduced motion. `StatusGlyph` draws the six states with every check in the blue accent and never green. `ChatCard`, `ChatRow` and `ChatGroup` are the chat's one card surface, its line of work and a fold that opens and closes smoothly. `ChatChip` is a pill for background work, and `ChatMenu` is a dense menu with a blue ✓ and number shortcuts. Tokens: the chat motion set (`duration-instant`, `quick`, `quick-exit`, `state`, `state-exit`, `layout`, `stream-word`, `loader-frame`, `loader-dots`, `ease-enter`), the chat surface (`chat-card`, `chat-hairline`, `rounded-chat-card`) and the `motion-frames` utility. `CollapsibleContent` animates its height both ways; the caller's `className` now lands on an inner `collapsible-content-body`, so padding collapses with it. Dialog, AlertDialog, Sheet and Drawer backdrops are a quiet dim with no blur. Every green check in the registry is now the blue accent (task list, plan, request and approval cards, memory notes, uploads, toasts, `StatusIcon` done, `CopyButton`), and agent UI drops its status fills and red failure marks. `design-lint` gains `no-success-check`, `no-status-fill` and `chat-motion-tokens`; `vegastack-design doctor` fails on a check drawn in a success or green ink.

## 0.11.0

### Minor Changes

- [#880](https://github.com/vegastack/vegastack-design/pull/880) [`dd4697a`](https://github.com/vegastack/vegastack-design/commit/dd4697af3c24894cb755d25625c1049d17d38504) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 Text fields no longer draw a focus ring (FOC-16 amended; Regent operator, 2026-11-01). `Input`, `Textarea`, `InputGroup` and the `Combobox` chips field show focus as the `ring/50` border alone, and an invalid field keeps only its destructive border. The `field-halo` and `field-halo-destructive` utilities and the `--input-halo` token are removed; re-pull those components and drop any direct use.

## 0.10.0

### Minor Changes

- [#878](https://github.com/vegastack/vegastack-design/pull/878) [`99ea692`](https://github.com/vegastack/vegastack-design/commit/99ea6922891dd3b5c85f65eb34256390031209ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 One interaction state formula (COL-24, INT-4, FOC-15, FOC-16, OVL-24, LAY-20; operator, Regent, 2026-10-31). Hover, press, selected/current, open and highlighted fills are translucent foreground layers — new tokens `--state-hover` (5% / 4%), `--state-selected` (8% / 7%), `--state-pressed` (10% / 9%) and `--state-tile` (6% / 7%), applied through the new `state-layer` utility (plus `layer-selected`, `layer-hover`, `layer-focus`) — so the step reads the same on page, card, popover, sidebar and muted in both themes (dark hover drops from +0.124 to +0.04 lightness on the page). Every component's opaque `hover:bg-muted`/`bg-accent`/`bg-sidebar-accent` recipe is replaced, every clickable surface gets a pressed step, selected never equals hover, and inner tiles (Inbox, RecentStrip) use `bg-state-tile` and never turn dark on hover. Keyboard focus is a soft info-hue tint (`--state-focus`, no ring). Text entry shows a darker border on hover, a `ring/50` border with a soft `field-halo` on focus, and a faint `readonly` fill when read-only. Tooltips sit on the Popover surface with no arrow, and Kbd keeps one recipe inside them. `ItemGroup variant="flush"` and the Inbox list inset their rows 8px from the container edge. Light `muted-foreground` darkens to 0.50 so secondary text holds AA on a selected or pressed row. A new `design-lint` rule, `opaque-state-fill`, keeps the old recipes out.

## 0.8.38

### Patch Changes

- [#792](https://github.com/vegastack/vegastack-design/pull/792) [`774e258`](https://github.com/vegastack/vegastack-design/commit/774e258d4d7103372cc6aca36d4c45ec9e6acaac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AppShellProgress**: a 2px indeterminate bar along the top of `AppShellContent`, shown at once while a page loads. **`motion-reveal`** (design-tokens utility): a loading placeholder that waits `--reveal-delay` (150ms) before it fades in — a fast load never flashes a skeleton, and with `AppShellProgress` a slow one is never a blank page.

## 0.8.35

### Patch Changes

- [#770](https://github.com/vegastack/vegastack-design/pull/770) [`c7a1a33`](https://github.com/vegastack/vegastack-design/commit/c7a1a33d93c13a7716390abb91867aaf6b79bfae) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Layout tiers**: one width vocabulary for every surface — `phone` below 40rem, `tablet` 40–64rem, `laptop` 64–90rem, `wide` from 90rem — as Tailwind container sizes and breakpoints (`@max-tablet/app-shell-content:`, `max-tablet:`) in `utilities.css` and as `LAYOUT_TIERS`, `layoutTierOf`, `layoutTierQuery`, `RAIL_COLLAPSED_QUERY` and `pageGutterOf` in `page-layout`. **AppShell**: the page gutter steps to 48px from 1920px; `AppShellSection measure="default"` holds a list at a default page's content width, centred, inside a `full` frame (width follows the content, not the route); `AppShellHeaderActions` moves a page's top-bar actions into one ⋮ menu by the bar's own width and drops labels to icons below 40rem; an open sidebar folds to its rail when the window narrows into the tablet span and reopens on the way out (`collapseRail`). **DocumentLayout**: the text stays centred when the comment margin shows (the start track mirrors the margin while there is room) its tiers start at the layout tiers (L from 64rem), and `measure="wide"` stops at 75rem (1200px). **Sidebar**: `SidebarStateScript` starts an icon rail collapsed on a tablet by default (LAY-13 amended; `collapsedWhen={null}` opts out), and a collapsed icon rail keeps a menu count in sight at the icon's corner — a pill up to two characters, a dot beyond (A11Y-17 widened). **Sheet**: below the tablet tier a side sheet drops its side border and pads the safe areas (OVL-22).

## 0.8.17

### Patch Changes

- [#710](https://github.com/vegastack/vegastack-design/pull/710) [`454506c`](https://github.com/vegastack/vegastack-design/commit/454506c7e5ddcaa5efc2583dd41acc72cb362f88) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Type ramp**: the copy tier (`text-xs`, `text-sm`, `text-base`) declares its letter-spacing as 0, so copy-size text inside heading type — a character count under a title, a badge or a meta line in a heading — no longer inherits the heading's negative tracking. Outside heading type nothing changes (body text was already 0); across every preview fixture, no other element's tracking moves.

## 0.8.12

### Patch Changes

- [#640](https://github.com/vegastack/vegastack-design/pull/640) [`8ab9e76`](https://github.com/vegastack/vegastack-design/commit/8ab9e76c2015621da45e720cc88094126690414f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DocumentLayout** (new): a page read as a document — `DocumentLayoutHeader`, `DocumentLayoutBody` at a 47ch reading measure (about 67 characters a line), `DocumentLayoutFoot`, a `DocumentLayoutContents` rail or list and a `DocumentLayoutMargin` for comments — on one grid with four tiers by its own width (36 · 52 · 64rem), `measure="wide"` up to 60rem, `DocumentLayoutSkeleton` on the same grid and line pitch, and `useDocumentLayoutTier` reading the tier from the CSS; it prints as one column on a named page with paper margins. **MarkdownView** gains a read mode that needs no editor: `annotations` (comment highlights resolved from their quote, with `activeAnnotationId`, `onAnnotationClick`, `annotationCounts` and `onAnnotationsLayout`), `onOutlineChange`, `headingAnchors` (slug and block id) with `headingLinkHref` copy links, per-reader `toggleState`, and `findQuery` (CSS Custom Highlight API, a match bar, `onFindClose`); a table wider than the text fades at its scrolling edge and is a named, focusable region while it scrolls (the editor's tables fade too). **BreadcrumbTrail**: `compact` / `compact="auto"` — `‹` and the parent's name, a menu of the whole path. **ShareDialog**: `publishExposure`, `onPublishRequest` and a "Who can see this" `audience` section. **Button**: a 44×44 hit area on a coarse pointer at every size, nothing moving (A11Y-24). **Sheet**: a bottom sheet clears the home indicator (LAY-10). **Tokens**: printing from dark mode prints the light palette.
  [docs](https://design.vegastack.com/docs/components/document-layout)

## 0.8.3

### Patch Changes

- [#590](https://github.com/vegastack/vegastack-design/pull/590) [`c0140d4`](https://github.com/vegastack/vegastack-design/commit/c0140d41356de3ede973800c33ea43ea64ed1bd3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Add the `gradient-spark` utility (a subtle purple to blue gradient from the theme-aware tag hues) and `stop-spark-from` / `stop-spark-to` for SVG gradient stops, so a stroked icon such as What's new can carry the same gradient in light and dark.

## 0.8.0

### Minor Changes

- [#558](https://github.com/vegastack/vegastack-design/pull/558) [`5760011`](https://github.com/vegastack/vegastack-design/commit/576001152d077cf1351b5e018e592469b1f6a829) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Motion and interaction primitives: `motion-stagger` utility (staggered reveal for content replacing a skeleton), `useViewTransition`/`startViewTransition` (View Transitions with reduced-motion and unsupported fallbacks), `useOptimisticAction` (apply now, Undo toast, commit after the window), `LevelMeter` (live recording input level), `EmptyIllustration` (shared monochrome empty-state set), `EditableCell` `date` editor, and `DataList` `density` with the new `DensityToggle`.

## 0.7.80

### Patch Changes

- [#464](https://github.com/vegastack/vegastack-design/pull/464) [`ffdee11`](https://github.com/vegastack/vegastack-design/commit/ffdee11635c30cec1b1cd911f103a3cd2fedb165) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments and editor polish. `CommentComposer` and the reply box are one line and 32px tall at rest, with a paperclip attach button (shown when `onImageUpload`/`onFileUpload` is set; picked files go through the editor's own upload flow) and Send inline on the bottom line as the text grows; `replyingTo`/`onCancelReply` show a "Replying to" line (× or Escape cancels and keeps the text) and the "Write a reply…" placeholder. `CommentList` with no comments shows a muted "No comments yet" line with the composer under it (no Empty illustration or "Add a comment" step). Replies are flush rows inside their comment's card (no `ms-9` indent), avatars are 28px, long names truncate, and composer buttons get 40px touch targets. Mention chips are inline-flex on the info tint (`bg-info/10`, `text-info-text`, hover `bg-info/15`; restricted stays muted) with a centred icon, and a person chip shows a 16px avatar via the new `mentionImage` prop on `MarkdownView` and `TextEdit`. `TextEditHandle` gains `uploadFiles` and `pickFiles`. The block drag handle is a 16px grip inset from the frame edge, and the drop line (the shared `dropIndicatorClasses`, SortableList included) is info blue and inset. Paste parses Markdown from the plain-text flavour when the HTML only wraps code (VS Code, a lone `pre`), turns a single fenced block into a code block, and Mod-Shift-V pastes plain text. `CodeBlock` and the editor's code block are Notion-style: no border or header bar, `bg-muted/60`, 13px mono, the language (a searchable picker while editing) and Copy on hover, lowlight syntax highlighting with alias normalisation, Tab/Shift-Tab indent and any-language fence input rules. `utilities.css` adds token-mapped `.hljs-*` colours for both themes. `AutoSaveIndicator`'s saved check is muted ink instead of green, and errors show in warning ink.

## 0.7.79

### Patch Changes

- [#461](https://github.com/vegastack/vegastack-design/pull/461) [`c01c929`](https://github.com/vegastack/vegastack-design/commit/c01c929c434cbbfd21147ab70e10331e30455eda) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 `base.css`: the no-iOS-focus-zoom rule now names its own register row, INT-13 (MK 2026-09-26), instead of INT-9 (the grab-cursor decision), and the file's header list includes it. Comment only; no CSS change.

## 0.7.78

### Patch Changes

- [#459](https://github.com/vegastack/vegastack-design/pull/459) [`8825076`](https://github.com/vegastack/vegastack-design/commit/88250760f1a935f954ed48f1193cc19281d2ceac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `base.css` stops the page bouncing under a mouse or trackpad (INT-12): on `pointer: fine`, `html, body` get `overscroll-behavior-y: none`, so the page no longer rubber-bands at its top and bottom edges and an inner scroller at its end no longer chains into the page. Vertical only, so a trackpad two-finger swipe still goes back/forward; touch devices keep pull-to-refresh and the native bounce.

## 0.7.56

### Patch Changes

- [#400](https://github.com/vegastack/vegastack-design/pull/400) [`f667c77`](https://github.com/vegastack/vegastack-design/commit/f667c77fb0c55695ce722c04d980235a6a3b70b3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 New theme-invariant `--scrim` / `--scrim-foreground` token pair (black and white in both themes, with `bg-scrim` / `text-scrim-foreground` utilities) for the wash a photo wears under a control. The `tile-overlay` recipe — `Attachment` tile corner actions, `SortableList`'s grid handle and actions, and `AvatarPicker`'s photo overlay — now paints `bg-scrim/40 text-scrim-foreground` (`/60` on hover and open) instead of raw `bg-black/40 text-white`, so it follows the tokens-only rule and a theme can retune every tile overlay in one place. The rendered result is unchanged.

## 0.7.49

### Patch Changes

- [#363](https://github.com/vegastack/vegastack-design/pull/363) [`a0e3482`](https://github.com/vegastack/vegastack-design/commit/a0e348293ccc88d4cf47e936449fa455ec7d4992) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Text fields show focus as a subtle darker border that eases in (150ms), with no grey fill and no darker rectangle inside input groups. `base.css` again leaves text inputs and textareas out of the background tint and drops the field-group tint that stacked a square inner rectangle over the group. `Input`, `Textarea`, `InputGroup` (and so `NumberField`, `ChipInput`, `Combobox`, `Command`, `SearchInput`, `PasswordInput`, `AutoSaveInput` and the popup search rows), `ComboboxChips`, `PanelSearch`, the `Questionnaire` answer field and the `InputOTP` active slot take `border-ring/40`. An invalid field keeps its destructive border while focused. Buttons, rows, tabs, menu items and chips keep the tint. `TextEdit` gains `variant="document" | "boxed"` and `children`. `document` (the default) stays caret-only. `boxed` draws a bordered box whose border darkens on focus, and the comment composer now uses it. The ghost `Input` has no focus fill. `design-lint`'s `no-focus-border` allows the text-entry border only in those components, and the geometry sweep checks the new contract.

## 0.7.46

### Patch Changes

- [#335](https://github.com/vegastack/vegastack-design/pull/335) [`5674880`](https://github.com/vegastack/vegastack-design/commit/5674880da439732cf937680ae6341e761613d378) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A border never changes colour on focus or while active (FOC-14). Every control keeps its resting `border-border`/`border-input` in every state, and the focus cue is `base.css`'s background tint everywhere — text entry included. A bordered field group (`InputGroup`, `NumberField`, `ChipInput`, `ComboboxChips`, `PanelSearch`, now all `data-field-group`) wears the tint on the group; `TextEdit` stays caret-only, and the comment composer box no longer re-borders when active. `Input`, `Textarea`, `NativeSelect`, `Select`, `Combobox`, `InputOTP` (the active slot takes the tint), `Questionnaire`, `DatePicker` and `SearchableSelect` ghost triggers, and `MediaPlayerControls`' seek thumb lose their focus border; the ghost `Select` no longer re-borders while open. The invalid state keeps its destructive border in every state, focused or not (the `not-focus:` guards are gone from `Button`, `Badge`, `Toggle`, `Checkbox`, `RadioGroup`, `Switch` and the fields). `design-lint` gains `no-focus-border`, and the geometry focus sweep fails any control whose border colour moves on focus.

## 0.7.45

### Patch Changes

- [#336](https://github.com/vegastack/vegastack-design/pull/336) [`1100891`](https://github.com/vegastack/vegastack-design/commit/11008911198cffda80bcd7da0bed7aaf87a3b2ec) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Programmatic focus targets (`tabindex="-1"`) no longer paint the `:focus-visible` background tint. Before this, clicking the empty part of AppShell's `<main>` and then pressing any key (Shift or ⌘ alone) tinted the whole page grey. Combobox chips keep the cue.

## 0.7.43

### Patch Changes

- [#325](https://github.com/vegastack/vegastack-design/pull/325) [`3c3b145`](https://github.com/vegastack/vegastack-design/commit/3c3b1458b1bad6062d15fb2b3dc578c1d271fb05) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Every empty list, grid, table and board lane renders the design-system `Empty` with an icon: an Inbox icon and "Nothing here" by default. Change the copy with the new `empty` prop (`{ icon, title, description, action }`) on DataList, on a DataList section and on a Board column; `emptyState` still replaces it outright, and the new `DataListEmptyState` is the same state outside a DataList. `NoResultsEmpty` takes an `icon`. Board lanes keep their `columnWidth` however many lanes are collapsed, instead of stretching into the space a collapsed lane frees. `base.css` renders text-entry controls at 16px or more on touch pointers so iOS Safari never zooms into a focused field; the install docs and consume guide add the viewport's `maximumScale: 1`.

## 0.7.33

### Patch Changes

- [#296](https://github.com/vegastack/vegastack-design/pull/296) [`7d9d485`](https://github.com/vegastack/vegastack-design/commit/7d9d4855470cb4a36c213ea9bdca6429d52404bd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 No focus rings anywhere, Tabs included (FOC-13): tab triggers and panels take the same background tint as everything else, and clicking a tab shows nothing. Every clear and dismiss × (FilterBar facet and date clear, Chip remove, SearchableSelect, Combobox and DatePicker clear, Dialog and Sheet close) opts out of Button's press nudge and centres with inset and auto margins, so it never jumps when pressed. Transcript: the search field is capped at `max-w-sm`, the speaker name in each turn is an inline `EditableCell` when `onSpeakerRename` is set (a rename applies to every turn with that speaker), and `TranscriptSpeakers` is deprecated. Empty's icon tile is 40px with a 20px icon (32px / 16px at `size="sm"`), and the tile sizes any icon passed in.

## 0.7.18

### Patch Changes

- [#255](https://github.com/vegastack/vegastack-design/pull/255) [`283057d`](https://github.com/vegastack/vegastack-design/commit/283057db0d97a549f5194a46054e6b4830b89f61) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 List toolbars, tables and focus: FilterBar puts search (~320px) left and a Filters (n) toggle, scope Tabs and the view switch right, with compact rounded-md filter chips (tinted when set, a fixed 24px ×, "Status: 2") on a toggled row 12px below that scrolls sideways on a phone (the bottom sheet is gone); new DateRangeFilter with presets; SearchableSelect ticks async options and gains a person option (name plus muted email, both searched); DataList adds sortable columns with an indicator, `compare`/`sortFirst`/`sortMode`, a standard `rowActions` ⋯ column (32px, always last), un-underlined row links, and `noResults`; Empty always renders an icon; TabsList gains `size="sm"`; buttons inside a status Alert hover in the family's own tint; Dialog and Sheet open onto the first field, never the ×; and no focus rings anywhere except Tabs — keyboard focus is a subtle background tint (a border tint on text entry).

## 0.7.1

### Patch Changes

- [#181](https://github.com/vegastack/vegastack-design/pull/181) [`72741b7`](https://github.com/vegastack/vegastack-design/commit/72741b760a741ab3c782ba78ee25e1b44b996a66) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The reduced-motion comment in `base.css` now states the `!important` rule precisely: the reset is the only hand-written `!important` in the token CSS, and Tailwind's `!` modifier in component class strings is a separate, counted allowance in `design-lint`.

  No token value, selector or rule changed — this is a documentation correction inside the shipped stylesheet.

## 0.7.0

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

## 0.5.0

### Minor Changes

- [#151](https://github.com/vegastack/vegastack-design/pull/151) [`72ae827`](https://github.com/vegastack/vegastack-design/commit/72ae827666bc9b03cd6d197e27cd3e0ec9ee0044) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **The shadcn `base-nova` reset — the token contract is shadcn `base-nova`'s `neutral` base plus our recorded additions, and every deleted family is gone with no alias.**

  94 resolved tokens per theme, down from 185. **Deleted:** the surface ladder
  (`--surface-1/2/3`), the 19-entry `--alpha-*` ladder, the `--opacity-*` ladder,
  `--size-*`, `--icon-*`, `--panel-width-*`, `--layout-*`, `--z-*`, `--shadow-overlay`, `--radius-xs`,
  `--radius-sharp`, `--overlay`, `--muted-foreground-faint`, `--font-family-pixel`, the whole role and
  display type scale (`text-h1`…`text-h4`, `text-label*`, `text-code*`, `text-mono-label`,
  `text-display-*`), and every `-subtle`/`-hover`/`-active` step on the four STATUS families (the ten
  `--tag-*` trios keep theirs). Each is now a plain Tailwind
  utility. **Kept and ours:** the four status families in upstream's own `destructive` shape — each with
  a `-foreground` ink for the solid fill and a `-text` ink for the page and the family's own tint — the
  8-hue chart palette plus `--chart-single`, the 10-hue tag palette, the brand pair, the media trio, the
  Geist families, and the `--duration-*`/`--motion-ease-*` pairs behind the `motion-*` utilities.

  **Who this affects:** every consumer, including ones that never touched a component. A deleted token
  compiles to nothing rather than failing, so a page keeps rendering and quietly looks wrong. The
  searches that find every holdover, and the write-instead table for each family, are
  the migration guide §§ 3–5 and § 11.

## 0.4.0

### Minor Changes

- [#62](https://github.com/vegastack/vegastack-design/pull/62) [`42aa455`](https://github.com/vegastack/vegastack-design/commit/42aa455b00d1a50bb919ecfb7112a1e4f8c5d244) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`--duration-indeterminate` (1200ms) and the `motion-indeterminate` utility** — the one
  sanctioned looping animation, the sweeping segment of an indeterminate `Progress`. Its keyframes open
  and close on the same resting frame, so the global `prefers-reduced-motion` reset leaves a static 35%
  segment rather than a bar that reads as complete.
  [docs](https://design.vegastack.com/docs/foundations/motion)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **The `prefers-reduced-motion: reduce` reset zeroes delays too.** It gains
  `animation-delay: 0s !important` and `transition-delay: 0s !important`. Zeroing duration alone left a
  staggered entrance sequencing over its real-time delay window, which is motion; with the delay zeroed
  the whole sequence lands at once, and no component needs a `motion-reduce:` restatement of its own.
  [docs](https://design.vegastack.com/docs/foundations/motion)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`border` and `input` are translucent.** `border` is derived as `foreground` at
  `--alpha-border` (8% light / 14% dark) so one hairline reads on the page, on a card, inside a well
  and on a dark band. Anything that assumed an opaque border value should read the variable instead.
  [docs](https://design.vegastack.com/docs/foundations/colors)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Light cards are page-coloured.** `card` was `oklch(0.985)` against a `0.994` page — a
  grey slab no reference system draws. It is now the page colour, separated by the hairline alone; dark
  keeps its one-step lift. `popover` is `card` in both themes.
  [docs](https://design.vegastack.com/docs/foundations/colors)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Text-entry focus under forced colours** — Input, Textarea, NumberField, OTPInput and
  TextEdit signal focus with a border tint and `outline-none`. Windows High Contrast replaces
  `border-color` outright, so a focused field showed no indicator at all. The token layer now paints a
  real `2px` outline under `forced-colors: active`, once, for every text-entry control.
  [docs](https://design.vegastack.com/docs/foundations/colors)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **A layout scale, and `--chart-single`.** `--layout-header-height`,
  `--sidebar-width-mobile`, `--layout-overlay-max-height` and `--panel-width-sm|md|lg` give the shell
  and the overlay family named dimensions instead of per-component literals, and `--chart-single` names
  the one-series chart colour.
  [docs](https://design.vegastack.com/docs/foundations/colors)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Media chrome no longer inverts in dark** — the video scrim and its controls were built
  from `primary`, which flips with the theme, so in dark the scrim rendered near-white with near-black
  icons. New theme-invariant `--media-scrim`, `--media-scrim-strong` and `--media-foreground` tokens
  keep overlay chrome dark-scrim + light-ink in both themes.
  [docs](https://design.vegastack.com/docs/foundations/colors)

- [#55](https://github.com/vegastack/vegastack-design/pull/55) [`9c33dfa`](https://github.com/vegastack/vegastack-design/commit/9c33dfaf6fa8c38dc2e1e009620ecb06d86dc4ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Surface tokens are now one ladder.** `surface-1` / `surface-2` / `surface-3` — the
  rest-fill/well, hover and pressed/selected rungs — arrive with the theme-invariant alpha twins
  `--alpha-hover` (7%) and `--alpha-pressed` (10%). `secondary`, `muted` and `accent` were a single
  OKLCH value under three names, so no hover or pressed state could be seen on a card. They are now
  **aliases** of ladder rungs and have no independent values: `secondary` = `muted` = `surface-1`,
  `accent` = `sidebar-accent` = `surface-2`, `sidebar` = `card`, `sidebar-border` = `border`,
  `sidebar-ring` = `ring`. Existing `bg-muted` / `bg-accent` / `bg-sidebar-*` utilities keep compiling
  and keep their rest appearance; only `accent` moves (one rung darker, because it is the hover rung).
  Name the rung in new code.
  [docs](https://design.vegastack.com/docs/foundations/colors)

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **`track` is removed.** The slider rail, progress track, skeleton and every well are
  `surface-1`; the switch off-track is `surface-3`, the pressed rung. Three alpha roles are removed
  with it, because the ladder is now the one hover mechanism and nothing references them:
  `--alpha-fill-hover` (the secondary button's `/80` opacity dim), `--alpha-input-hover` (the dark-only
  input hover wash) and `--alpha-surface-subtle` (the outline button's hover tint, now `--alpha-hover`
  in the family's own hue).
  [docs](https://design.vegastack.com/docs/foundations/colors)

- [#60](https://github.com/vegastack/vegastack-design/pull/60) [`8ce8de4`](https://github.com/vegastack/vegastack-design/commit/8ce8de4d8b45936c44023e6d3cd39e7494db48cd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Button `finish` and the `--shadow-lit` token.** The "lit" action finish is retired, so
  flat-by-default now has no exception at all and the system has exactly **one** shadow role,
  `shadow-overlay`.
  [docs](https://design.vegastack.com/docs/foundations/elevation)

- [#67](https://github.com/vegastack/vegastack-design/pull/67) [`9fbeb65`](https://github.com/vegastack/vegastack-design/commit/9fbeb655379d401a1479212671073bafc7978f64) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Text-entry focus under forced colours, on a field with addons, where the outline was being
  clipped.** A bordered field group — Input's prefix/suffix wrapper, NumberField's stepper group,
  ChipInput, the Combobox input-group — clips with `overflow-hidden` so its addons follow the rounded
  corner, and the inner input's outline is offset outward into that clip. It was drawn and then cut,
  so an addon field still had no visible focus under the forced palette. The group carries the outline
  now (via a bare `data-field-group` attribute that `base.css` hooks) and the control inside stands
  down, so the two never double-ring.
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

### Patch Changes

- [#59](https://github.com/vegastack/vegastack-design/pull/59) [`065315d`](https://github.com/vegastack/vegastack-design/commit/065315d56e23fd33614f6c9e9a9965f166c063e1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Text on the soft media scrim is gated at AA** — `media-foreground` on `media-scrim` was
  checked only against the 3:1 non-text floor while the token contract permitted labels on it, so the
  contract was wider than its enforcement. The pair is now gated at 4.5:1; it measures 5.22:1 over the
  white worst case, so nothing moves today and a future scrim retune that thins it under AA fails the
  build instead of silently demoting its labels. The `media-scrim`, `media-scrim-strong` and
  `media-foreground` descriptions state where text is allowed and which floor enforces it. No token
  value changes.
  [docs](https://design.vegastack.com/docs/foundations/colors)

- [#64](https://github.com/vegastack/vegastack-design/pull/64) [`2a3fc24`](https://github.com/vegastack/vegastack-design/commit/2a3fc24196b2a94171bce34478cd18a792bdc550) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **`@vegastack/design-tokens`** — adds the `motion-dock-in` / `motion-dock-out` utilities — the docked-control enter/exit pair for a
  control that stays mounted at a viewport edge and flips `data-active` (a bottom action bar, a
  floating scroll-to-edge button). 150ms in on `ease-emphasized`, 100ms out on `ease-exit`, translate
  and fade, **no scale**: an exit is never slower than its enter.

  The pair owns the timing, the fade and the parked `pointer-events: none`; the travel distance stays
  at the call site as ordinary `translate-*` utilities, because it is per-dock geometry and a
  `translate` declaration inside the utility would clobber a horizontally-centred bar's composed
  transform.

## 0.2.0

### Minor Changes

- [#2](https://github.com/vegastack/vegastack-design/pull/2) [`ae0d024`](https://github.com/vegastack/vegastack-design/commit/ae0d02428b5adb63f5584e2d988d006d1b7c736f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Publish the unified VegaStack design doctrine as generated DTCG-backed `design.md` data, add the
  named strong-type and effect roles, keep dark and marketing themes in exact parity, and normalize
  animated icons to React 19 ref props with intrinsic reduced-motion behavior.

  Add the `@vegastack/design/theme-scope` subpath for the `@internal` portal theme-scope plumbing.
  It is a client module (module-scope `React.createContext`), so it is deliberately NOT re-exported
  from the root entry — the root stays importable from a React Server Component, which is what every
  server-safe component relies on when it imports `cn`.

## 0.1.0 — first release (2026-07-18)

The DTCG → Style Dictionary token layer (OKLCH, light + dark):

- Warm-neutral palette; neutral primary; brand = phosphor accent (`--brand`), info = blue.
- Two-layer type scale (product + doc ladders) with a display tier (32/40/56/72, weight 400).
- 24 alpha/opacity role tokens; two z bands; control/icon/radius/sidebar size scales.
- Motion: duration + ease tokens (incl. a `linear()` spring), `motion-pop-in`/`motion-enter-up`/`motion-shake`
  mount utilities, `scroll-fade-*` affordances; reduced-motion resets baked in (incl. `::view-transition-*`).
- The `.vs-marketing` scope: dark brand ground, Newsreader serif + Geist Pixel font tokens, `text-mono-label` voice.
