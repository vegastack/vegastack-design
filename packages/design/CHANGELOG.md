# @vegastack/design

## 0.65.0

### Patch Changes

- [#1393](https://github.com/vegastack/vegastack-design/pull/1393) [`bea400d`](https://github.com/vegastack/vegastack-design/commit/bea400d394b6511a464ab5c3048b727fec596d5c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 SignedOutFrame and SignedOutLine: the app's own ground, a clean hairline and a smooth light

  - The page is the app's own ground in both themes: the faint aurora under the dark page is gone, so dark reads near-black, not navy.
  - The stroke under the line is a thin hairline with no glow. `motion-glow-breathe` is removed.
  - `motion-light-pass` is a soft band whose edges fade along an ease, sized to the words (`--light-span`, which `SignedOutLine` measures) and off them at both ends of its pass, so it never jumps as it loops. It glides across in `light-pass`, now 3.4s of the 9s period, easing in and out. Reduced motion shows the words plain.

- Updated dependencies [[`bea400d`](https://github.com/vegastack/vegastack-design/commit/bea400d394b6511a464ab5c3048b727fec596d5c)]:
  - @vegastack/design-tokens@0.65.0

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

- Updated dependencies [[`6047829`](https://github.com/vegastack/vegastack-design/commit/6047829617f31f5a1730f6fcbf74dfcee21bde01)]:
  - @vegastack/design-tokens@0.64.1

## 0.64.0

### Minor Changes

- [#1374](https://github.com/vegastack/vegastack-design/pull/1374) [`dcaf25f`](https://github.com/vegastack/vegastack-design/commit/dcaf25f13821e9749f2288afd0799ad4f7c46090) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Signed Out Frame: one large serif line, a passing light and a stroke

  - `SignedOutFrame` takes `line`, a `SignedOutLine`: one sentence in the display serif saying what the page is for, beside the form on a wide screen and above it on a phone. Every 9 seconds a band of light in the three hero colours passes through its words in 2.6 seconds; one thin stroke of the same colours sits under it, its glow breathing on the same beat. The light rests while the tab is hidden and under reduced motion; a new line fades in as the one before fades out.
  - `SignedOutLine` `status`: the moment after sign-in. The line greets, the stroke runs across, and the status ("Opening your workspace.") stands under it with a thin line that fills. The greeting carries no light.
  - With `line`, dark mode lays the page on a very faint aurora. The fields stay solid, an empty field's edge reads at 3:1 on the page in both themes, a focused field takes the soft focus tint, and a refused field keeps its red edge without it. Fields and the form's action are 40px beside the line, 50 and 52 under it. Such a page gives back the scrollbar's gutter, so the aurora reaches the window's edge.
  - `moment` and `SignedOutMoment` (a drawing on a ground beside the panel) are deprecated and go once no page uses them.
  - One Time Code Input: six boxes standing apart, three and three with a wider gap between, digits at 24px, across the field's width; a refused code gives them a small shake (none under reduced motion).
  - Tokens: `text-display-statement` (84/82 serif on web, 38/39 on the phone), `light-pass-period` (9s) and `light-pass` (2.6s), and the `motion-light-pass`, `motion-glow-breathe`, `motion-fill`, `motion-fade-out` and `signed-out-fields` utilities.

### Patch Changes

- Updated dependencies [[`dcaf25f`](https://github.com/vegastack/vegastack-design/commit/dcaf25f13821e9749f2288afd0799ad4f7c46090)]:
  - @vegastack/design-tokens@0.64.0

## 0.63.0

### Patch Changes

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

- Updated dependencies [[`4192b18`](https://github.com/vegastack/vegastack-design/commit/4192b18b4bf0f0bbbcebf0795cc8aaad4227d788)]:
  - @vegastack/design-tokens@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies [[`0441a3f`](https://github.com/vegastack/vegastack-design/commit/0441a3f1fb0b02bdfb9b584ef2954285b63ff022)]:
  - @vegastack/design-tokens@0.62.1

## 0.62.0

### Minor Changes

- [#1355](https://github.com/vegastack/vegastack-design/pull/1355) [`b47dee1`](https://github.com/vegastack/vegastack-design/commit/b47dee1c62c75cadfa85eca61e560a59df23504b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Illustrations move now and then

  - Every sketch has one small movement of one object: the plane over the inbox bobs, a flag lifts, steam rises, the last tick is made. It plays a moment after the drawing appears and twice more about ten seconds apart, then the drawing rests; reduced motion keeps it at rest. Check-in and thread drawings stand still.
  - `Illustration` takes `still` to keep a sketch at rest where several share a view; `IllustrationPicker`'s tiles are still.
  - The moving shapes are marked `data-move` in the sources and their keys stand in `registry/illustrations/motion.json`. The phone gets the same numbers as `IllustrationName.motion` in `illustrations.g.dart`, with `rest` and `move` assets per layer beside the whole drawing.
  - The illustrations skill: drawings move now and then (the rule "still by default" is gone), and how to give a new sketch its movement.

## 0.61.1

### Patch Changes

- Updated dependencies [[`504cb79`](https://github.com/vegastack/vegastack-design/commit/504cb79404a0ec7789fe3068c7f64eee16be5104)]:
  - @vegastack/design-tokens@0.61.1

## 0.61.0

### Minor Changes

- [#1348](https://github.com/vegastack/vegastack-design/pull/1348) [`8fe7229`](https://github.com/vegastack/vegastack-design/commit/8fe7229745cbafa219b170a9c048c595441a023e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Nothing typed is lost, and an AI edit of the words you select.** What you already use keeps working; new props are optional.

  - `TextEdit`'s text from the server can't be typed into before the editor is live. A press made then carries over, with the caret where it landed.
  - `CommentBox layout="edit"`: Escape leaves the edit and keeps changed words; only Cancel throws them away.
  - The searchable `Select`, a list's toolbar in `PageHeader` and the reactions' feedback menu stay as they are while their code loads, and try again on the next press if it couldn't be fetched. `RecordPanel` leaves the focus alone when a field inside it has it.
  - `TextEdit`: `bubbleLead` puts a host action first in the selection bar, the dock and the phone's bar; `TextEditAction` draws host actions, with `accent` for the one that stands out (lavender, solid purple while its menu is open); `bubblePlacement="below"` floats the bar under the selection at its left edge; `toolbar="actions"` gives a touch screen a bar of actions (the lead, Copy, Comment, then `bubbleActions`). The selection stays drawn while a menu it opened has the focus, and Alt+F10 moves into its bar.
  - A suggestion the person asked for (`asked: true`) has the larger bar 13px under its words, runs along the bottom on a phone, and shows Stop while its words come (answered as `undo`). Without `asked` a suggestion keeps its bar and behaves as before, and never shows Stop; its new words' ground is the full line high and paler. Any suggestion keeps its actions quiet beside Undo and Keep and marks words to check with `check`.
  - `DropdownMenu density="comfortable"` (34px rows, 10px inside, a wide soft shadow); `DropdownMenuInput` takes `trailing` (a mic) and `tone="accent"` (6px over the rows).
  - `ComposerInput textSize`, `Composer flat`, `ComposerIconButton tooltipSide`. `SortableList handleSide="end"`, with its × the handle's size there (other lists keep the 24px ×). `Toggle variant="quiet"` presses onto the muted grey, for a white ground.
  - Changed for everyone: an empty Composer's Send is a paler disc with a grey arrow; selected words in `TextEdit` are a pale blue under their own ink, the full line high, also while a menu they opened has the focus; every filled `Button` (black, grey, accent) paints to its edge, so filled and outlined buttons side by side are one height (the composer's round buttons too, 2px larger), and outlined buttons in dark have a slightly brighter line; the selection's bar may stand flush with the text column's edge (it kept 8px); on touch the handle of a `SortableList` takes no extra room at the end of its row; an `EditableCell` value rendered on the server shows that it is waiting until it is live and opens where it was pressed.
  - A pasted line of Markdown goes in at the caret, inside the sentence. A full stop or comma typed after a chip takes the chip's space. The `@` menu's field step fills a phone's sheet.
  - Words: Create task, Name only, Search fields, Reply…, Contents, Discard recording, No matches, Whole words, Not a valid pattern, Mark task as done, Highlighted note, Collapsible section, and plainer messages for a file that can't be read and an undo that can't be done.
  - `TruncatedText`: an editable page title has no empty second line under it.
  - `add-filter-menu` no longer brings `filter-builder` into every list: `FilterBuilderHeadContext` now lives in `list-toolbar-context` (about 16 KB less per list page).

## 0.60.0

### Patch Changes

- Updated dependencies [[`6171daa`](https://github.com/vegastack/vegastack-design/commit/6171daa2e98ff798d02374b16ede2c37bed7d402)]:
  - @vegastack/design-tokens@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies [[`6d892db`](https://github.com/vegastack/vegastack-design/commit/6d892db8571cf98efdc00e613816bc50d15a28de), [`6d892db`](https://github.com/vegastack/vegastack-design/commit/6d892db8571cf98efdc00e613816bc50d15a28de)]:
  - @vegastack/design-tokens@0.59.0

## 0.58.0

### Minor Changes

- [#1337](https://github.com/vegastack/vegastack-design/pull/1337) [`53d14d1`](https://github.com/vegastack/vegastack-design/commit/53d14d16faae83a06dda911ecffad0bec5ca6a51) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Toaster**: one action (Undo, Try again) stands in the toast's row, before the close, so a short message is one line high; two actions go under the text, the first `secondary`, the second `ghost` in the muted ink. The row is 48px high, 60 with two lines; longer text pads 12 and keeps the icon, the action and the close on its first line. On touch, a tap beside the action never reaches the close. `ToastAction` composed by hand gets the same small `secondary` look. Present calls need no change.
  - **Toaster**: `data.progress` draws a ring that fills in place of the glyph, and `ProgressToast({ label, value, max, onStop })` writes a progress toast: "Filling 3 of 14" with Stop and no close, until it is updated or closed. Counts use even-width digits, so they don't shift.
  - **Toaster**: the close is 15px with a 1.75 stroke, and the toast lifts off the page with the new `shadow-toast`.

### Patch Changes

- Updated dependencies [[`53d14d1`](https://github.com/vegastack/vegastack-design/commit/53d14d16faae83a06dda911ecffad0bec5ca6a51)]:
  - @vegastack/design-tokens@0.58.0

## 0.57.0

### Minor Changes

- [#1325](https://github.com/vegastack/vegastack-design/pull/1325) [`bba70ab`](https://github.com/vegastack/vegastack-design/commit/bba70ab89592b6b5aa127d686a690006044e8e74) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 npm

  - **`paper-mark`**: the yellow of a marked line on a picture of a paper (a scan, a photo, a PDF page). Paper stays light in both themes, so the colour does too. Paint it with `mix-blend-multiply`; words on the page's own ground keep `mark`.

### Patch Changes

- Updated dependencies [[`bba70ab`](https://github.com/vegastack/vegastack-design/commit/bba70ab89592b6b5aa127d686a690006044e8e74)]:
  - @vegastack/design-tokens@0.57.0

## 0.56.0

### Patch Changes

- [#1322](https://github.com/vegastack/vegastack-design/pull/1322) [`0e21212`](https://github.com/vegastack/vegastack-design/commit/0e21212b75cb9a54ccdce912556e39dd21c91beb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A list, quote or code block that opens or ends a table cell stands on the line of the cells beside it.

- Updated dependencies [[`0e21212`](https://github.com/vegastack/vegastack-design/commit/0e21212b75cb9a54ccdce912556e39dd21c91beb)]:
  - @vegastack/design-tokens@0.56.0

## 0.55.18

### Patch Changes

- [#1319](https://github.com/vegastack/vegastack-design/pull/1319) [`3ebd0f5`](https://github.com/vegastack/vegastack-design/commit/3ebd0f5b438fde735a502af02ae54c6785edbf9b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Popover**: has a phone twin, `AppPopover`, a small card that shows a cut name whole.
  - **Board card and lanes**: a table's rows get their own card on the phone, with a photo on top, a hairline edge and person, date and number at its foot; the lane's head is the choice's chip and the page dots can go.
  - **Menus, tabs and icon buttons**: a menu row can end with a check or a lock, tabs take icons, and a soft round button closes a sheet or calls, emails and opens beside a value.
  - **Editable cell**: has a phone twin, `AppEditPanel`: a panel at the page's foot with the value's name, arrows to the values beside it, a check, and the keyboard or picker of its kind.
  - **Selection bar**: has a phone twin, `AppSelectionBar`, on glass in the bottom bar's place.
  - **Phone header, fields and search**: a page being changed heads with undo, redo and Done; a text field can hide its label or lead with a sign; a search field can end with a mic.

- Updated dependencies [[`3ebd0f5`](https://github.com/vegastack/vegastack-design/commit/3ebd0f5b438fde735a502af02ae54c6785edbf9b)]:
  - @vegastack/design-tokens@0.55.18

## 0.55.17

### Patch Changes

- [#1317](https://github.com/vegastack/vegastack-design/pull/1317) [`0f00031`](https://github.com/vegastack/vegastack-design/commit/0f00031c5ae92ee54d32b5cf4c6320be80af40e0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Data grid**, cells mode: once a cell was pressed or edited, Tab steps from cell to cell and on to the next row; Escape makes the grid one tab stop again.
  - **Field cell editor** `onRefuse`: told what was typed when it isn't a value of the field's type. In a grid cell the text stands exactly where the resting cell has it.
  - **Floating cell editor**: is the cell being typed in: its rectangle, its selection line and square corners, with no shadow, and no fade that shows the value twice. Text wraps in its own column; `size="people"` gives names and their list room.
  - **Data grid**: the active cell is outlined only, with no focus tint over its value.
  - **Record header** `defaultRenaming`: a record made just now opens with its title being renamed.
  - **Dropdown menu at a point**: its items stay while it closes.
  - **Contact value** `cell`: in a grid cell an address reads on one line, and Copy is the only action, so nothing covers the value.
  - **List toolbar**: the filter row opens and closes in place instead of jumping.
  - **Data grid**: when a filter, a search or a folded group changes the rows, the ones that stay glide to their place and the ones that come fade in. Nothing moves under an open editor or under reduced motion.
  - **Board**: cards make room visibly again (the slide was read as 0.22 ms), and a card that joins fades in.
  - **People picker**: Enter typed right after a name waits for the people it finds, instead of picking from the list before it. The first one found is highlighted; a search that fails or finds nobody picks nobody.
  - **Searchable select** `settled`: whether the items answer the words typed so far; until they do, Enter waits. `useAsyncSearch` returns it, and a linked record's list and filter use it.
  - **Field cell**: a double click opens an address's form and leaves it open; its second press closed it again.
  - **Contact value** `cell`: under the pointer the value makes room for Copy and shortens with "…", instead of being cut under it.
  - **Board**: a card dropped with the keyboard keeps the focus in its new lane, and `endRoom` keeps a lane's last card clear of what floats over the board.

- [#1317](https://github.com/vegastack/vegastack-design/pull/1317) [`0f00031`](https://github.com/vegastack/vegastack-design/commit/0f00031c5ae92ee54d32b5cf4c6320be80af40e0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New components

  - **Composer pill**: a composer folded to one pill over a page that is read. A press opens the box in its place; the pill steps aside as the page is read down.

- [#1317](https://github.com/vegastack/vegastack-design/pull/1317) [`0f00031`](https://github.com/vegastack/vegastack-design/commit/0f00031c5ae92ee54d32b5cf4c6320be80af40e0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Data grid**: a host group takes `totals`, each under its column on the group's line (after the name where no column is frozen), and `onAddRow` for its own New row.
  - **Scope tabs**: `onReorder` moves a tab by dragging it, or with Alt, Shift and an arrow key; `canReorder` keeps some in place, and no tab moves past those.
  - **Data grid** `page`: a group's chevron and New row stand under the checkboxes, their words on the names' line; `countText` shows a group's full count.
  - **Activity feed** `ActivityEvent` `action`: one quiet action on an event, after its time; `ActivityEventGroup` `action` is the one for a line of several changes.

- [#1317](https://github.com/vegastack/vegastack-design/pull/1317) [`0f00031`](https://github.com/vegastack/vegastack-design/commit/0f00031c5ae92ee54d32b5cf4c6320be80af40e0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Scope tabs** `createKinds`: the + menu stands under `labels.create`; a kind takes a `description` and stands `apart` after a divider.
  - **Board** `formatCount` and **Data list** `formatSectionCount`: a lane's or a section's count in the host's own form ("1,204" in place of "99+").
  - **Sortable list** and **Board**: leaving move mode from the keyboard no longer sets state while rendering.

## 0.55.16

### Patch Changes

- [#1316](https://github.com/vegastack/vegastack-design/pull/1316) [`9f49162`](https://github.com/vegastack/vegastack-design/commit/9f491626e3b9995b95a8ac1e8ed8d1ca852249a9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Data grid**: `page` for a grid that is its whole page: a quieter header, medium-weight names, the checkbox clear of the edge and the row count under it. A phone's row with two values at its end shows them at 14px. A header with a menu is now one button that fills its cell, its name on the same line as the values below it.
  - **Scope tabs**: `actionsIn="tab"` puts the open tab's actions on the tab itself (press it again, ↓ or right-click), with no ⋯ after the tabs. A `+` that would make the tabs fold moves into that menu.
  - **List toolbar**: `phonePrimary="float"` floats the main button at the bottom of a phone's window. It makes way for the bar of picked rows. Beside inline tabs, Layout and Sort stay in Display with under 40rem of room, and the search suggestion opens under the field without moving the rows.
  - **Editable cell**: in a grid, a click with Shift, ⌘ or Ctrl selects and no longer opens the cell's editor.

## 0.55.15

### Patch Changes

- [#1315](https://github.com/vegastack/vegastack-design/pull/1315) [`e31ef34`](https://github.com/vegastack/vegastack-design/commit/e31ef34b6a80ee91c51bda3dbe5f6ec03040740e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Dropdown menu form**: `DropdownMenuAtPoint` takes `role="dialog"` and `aria-label`, for a menu that holds a field. A screen reader then hears a named dialog with the field and its rows, where a field straight in a menu is not allowed.
  - **Dropdown menu form**: when the pointer passes over a menu's rows and leaves them, `DropdownMenuInput` gives the focus back to the field that had it, so typing goes on.
  - **Dropdown menu**: `preferred` also shows in a menu whose popup has a slot name of its own.
  - **Select**: with `onCreateOption`, typing no longer highlights the "Add “…”" row, so a slip and Enter add nothing. Enter highlights it, a second Enter adds; a click still adds at once.
  - **Field cell**: Escape keeps what was picked in a multiple choice, several people or a date with a time. Typed text still goes back.

## 0.55.14

### Patch Changes

- [#1314](https://github.com/vegastack/vegastack-design/pull/1314) [`87ff342`](https://github.com/vegastack/vegastack-design/commit/87ff342a1b3240adf8c966d73e3aa78c1b848c90) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Dropdown menu**: `preferred` on `DropdownMenuItem` marks the row Enter takes while the menu's own field has the focus.
  - **Field cell**: in a grid, one person's long name ends in "…" instead of being cut mid-letter. Several people stay whole, as before.
  - **Data grid**: `phoneFields` names the columns a row shows in `phoneLayout="rows"`: under the name, and one or two at the end.

## 0.55.13

### Patch Changes

- [#1313](https://github.com/vegastack/vegastack-design/pull/1313) [`03c436e`](https://github.com/vegastack/vegastack-design/commit/03c436e5d94a38757c87e5733e68be4eebd2ee01) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **List toolbar**: `tabsPlacement="inline"` puts a table's views and tools on one row. The search is an icon there; open, it stands beside the views, or over them while you search in a short row. The default stays `above`.
  - **Data grid**: the Open button takes no room beside the first column's values. It lies over their end on hover and focus, and stays beside them on touch.
  - **Data grid**: a column without a total is blank in the summary row until you hover or focus it, or on touch.
  - **Data grid**: where a click selects a cell (`readOnlyHint`, `editOn="doubleClick"`), typing, the arrows, copy and Delete work after a click on the value itself. Before, only after a click beside it.
  - **Data grid**: a narrow column's name is no longer cut to make room for its hidden menu arrow.
  - **Data grid**: the fill handle goes with the selection's tint when the focus leaves the grid.
  - **Scope tabs**: the ⋯ stays in reach beside a long view name on a phone.

## 0.55.12

### Patch Changes

- [#1312](https://github.com/vegastack/vegastack-design/pull/1312) [`b09ed9c`](https://github.com/vegastack/vegastack-design/commit/b09ed9c3679f669ca2579ae83f5763578dbea33b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Record panel**: a docked panel slides the whole way as it opens and closes, also right to left. Before, it jumped open and shut.
  - **Rail**: Create stands 5px closer to Settings, as far from its icon as the label is from the avatar.
  - **Composer**: words the app puts in (a saved draft, a starter prompt) stand in their place at once. Before, they glided across the model's name on a phone.

- Updated dependencies [[`b09ed9c`](https://github.com/vegastack/vegastack-design/commit/b09ed9c3679f669ca2579ae83f5763578dbea33b)]:
  - @vegastack/design-tokens@0.55.12

## 0.55.11

### Patch Changes

- [#1311](https://github.com/vegastack/vegastack-design/pull/1311) [`f337f08`](https://github.com/vegastack/vegastack-design/commit/f337f0877e710a28819722eb0b484b4b140a602a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Inbox**: `InboxStepper` takes `more`, for a list that loads in parts: "8 of 50+".

## 0.55.10

### Patch Changes

- [#1309](https://github.com/vegastack/vegastack-design/pull/1309) [`c237745`](https://github.com/vegastack/vegastack-design/commit/c2377458f1f9ae66c0dec9ee22c43921d3745b6b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Labels are pills again** (BRD-12): badges, tags, statuses, value, record and file chips, combobox chips and the × inside one, wherever they sit (`rounded-chip`, `--corner-chip`). The 6px chip of 15 December is withdrawn. The field that holds a value keeps its 10px corner; a mention or code in running text its 6px. `corner-scope` no longer changes a chip's corner.
  - **Record chip**: the parts inside a split chip are pills and circles too.
  - **Composer**: while someone speaks, the line of sound reaches from ✕ to the stop square, 8px from each, in one line and in the open box alike. Its first marks no longer fade away.
  - **KPI card**: a notice too long for one line sits in a 10px rounded rectangle, so the corner never cuts into its words.
  - **Tables**: a badge that wraps in a narrow column takes the same 10px corner.
  - **Number source**: the small size has a little more room at both ends.

- Updated dependencies [[`c237745`](https://github.com/vegastack/vegastack-design/commit/c2377458f1f9ae66c0dec9ee22c43921d3745b6b)]:
  - @vegastack/design-tokens@0.55.10

## 0.55.9

### Patch Changes

- [#1308](https://github.com/vegastack/vegastack-design/pull/1308) [`856eb13`](https://github.com/vegastack/vegastack-design/commit/856eb137ea3c7074601cad563cd1b3e3923ed525) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - `MarkdownView`: a record's chip wider than 240px wraps inside a table cell, so a long name shows whole and no longer makes its column as wide as itself.
  - `TextEdit`: a chip wider than its table cell wraps there, where its name was cut.

## 0.55.8

### Patch Changes

- [#1306](https://github.com/vegastack/vegastack-design/pull/1306) [`8f89983`](https://github.com/vegastack/vegastack-design/commit/8f8998395fe66cd2a17a9f23ee9f179a73397cb7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Alert**: the buttons go under the words when both don't fit beside each other: two buttons under 32rem, three or more under 42rem, one under 28rem as before. The words no longer break into one a line, as in the agent edit banner beside a side panel.
  - **Thread message**: one sent picture shows whole, in its own shape, up to 16rem high and 22rem wide, and never enlarged. Several stay a row of tiles. A file can carry `width` and `height`, so the box has the picture's shape before it loads. A picture that can't load is a card with its name.
  - **Text edit**: a typed file name such as "lamps.md", "main.py" or "plans.zip" stays words. With a scheme, "www." or a path it is a link as before.
  - **Work log**: when the live line changes, the old words are gone at once. They no longer stand over the new ones for a moment.

## 0.55.7

### Patch Changes

- [#1307](https://github.com/vegastack/vegastack-design/pull/1307) [`27f7886`](https://github.com/vegastack/vegastack-design/commit/27f7886f534f0505f532afc3f150a00faecfbcee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - Agent parts say one word for each thing: **Failed** (was "Didn't finish"; in a `TaskList` a person stopped, **Stopped**), **Helper** (was "Subagent"), **Can edit** (was "Maintainers") and "in this chat" on `PlanCard`. A host that reads or tests the old default words changes them with this version.
  - The words skill's glossary says the same: chat and thread, Failed, Don't allow, helpers, Teammates.

## 0.55.6

### Patch Changes

- [#1305](https://github.com/vegastack/vegastack-design/pull/1305) [`788101d`](https://github.com/vegastack/vegastack-design/commit/788101d9283a4af6124af5e3c225b5fdd1ec0a26) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **List toolbar**: the search's suggestion ("Use as filters") has a row of its own under the field. It no longer lies over the first result, and the list holds still when you press one.

## 0.55.5

### Patch Changes

- [#1304](https://github.com/vegastack/vegastack-design/pull/1304) [`4256926`](https://github.com/vegastack/vegastack-design/commit/4256926abb0014372d30b0bc3fe5c688827ebbb6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Markdown view**: a link whose words are its site without the "www.", such as toureiffel.paris, no longer names the site a second time.

## 0.55.4

### Patch Changes

- [#1303](https://github.com/vegastack/vegastack-design/pull/1303) [`fd9a5fb`](https://github.com/vegastack/vegastack-design/commit/fd9a5fb96e5c05b2b6e57c17f9bcdceb6601840f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Field cell**: numbers, percentages and amounts follow the number style that was chosen, through `numberFormat` on `TimeZoneProvider`, when they are shown and when they are typed. Without a choice, rupees still group in lakhs and crores.
  - **Field cell**: a number no longer groups its digits outside a grid either, so a year reads 2026 on a card and in a form. `config.grouping` turns grouping on for a total.
  - **Field cell**: a form's number field reads what is typed, pasted or stepped as a cell does, and keeps the value before it when the text isn't one clear number.
  - **Data grid**: a copied number carries its exact value, so pasting it back never depends on how it was written.
  - **Number format**: `formatAmount`, `formatShortAmount` and `formatNumber` with a currency write rupees in lakhs and crores when `style` is null. New: `amountStyle`, `amountLocale`, `numberLocale` and the hook `useNumberFormat`.
  - **Chart**: amounts in a currency follow the same rule, in the plot, the table and the full-screen view.

## 0.55.3

### Patch Changes

- [#1302](https://github.com/vegastack/vegastack-design/pull/1302) [`f6a6ca8`](https://github.com/vegastack/vegastack-design/commit/f6a6ca8ffdf9f7c84b76b399fda0fbed7b1bc12c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **Board**: `laneOrder="sorted"` for lanes a sort orders. A card keeps its place in its own lane, and only a move to another lane calls `onMove`.

## 0.55.2

### Patch Changes

- [#1301](https://github.com/vegastack/vegastack-design/pull/1301) [`27e8360`](https://github.com/vegastack/vegastack-design/commit/27e8360c4b48853b82124fcca7dcc02b57fe075d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Fixed

  - **TextEdit, Composer**: the placeholder shows again once everything typed is deleted.
  - **ModelEffortMenu**: in a narrow box the effort shows whole or not at all, never cut to "M…".
  - **SettingsRow**: on a phone a single button, one that opens a dialog too, stays beside the label while both fit.

## 0.55.1

### Patch Changes

- [#1298](https://github.com/vegastack/vegastack-design/pull/1298) [`43202b8`](https://github.com/vegastack/vegastack-design/commit/43202b88a31001de58df25b2a8fa5555fe68094f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Fixed

  - **useStickToBottom, ComposerDock**: a card that asks something stays under the pointer while an answer arrives, so a press on "Allow once" lands. Once the pointer has left the card, the thread goes back to its newest line. `RequestCard`, `ThreadRequestCard` and `QuestionCard` do this by themselves; any other card that asks sets `data-keeps-place`.

- [#1298](https://github.com/vegastack/vegastack-design/pull/1298) [`43202b8`](https://github.com/vegastack/vegastack-design/commit/43202b88a31001de58df25b2a8fa5555fe68094f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Fixed

  - **useStickToBottom**: a row that gives way to a taller one, such as a working line to its answer, no longer lets go of the end. The view stays on the newest line.
  - **ComposerDock**: a composer that gets shorter, as after a send, no longer makes a thread in a panel let go of its end while an answer arrives.

## 0.55.0

### Minor Changes

- [#1294](https://github.com/vegastack/vegastack-design/pull/1294) [`26d1ae4`](https://github.com/vegastack/vegastack-design/commit/26d1ae490d5e4bb306400ea9099a6bd6546f4e33) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed

  - **People picker**: `showChevron={false}` draws the field without the up and down arrows, for one that is only there to add to, such as the first line of a Share dialog.

- [#1294](https://github.com/vegastack/vegastack-design/pull/1294) [`26d1ae4`](https://github.com/vegastack/vegastack-design/commit/26d1ae490d5e4bb306400ea9099a6bd6546f4e33) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Fixed

  - **DataGrid**: a pressed cell takes focus before its editor opens, so closing the editor never sends the next key to an older cell; Shift on a row's box ticks (or clears) every row from the last one; Home goes to the first data column, not the tick boxes.
  - **Comments**: editing a comment starts with the caret after its text.
  - **TextEdit**: `pulseAnnotation` scrolls to the commented words, not to the middle of a long block; undoing a deletion brings the comment's highlight back at once.
  - **FieldCellEditor**: with people already in the cell, an empty search says "No one else found".
  - **TextEdit**: in a shared document a click on a page, task or other record chip opens it, as ⌘-click does in a new tab; a message or an unsaved note still needs ⌘-click.
  - **Calendar**: a redraw around an open calendar no longer rebuilds it, which threw the focus out of the day.
  - **DataGrid**: a column with a `headerMenu` can be dragged: its menu opens on release, no longer on press.
  - **Peek**, **PeekResizeHandle**: a double-click on the edge goes back to the default width (`defaultWidth`), as on the shell's column.
  - **Switch**: the focused switch shows the focus fill of a solid control (`primary-focus`); the tint could not be seen on its grey or black.
  - **NavTreeItem**: an icon that comes in its own wrapper (a space's mark, a project ring) sits in the middle of the row; it was 2 px too high.

- [#1294](https://github.com/vegastack/vegastack-design/pull/1294) [`26d1ae4`](https://github.com/vegastack/vegastack-design/commit/26d1ae490d5e4bb306400ea9099a6bd6546f4e33) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **FieldCellEditor**, **EditableCell**: a number typed with grouping commas (`1,25,000`) is saved whole; only its first digits were kept. What was typed stays as typed and is read once, on saving: text that is not one clear number (`99,50` where the mark is a point) is marked invalid, not saved as another amount; letters stay too, so `5L` is refused instead of saved as 5. `EditableCell` reads and opens in the reader's own decimal mark, and several pasted cells are not one number. `readNumber` and `decimalMark` in `number-format`.
  - **Toaster**: a message stands above the bar for selected rows instead of covering its buttons.
  - **Shell**: the column's edge can be seen and dragged over its whole 8px in Chrome, Edge and Firefox; its outer half was clipped away. Safari has no `overflow-clip-margin` yet and keeps the inner half.
  - **SortMenu**: a picked field starts in its natural direction (names A to Z, dates newest first, numbers highest first); the page's `defaultValue` counts first, and `startDirection` sets another.
  - **Inbox**: a row no longer shows in a strip above the stuck group label.
  - **EditableCell**: the length note has its own surface, so it reads over the line under it.
  - **DestinationPicker**: `defaultOpen`, places that start open, so the Move window can open where the item is now.
  - **UploadPanel**: a failed file shows its whole reason, and `canRetry: false` leaves out "Try again" where it can't work.
  - **TextEdit**: several selected blocks move together, by the handle and with ⌘⇧↑ / ⌘⇧↓, and stay selected; after a bookmark is added the caret is on the line below, so typing no longer replaces the card; a table's own menu has Move up, Move down and Duplicate; tables, cards, code and dividers have Add line above and Add line below, the only way to a line between two of them.
  - `ActionBar`: with a `containerRef` the bar is never wider than that list, so beside an open panel its count, actions and × stay in reach; the actions scroll between them.
  - `DataList`: `section.count: null` shows no count, for a list that is still loading.
  - `HomeForYouCount` shows "99+" above 99, as the Inbox tab does.
  - `formatShortAmount`: European numbers in an English product read "₹19,3M", not "19,3 Mio. ₹".
  - `RecordPanelItem`: names start at the same place when the row is a button.
  - **RecordPanel** docks from 68rem of record width (was 69), and `dockAt` takes 73 beside 74: with the 264px sidebar a 1440px window leaves 1102px, so the panel floated over the page and its buttons. 69 and 74 still work.

### Patch Changes

- [#1294](https://github.com/vegastack/vegastack-design/pull/1294) [`26d1ae4`](https://github.com/vegastack/vegastack-design/commit/26d1ae490d5e4bb306400ea9099a6bd6546f4e33) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **AgentName**, `plainAgentName`: an archived agent reads "Archived", no longer "Retired". The word list follows: Archive, Restore and Archived for agents, spaces and projects.

- [#1294](https://github.com/vegastack/vegastack-design/pull/1294) [`26d1ae4`](https://github.com/vegastack/vegastack-design/commit/26d1ae490d5e4bb306400ea9099a6bd6546f4e33) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed components

  - **FilterBuilder**, **SortBuilder**: a field may bring its own `icon`, shown before its name in the field pickers.
  - **BreadcrumbDropTarget**: `onDropFiles` takes files from the computer, as a folder's row does.
  - **AvatarPicker**: the dialog has a visible button to choose a photo; only the picture itself could be pressed, and nothing said so.
  - **DisplayMenu**: the Group by choices start in line with the menu's labels; they stood 6 px out.
  - **MarkdownView**, **TextEdit**: the bar beside a marked section stays straight at a list.
  - **DocumentLayoutFloatingButton**: on a phone it moves above the editor's format bar instead of under it.
  - **Item**, **SettingsRow**: a tile, a picture or a face beside a title and a description is centred on those two lines; a third line leaves it at the top. It stood 4 to 6 px too high or too low. A bare icon stays on the first line.
  - **InboxRow**, **InboxUpdateGroup**, **InboxUpdateLine**: the tile or face stands in the middle of the row's two lines; it stood 5 to 9 px too high.
  - **FileTile**: a document keeps its glyph; its first page at 40 px was an almost empty square. Images and videos still show their picture.
  - Numbered lists of 100 items or more get room for their numbers (up to four digits); a scroller cut the first one off.
  - **DataList**: an avatar, a logo or a tile as `leading` follows the same rule: the middle of the first two lines; a single line stands in the middle of a taller face. A lead moved by hand (`translate-y-*`) drops that class.

## 0.54.1

### Patch Changes

- [#1295](https://github.com/vegastack/vegastack-design/pull/1295) [`0743975`](https://github.com/vegastack/vegastack-design/commit/074397539ba597fb413d4a281e4abbf90c332e6d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Fixed

  - **Composer**: with `queues`, the next message can be sent while the one before it is still on its way, not only once the agent works. Enter did nothing until then.

## 0.54.0

### Minor Changes

- [#1292](https://github.com/vegastack/vegastack-design/pull/1292) [`0aeda8c`](https://github.com/vegastack/vegastack-design/commit/0aeda8cc8970a8a6c05538bbceba9cc1f0df31d3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Fixed

  - **TextEdit**: the block handle, the table handles and the image toolbar no longer go from under a resting pointer, so a block can be dragged. Dragging near the edge scrolls the page column it sits in, not only the window.
  - **TextEdit**: a list pasted from Word is a list, nested and numbered as it was, and a Google Docs checklist is a checklist. Both came in as loose lines.
  - **TextEdit**: a table added near the bottom of the window scrolls into view.
  - **Checklists and toggles**: the checkbox and the arrow sit on the first line's middle at every text size.
  - **RecordPanelItem** is as wide as its list when it is rendered as a button.
  - **DataList**: a tile in `leading` no longer stands on the line above.
  - **PeoplePickerContent** loaded after its popover opened puts the focus in the search field.
  - **RecordBrief** no longer keeps an empty second line under a one-line brief.
  - **RecordChip**: the link of a name that wraps stays on the first line.
  - **Text edit**: Escape lets go of a dragged block, row or column without moving it.
  - **FieldCellEditor**: a number is typed at the end of its cell, where it stands at rest.
  - **DataList**: "No matches" no longer says the same thing twice.

## 0.53.0

### Minor Changes

- [#1291](https://github.com/vegastack/vegastack-design/pull/1291) [`315fb3e`](https://github.com/vegastack/vegastack-design/commit/315fb3e8e7d5e72419673ed4036639fd2c4f9c39) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Changed

  - **No click effect** (INT-4, amended): nothing shrinks, sinks, shifts or darkens under a click. Buttons, cards, rows and tabs keep their hover fill while pressed. Button's `press` and Card's `press` props and the `press` utility are removed; delete them where you pass them. Keyboard focus is unchanged.
  - **Skeletons breathe** (MOT-19, amended): the light that crossed each block on its own is gone. Every skeleton fades down and up in one slow, shared time, and a block that mounts later joins in step. The fill is lighter (one layer, not two). `skeleton-period` is 2.2s, also in the phone's `DesignMotion.skeletonPeriod`: a phone that still sweeps slows down until it breathes too. `skeleton-sweep` is now `skeleton-breathe`.
  - **Settings rows keep their lines** (BRD-12, BRD-14): a hovered row that opens something fills from edge to edge between its two lines, clipped by the card's corners. No line moves or fades, and the card has no extra room at its top and bottom.
  - **One look per kind of tab** (API-50): `ScopeTabs variant="track"` takes the segmented control's own corners at 28px instead of pills, and the tabs inside ChangeReview, FileViewer, ShareDialog, TextEdit's insert panel and the `review-split-01` block are that same small segmented control instead of underlined words. `/docs/components/scope-tabs#which-look` says which look each job takes.
  - **Shell** (LAY-22): the module column is 264px, not 240, so fewer names wrap. Its cookie is `vs_shell_column` and keeps a width only after a drag; double-clicking the edge forgets it. `RailTop` gives the primary action 12px above and below.
  - **The Settings module's icon is the gear** (`Settings`) again.

### Patch Changes

- Updated dependencies [[`315fb3e`](https://github.com/vegastack/vegastack-design/commit/315fb3e8e7d5e72419673ed4036639fd2c4f9c39)]:
  - @vegastack/design-tokens@0.53.0

## 0.52.0

### Patch Changes

- [#1289](https://github.com/vegastack/vegastack-design/pull/1289) [`e97924a`](https://github.com/vegastack/vegastack-design/commit/e97924a0cd76866525e0f6e9995d5a30bc0115d3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 One composer. `Composer` is a plain white box that rests at one line and opens to the text over one row: +, the model and effort, the mic and Send. It is one box that changes size: it grows from its foot, the row stays put and the text glides to its place; under reduced motion it fades in place. No purple, grain or glow, and nothing under it.

  - **+** opens your rows with `ComposerMentionItem`, which opens the mention list beside the menu, from the same `mentions` that typing `@` reads. Both stand over the box and never cover it.
  - **Model and effort:** `ModelEffortMenu` stands after + (`ComposerActionsStart`) while the box is open: the provider's logo, a line, the Default tag, More models by provider, and the effort in one row. Max is purple, with `maxNote`.
  - **Files:** a picture is a thumbnail; any other file is a card with its coloured type icon, name, type and size, "Uploading 62%", or "Didn't upload" with Try again. Sent messages use the same card (`FileLine`), with the `size` of a `ThreadMessageFile`.
  - **What goes next:** `steers` stand in a strip behind the top of the box, with `onTakeBack`; `ComposerHandle.prepend` puts the words back ahead of what is half typed.
  - **Speaking:** words not settled yet are grey, never italic, here and in `CheckInMic`.
  - **A box that posts:** `lead`, `hint`, `maxLength`, `size="sm"`, `ComposerCancel` and words in `ComposerSubmit`.
  - `ComposerAddButton rest="hide"` shows only once the box is open. `composerRestClasses` is the resting line's size, for a plain field in its place.

- Updated dependencies [[`e97924a`](https://github.com/vegastack/vegastack-design/commit/e97924a0cd76866525e0f6e9995d5a30bc0115d3), [`e97924a`](https://github.com/vegastack/vegastack-design/commit/e97924a0cd76866525e0f6e9995d5a30bc0115d3), [`e97924a`](https://github.com/vegastack/vegastack-design/commit/e97924a0cd76866525e0f6e9995d5a30bc0115d3)]:
  - @vegastack/design-tokens@0.52.0

## 0.51.0

### Patch Changes

- [#1287](https://github.com/vegastack/vegastack-design/pull/1287) [`fe33dde`](https://github.com/vegastack/vegastack-design/commit/fe33dde87219922c257d1b1d3aade5a9abbc11ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ The utilities `motion-breathe` and `motion-breathe-think` are gone: an agent's face stays plain while it works, with the dotted bolt beside it. The screen-review checklist says so.

- [#1287](https://github.com/vegastack/vegastack-design/pull/1287) [`fe33dde`](https://github.com/vegastack/vegastack-design/commit/fe33dde87219922c257d1b1d3aade5a9abbc11ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The skills say what the chat parts now say: "Answering next" for a message sent while an agent works, Allow and Don't allow, and Send and Don't send in the open.

- Updated dependencies [[`fe33dde`](https://github.com/vegastack/vegastack-design/commit/fe33dde87219922c257d1b1d3aade5a9abbc11ff), [`fe33dde`](https://github.com/vegastack/vegastack-design/commit/fe33dde87219922c257d1b1d3aade5a9abbc11ff)]:
  - @vegastack/design-tokens@0.51.0

## 0.50.1

### Patch Changes

- [#1284](https://github.com/vegastack/vegastack-design/pull/1284) [`5597209`](https://github.com/vegastack/vegastack-design/commit/5597209028da54648fd193bc7116b2c1643ad436) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The agent skills load about 40% less text to start with and match the current parts. `vegastack-ui` opens with an index of every part and keeps the detail in one file per family, so an agent reads only the family it needs; the glossary keeps every word and drops where each came from; rules that were said in two places are said once. Corrected along the way: the tabs of a project and a space, what the `Empty` presets bring, the type scales `MarkdownView` takes, the pinned copy-in command in the integrity notes, and the "when to use" lines that still named retired or deprecated parts, which the generator now refuses.

## 0.50.0

### Patch Changes

- [#1280](https://github.com/vegastack/vegastack-design/pull/1280) [`c3b9314`](https://github.com/vegastack/vegastack-design/commit/c3b9314a67858262b16122f0b3ad322c0fc36ec3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Menu rows are at least 44px on touch.** `DropdownMenu` with its sub-menus, checkbox, radio and switch rows, `ContextMenu`, `Menubar`, `Select`, `Combobox`, `CommandItem` and `AddFilterMenu`, and what is built on them.

  - By the pointer, never the width: 44px or taller, 17px text, 20px icons. With a mouse nothing changes.
  - A `Select` opened from a narrow trigger is as wide on touch as its longest option, so no option is cut.
  - The new `touch-row` utility holds the size; wear it as `pointer-coarse:touch-row` on a menu row of your own.
  - A row of yours with two lines and `flex-col` adds `justify-center`, so a single line stands in the middle of its 44px.
  - Delete an app's own rule that makes these rows 44px on touch.

- Updated dependencies [[`c3b9314`](https://github.com/vegastack/vegastack-design/commit/c3b9314a67858262b16122f0b3ad322c0fc36ec3)]:
  - @vegastack/design-tokens@0.50.0

## 0.49.1

### Patch Changes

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

- Updated dependencies [[`96a66e2`](https://github.com/vegastack/vegastack-design/commit/96a66e22d981fe943b7477f4b504bb98861ca15c), [`96a66e2`](https://github.com/vegastack/vegastack-design/commit/96a66e22d981fe943b7477f4b504bb98861ca15c)]:
  - @vegastack/design-tokens@0.49.1

## 0.49.0

### Patch Changes

- [#1271](https://github.com/vegastack/vegastack-design/pull/1271) [`8933453`](https://github.com/vegastack/vegastack-design/commit/8933453347f1fadee9db04cef9bc97533fbb0ffa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **A form's sheet on a phone has one way out, its ✕.** A quiet `DrawerClose` or `ResponsiveDialogClose` in the footer that says "Cancel" or "Close" is hidden while another button stands beside it, `FormDialog`'s own included. It stays when it is the only button, when it is drawn as the footer's action, when its words say more than ✕ does ("Not now", "Skip", "Done"), in a sheet with no ✕ (confirmations and questions), and on every wider layout.

  The ✕ does what that Cancel would: it asks about unsaved changes, is off while the Cancel is `disabled`, and runs its `onClick`. A Cancel written as a plain `Button` that closes the sheet itself can't be recognised, so it stays on screen: write it as `<ResponsiveDialogClose render={<Button variant="secondary" />} disabled={saving}>Cancel</ResponsiveDialogClose>`, or `DrawerClose` in a `Drawer`. A test that presses a phone sheet's Cancel presses "Close" instead.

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

- [#1271](https://github.com/vegastack/vegastack-design/pull/1271) [`8933453`](https://github.com/vegastack/vegastack-design/commit/8933453347f1fadee9db04cef9bc97533fbb0ffa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`DataList` selects on demand.** `selectionPlacement="lead"` puts the checkbox in the place of the first column's `leading` glyph, so a list has no checkbox column: the glyph gives way under the pointer, on keyboard focus, and on every row while a selection is on or `selecting` is set (a page's "Select"). `canSelectRow` leaves a row out of Select all and gives it no box; one ticked before that keeps its box until it is cleared. Turning `selecting` on from outside the list moves focus to the first box in sight, clear of a bar that stays on top, unless the person is typing in a field. The first column's `leading` is where the glyph goes, so a list that draws its status circle inside the title moves it there. `selectionPlacement` left out keeps the checkbox column.

  **Quiet groups inside a section.** `getRowGroup` with a section's `groups` puts a small muted label ("Overdue", "This week") over the rows it covers, in the title's line, and says it to a screen reader. The app can delete its own label rows.

  **`Board` reads like the design.** A card is its fill alone, with no border: put a board on the page's ground (`bg-background`), not on a card. On a phone every lane keeps its own header, with its name, count, collapse and +, dots under the board say which lane is on screen, and dragging a card to the edge turns one lane. The lane strip above the board is gone, so anything that selects `board-lane-tabs` or `data-tabbed` goes too. `openOnFirstCard` opens the board on its first lane with cards, however many empty lanes stand before it, once, so a page can delete its own scroll to it.

  **`DisplayMenu` takes `sort`.** The order is a row in the menu, at every width, so a page no longer wraps the menu to add it.

  **A field stays on one line.** `FieldProperty` keeps its name beside its value on a phone as well: in a 96px column in the default `PropertyList`, in the list's own shared column (80 to 128px) in an `inline` or `panel` one. Only long text being written takes the full width under its name.

  **A tinted `Alert` is written in ink.** The words of an info, success, warning or danger alert are the foreground colour, no longer muted; the default and agent alerts stay muted. `AlertAction placement="end"` keeps a button at the end of the line whatever the text does.

  **`LevelMeter` and `RecordingDot` are new.** `LevelMeter` shows a sound level in rising bars, five unless `segments` says otherwise. `RecordingDot` pulses red while recording, is amber when the recording is silent or offline, and rests, muted, while paused; put `Duration clock` beside it for the time.

  **Smaller**

  - `Input`, `Textarea` and `TemplateEditor`: 14px at every width; 16px only under a finger, where iOS would zoom. A narrow window with a mouse no longer shows larger text.
  - `SelectValue`: a long value ends in an ellipsis in its trigger. The app can delete its own truncation.
  - `ToggleGroup layout="stacked"` puts the icon over its label. `Button press="none"` keeps its size when pressed.
  - `FieldSet` gives way to its container, so a long row inside one truncates instead of running past a phone's dialog.
  - `PlaceCard`: "Needs you" is an amber dot with amber words.
  - `DocumentLayout`'s "Pages inside" leads each page with its tile and has no lines between them.
  - `CardHeader` in a narrow card: the text runs under the action, not in a thin column beside it.
  - `DataList` with `headerHidden` keeps every column that fits. It measured its hidden headings, so on a wide screen it folded them into the title; an app that styled around that can delete the workaround.
  - `TextEdit` passes its type check with `prosemirror-view` 1.45 (22 December), which a fresh install now gets; `handlePaste` also receives that version's new argument.
  - `NavTree` scrolls its current row clear of the faded edge. A phone's `Shell` bar hides the text that scrolls under its title.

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

- [#1271](https://github.com/vegastack/vegastack-design/pull/1271) [`8933453`](https://github.com/vegastack/vegastack-design/commit/8933453347f1fadee9db04cef9bc97533fbb0ffa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **A large field keeps its size on a phone.** Under a finger every text field was set to 16px, which stops iOS from zooming in, but also shrank a 30px title as soon as it was typed. 16px is now only the least size: a field in a smaller step (`text-sm`, `text-chat`) is 16px, larger ones stay as they are, in inputs, text areas and editable text, at larger text settings too. The app changes nothing. A size written as a number (`text-[13px]`) is not raised, so use the steps.

  **The phone's tab bar has no box.** `ShellBottomBar` drops its fill and its line, which showed as a flat grey band in dark. The tabs stand on one soft layer that starts 32px above them, blurs the page and fades in to its colour, and the current tab's pill holds its icon and its name. The app can delete its own fade above the bar (`[data-slot="shell-bottombar"]::before`). An app that styles the bar's `border-t` or `surface-chrome` finds them gone; the layer is the new `tabbar-veil` utility.

  **The icon and emoji pickers no longer scroll sideways** on a phone: categories, colours and quick picks take a second row when they don't fit.

- Updated dependencies [[`8933453`](https://github.com/vegastack/vegastack-design/commit/8933453347f1fadee9db04cef9bc97533fbb0ffa), [`8933453`](https://github.com/vegastack/vegastack-design/commit/8933453347f1fadee9db04cef9bc97533fbb0ffa), [`8933453`](https://github.com/vegastack/vegastack-design/commit/8933453347f1fadee9db04cef9bc97533fbb0ffa)]:
  - @vegastack/design-tokens@0.49.0

## 0.48.0

### Minor Changes

- [#1265](https://github.com/vegastack/vegastack-design/pull/1265) [`0c9de9e`](https://github.com/vegastack/vegastack-design/commit/0c9de9e55d1bd9ca6637908d2a063126237863eb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **A phone menu's corner and shadow come from one place.** `--drawer-shadow` joins `--drawer-radius` (44px) and `--drawer-scale`: the `shadow-drawer` utility and Dart's `DesignShadows.drawer` both read it, and dark draws the hairline. A page that moves aside over its menu uses these instead of values of its own.

- [#1265](https://github.com/vegastack/vegastack-design/pull/1265) [`0c9de9e`](https://github.com/vegastack/vegastack-design/commit/0c9de9e55d1bd9ca6637908d2a063126237863eb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **`Shell` no longer animates a page change.** Its `routeKey` prop is gone: delete it. The entrance faded a page that was already on screen, so every page change flashed white. A new page or its skeleton is now there at once.

### Patch Changes

- [#1265](https://github.com/vegastack/vegastack-design/pull/1265) [`0c9de9e`](https://github.com/vegastack/vegastack-design/commit/0c9de9e55d1bd9ca6637908d2a063126237863eb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **A page loads only the drawing it shows.** `Illustration`, and with it `Empty` and `PageHeader art`, used to bring all 33 drawings into every page that named one. Each is now a file of its own, loaded the first time it is drawn: in the HTML when the server renders it, and with its space kept until it arrives in the browser, so nothing moves. `illustrationArt(name)` now returns a promise of the drawing.

  `Empty`'s description balances its lines; the base style of a paragraph was winning.

  A `Drawer` opened from another dims the one behind it, as a dialog does. A side drawer or a dialog opens on its first field also when a control before it is switched off: focus used to fall back to the page.

  The `status-pages-01` block matches the app's status pages: a lost page, a closed door and a torn page, drawn on once, "Couldn’t load this page", and `report` for a way to report the error.

- [#1265](https://github.com/vegastack/vegastack-design/pull/1265) [`0c9de9e`](https://github.com/vegastack/vegastack-design/commit/0c9de9e55d1bd9ca6637908d2a063126237863eb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **`TextEdit` keeps words its host couldn't save.** `onCommit` may return the save: `false`, a rejection or a throw leaves the text uncommitted, so the next blur, hide, unmount or `flush()` hands it over again, and a new `value` waits rather than replace it. An older answer never settles newer words. Returning nothing works as before. When the app keeps or drops refused words itself, it calls `markSaved()`: do that before a Discard that remounts the editor, or closing it hands them over once more. A failed save is also reported, once (`reportError`).

  **Who must pass `TextEdit recordId`.** Any host that returns its save and shows one record after another in the same editor, without a `key` per record: a side panel, a next/previous page. A new id ends the last record's edit under its own `onCommit` and starts clean, so refused words never reach another record and a save that never answers holds nobody up. Pass it too when `onCommit` carries something that changes, such as a version: without it, refused words go back to the `onCommit` that refused them. A draft that can give way to another record needs an id of its own.

  **One time in list rows.** `Inbox`, `AgentPanel` and `PeopleStrip` read `RelativeTime`'s ladder (now · 5m · 3h · Yesterday · Mon · 15 Dec · 15 Dec 2025). `RelativeTime format="minimal"` now reads the same and is deprecated: drop it. For how long something has waited, use `Duration`.

  **Rows alike but for their time keep the clock.** `RelativeTime clock`, and `formatRelativeLadder(at, { clock: true })`, read 14:00 · Yesterday, 14:00 · Mon, 14:00 · 15 Dec, 14:00 · 15 Dec 2025, 14:00 once an hour has passed, in the reader's own clock, and are spoken in full. `VersionList` uses it, so two versions from one day are told apart; pass it for an automation's runs too.

  **What the app can delete**

  - `ThreadJumpToLatest` takes `atBottom` and `scrollToBottom` straight from `useStickToBottom`: no `data-active`, `inert`, `tabIndex`, position classes, `onClick` or `MessageScrollerProvider` of your own. It stands over a `ComposerDock` at any depth in it.
  - `ComposerDock` finds what scrolls it each time, so it needs no `key` when the thread moves between a panel and the page.
  - `ReviewBlock layout="list"` takes `barContainer`, the page's own column: the bar stands at that column's foot, last on the page, with no layout from you. `data-slot="review-block-bar"` stays on what sticks, so a rule that lifts it over the phone's tab bar still does.

  **Smaller**

  - A toast never covers an open sheet's buttons, nor the discard question's: it stands above the sheet, or above its footer when there is no room, and follows when the phone's keyboard lifts it.
  - `ThreadMessage` draws its actions with `ReplyRow`, and `ReplyRow`'s icons have tooltips. A message's copy button is named "Copy", as a reply's is. `ThreadStatusWords` stands 8px after the title in a breadcrumb.
  - `TableOfContents`: a long heading takes two lines before it is cut.
  - `DataList`: a phone list of files no longer scrolls sideways at 200% text, with its checkboxes shown.

  **Fixes from the batch's review**

  - `--shell-topbar-height` is the phone bar's 56px at phone width too, so a page sized by it no longer runs 8px long. `ShellColumnHeader` follows it. Setting the token still sets both.
  - `FormDialog`: while `pending`, the ways out work as before (`dirty` asks first); only a second submit is blocked, so a save that never answers traps nobody.
  - `Transcript lineAction`: once pressed, the line's button stays mounted, so a popover opened beside it keeps its place and gives the focus back.
  - `FileChip`: a chip nobody can press copies its whole name ("report.final.pdf"), and a page search finds it.

- [#1265](https://github.com/vegastack/vegastack-design/pull/1265) [`0c9de9e`](https://github.com/vegastack/vegastack-design/commit/0c9de9e55d1bd9ca6637908d2a063126237863eb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Parts and props no app uses are gone.** Each had a replacement for at least one release. Run `npx vegastack-design rename --map r1` and `--map r2` before deleting the old files.

  **A part your app kept may still import one.** `rename` now rewrites those too: files under `components/ui` that `components.owned.json` doesn't list are the app's own. An app-kept `icon-picker` is one. By hand it is two changes:

  - `import { PickerPanel, EMOJI_CATEGORY_ICONS } from "@/components/ui/picker-panel"` → `import { PickerRow, EMOJI_CATEGORY_ICONS } from "@/components/ui/picker-row"`, with the same props.
  - `[data-slot="picker-panel"]` → `[data-slot="picker-row"]`, where it looks up its search field. Without it, opening the picker no longer focuses the search.

  **What went, and what replaces it**

  - `Sheet` → `Drawer` with `swipeDirection="right"` (`--map r2`).
  - `ListPageHeader` → `PageHeader` with `toolbar` and `tabs`.
  - `MiniFaces` → `MiniList` with `from` on each item.
  - `get-app-01` → `download-01`.
  - `RouteTabs` → `ScopeTabs` with links.
  - `ActionListEmpty` (record details) → `<Empty tier="inline">`.
  - The key names re-exported from `shortcuts` → import them from `shortcut-keys`.
  - The old names of the renamed parts, published beside the new ones until every project had moved: `chat-composer`, `chat-skeleton`, `chat-chip`, `chat-work-log`, `chat-subagents`, `chat-task-list`, `chat-message-parts`, `identity-mark`, `identity-mark-picker`, `meeting-icon`, `touchpoint-item`, `status-picker`, `svg-block`, `shell-assistant`, `record-aside`, `agent-name-lazy`, `respond`, `data-cells`, `status-icon`, `filter-bar-managed`, `basis-badge`, `cohort-grid`, `interaction-summary`, `change-line`, `context-ring`, `context-panel`, `picker-panel`, `global-bar` and `make-01`. `--map r1` moves a project over.
  - Replaced parts: `ask-card` and `chat-request-card` → `RequestCard`; `chat-question-card` → `QuestionCard`; `chat-plan-card` → `PlanCard`; `chat-user-bubble` → `ThreadMessage`; `request-status-chip` → `StatusChip`; `digest-group`, `tool-permission-list`, `routine-row` and `side-chat` had no user left.
  - `ComposerAgent` → `ComposerMeta`'s `agent`; `MessageActions` and `ThreadReplyActions` → `ReplyRow`; `maxLines` on `ThreadMessage` → `clampLines`.
  - `StatEmpty` → `<Empty tier="inline" title="No connection" />`; `EmptyHeroMark` → `Empty` with `art`.
  - `useOverflowFold` → `useOverflow({ fold: true })`; the `accent` module → `accent-scope`.
  - In `thread-block` and `thread-block-rows`: `ChatRow`, `ChatGroup` and their props → `ThreadBlockRow` and `ThreadBlockGroup`. `chat-card`'s own parts of the same names stay.
  - `PreviewCard` no longer re-exports `MiniStages`: import it from `mini-stages`.
  - Props that drew nothing: `lift` on `Card` and `PreviewCard`, `quickActions` on `HomeFrame`, `mark` on `WorkList`, `icon` and `mark` on `InboxEmpty`, `icon` on `DataList`'s `noResults` and on a Board lane's `empty`, and `defaultOpen` on `RecentStrip`.

- Updated dependencies [[`0c9de9e`](https://github.com/vegastack/vegastack-design/commit/0c9de9e55d1bd9ca6637908d2a063126237863eb), [`0c9de9e`](https://github.com/vegastack/vegastack-design/commit/0c9de9e55d1bd9ca6637908d2a063126237863eb)]:
  - @vegastack/design-tokens@0.48.0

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

- Updated dependencies [[`576702c`](https://github.com/vegastack/vegastack-design/commit/576702c44344752d9d29a5c500dc3831d827bd21)]:
  - @vegastack/design-tokens@0.47.1

## 0.47.0

### Minor Changes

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

- [#1261](https://github.com/vegastack/vegastack-design/pull/1261) [`8beb0df`](https://github.com/vegastack/vegastack-design/commit/8beb0dfc58aafcfefc1eabdb367d878d10b30f13) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **The pages outside the app, and drawings at any size.**

  - `SignedOutFrame` is new: the one frame for signing in, a new password, a second step, a connection or an unsubscribe. `SignedOutMoment` is its drawing and line, `SignedOutPanel` the title and form, `SignedOutPanelSkeleton` the wait. The Login block uses it.
  - `OneTimeCodeInput` is new: a six-digit code in one field. A code pastes with the words and spaces around it, a phone offers it from the message, and the `Field`'s label and error reach it.
  - `Illustration` draws crisp at any size: the hand wobble is in the paths, not a filter that tore lines when they grew, and the line keeps its weight past a drawing's use size. New sketches: key, phone and door. An animated drawing now takes a width from CSS.
  - `HeroBand` is a preset of `HeroPanel` (its `children` goes; use `HeroPanel`). `HeroPanel titleAs` also takes `h3` and `p`.
  - `PlaceCard`'s wash is its `Cover`; give a place its `id` so its cover is the same on every screen. A `MediaCard variant="thumbnail"` with no `kind` is a `Cover` too, with a `seed`. A `Cover` whose picture fails shows its `art`.
  - `surface-mesh-wash` is gone: `surface-mesh-faint` is the mesh under a card's own words (`Card pattern="mesh"`), and any still ground lies over a fill of your own with `--wash-ground: transparent`.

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

- Updated dependencies [[`8beb0df`](https://github.com/vegastack/vegastack-design/commit/8beb0dfc58aafcfefc1eabdb367d878d10b30f13), [`8beb0df`](https://github.com/vegastack/vegastack-design/commit/8beb0dfc58aafcfefc1eabdb367d878d10b30f13), [`8beb0df`](https://github.com/vegastack/vegastack-design/commit/8beb0dfc58aafcfefc1eabdb367d878d10b30f13)]:
  - @vegastack/design-tokens@0.47.0

## 0.46.1

### Patch Changes

- [#1262](https://github.com/vegastack/vegastack-design/pull/1262) [`41df6c9`](https://github.com/vegastack/vegastack-design/commit/41df6c9a1b3b8e1b5d994196cd77569fd165c6b4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `Logo` and `ConnectionIcon` show Google Workspace, Gmail, Google Drive, Google Calendar, Google Contacts, Microsoft 365, Outlook and OneDrive as their own logo only: while it loads or if it fails there is no letter and no blank plate, and the space keeps its size and accessible name (`data-state="empty"` on `Logo` for a site icon). `ConnectionIcon` takes `google`, `google_workspace`, `microsoft_365`, `outlook`, `outlook_contacts`, `microsoft_calendar` and `microsoft_contacts`; the suites draw Google's and Microsoft's official marks. Those two marks are now transparent PNGs, artwork unchanged, so they sit on any background; the phone gets `assets/brands/google.png` and `assets/brands/microsoft.png` with `kBrandPngMarks` to name them, and keeps their SVGs. Every other provider, company and custom connection keeps its fallback.

- Updated dependencies [[`41df6c9`](https://github.com/vegastack/vegastack-design/commit/41df6c9a1b3b8e1b5d994196cd77569fd165c6b4)]:
  - @vegastack/design-tokens@0.46.1

## 0.46.0

### Minor Changes

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Drawer is the one overlay for forms and record editing (OVL-33): from the side on desktop, from the bottom on a phone and a narrow window. `dirty` asks "Discard changes?" before Escape, a press outside, a swipe, the × or a `DrawerClose` loses unsaved changes, and `discard` changes the words; closing it yourself after a save never asks. New: `size="xl"` (64rem), `DrawerAction`, `DrawerSection` with its label and description, and `DrawerBody gap` (the body is now a column 16px apart). Any bottom drawer on a phone has the grab handle and the stacked footer, and sits above the keyboard with the field being typed in in view. A drawer with a close × opens onto its first field or control. `FormDialog` now opens in the Drawer by default and takes `dirty`; `layout="dialog"` keeps it centred. `Sheet` is deprecated and is Drawer underneath: a side sheet on a phone is now a bottom drawer, no longer a full screen, `default` is 24rem wide and `lg` 40rem, and `showOverlay` is ignored. Move over with `npx vegastack-design rename --map r2` (now the default map), which also moves `side` to the root as `swipeDirection` and lists what it can't read. The phone twin is `AppFormDrawer`.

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

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Settings and system parts (R2 slice 2, DS-3.7 and DS-3.8). **SettingsRow** opens something with `href` or `render`: the whole row is the one link or button, with a hover fill 6px inside the card, `meta` before a chevron (`affordance` for a pick-list or an action) and `lead` for an icon, logo or avatar. `tone="destructive"` writes a red row, `layout="inline"` a muted 120px label with its value beside it. Rows and `SettingsMatrix` part by inset dividers that start at the text. `SettingsSection` takes a `footnote`, and `SettingsCardSkeleton` is the card while it loads. New: **SettingsCapsule**, **SettingsAccountCard**, **MeterRow**, **ChoiceCarousel** with `ThemePreview`, **DayToggleGroup** (ISO days, 1 to 7), **ConnectNotice**, **Marquee** and the block **download-01**, which replaces `get-app-01` (kept until `/download` moves). `TruncatedText position="middle"` keeps both ends of an address. **Illustration** gains `sketch-people`, `sketch-disconnected`, `sketch-expired` and `sketch-cancelled`, and `animate`: `draw` draws a drawing on once and `erase` runs it back as it leaves, with `onAnimateEnd` (tokens `duration-draw` 800ms and `duration-draw-exit` 400ms; `DesignMotion.drawMs` and `drawExitMs`). `SortableList handle="row"` replaces `handle="hover"`: the whole row drags with no handle, and Move up and Move down sit in its ⋯ for the keyboard; `OptionListEditor` pages and `StatusGroupEditor` use it, and `OptionListEditor` loses its own `handle` prop.

- [#1258](https://github.com/vegastack/vegastack-design/pull/1258) [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **`skeleton-sweep`** moves its band by `transform`: its clock on the root repainted the whole page on every frame while one skeleton showed. Skeletons that load together still sweep together. `--vs-sweep-x` is gone. A linked `Card pattern="mesh"` shows its hover and focus fill again.

- Updated dependencies [[`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6), [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6), [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6), [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6), [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6), [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6), [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6), [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6), [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6), [`52aca65`](https://github.com/vegastack/vegastack-design/commit/52aca65dab6e5169ef0bca41c8188b06f67b78e6)]:
  - @vegastack/design-tokens@0.46.0

## 0.45.3

### Patch Changes

- [#1259](https://github.com/vegastack/vegastack-design/pull/1259) [`a75b828`](https://github.com/vegastack/vegastack-design/commit/a75b8285356ae088a47c4f63ead83ec06920bd0c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **`doctor` accepts `text-display-*` and `shadow-overlay` again.** Both were deleted in the reset and came back as the serif display ramp (TYP-22) and the overlay elevation, but the retired list still rejected them, so an app using the documented classes failed its audit. Only the old `--shadow-overlay` variable stays retired. A test now fails when a retired rule matches anything the current tokens define.

## 0.45.2

### Patch Changes

- [#1250](https://github.com/vegastack/vegastack-design/pull/1250) [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **The check-in hero no longer turns black.** Half way through each loop `surface-aurora` had slid its colour fields off the card, which left the bare surface. The hero grounds are rebuilt: a solid tinted base, and moving layers that never leave the card and move by `transform` alone, with no filter or blend mode. The ground is its own element behind the content, so the host keeps its `::before` and `::after`. `surface-conic` turns the same way, a little softer so text in its corners reads. In dark the fields are laid a little lighter, so secondary text keeps 4.5:1 where they overlap. The phone gets the same geometry (`DesignHero.auroraDrift`, `auroraOverhang`, `auroraMixLight`, `auroraMixDark`); `auroraSizes` and `auroraSaturate` are gone.

- [#1250](https://github.com/vegastack/vegastack-design/pull/1250) [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Cards answer hover with a background fill only** (MOT-20, operator 2026-12-22). `Card`, `PreviewCard`, `TemplateCard`, `AgentCard`, Home's starter cards and `get-app-01` no longer widen, lift, move or gain a shadow. The `lift` props of `Card` and `PreviewCard`, and the `hover-lift` and `hover-lift-fill` utilities, are deprecated: they give the same plain fill and go in R3. `MediaCard` keeps the place of its ⋯, so the title no longer shifts when it shows.

- [#1250](https://github.com/vegastack/vegastack-design/pull/1250) [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `Shell` animates the page only on a route change. Before, every refresh, revalidation and loading state that finished faded the whole page out and slid it back in, which looked like a flicker. Pass the pathname as the new `routeKey` prop to keep the page's entrance; without it the page simply swaps. It now animates `ShellMain` itself instead of running a view transition, so the rail, column, bars, toasts and open drawers never move, and it works in every browser.

- [#1250](https://github.com/vegastack/vegastack-design/pull/1250) [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **`skeleton-sweep`** moves its band by `transform`: its clock on the root repainted the whole page on every frame while one skeleton showed. Skeletons that load together still sweep together. `--vs-sweep-x` is gone. A linked `Card pattern="mesh"` shows its hover and focus fill again.

- Updated dependencies [[`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43), [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43), [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43), [`3168bfd`](https://github.com/vegastack/vegastack-design/commit/3168bfd37c6fa7e000b21b5c55650d7299e6af43)]:
  - @vegastack/design-tokens@0.45.2

## 0.45.1

### Patch Changes

- [#1244](https://github.com/vegastack/vegastack-design/pull/1244) [`4134094`](https://github.com/vegastack/vegastack-design/commit/413409495d40b105a7595f61dca1ba1328cc0ece) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **FileCard**, **FilePreview** and **PageHeader** load what they draw only when they draw it. A row or tile `FileCard` no longer carries the previewed card: `size="lg"` loads `FilePreview` the first time one shows, and keeps the preview frame, its name and three lines in place until then. `FilePreview` loads the file viewer's readers (file head, CSV, PDF thumbnail) the first time it reads a file, and the Markdown renderer the first time a Markdown or Word preview shows. Before, a page with any file card shipped the whole viewer up front, including the audio and video players, the deck and `marked` (about 200 KB gzip on a product page). `PageHeader` loads `ListToolbar` (its search, filters, menus and sheets) only for a header with `toolbar`: a section heading or a record page header no longer carries it (about 45 KB gzip). Server rendering draws the toolbar in place, and until its code arrives the row keeps its height. Behaviour and accessibility are unchanged.

## 0.45.0

### Minor Changes

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 The type ramp gains `text-small` (13/20), `text-chat` (15/24; 16/24 on phone), `text-2xs` (11/14), `text-document` (16/28), and the serif steps `text-quote`, `text-display-sm` (28/34), `text-display-md` (30/36), `text-display-lg` (34/42), `text-display-xl` (46/52) and `text-sheet-title`, all from one source (`tokens/type-platforms.json`) that also writes the phone's `DesignType`. `cn()` keeps each one beside a text colour. Home's greeting reads `text-display-sm` and a Library title `text-display-lg`; `text-reading-title` ships until R2. See [Typography](/docs/foundations/typography).

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 `vegastack-design rename [--dry-run] [--map r1] [--root <dir>]` moves an app onto renamed parts in one commit: it rewrites imports, re-exports, dynamic imports, `vi.mock` paths and references that resolve to a renamed registry module (with the app's own `typescript`, so nothing new installs), keeps a file's name where the new one is already taken, adds the props a rename needs (`<AgentName lazy variant="compact">`), and renames the retired token, class and `data-slot` strings. Registry copies and generated files are left to the pull and their generators.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Design-refresh tokens for every platform. Colours: `task-*` and `priority-*` (aliases of the tag hues), `scrim-menu`, `scrim-drawer`, `scrim-sheet`, `scrim-palette`, `glass-fill`, `glass-highlight`, `glass-shadow` (`glass-edge` is now 7%), and `thread-hairline` (`chat-hairline` ships until R2). File tiles: `file-<kind>` with `-subtle` and `-text` for 15 kinds plus `file-mono`, each gated by contrast-check. Heroes and patterns: `hero-a/b/c`, `hero-ink`, `hero-ink-muted`, the lilac and warm tones, `pattern-*`, `skeleton` and `skeleton-highlight` (dark 17%). Space and behaviour: `space-*`, `row-inset`, `thread-*` rhythm, `bubble-padding-*`, `container-page`, `corner-popover`, `corner-composer-inner`, `corner-tile` at 28%, and `behaviour-*` timings, which `TIMINGS` and `FLOATING` now read. The phone gets `DesignColors`, `DesignFileColors`, `DesignHero`, `DesignSpace`, `DesignShadows` and `DesignBehaviour`; email tokens composite through the same converter.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 Three design skills ship in `@vegastack/design`: `vegastack-screen-review` (screenshot review and the design parity check: default accent and teal, the accent × state matrix, the slop list), `vegastack-pages` (page anatomy by record kind, the Inbox split, boards, forms, empty states) and `vegastack-words` (the product's glossary, generated from copy.md, and the Never list by context). They replace the maintainer skills `craft-review`, `page-patterns` and `ui-copy`.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 The `vegastack-consume` agent skill is now `vegastack-setup`, and it covers the phone's design-system pull. The `vegastack-brand` stub is gone. `vegastack-design skills install` removes the skills this package used to ship under older names (`vegastack-brand`, `vegastack-design-system`, `vegastack-design-audit`, `vegastack-consume`) and never touches a skill it did not ship.

### Patch Changes

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `vegastack-design rename`: when a barrel's `export *` moves to a renamed part, the old names it keeps as aliases now re-export types with `export type { … }`, read from the part's own copy, so the barrel compiles under `isolatedModules`.

- [#1240](https://github.com/vegastack/vegastack-design/pull/1240) [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 R1 keeps every export an app already imports: `shortcuts` re-exports `ShortcutKeys` and its helpers again, `relative-time` keeps `TimeZoneScript`, `ThreadMessage` still reads `maxLines` when `clampLines` is not set, and `accent` re-exports `accent-scope` so both share one accent store (all deprecated until R2). `deltaTone` lives in the server-safe `number-format` lib, so a server-rendered `PeriodSummary` or `ChangeLine` with a change no longer calls into a client module. `vegastack-design rename` follows a namespace or dynamic import through the file's own scopes (a same-named local is never touched), moves a dynamic import's path with exports that land in another module, handles `(await import(…)).X`, `import("…").X` types and `vi.mock` factory keys, keeps a barrel's `export *` old names as aliases, rewrites module paths only in module syntax, adds JSX props only where the imported part renders, and lists the seven `chat-work-log` exports with no `work-log` twin for a hand edit instead of writing imports that cannot compile.

- Updated dependencies [[`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682), [`2f25722`](https://github.com/vegastack/vegastack-design/commit/2f2572221d91092b8c37d0872e5d2d43775d4682)]:
  - @vegastack/design-tokens@0.45.0

## 0.44.0

### Minor Changes

- [#1227](https://github.com/vegastack/vegastack-design/pull/1227) [`b7ff2be`](https://github.com/vegastack/vegastack-design/commit/b7ff2bec8db8cd7f07b1a50ad3bb07609800e119) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 `vegastack-design check-updates` says what a pull deletes and installs when a release removes an item, drops a file from one, moves a file to another item or renames one. Each installed copy is resolved, by where its target lands (the resolver `owned-files` uses, so `@ui/…`, `@lib/…`, `@hooks/…`, `@components/…` and block targets all count), against the whole registry index, with the item it came from as recorded in `components.owned.json` (or, before a project has one, its provenance header). Every item row has `files`, `obsolete` (copies no item ships any more), `moved` (`{ file, to }`) and `replacedBy` (its replacements in the release's migration manifest, `rename-map.json`, now shipped with the CLI; `--rename-map <file>` reads another). An item the registry no longer has is `removed` (it was `missing`), with the copies to delete as its `files`; a replacement the project does not have yet is a `new` row. `--json` also lists every obsolete path and move at the top level. Obsolete, moved, removed and new all count as actionable for `--fail-on-update`. A headerless copy that no item ships and no record names is the app's own and never reported. `owned-files` reads the same record (the record wins over a header) and reports `obsolete` and `moved`. `check-updates` and `owned-files` now finish writing a large `--json` report before exiting, so a pipe reader gets all of it. [docs](/docs/install)

## 0.43.1

### Patch Changes

- [#1210](https://github.com/vegastack/vegastack-design/pull/1210) [`0d976c0`](https://github.com/vegastack/vegastack-design/commit/0d976c0df16e3a0efa05fbb42fa8e3b39d56fb4e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **File viewer: numbers line up in sheet previews** (polish B, micro-craft 5). A CSV or workbook column whose filled cells are all numbers ("1,840", "-3.5", "₹2,350", "12%") reads right-aligned in tabular figures, with its header over its values. Text and code columns ("A-03", "DRV-36") stay left-aligned.

  **Document titles in Geist Serif** (polish B, L3/R3). `DocumentLayoutTitle` — a Library page's title — reads in the reading role, Geist Serif 32/40 (`text-reading-title`), in place of 30/36 semibold sans; its skeleton reserves the 40px line. The text column stays the 720px measure. `cn()` keeps `text-reading-title` beside a text colour (it was dropped by `text-foreground`, on Home's opening line too).

## 0.43.0

### Patch Changes

- [#1199](https://github.com/vegastack/vegastack-design/pull/1199) [`0243aa1`](https://github.com/vegastack/vegastack-design/commit/0243aa1bd1b44f48b89af9a040c493e16e53c1f9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Mention chips show every record state, and plain references and app links become chips.

  - **InlineChip**: new states, each a prop and a field of the provider's `state(kind, id)` (the
    provider's answer applies wherever the chip doesn't pass its own): `restricted` (a lucide lock,
    "Restricted `<noun>`", never a link), `deleted` ("Deleted `<noun>`", never a link), `trashed` (the
    title muted with an "In Trash" tag; with `canRestore` and `onRestore`, Restore shows on hover or
    focus and is a tab stop), `former` (muted), `loading` (the stored label, pulsing, `aria-busy`) and
    `self` (the soft blue "you" tint). `label` in the state is the record's current name and wins
    over the stored one. A restricted or deleted chip never shows its stored name, key, photo, card
    or preview. Every state keeps the one glyph box (ICO-10, C31).
  - **InlineChip**: every kind now wears the one neutral chip, a person included; only the reader
    themselves (`self`) is blue.
  - **InlineChipResolver**: `ref(text)` and `appLink(href)` name the record a plain reference
    (`#889`, `P-12`, `R-12`) or an app link stands for. `MarkdownView`, and so `TextEdit`'s read
    view and `Comments`, draw each as its chip when the hook answers, never inside a code span or a
    link's words, and redraw when the provider changes.
  - **LinkProvider**: `origins` lists every address the workspace's app answers on; a full address
    on any of them stays in the app. It defaults to the current page's origin and adds to `origin`.
    `appOrigins(links)` returns them all, and `inAppPath` takes one origin or a list.
  - **FieldCell**: a restricted, unavailable, deleted or trashed link target draws as its chip's
    state instead of a bare "Restricted", "Unavailable" or "Deleted"; a long text's mentions in a
    grid cell are one chip each, clipped at whole chips (a chip that doesn't fit is left out, never cut) with the whole line on hover and focus.
  - **Comments**: an outside address in a comment shows as its site's link chip, as in chat.

- [#1199](https://github.com/vegastack/vegastack-design/pull/1199) [`0243aa1`](https://github.com/vegastack/vegastack-design/commit/0243aa1bd1b44f48b89af9a040c493e16e53c1f9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Provider logos, the way integrations pages show them** (ICO-11). `BrandLogo` draws a provider's official mark from its own brand kit, unaltered and in its own colours, the kit's light or dark file by theme — GitHub, Slack, Microsoft (for a Microsoft account), OpenAI and OpenRouter — and, where a provider's terms need consent we don't have or state no clause permitting an app's use (Google and its products, Outlook, Anthropic, Claude, ChatGPT, Codex, Copilot, Cursor, MCP), its own site icon through the host's favicon route, then its first letter. New brands: `github`, `microsoft`, `outlook`, `google-calendar`, `google-contacts`, `google-docs`, `google-drive`, `google-sheets`, `google-slides`. New `iconUrl` prop and `brandIconUrl`; the site-icon check is a client leaf, `brand-logo-client`. `ConnectionIcon` draws a built-in connection as its provider's `BrandLogo` (now `google_docs`, `google_sheets`, `google_slides`, `microsoft`, `outlook_mail`, `outlook_calendar` too) and is server-safe; `iconUrl` is given the site and the product's page. ⚠️ The Simple Icons monochrome glyphs are gone: Anthropic, Claude, Claude Code, Google, Gmail, Gemini, Copilot and MCP show their site icon instead, so a host without the `/api/favicon` route passes `iconUrl`. Every mark's source and licence clause is in the code and in Brand Logo › Provenance.

  - `BrandLogo` and `ConnectionIcon` gain an `xs` 12px badge size. A mark that would draw below its kit's
    minimum (Slack's 16px) shows the provider's site icon instead; Thread Row's Slack origin badge
    uses `xs`.

- Updated dependencies [[`0243aa1`](https://github.com/vegastack/vegastack-design/commit/0243aa1bd1b44f48b89af9a040c493e16e53c1f9), [`0243aa1`](https://github.com/vegastack/vegastack-design/commit/0243aa1bd1b44f48b89af9a040c493e16e53c1f9), [`0243aa1`](https://github.com/vegastack/vegastack-design/commit/0243aa1bd1b44f48b89af9a040c493e16e53c1f9)]:
  - @vegastack/design-tokens@0.43.0

## 0.42.0

### Minor Changes

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Record anatomy to the operator's Amendment 5** (R2–R6; TYP-22, TYP-21 and API-51 amended). R3: AI text reads as ordinary text — `RecordBrief` is two sentences in Geist Sans body text (`text-sm`, the normal ink), `HomeOpening` reads at the airy body size (`text-base`), a thought for the day is `text-lg`, and `EmptyHero`'s headline is Geist Sans 18/600. Geist Serif keeps only `text-reading-title`, for Library documents; `text-hero`, `text-opening` and `text-quote` (and the Flutter `serifHero`, `serifOpening`, `serifQuote` steps) are retired, so replace them with the stock sizes above. R4: `RecordOverviewSection` takes `empty`, `emptyLabel` and `emptyStarter` — an empty section is one quiet line and one starter, or folds away, never a heading over nothing; `UpNext` takes `emptyStarter` and reads "Nothing scheduled"; `PeopleStrip` takes `emptyLabel` and `emptyStarter`. R5: `RecordHeader` gains `actions`, up to two everyday actions before the primary ("Contact ▾" through `ContactMenu`), wrapping under the title on a narrow header; `MoreDetails` guidance puts the handy facts (phones, emails, website, address, domains, tier, tax id, custom fields) up front and only rare fields under "More details". R6: `PeopleStrip` is now small people cards in a wrapping grid — face, name, role, `lastTouch` (relative) and the strength meter — on the surface step, titled by the section ("People at ABC Contractors"). `ContactValue`'s Call, WhatsApp, Email and Copy now float over the value's end on a raised chip, so a phone reads whole at rest in a 320px panel. R2: the company record preview now sits its side panel flush to the top bar.

  `PreviewCard` gains `meta` (one fact at the end of the title's line, R7) and `inline` (a compact living line under the title for a card with no cover); related deals are compact cards — title and amount, the stage track, when it closes — never an empty preview frame. `PersonAvatar` draws the same two initials at every size (`personInitials`: first and last word, or a one-word name's first two letters); the 16 and 20px steps no longer drop to one letter. `RelativeTime`'s tooltip box aligns a short label to its end, so times in a trailing column share one right edge. `PeopleStrip`'s grid is one, two (from 488px) or three (from 736px) columns with an odd last card spanning the row in two, and past `max` it shows `max - 1` people and the "+n more" card.

  `UpNext` holds the owner's slot on every row, before the date, so its dates end on the row's edge like every other list's times. A ghost button last in `SectionHeader`'s action or `RecordHeader`'s actions is pulled out by its own inline padding, so its label ends on the content's edge (optical alignment).

### Patch Changes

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

- [#1193](https://github.com/vegastack/vegastack-design/pull/1193) [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Polish Phase A release blockers from the in-app gate** (TYP-21 and BRD-14 amended). `text-page-title` now carries its weight, 600 (`--text-page-title--font-weight`), so every page title is 26/600 from the one utility: `RecordHeader`'s title rendered at 400 because the step carried no weight, and `PageHeader` drops its now-redundant `font-semibold`. The docked record panel keeps the surface tone and draws one hairline on its inner side only (`border-s`, facing the work), with nothing at the top bar or the frame's edge (R2). A tone step large enough to read alone fails AA in light: 0.968 fails 27 ink gates and 0.979 fails 9. So, per R1, it carries an edge, and `contrast-check` gates it. Floating below its dock width, the panel is a raised layer: `bg-raised`, its hairline and `shadow-lg`. `BreadcrumbTrail compact` shows the parent's name whole or not at all: when its room is too tight for the name, the link drops to ‹ alone, still named "Back to …", never "Projec…". A phone's top bar draws no divider before ▥. `RecordHeader`'s `description` is what the record is for, never a fact the side panel shows (type, place, status, owner, source, dates); the company and lead previews move "Contractor · Pune" and "Inbound from the website" out of the header. Nothing was removed from the API: `meta` and `chips` were already removed in this release.

- Updated dependencies [[`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3), [`9afdf52`](https://github.com/vegastack/vegastack-design/commit/9afdf52b79e0438359be5c2d472b1cb1078fd8e3)]:
  - @vegastack/design-tokens@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies [[`987325d`](https://github.com/vegastack/vegastack-design/commit/987325d377a9b8acc66c13ff08a8289edc9b080a)]:
  - @vegastack/design-tokens@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies [[`8c9c45e`](https://github.com/vegastack/vegastack-design/commit/8c9c45e84457419ef48222e1ed22a6f523d161a6)]:
  - @vegastack/design-tokens@0.40.0

## 0.39.0

### Patch Changes

- [#1141](https://github.com/vegastack/vegastack-design/pull/1141) [`167e8d7`](https://github.com/vegastack/vegastack-design/commit/167e8d7339021f05ec9e9e1482b1952b475e03bc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **Geist Serif and the Check-in gradient**: the serif is Geist Serif, with two named steps, `text-opening` (34/40, Home's opening) and `text-quote` (22/30, the thought for the day), each carrying the serif itself (TYP-21 amended). The Check-in card's gradient is `bg-check-in` over six `check-in-*` tokens in light and dark, contrast-gated (COL-28). The Flutter app gets `dist/type.dart` and `dist/checkin_gradient.dart`, and every Dart file's header names `scripts/pull-design-tokens.sh`. `cn` merges the two new steps as font sizes.

- Updated dependencies [[`167e8d7`](https://github.com/vegastack/vegastack-design/commit/167e8d7339021f05ec9e9e1482b1952b475e03bc)]:
  - @vegastack/design-tokens@0.39.0

## 0.38.2

### Patch Changes

- [#1133](https://github.com/vegastack/vegastack-design/pull/1133) [`ebf9477`](https://github.com/vegastack/vegastack-design/commit/ebf94772954aea47c74e7afc29407132914325a3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 The analytics chart kit matches the Analytics design board. New: **Stack Bar** (parts of one whole as one segmented bar, with a count and share row per part, coloured by meaning) and **Change Line** (one plain line of a period's figures and their changes, with one action). **KPI Card**: a 30px semibold value with its `unit` muted beside it, the sparkline beside the value, `delta.vs` ("vs previous") in muted ink, a `warning` delta tone, a `notice` chip in place of a change, and the basis badge (Measured included) with the freshness on its own line; 16px padding and a 16px grid gap. **Chart Card**: Measured shows, the freshness ends the sub-line (a "Since" chip beside the title when the range starts before recording), the title stays on one line, the border darkens on hover, `attached` marks the chart the Assistant is asked about, empty and error are centred (error with an icon, Retry with ↻), loading shows text bars over a box, custom content can stand in for the chart while the payload keeps the table, CSV and full screen, `onDownloadCsv` works without a payload, and `layout="chat"` keeps Full screen in view and puts the footer, Sources and the AI line under the card. **Full screen** covers the window with one header row, the chart in its card and a **Data** section (newest first, ten then Show all, a list on a phone). **Charts**: solid lines told apart by hue (only the comparison is dashed), a 0.2 area under one line, hover markers, a hover band on bars, a selected bar underlined with the rest set back, ranked bars without a track in 32px rows (and an optional `marker` column: `lock` draws a lock before the name and a muted bar, for a row the reader can't open), a dashed boundary with a "Since" label where recording starts (only whole buckets before it hatched, a finer hatch), and a Fewer–More key under heatmaps. Legends are muted text with square swatches; the tooltip uses popover colours and sans tabular values; table dates drop the weekday. **Funnel Chart** and **Cohort Grid** follow the board. **Basis Badge** is borderless with a `size="sm"`. **Range Picker** gains `appearance="chips"` (a range pill and a Compare pill) and shows a preset's dates as its tooltip; **List Facet** gains `emptyValue` ("Space All spaces"); **Searchable Select** gains `renderTriggerContent`.

## 0.38.0

### Patch Changes

- Updated dependencies [[`01878f4`](https://github.com/vegastack/vegastack-design/commit/01878f468c85e7424e40fabe877bf82dbe66ddfb)]:
  - @vegastack/design-tokens@0.38.0

## 0.37.0

### Patch Changes

- Updated dependencies [[`ad56894`](https://github.com/vegastack/vegastack-design/commit/ad568945eaba350a15b5a633061dca2dd94e3d89)]:
  - @vegastack/design-tokens@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies [[`2d73c3b`](https://github.com/vegastack/vegastack-design/commit/2d73c3b268a93253fe9fda04a72b3275f29387c8)]:
  - @vegastack/design-tokens@0.36.3

## 0.36.2

### Patch Changes

- [#1109](https://github.com/vegastack/vegastack-design/pull/1109) [`fca7484`](https://github.com/vegastack/vegastack-design/commit/fca7484fe84efbdb13f0aec787e506096f6096ea) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `PermissionTable` (new): targets in folding groups, each answered with one of the caller's options through a `PermissionMenu` chip — inherited ("From …"), mixed, locked, overridden and lockable rows with a lock column that keeps every answer lined up, a warning on a chosen value, rules under their rows with Lock, Edit and Remove, "Use the default", search past 50 targets and "Show all" past 50 in a group. Every word it draws is rewordable through `labels`, and `actions` puts extra controls on a row. `PermissionTableSkeleton` holds its shape while it loads.

## 0.36.1

### Patch Changes

- [#1102](https://github.com/vegastack/vegastack-design/pull/1102) [`a4a5234`](https://github.com/vegastack/vegastack-design/commit/a4a5234c19876ce040e9b2f90df88cb22e8adede) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Media players: a video starts at its `defaultPlaybackRate` even before anyone points at it (the overlay's controls mount only then), and a speed the viewer picks is no longer reset to the default when the overlay hides and shows its controls again; the chosen speed survives a source reload, and `onPlaybackRateChange` still fires once per change. New export: `applyDefaultPlaybackRate`.

## 0.36.0

### Minor Changes

- [#1101](https://github.com/vegastack/vegastack-design/pull/1101) [`d8d95a1`](https://github.com/vegastack/vegastack-design/commit/d8d95a16ac888ff1aec6be6acfb3eafb55d3c113) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Transcript: segments take optional `words` (`TranscriptWord`: start, end, text) and the new `currentWordTime` prop marks the word playing in the current line — a highlight in the mark ink, not an underline; only the current row re-renders as the word moves, and a search shows the line's text with its matches.

## 0.35.0

### Minor Changes

- [#1100](https://github.com/vegastack/vegastack-design/pull/1100) [`52abea0`](https://github.com/vegastack/vegastack-design/commit/52abea005bdabda712282f08da1ccb9feec3edd5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Media players (MediaPlayerControls, VideoPlayer, AudioPlayer): chapters split the scrubber (and the waveform) into segments, and the current chapter's title opens a chapter list. `markers` are now clickable pins — a comment's count or a reaction's emoji, one tab stop with arrow keys between them — that seek and call the new `onMarkerSelect`; pins that sit together share one. The hover card shows a storyboard thumbnail from a WebVTT sprite track (`storyboard`, with `toStoryboardTime` for an edited version) on every variant. Speed is a menu on every player ("1.2×", 0.75–2× by default) that lists a `defaultPlaybackRate` outside the list; `onPlaybackRateChange` fires once per change. The gear holds only Quality and appears only with `qualityOptions`. New exports: `formatPlaybackRate`, `speedMenuRates`, `parseStoryboardVtt`, `MediaStoryboard`, `MediaStoryboardCue`.

## 0.34.0

### Minor Changes

- [#1099](https://github.com/vegastack/vegastack-design/pull/1099) [`26cd2b0`](https://github.com/vegastack/vegastack-design/commit/26cd2b053d6b54ea563f8ebe7070844b181b7bb5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 ChatMessageParts: a turn waiting on another agent it handed work to (`waitingOn: "agents"`) reads "Waiting on @handle" (the running hand-off's subject; "N agents" for several) instead of "No news for a while". ChatWorkLog exports `toolNameOf`.

## 0.33.0

### Patch Changes

- Updated dependencies [[`272434b`](https://github.com/vegastack/vegastack-design/commit/272434ba45a8820a53dab8acecd404032f381766)]:
  - @vegastack/design-tokens@0.33.0

## 0.32.1

### Patch Changes

- [#1091](https://github.com/vegastack/vegastack-design/pull/1091) [`86b10f9`](https://github.com/vegastack/vegastack-design/commit/86b10f9b8727f0085b11785ab638277d5b94645c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Tool permissions v2: Always allow, Needs approval and Blocked, an All tools row, Use the default and an Applies to switch.

  - `ToolPermissionList`: `ToolAnswer` is `"allow" | "ask" | "block"` (`auto_check` is gone). The menu and the rule lines read Always allow ("Runs without asking."), Needs approval ("Asks a person each time.") and Blocked ("Never runs. The agent isn't offered it."). A followed answer reads `From {inheritedFrom}` (was "Inherited from …").
  - `ToolPermissionRow.kind` gains `"all"`: the whole source's row, drawn first above the classes with its own answer menu and no fold toggle, its label lined up with the class labels. `ToolPermissionRow` is a union on `kind`: class and tool rows require `class`; the `all` row takes none, and its `children` are never drawn. A class row with no tools keeps the › column empty so every label lines up.
  - "Use the default" replaces "Use inherited" in a row's ⋯ and becomes the last item of the answer menu while the row holds its own rule, described `Follows {defaultFrom}.` (new `ToolPermissionRow.defaultFrom`); `onUseInherited` keeps its name. "Add a condition" is always its own quiet icon button.
  - New `note` (one muted line under the header) and `scope` (`{ value, options, onChange }`, a segmented `ToggleGroup` named "Applies to" at the header's end) on `ToolPermissionListProps`; new `ToolPermissionScope` type.
  - `PermissionMenu`: optional `onReset`, `resetLabel` (default "Use the default") and `resetDescription`, a quiet item after the levels and a separator.
  - `RunTimeline`: `decision.answer` is `"allow" | "ask" | "block"`. `AskCard`: `answeredVia: "auto_check"` reads "by Auto-check".

## 0.32.0

### Patch Changes

- Updated dependencies [[`5dbdd25`](https://github.com/vegastack/vegastack-design/commit/5dbdd2546d408b19819d0fb780d5b4eed1b3dd9a)]:
  - @vegastack/design-tokens@0.32.0

## 0.31.0

### Patch Changes

- Updated dependencies [[`a9554b7`](https://github.com/vegastack/vegastack-design/commit/a9554b71a0ecb935adc916c00e03b092c687d10c)]:
  - @vegastack/design-tokens@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies [[`e48c460`](https://github.com/vegastack/vegastack-design/commit/e48c4607bc38a8fdfdd70dd8e79f60ab33afd121)]:
  - @vegastack/design-tokens@0.30.0

## 0.29.5

### Patch Changes

- [#1085](https://github.com/vegastack/vegastack-design/pull/1085) [`11cb1a5`](https://github.com/vegastack/vegastack-design/commit/11cb1a5e040652186aede0a0ee4858a494d3602d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `ContextPanel` and `ContextRing` say "context", as agent harnesses do: the panel's title is "Context" (was "Chat memory"), the legend's last row is "Left" (was "Free"), and the ring's accessible name is "Context 26% used". Docs follow; the props are unchanged.

## 0.29.4

### Patch Changes

- [#1084](https://github.com/vegastack/vegastack-design/pull/1084) [`51bb505`](https://github.com/vegastack/vegastack-design/commit/51bb505343935cc097b093e1ca8484f4439a3c42) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `ContextPanel` speaks the agent harness's words by default: the note under the legend says "Auto-compacts at 90%" (was "Older messages are summarised at 90%."), and the button says "Continue in a new chat", "Starting" while it runs (was "Summarize now" and "Summarizing"). `ContextRing`'s docs and its panel follow; the props are unchanged. `ChatChip`'s doc comment says "partially done".

## 0.29.3

### Patch Changes

- [#1082](https://github.com/vegastack/vegastack-design/pull/1082) [`6cd1785`](https://github.com/vegastack/vegastack-design/commit/6cd1785139ed15cd95e791892f84436808ae4327) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `TaskList` and `ChatTaskList` fold long lists: finished items (done and skipped) fold into one "N done" row, the live item and up to eleven to do stay in view, and the rest fold into "+N more"; each fold opens in place with the height motion. A finished group (`members`) counts each member and shows them nested. `TaskList` gains `openFolds`, `defaultOpenFolds` and `onOpenFoldsChange` (`expanded` still opens both; Show less and `labels.showLess` are gone). `SubagentsBlock` rows say how a finished Subagent's part went from `outcome` and `outcomeReason`: Done (the only check), Partially done and Couldn't finish with the reason and Retry, and Finished with "No outcome reported", which is also how a finished output with no `outcome` reads (never as done); the settled line counts "partially done", "couldn't finish" and "no outcome reported". A row or fold row holding focus stays where it is while the list moves on.

## 0.29.2

### Patch Changes

- [#1081](https://github.com/vegastack/vegastack-design/pull/1081) [`3a48c3e`](https://github.com/vegastack/vegastack-design/commit/3a48c3e41f84b55117a137ccad9120c586b08684) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `NavTreeItem` takes `quiet`: the same place listed again (Favourites, Recent) keeps the neutral selected fill, so one row wears the accent. A filled button in `AlertAction` is ink in every accent, and inline chips in prose keep their own colour (COL-27). Black is unchanged.

## 0.29.1

### Patch Changes

- [#1080](https://github.com/vegastack/vegastack-design/pull/1080) [`b128679`](https://github.com/vegastack/vegastack-design/commit/b128679a2283a559692822ab0cd1a605605c1906) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Selected toggles, toggle groups, composer chips, question options, choice fields and picker cells keep a neutral outline around their grey fill in every accent (COL-27); Black is unchanged. `AccentPreview`: the last tile lines up from the top like its neighbours, and the sentence starts at the navigation rows' edge. `InfoHint`'s link takes the colour once the page wears one.

## 0.29.0

### Patch Changes

- [#1079](https://github.com/vegastack/vegastack-design/pull/1079) [`c5774ef`](https://github.com/vegastack/vegastack-design/commit/c5774ef5490487a5e425c67873027bcfefd15c80) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Accent themes (COL-27): a person picks one of seven colours and Black, the default, changes nothing. New `accent` item (`setAccent`, `useAccent`, `restoreAccent`, `AccentScope`, `AccentPicker`, `AccentPreview`, `AccentScript`), `data-accent` token blocks for Blue, Violet, Pink, Orange, Green and Teal in light and dark, `@vegastack/design-tokens/accents`, `accents.json` and `accents.dart`. New roles `primary-hover`, `primary-pressed`, `primary-text`, `link`, `link-hover`, `unread`, `nav-selected`, `nav-selected-foreground`, `nav-selected-icon`, and `check`, `mark`, `ink`, `ink-foreground`, which no accent changes; every component names its role, and design-lint `accent-role` refuses `text-primary` and opacity hovers of a primary fill. Email kit templates, `EmailLayout` and `EmailButton` take `accent`. An app that overrides `--primary` overrides `--primary-hover`, `--primary-pressed` and `--primary-text` too.

- Updated dependencies [[`c5774ef`](https://github.com/vegastack/vegastack-design/commit/c5774ef5490487a5e425c67873027bcfefd15c80)]:
  - @vegastack/design-tokens@0.29.0

## 0.28.5

### Patch Changes

- [#1075](https://github.com/vegastack/vegastack-design/pull/1075) [`0dc1f7f`](https://github.com/vegastack/vegastack-design/commit/0dc1f7f03b7bde0ee9bb20510d01716d2245016e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ChatComposer rests at one line.** With `rest`, a card that nothing in it has focus and that holds nothing to keep in view (files, a notice, steers, an error, a menu open from one of its controls, `data-composer-hold`, `holdOpen`) is one 48px capsule: the agent's avatar, the first line of the text (a draft leads with a dot, its Send filled) and Send or Stop. Focus or a click opens it; its height eases between the two (`duration-layout`, instant under reduced motion). `ChatComposerInput` takes `restPlaceholder`. ⚠️ **`ChatComposerHeader` and `ChatComposerHeaderTrigger` are removed**, with no alias: who the message goes to is the new `ChatComposerAgent`, after + in `ChatComposerActionsStart` (the name alone as its child; long names truncate, the whole name stays in its label and hover title; at rest only its avatar shows). Plan moves to the + menu and shows as a pressed `ComposerChip` after the agent while on.

## 0.28.4

### Patch Changes

- [#1073](https://github.com/vegastack/vegastack-design/pull/1073) [`1d96802`](https://github.com/vegastack/vegastack-design/commit/1d96802a2808f4b7eb64ab969798d25da4e62cfc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Dead-code sweep — items and exports no app uses are removed**, with no compatibility aliases. Replaced in the apps: `suggestion-card` (by `for-you-card`), `request-card` (by `ask-card`), `memory-note` and `chat-details` (by the record side panel). Never pulled by an app: `data-list-skeleton` and `field-type-picker`. Shell Assistant is the frame only now that the chat draws its own header: `AssistantCardHeader`, `AssistantCardContext`, `AssistantCardBody` and `AssistantCardComposer` are removed with `tool-group`, their only consumer, and the card no longer labels itself (name it with `aria-label` or `aria-labelledby`). Also gone: `ShellTopBarLead`, `inlineChipClassName` and `VEGASTACK_MARKDOWN_VERSION`; helpers used only inside their own file stop being exported (`middleEllipsis`, `COLUMN_RESIZE_STEP`, `READ_ONLY_FIELD_TYPES`, `KPI_SPARK_MIN_POINTS`, `splitChipButtonClassName`, `recordPickerKey`, `SHELL_COOKIE_MAX_AGE`, `timeZoneAbbreviation`, `dayGroupKey`, `EMBED_PROVIDER_IDS`, `trackLexer`, `scrollParentOf`, `supportsViewTransitions`, `toolNameOf`, `humanize` and the `PEEK_*` sizes). A consumer that still holds a copy of a removed item deletes it before `ds:pull`.

## 0.28.3

### Patch Changes

- [#1070](https://github.com/vegastack/vegastack-design/pull/1070) [`ed4d23e`](https://github.com/vegastack/vegastack-design/commit/ed4d23e495edcf6aa202c7a4180121ae49625d0a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The bundled `vegastack-design-system` skill describes `memory-note` as forgetting "in a memory", matching the `memory` prop (#1065).

## 0.28.2

### Patch Changes

- [#1062](https://github.com/vegastack/vegastack-design/pull/1062) [`e29a9ad`](https://github.com/vegastack/vegastack-design/commit/e29a9adfe80507371436fa7192f4cf254728146d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A popup's edge is the standard hairline again in dark (BRD-1, Regent operator 22-11-2026: "border of popovers is darker color, not standard border color"). `popover-border` in dark is now `border` (white at 10%) instead of 0.52 L, so menus, popovers, selects, tooltips and the floating bars no longer draw a heavier line than every other surface. The raised fill (`popover-raised`, through `surface-popup`) still lifts a popup over a dialog; `contrast-check` now holds `popover-border` equal to `border` in both themes in place of the 3:1 edge gate. Light is unchanged.

- Updated dependencies [[`e29a9ad`](https://github.com/vegastack/vegastack-design/commit/e29a9adfe80507371436fa7192f4cf254728146d)]:
  - @vegastack/design-tokens@0.28.2

## 0.28.1

### Patch Changes

- [#1058](https://github.com/vegastack/vegastack-design/pull/1058) [`709cf54`](https://github.com/vegastack/vegastack-design/commit/709cf549345eaf26ee2683b492188f2a668e6bb6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A popup over a dialog reads as a raised surface in dark (BRD-1, Regent F32). New tokens `popover-raised` (the popup's fill: 0.225 L in dark over the modal's 0.205, white in light) and `popover-border` (its edge: 0.52 L in dark, 3.25:1 on a dialog and 3.59:1 on the page; the `border` hairline in light), and a new `surface-popup` utility that sets `--popover` to `popover-raised` on the popup itself, so the popup and everything inside it that paints the popover surface follow wherever it renders. Every anchored popup and floating bar wears `border-popover-border surface-popup`: `popover`, `select`, `combobox`, the three menus, `hover-card`, `tooltip`, `navigation-menu`, `toast`, and the editor, find, dock, upload, audio, PDF, zoom and drag-preview bars. `contrast-check` gates the dark edge at 3:1 on every surface a popup opens over and the lift's order. Light is unchanged.

- Updated dependencies [[`709cf54`](https://github.com/vegastack/vegastack-design/commit/709cf549345eaf26ee2683b492188f2a668e6bb6)]:
  - @vegastack/design-tokens@0.28.1

## 0.28.0

### Patch Changes

- Updated dependencies [[`8ef7303`](https://github.com/vegastack/vegastack-design/commit/8ef73039d967d6c05f9a90dab012b5af0cb74669)]:
  - @vegastack/design-tokens@0.28.0

## 0.27.0

### Minor Changes

- [#1045](https://github.com/vegastack/vegastack-design/pull/1045) [`17acb08`](https://github.com/vegastack/vegastack-design/commit/17acb0842e4b2ea3cf1e946a2b7201ccd967fe43) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Corners: the shape says what the thing is (BRD-12, round 2), and one scrollbar everywhere (BRD-SCR). Tokens and states are pills (chips, badges, reactions, filter chips, quick-filter toggles); the app frame and anything floating are capsules — `GlobalBar` now carries `capsule-scope`, and its search is a capsule whose search and Ask fills sit 3px in on every side; actions and inputs in the page are rounded rectangles. `--corner-control` and `--corner-icon` move from 8px to 10px (the same corner as a row), `--corner-segment` from 6px to 8px, and the 24px compact tier (Button `xs`, `icon-xs`, inline cell editors) takes `rounded-segment`; touch keeps `segment` at 6px. Table rows (`row-fill`: Table, DataList, DataGrid) fill as a square band, edge to edge and hairline to hairline, instead of an inset rounded shape. New `shape="rect" | "pill"` on `Button`, `Input`, `InputGroup` (`pill` → `rounded-capsule capsule-scope`) and `ToggleGroup` (quick filters that read as chips), for one shape per row. The filter row is one chip tier: every facet, chip, + Filter and Clear is a 28px pill with 12px medium text (new `FILTER_ROW_ACTION` export from `add-filter-menu`); filter chips no longer follow the toolbar's 32px height. Scrolling: `base.css` gives every scroller one thin scrollbar (`--scrollbar-thumb`, `--scrollbar-thumb-hover`); `ScrollArea`'s bar is an overlay and it gains `viewportClassName`, `viewportRender` and `viewportProps`; `ShellColumn` scrolls in a `ScrollArea`; `shell-content` and RecordLayout's main are positioned, ending the task page's double scroll; `Board height="fill"` measures its page's real scroll area and `fillOffset` defaults to `0px`. design-lint gains `scroller-positioned`. New page [Foundations › Scrolling](/docs/foundations/scrolling); [Foundations › Radius](/docs/foundations/radius) leads with "Choosing a shape".

### Patch Changes

- Updated dependencies [[`17acb08`](https://github.com/vegastack/vegastack-design/commit/17acb0842e4b2ea3cf1e946a2b7201ccd967fe43)]:
  - @vegastack/design-tokens@0.27.0

## 0.26.0

### Patch Changes

- Updated dependencies [[`e491484`](https://github.com/vegastack/vegastack-design/commit/e491484ff88e4fa40831fc741b9013971dffb7ef)]:
  - @vegastack/design-tokens@0.26.0

## 0.25.0

### Minor Changes

- [#1038](https://github.com/vegastack/vegastack-design/pull/1038) [`1a7f046`](https://github.com/vegastack/vegastack-design/commit/1a7f046aa915cb7099e8db678a3bc6be32c9829b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Corners: capsule or rounded rectangle (BRD-12, amended). Controls in the page are now rounded rectangles: `--corner-control` and `--corner-icon` are 8px, so Button at every size, icon buttons, Input, Select, InputGroup, search fields, Toggle, ToggleGroup, TabsList and Menubar read as one family with rows and cards. Two new roles: `rounded-segment` (6px, a control inside a control — tab triggers, Menubar items, buttons inside a field, kept concentric with a 2px inset) and `rounded-capsule` (only what floats or stands alone — `ActionBar`, the sticky audio bar, block, image and PDF hover toolbars, floating editor and markdown toolbars, controls over video — and the buttons inside them, which are circles). A new `capsule-scope` utility re-points the control roles to the capsule for everything inside a floating bar, so composed buttons, tooltip and menu triggers become circles; the chat composer takes it too (24px card, controls 7px in: 24 − 7 = 17, round on 32px). A floating panel that wraps or holds a form stays a card. Calendar days, colour swatches, chip and combobox remove buttons, the split chip's icon segment, carousel and file-viewer arrows, scroll-to-latest and floating document buttons are circles or capsules; clear buttons inside fields are `rounded-segment`. `cn()` merges the new roles. design-lint gains `floating-capsule`: a `fixed`, `sticky` or shadowed `absolute` part can't wear `rounded-control` or `rounded-icon`. Foundations › Radius gains "Capsule or rounded rectangle". Concentric to the pixel, counted from the outer edge (border plus padding): bordered menus, Select and Combobox lists, the menubar and navigation menus go from `p-1.5` to `p-1.25` (16 − 1 − 5 = 10, the `item` row); the command palette's rows and search box are `rounded-item` at a 10px inset (20 − 10); the Dialog's close is a circle (24 − 9 = 15 on 28px). `@vegastack/design-tokens` exports `corners.json` (pointer and touch tables) and `corners.dart` (`DesignCorners`, for the Flutter app) from one source, `tokens/corner-platforms.json`. Foundations › Radius gains "The arithmetic" and "One source on every platform".

### Patch Changes

- Updated dependencies [[`1a7f046`](https://github.com/vegastack/vegastack-design/commit/1a7f046aa915cb7099e8db678a3bc6be32c9829b)]:
  - @vegastack/design-tokens@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies [[`2ebda20`](https://github.com/vegastack/vegastack-design/commit/2ebda20c4260a9bfb4c1272f3450064f282bfeac)]:
  - @vegastack/design-tokens@0.24.0

## 0.23.0

### Minor Changes

- [#1032](https://github.com/vegastack/vegastack-design/pull/1032) [`4a223a9`](https://github.com/vegastack/vegastack-design/commit/4a223a9be01b027bd0dea6c9081c469bd8178e38) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 A page title is 26/600 (TYP-21). `@vegastack/design-tokens` adds the one named type step, `--text-page-title` (26px, 32px leading, −0.04em), read as `text-page-title`; `PageHeader`'s title wears it with `font-semibold` in place of `text-2xl`. `cn` teaches tailwind-merge the name as a font size, so `cn("text-page-title", "text-foreground")` keeps both. Every other size stays stock.

### Patch Changes

- Updated dependencies [[`4a223a9`](https://github.com/vegastack/vegastack-design/commit/4a223a9be01b027bd0dea6c9081c469bd8178e38)]:
  - @vegastack/design-tokens@0.23.0

## 0.22.0

### Patch Changes

- [#1030](https://github.com/vegastack/vegastack-design/pull/1030) [`46877c8`](https://github.com/vegastack/vegastack-design/commit/46877c803a7ef1578c58dbb2e8172cf9b8e81863) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Record Layout: one side panel of stacked sections replaces the strip of icons (record side panel R1–R5). `RecordPanelProvider`, `RecordPanel`, `RecordPanelSection`, `RecordPanelAction`, `RecordPanelList`, `RecordPanelItem`, `RecordPanelEmpty`, `RecordPanelToggle` (▥, ⌘.) and `RecordPanelTrigger` (the phone's Details button) are new. The panel is 320px, flush to the page's right edge, docked from 1088px (68rem) of record width and open as the person last left it, floating over the page below that, and a bottom sheet on a phone. `RecordLayout` now fills the shell page edge to edge and `RecordLayoutMain` pads and scrolls itself. **Breaking:** `RecordLayoutSide`, `RecordLayoutStrip`, `RecordLayoutStripItem`, `RecordLayoutStripSlot`, `RecordLayoutPanel` and the `RECORD_PANEL_*` width constants are removed, with no compatibility exports (the panel no longer resizes). `PropertyList` gains `variant="panel"` (a 92px key, 30px rows), `ShellTopBarPanel` holds ▥ after ⋯, and the new `--panel` token (`bg-panel`, COL-26) is the panel's surface.

- Updated dependencies [[`46877c8`](https://github.com/vegastack/vegastack-design/commit/46877c803a7ef1578c58dbb2e8172cf9b8e81863)]:
  - @vegastack/design-tokens@0.22.0

## 0.21.0

### Patch Changes

- Updated dependencies [[`058d416`](https://github.com/vegastack/vegastack-design/commit/058d4164dd16a69418af4358f95476c3784a4d5d)]:
  - @vegastack/design-tokens@0.21.0

## 0.20.0

### Patch Changes

- Updated dependencies [[`84f44f4`](https://github.com/vegastack/vegastack-design/commit/84f44f488e2b9b8a724ed5655664fca6c4940e74)]:
  - @vegastack/design-tokens@0.20.0

## 0.19.1

### Patch Changes

- [#1012](https://github.com/vegastack/vegastack-design/pull/1012) [`2b463c1`](https://github.com/vegastack/vegastack-design/commit/2b463c1072a258af4ecce7297b77c49ccbef48d8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **The shell's last predecessors are removed**, with no compatibility aliases (shell layout L22). `sidebar` (upstream; now in `excluded.json`, its patch gone) and `page-layout`'s `RAIL_COLLAPSED_QUERY`; `notification-bell`'s bell and its `use-animation-replay` hook (`useAnimationReplay`, `useShakeOnInvalid`); `RecordLayoutRail`, `RecordDetailsSheet`, `useRecordLayoutWide` and `RecordLayout`'s `stack`, so a record page is one column and its details open in the shell panel; `DocumentLayoutAside` and `DocumentLayout`'s `aside`; `SheetContent`'s `beside`; `AudioPlayer`'s `--audio-player-inset-end`, which only cleared a rail. `NotificationDot` moves to its own item, `notification-dot`. `HelpMenu` no longer builds on the sidebar: its `trigger` is required and is the shell's rail item (`ShellRailItem`). No consuming app uses any removed part; a consumer deletes its copies of `sidebar`, `notification-bell` and `use-animation-replay` before `ds:pull`.

## 0.19.0

### Patch Changes

- [#1011](https://github.com/vegastack/vegastack-design/pull/1011) [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Shell clean-up — the parts the shell replaced, and items no app uses, are removed**, with no compatibility aliases (shell layout L22). Replaced by the shell: `app-shell` (every `AppShell*` part, `pageGutterClasses`) and its block `app-shell-01`, `record-peek` and its `use-record-peek-row` hook, `settings-layout` and `sidebar-menu-flyout`; `page-layout` drops `pageGutterOf`. Never used by a consuming app: `access-chip`, `animated-number`, `announcement-banner`, `country-select`, `region-select` and their `geo-data` lib, `field-type-link-step`, `formula-input`, `level-meter`, `rating-bars`, `timeline`, `upload-dialog` and the `use-optimistic-action` hook; `table` no longer ships the orphaned `table-scroll-region.tsx`. The blocks sit in `ShellPage` (and `notifications-01` in `Shell`), parts that read the old shell's slots (`page-header`, `audio-player`, `auto-save-input`, `upload-panel`) read the shell's, and `vegastack-design doctor` checks `ShellPage`. A consumer that still holds a copy of a removed item deletes it before `ds:pull`.

- Updated dependencies [[`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179), [`0787729`](https://github.com/vegastack/vegastack-design/commit/078772982c460f15cb912c9ab9e532c274271179)]:
  - @vegastack/design-tokens@0.19.0

## 0.18.1

### Patch Changes

- [#1009](https://github.com/vegastack/vegastack-design/pull/1009) [`9c73406`](https://github.com/vegastack/vegastack-design/commit/9c73406d2762bd808a771c8ea1aa719835b4a43a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Shell: a hairline (`--sidebar-border`) now separates the rail from the column, as it already separates the column from the page. The assistant pill reads a name that already starts with "Ask" (e.g. "Ask Regent") as itself, not "Ask Ask Regent".

## 0.18.0

### Patch Changes

- Updated dependencies [[`d0aa848`](https://github.com/vegastack/vegastack-design/commit/d0aa848581647c614c5ab3a85d2b5170d6a56496)]:
  - @vegastack/design-tokens@0.18.0

## 0.17.0

### Minor Changes

- [#995](https://github.com/vegastack/vegastack-design/pull/995) [`4470fba`](https://github.com/vegastack/vegastack-design/commit/4470fba36a3fe6bbba887eaec0aebe68df29c20b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ Corners are a role, not a size (BRD-12). Eleven corner tokens (`--corner-*`, read as `rounded-control`, `rounded-icon`, `rounded-chip`, `rounded-inline`, `rounded-mark`, `rounded-item`, `rounded-block`, `rounded-card`, `rounded-bubble`, `rounded-overlay`, `rounded-tile`) replace the size ramp in every component. Single-line controls are pills at every size (Button, Input, Select, InputGroup, Toggle, ToggleGroup, segmented Tabs), icon-only buttons are circles, tokens inside text keep a 6px corner, rows with a fill are 10px inside 16px menus padded 6px, blocks in content 12px, cards, popovers, menus and toasts 16px, bubbles and the command palette 20px, dialogs, drawers and sheets 24px, square media 25%. Table rows take the new `row-fill` utility, so their hover, pressed, selected and focus fills are an inset 10px shape like a select option. The `@vegastack/design` prose recipe follows them too (images, code blocks and tables 12px, inline code 6px, highlights 4px), and so do emails and the docs site. `rounded-chat-card` and `--chat-card-radius` are removed (use `rounded-card`). `design-lint` gains `no-radius-ramp`, and `vegastack-design doctor` reports `rounded-chat-card` and off-role corners (`rounded-sm|md|lg|xl…`, `rounded-[…]`) in app code.

### Patch Changes

- Updated dependencies [[`4470fba`](https://github.com/vegastack/vegastack-design/commit/4470fba36a3fe6bbba887eaec0aebe68df29c20b)]:
  - @vegastack/design-tokens@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [[`7e9f5a8`](https://github.com/vegastack/vegastack-design/commit/7e9f5a8b900718bc5d7248093625096466fba089)]:
  - @vegastack/design-tokens@0.16.0

## 0.15.3

### Patch Changes

- [#987](https://github.com/vegastack/vegastack-design/pull/987) [`32ada8b`](https://github.com/vegastack/vegastack-design/commit/32ada8b937a4ab722851e5e3b90094696cae6a88) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The viewport's `maximumScale: 1` is back in the install docs, the consume guide and INT-13's note in `base.css` (operator's ruling): it pairs with the 16px touch rule to stop iOS focus zoom while pinch-zoom keeps working on iOS. The 16px rule and its `contenteditable="plaintext-only"` coverage are unchanged.

- Updated dependencies [[`32ada8b`](https://github.com/vegastack/vegastack-design/commit/32ada8b937a4ab722851e5e3b90094696cae6a88)]:
  - @vegastack/design-tokens@0.15.3

## 0.15.2

### Patch Changes

- [#983](https://github.com/vegastack/vegastack-design/pull/983) [`6c5af56`](https://github.com/vegastack/vegastack-design/commit/6c5af56176ebba6229034c63108530a96b92e31d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 INT-13's 16px text-entry rule on touch pointers also covers `contenteditable="plaintext-only"`, so a plain-text editor can't bring back iOS focus zoom now that the viewport's scale stays uncapped. `@vegastack/design` ships beside it, so its `@vegastack/design-tokens` range names the tokens it is released with.

- Updated dependencies [[`6c5af56`](https://github.com/vegastack/vegastack-design/commit/6c5af56176ebba6229034c63108530a96b92e31d)]:
  - @vegastack/design-tokens@0.15.2

## 0.15.0

### Patch Changes

- [#979](https://github.com/vegastack/vegastack-design/pull/979) [`38bb7b0`](https://github.com/vegastack/vegastack-design/commit/38bb7b0bddf87c99a6ddc08b29d9ba6568042da3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Desktop glass, for the VegaStack desktop app's floating windows that sit on the operating system's own glass. `surface-glass` is an opaque `popover` fill everywhere, transparent only when the host sets `<html data-native-glass>`, and opaque again under Reduce Transparency and Increase Contrast (with a 1px `--glass-edge` border). Tokens: `--glass-ink`, `--glass-ink-muted`, `--glass-edge` and a reserved `--glass-dim`; `contrast-check` gates both inks at AA on `popover` and on a worst-case native backdrop. It is not a CSS blur and not a return of the retired frosted glass: `doctor` still flags `backdrop-blur-glass`. See Foundations › Desktop glass.

- Updated dependencies [[`38bb7b0`](https://github.com/vegastack/vegastack-design/commit/38bb7b0bddf87c99a6ddc08b29d9ba6568042da3)]:
  - @vegastack/design-tokens@0.15.0

## 0.14.1

### Patch Changes

- [#972](https://github.com/vegastack/vegastack-design/pull/972) [`2c7a077`](https://github.com/vegastack/vegastack-design/commit/2c7a077ec78c3a83f88e0225fd212038a308b12d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Checks are `primary`, never green (COL-25, as the operator confirmed): every check that 0.77.0 drew in the blue accent — `StatusGlyph` done, `ChatMenu`'s selected ✓, task lists, plan, request and approval cards, memory notes, uploads, the success toast, `StatusIcon` done, `CopyButton` and `Terminal` copied — is `text-primary` now: a near-black circle-check in light and a white circle with a white check in dark. The lint and doctor messages, the decision register and the foundations pages say so.

## 0.14.0

### Minor Changes

- [#971](https://github.com/vegastack/vegastack-design/pull/971) [`3927569`](https://github.com/vegastack/vegastack-design/commit/3927569659f85365781d4d746a3b09841213f42a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Agent chat foundations. `TextSpinner` is the one inline text loader: a braille spinner (⠋ ⠙ ⠹ …) or three dots, CSS only, a still `…` under reduced motion. `StatusGlyph` draws the six states with every check in the blue accent and never green. `ChatCard`, `ChatRow` and `ChatGroup` are the chat's one card surface, its line of work and a fold that opens and closes smoothly. `ChatChip` is a pill for background work, and `ChatMenu` is a dense menu with a blue ✓ and number shortcuts. Tokens: the chat motion set (`duration-instant`, `quick`, `quick-exit`, `state`, `state-exit`, `layout`, `stream-word`, `loader-frame`, `loader-dots`, `ease-enter`), the chat surface (`chat-card`, `chat-hairline`, `rounded-chat-card`) and the `motion-frames` utility. `CollapsibleContent` animates its height both ways; the caller's `className` now lands on an inner `collapsible-content-body`, so padding collapses with it. Dialog, AlertDialog, Sheet and Drawer backdrops are a quiet dim with no blur. Every green check in the registry is now the blue accent (task list, plan, request and approval cards, memory notes, uploads, toasts, `StatusIcon` done, `CopyButton`), and agent UI drops its status fills and red failure marks. `design-lint` gains `no-success-check`, `no-status-fill` and `chat-motion-tokens`; `vegastack-design doctor` fails on a check drawn in a success or green ink.

### Patch Changes

- Updated dependencies [[`3927569`](https://github.com/vegastack/vegastack-design/commit/3927569659f85365781d4d746a3b09841213f42a)]:
  - @vegastack/design-tokens@0.14.0

## 0.13.1

### Patch Changes

- [#949](https://github.com/vegastack/vegastack-design/pull/949) [`1f9403c`](https://github.com/vegastack/vegastack-design/commit/1f9403c4445d2865f35eab68c7617b5a3dedddee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **KpiCard + KpiGrid**: labels and text values now wrap instead of truncating ("Not enough ratings" no longer reads "Not e…"), with the `hint` kept on the label's first line. `KpiGrid` sizes tiles to its own width rather than the viewport — as many 10rem-or-wider tiles per row as fit, two on a phone — so it works inside a settings column instead of squeezing 7 tiles into it.
  [docs](https://design.vegastack.com/docs/components/kpi-card)

## 0.13.0

### Minor Changes

- [#940](https://github.com/vegastack/vegastack-design/pull/940) [`cc850e8`](https://github.com/vegastack/vegastack-design/commit/cc850e8574a57b51f837666b2660c9188ae6710f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Agent chat, ground up: a reading type scale, a citation pill, and the parts a conversation needs.

  - `@vegastack/design`: `proseReading` and `proseReadingClassName`, the reading overlay on `prose` (TYP-20): the document's 14/24 body (16/26 on a coarse pointer or a narrow window) under the compact headings, 12px between paragraphs and lists, 4px between list items.
  - `MarkdownView`: `typeScale="reading"` for long-form agent and AI text; `streaming` completes the last block of a stream (open code fence, code span, `**`, `*`, `~~`; a half-written link shows its words, a half-written `[[n]]` waits) and renders citations in settled blocks only; `completeStreamingMarkdown` is exported.
  - Citations: a `[[n]]` marker is now a numbered pill on the text's middle line instead of a superscript, so it keeps the line's height; adjacent markers group into one pill ("1 +2") whose card lists every source (`MarkdownCitationMarker` gains `more`). Without `onSelect`, a click or tap opens the card and never navigates.
  - `message-parts`: `MessageBubble` (a person's message on the muted surface, line breaks kept, reading metrics), `MessageTime` (`RelativeTime` for a message, `reveal` `always` or `hover`), `MessageSourceList` (a rounded "Sources · N" pill with site icons that opens to numbered link rows; `MessageSource`), and `MessageActivity` with `MessageActivityNote`, `MessageActivityStep` and `MessageActivityResults` (the turn's thinking and steps: a shimmer and live timer while running, a summary and `ms` when done, opens while running and closes once a second after, a timeline with nested results). `MessageStepStatus` gains `pending`. `MessageActions` sizes every `Toggle` to the 28px square of `Button size="icon-sm"`.
  - `ChatComposer`: `notice` with the new `ChatComposerNotice` (icon by `tone`, an action, ✕ through `onDismiss`, `live`), attached to the top of the box; `onRemoveLastAttachment` for Backspace in an empty box; the box takes the larger radius and a light shadow in light mode.

## 0.12.4

### Patch Changes

- [#905](https://github.com/vegastack/vegastack-design/pull/905) [`2d2a0a4`](https://github.com/vegastack/vegastack-design/commit/2d2a0a4e45bf816ecf1adddffa77bbe7395ddbc3) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **Grid cells and headers: file chips open the file, header menus hold the grid still, and a frozen primary header stays in its cell.** `FieldFile` gains an optional `href` (the host's file link): a grid cell's file chip opens it through the chip provider's `onOpen` (a file viewer) instead of the provider's record link, and an image thumbnail opens the same way. While a `DataGrid` header menu is open the grid is locked like an editing cell (the lock layer is exported as `CellLock`), so the grid can't scroll the menu away from its header. A frozen primary column's header label no longer reaches past its cell into the next column when the rows open (`onRowOpen`).

## 0.12.3

### Patch Changes

- [#899](https://github.com/vegastack/vegastack-design/pull/899) [`65e9d85`](https://github.com/vegastack/vegastack-design/commit/65e9d85c66e5d711e4f590118edd4e28d2e9e6f6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Agent identity and attribution. `PersonAvatar` takes `actingFor`: the member an agent works for as a small offset circle at the hexagon's corner, from `sm` up. An image mark takes `srcDark` (a dark-theme variant; either stands in when the other fails) and `small` (a glyph for the 16 and 20px steps, or `false` for the bot there). `PersonName` takes `variant="compact"` ("Claude Code · Manoj") for pickers. `AgentState` adds `not-started`, `quiet`, `paused` and `no-action`, and `approval` now reads "Needs approval"; `AgentPanel` gives each its sentence and one action (`lastUpdateAt`, `pausedReason` with `onResume`, `onReview`, `onGiveAccess`), and `AgentStateRing` rings only the states that need someone. `AgentHoverCard` and `AgentCard` become the agent's lanyard: a 40px hexagon, `kindLabel`, `owner`, `description`, `badges`, a muted technical `footer`, and Open agent as a link (`href`, `linkRender`). `PeoplePicker` options take `group` (with `groupOrder`) and `hint`, and agent rows read compact with the "Agent" label (`agentLabel={false}` to turn it off). `DelegatePopover` agents take `mark`, `hue` and `hint`; `renderPicked` shows the host's step for a picked agent; `connectHref` makes the connect link a real link; its heading reads "Agents you can use" and its link "Connect an app". `AgentPanelAgent` takes `hue`. `agentShapeTarget` with `AgentShapeLayer` replaces the mask on an agent's hover-card trigger: its tints sit on a hexagon layer behind the avatar, so `actingFor` and `indicator` are not clipped, and the trigger hugs avatars of any size. Enter on a focused hover-card trigger steps into the card. `personDisplayName` reads "Claude Code for Manoj" (was "Claude Code (for Manoj)"), and so does `AgentEditBanner`. ⚠️ Renamed: `Person.via`, `AgentPanelAgent.via` and `DelegatePopoverAgent.via` → `for` (the `person-name-via` slot → `person-name-for`); `onViewAgent` → `onOpenAgent` and `labels.viewAgent` → `labels.open` ("Open agent"); `labels.wantsApproval` is gone (the approval's word is `stateLabels.approval`).

## 0.12.2

### Patch Changes

- [#901](https://github.com/vegastack/vegastack-design/pull/901) [`396a39b`](https://github.com/vegastack/vegastack-design/commit/396a39b890393062da8a53c1336b6df8003c49d9) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **Grid cells: files show as chips, and the date, date-time and link triggers sit flat.** `FieldCellDisplay variant="cell"` shows every file as its `InlineChip` (type icon and name, as a page shows it), or a small `Thumbnail` when the file carries the new optional `FieldFile.thumbnailUrl`, on one line that clips like the person cell — no "+N", no scroll bar. `DatePicker`, `DateTimePicker` and `SearchableSelect` gain `flat` (off by default): no border, fill or shadow, and no open tint while the popup is open. `FieldCellEditor variant="cell"` turns it on for its date, date-time and link editors, so only grid cells change.

## 0.12.1

### Patch Changes

- [#896](https://github.com/vegastack/vegastack-design/pull/896) [`993d9e7`](https://github.com/vegastack/vegastack-design/commit/993d9e737d4123a6116afca44d3d04013e515972) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Agents read agent-first, with no label in rows and feeds. `PersonName`, `personDisplayName` and `personAccessibleName` say "Claude Code for Manoj" (was "via"). `PersonName`'s `agentLabel` now defaults to `false`, since the hexagon already says agent. `ActivityEvent` and `Comments` no longer add the purple "Agent" label; hover cards keep it. `AgentSlot` (the Delegate property) gives the agent's name the room: its state is the icon alone, with the word in a tooltip and for screen readers. `AgentPanelAgent` takes `mark`, which the panel, slot, chip and hover card pass to the avatar. The hover card's facts read "For Priya · claude.ai · Read & write", with `provider`. ⚠️ Hosts that relied on the default label pass `agentLabel`.

## 0.12.0

### Minor Changes

- [#888](https://github.com/vegastack/vegastack-design/pull/888) [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🧩 `AgentEditBanner` takes `onApprove`: an Approve button beside Undo (outline, like every banner action) for "these changes are fine", named `labels.approveName(agent)` ("Approve Claude (via Manoj)'s changes"). A new `status="approving"` spins it; it and `undoing` each disable every action, so an approval and an undo never race. Each `moreAgents` row takes `onApprove` too. The banner stores nothing: the host keeps the approval and stops rendering the banner.

- [#888](https://github.com/vegastack/vegastack-design/pull/888) [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🧩 **New: `DateTimePicker`, a date and a time in one picker.** One trigger ("Nov 3, 2026, 9:00 AM") opens one popup with the calendar and, beside it, the time: a field to type one ("930", "9:30 pm", "21:30") over the day's times every `step` minutes. Picking a day keeps the popup open for the time (a day alone takes `defaultTime`, 09:00); picking or entering a time closes it. The value is an instant, shown and edited on the reader's clock (`timeZone`, else `TimeZoneProvider`); a skipped wall time moves past the DST gap and a repeated one keeps its offset. It ships in the `date-picker` item beside `DatePicker` and `DateRangePicker`, with their sizes, `ghost` tier, clear control and `Field` wiring. `FieldInput type="datetime"` and the grid's date-time cell editor use it in place of the browser's native time input: the cell's popup opens with the editor, <kbd>Tab</kbd> steps inside it, a time commits (Enter moves down) and closing it with nothing changed cancels. The `date-time` lib exports `zonedParts`, `fromZoned`, `parseTimeOfDay`, `formatTimeValue` and `localeHourCycle`.

### Patch Changes

- [#888](https://github.com/vegastack/vegastack-design/pull/888) [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **An invalid outline button keeps its red border in dark.** Outline's `dark:border-input` outranked `aria-invalid:border-destructive`, so an invalid `DatePicker` trigger (and any invalid outline `Button`) showed a plain border in dark mode. `Button` keeps upstream's own `dark:aria-invalid:border-destructive/50`, the same dark invalid border an `Input` has.

- [#888](https://github.com/vegastack/vegastack-design/pull/888) [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **A disabled button no longer presses.** `Button` keeps pointer events while disabled (FRM-4), so a click still matched `:active` and shifted it 1px; inside a scroll container such as `PopoverBody` that transform counted toward overflow and grew a scroll bar on Windows. The press translate and the default/destructive press fills now skip a disabled or loading button.

- [#888](https://github.com/vegastack/vegastack-design/pull/888) [`03f4e8c`](https://github.com/vegastack/vegastack-design/commit/03f4e8c17d201335dceeca43488fb00304decb7c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 **The selection bar paints above the grid.** `DataGrid` rendered its selection `ActionBar` inside the stacking context it creates for its sticky layers, so the summary row (`z-20`) and frozen columns (`z-30`) drew over the bar (`z-10`) wherever they met, as with 152 rows selected. The isolation now sits on `data-grid-viewport-frame`, round the layers it holds, and the bar, its end band and spacer, the `inert` exit and the `--dock-inset-bottom` docking are unchanged; dialogs and popovers opened from the bar still paint above it.

## 0.11.0

### Patch Changes

- [#880](https://github.com/vegastack/vegastack-design/pull/880) [`dd4697a`](https://github.com/vegastack/vegastack-design/commit/dd4697af3c24894cb755d25625c1049d17d38504) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 Text fields no longer draw a focus ring (FOC-16 amended; Regent operator, 2026-11-01). `Input`, `Textarea`, `InputGroup` and the `Combobox` chips field show focus as the `ring/50` border alone, and an invalid field keeps only its destructive border. The `field-halo` and `field-halo-destructive` utilities and the `--input-halo` token are removed; re-pull those components and drop any direct use.

- Updated dependencies [[`dd4697a`](https://github.com/vegastack/vegastack-design/commit/dd4697af3c24894cb755d25625c1049d17d38504)]:
  - @vegastack/design-tokens@0.11.0

## 0.10.0

### Minor Changes

- [#878](https://github.com/vegastack/vegastack-design/pull/878) [`99ea692`](https://github.com/vegastack/vegastack-design/commit/99ea6922891dd3b5c85f65eb34256390031209ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 One interaction state formula (COL-24, INT-4, FOC-15, FOC-16, OVL-24, LAY-20; operator, Regent, 2026-10-31). Hover, press, selected/current, open and highlighted fills are translucent foreground layers — new tokens `--state-hover` (5% / 4%), `--state-selected` (8% / 7%), `--state-pressed` (10% / 9%) and `--state-tile` (6% / 7%), applied through the new `state-layer` utility (plus `layer-selected`, `layer-hover`, `layer-focus`) — so the step reads the same on page, card, popover, sidebar and muted in both themes (dark hover drops from +0.124 to +0.04 lightness on the page). Every component's opaque `hover:bg-muted`/`bg-accent`/`bg-sidebar-accent` recipe is replaced, every clickable surface gets a pressed step, selected never equals hover, and inner tiles (Inbox, RecentStrip) use `bg-state-tile` and never turn dark on hover. Keyboard focus is a soft info-hue tint (`--state-focus`, no ring). Text entry shows a darker border on hover, a `ring/50` border with a soft `field-halo` on focus, and a faint `readonly` fill when read-only. Tooltips sit on the Popover surface with no arrow, and Kbd keeps one recipe inside them. `ItemGroup variant="flush"` and the Inbox list inset their rows 8px from the container edge. Light `muted-foreground` darkens to 0.50 so secondary text holds AA on a selected or pressed row. A new `design-lint` rule, `opaque-state-fill`, keeps the old recipes out.

### Patch Changes

- Updated dependencies [[`99ea692`](https://github.com/vegastack/vegastack-design/commit/99ea6922891dd3b5c85f65eb34256390031209ff)]:
  - @vegastack/design-tokens@0.10.0

## 0.9.9

### Patch Changes

- [#877](https://github.com/vegastack/vegastack-design/pull/877) [`2479f53`](https://github.com/vegastack/vegastack-design/commit/2479f53c16a02e967f3fed26ed4628f0bb1c9d96) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **A large rail row centres safely** (`sidebar` LAY-19): `SidebarMenuButton size="lg"` centres with `justify-center-safe`, so a row whose content overflows the collapsed rail (an avatar beside a name) keeps its avatar at the start instead of being pushed off the edge.

## 0.9.8

### Patch Changes

- [#876](https://github.com/vegastack/vegastack-design/pull/876) [`74dbf88`](https://github.com/vegastack/vegastack-design/commit/74dbf88ad653f805ac12d2155078f245a8e63b9a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Menu rows shrink; large rail rows centre** (`dropdown-menu` LAY-18, `sidebar` LAY-19): menu items, sub-triggers and checkbox/radio items take `min-w-0`, so a row in a grid or narrow column truncates its label; `SidebarMenuButton size="lg"` centres its content in the collapsed rail, so a 24px avatar sits centred. Two deliberate deviations from shadcn (MK, 31-10-2026), recorded in the register so a shadcn refresh keeps them.

## 0.9.7

### Patch Changes

- [#872](https://github.com/vegastack/vegastack-design/pull/872) [`32b5272`](https://github.com/vegastack/vegastack-design/commit/32b5272ccec4c6ca5b209ec0df084cc4ab41eade) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FilterRow marks AI-set facets by label** (`filter-row`): `aiFacets` lists the pinned facets the last AI filter run set — each leads with the ✦ until the member changes it, which `onAiFacetEdit` reports — so a list passes the run's labels once instead of wiring every facet.

## 0.9.6

### Patch Changes

- [#871](https://github.com/vegastack/vegastack-design/pull/871) [`063812d`](https://github.com/vegastack/vegastack-design/commit/063812df693f5ce2db64d5cffdf7bb073cbf9afa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **AI-set facets carry the ✦** (`filter-row`): `ListFacet`, `PeopleFacet` and `DateRangeFilter` take `ai` and lead with the same ✦ as an AI `FilterChip` until the member changes them.

- [#871](https://github.com/vegastack/vegastack-design/pull/871) [`063812d`](https://github.com/vegastack/vegastack-design/commit/063812df693f5ce2db64d5cffdf7bb073cbf9afa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Menu identity header and note** (`dropdown-menu-form`): `DropdownMenuIdentity` (avatar, name, a quieter line, and the menu's 224px minimum width) and `DropdownMenuNote` (a quiet centred foot line with an optional menuitem link), so an account menu needs no app-side sizing or type.

- [#871](https://github.com/vegastack/vegastack-design/pull/871) [`063812d`](https://github.com/vegastack/vegastack-design/commit/063812df693f5ce2db64d5cffdf7bb073cbf9afa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Folded view tabs and menu editors size themselves** (`view-tabs`, `option-list-editor`): folded `ViewTabs` keep the pill row's 32px so the toolbar stays 12px below on a phone; an `inMenu` `OptionListEditor` brings its own 280px width.

## 0.9.5

### Patch Changes

- [#870](https://github.com/vegastack/vegastack-design/pull/870) [`6728ed2`](https://github.com/vegastack/vegastack-design/commit/6728ed2f524c86cb59c0eab86521c44006f80221) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Settings page tabs keep the list page rhythm** (`page-header`): a header with `tabs` placed directly in a `SettingsLayoutContent` sits 12px above the settings below, as it already does in an `AppShellPage`.

## 0.9.4

### Patch Changes

- [#866](https://github.com/vegastack/vegastack-design/pull/866) [`50e16e6`](https://github.com/vegastack/vegastack-design/commit/50e16e68be9df496709567f5a836fc796fb22526) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **+ Filter with every field already a facet** (`add-filter-menu`): with nothing typed and no field left to add, the menu offers just "Advanced filter" instead of "No field matches" above it.

- [#866](https://github.com/vegastack/vegastack-design/pull/866) [`50e16e6`](https://github.com/vegastack/vegastack-design/commit/50e16e68be9df496709567f5a836fc796fb22526) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Page header tabs keep the list page rhythm** (`page-header`): the `tabs` row sits 24px under the title and, in an `AppShellPage`, 12px above the page below — the same title → tabs → toolbar spacing as a `ListToolbar`'s tabs row — instead of 8px under the title and 24px above the page below. No prop change.

## 0.9.3

### Patch Changes

- [#863](https://github.com/vegastack/vegastack-design/pull/863) [`928adf8`](https://github.com/vegastack/vegastack-design/commit/928adf8b73e2cbf852af1ed0c321c6938b9605bc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The `vegastack-consume` skill updates a component with the full verify → overwrite → verify flow and lockfile-pinned `pnpm exec shadcn`; the internal Runbook page documents the release flow.

## 0.9.2

### Patch Changes

- [#862](https://github.com/vegastack/vegastack-design/pull/862) [`0a51593`](https://github.com/vegastack/vegastack-design/commit/0a51593e811901f8628170fe071f5f45f456b862) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Filter chips: hover and open fill the whole chip** (`filter-row`): an unset `ListFacet`, `PeopleFacet`, `DateRangeFilter` or `unset` `FilterChip` drops its dashed line while hovered or open, so the fill reaches the chip's edge like a chip with a value instead of sitting inside the dashes. `DateRangeFilterValue` takes an optional `label` the chip reads in place of a custom range's dates ("Due: Last 2 days"), for relative ranges a host keeps as one token.

- [#857](https://github.com/vegastack/vegastack-design/pull/857) [`45a8890`](https://github.com/vegastack/vegastack-design/commit/45a88905091260792a32c27c81cdc0f9563e3953) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Collapsed sidebar: every icon clickable, neutral counts** (`sidebar`, INT-15): in icon mode a `SidebarGroupLabel` (faded and pulled up over the item above it) no longer takes the click meant for that item, so every rail icon opens and shows its tooltip; the rail's count pill and dot use the app header's count ink (`bg-primary` / `text-primary-foreground`) in both themes instead of the blue `sidebar-primary` accent.

## 0.9.1

### Patch Changes

- [#855](https://github.com/vegastack/vegastack-design/pull/855) [`4827db3`](https://github.com/vegastack/vegastack-design/commit/4827db37daee6bbedd63d871b100d054ad31b5f7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **List toolbar, round 3** — no compatibility aliases. **`ListToolbarPopover`** is one layout for every toolbar menu: on a phone the bottom sheet's rows sit on the title's 16px edge, 8px under it (no empty band); a `size="lg"` (576px) for a condition builder; **`ListToolbarDrillHeader`** (new) is the one ‹ back row for every drill-in (Display › Sort / Columns, + Filter › a field / Advanced filter, a date's Custom range). **`ListToolbar`**: the search grows to 320px; `search.collapsible` is removed (a table's search is the same full field as every list); the tab row keeps 12px to the toolbar row. **`FilterRow`**: `+ Filter` and `Clear` sit right after the last chip inside the scrolling line, and opening a chip's picker scrolls that chip into view; `aiNote` (+ `FilterRowAiNote`, the `aiAdded`/`undo`/`unmatched`/`dismiss` labels) is removed — `useAiFilterApplied()` toasts what an AI run added, with Undo. **`DateRangeFilter`** is the one date filter: presets add Overdue, Tomorrow, This/Last/Next week, Next 7 days and No date (`weekStartsOn`), shown as the menus' 28px rows with a tick; Custom range drills into the calendar (one month on a phone); a value's `from`/`to` are `Date | null` (open-ended ranges). **`AddFilterMenu`**: `onAdvanced` → `advanced` (the condition builder drilled into in the same, wider popover — never a dialog); `ai.onApplied(result, text)` fires after a run that added filters. **`SortBuilder` / `GroupByPicker`**: fields and directions are 28px menu rows (ghost selects), "Add sort" / "Group by" are 14px rows. **`ViewTabs`** use the same pill tabs as every page's scope tabs. **`RouteTabs`**: no pending bar under a clicked tab (it flashed). **`DataList`**: "N columns hidden" is screen-reader only. **`Inbox`**: `InboxFilters` loses the Unread toggle (`unreadOnly`, `onUnreadOnlyChange`, `unreadCount`, `unreadLabel`); `InboxItemAction` `variant: "primary"` (the row's main action) now draws `secondary`, the rest `outline` — a row action is never the filled button (also `ApprovalCard`'s Approve; the rule is in Button's docs). **`useAiFilterApplied`** takes `labels.note` (the AI disclaimer line). **`FileViewer`**'s backdrop dims and blurs like every modal (Dialog, AlertDialog, Sheet, Drawer); popovers and menus keep none. [docs](https://design.vegastack.com/docs/components/list-toolbar)

## 0.9.0

### Minor Changes

- [#852](https://github.com/vegastack/vegastack-design/pull/852) [`55d70fb`](https://github.com/vegastack/vegastack-design/commit/55d70fbd4916b54a31f1e9eafd61a1de5aaefbe2) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🧩 **New: `FloatingCellEditor`, `DropdownMenuInput` / `DropdownMenuSwitchItem` / `DropdownMenuAtPoint` (item `dropdown-menu-form`), `OptionListEditor`.** `FloatingCellEditor` opens a grid cell's editor over the cell, with the page locked behind it and pinch-zoom still passing; `DataGrid` takes `editing="floating"` to use it for its `custom` editors. The dropdown-menu form parts hold a small form in a menu: an input that keeps its keys, a switch row with a hint, and a menu that opens at a point. `OptionListEditor` edits a choice field's options as rows (hue, name, remove, add). `FieldTypeIcon`, `FIELD_TYPE_ICONS` and `FIELD_TYPE_LABELS` in `field-cell` give every field type one icon and one name. Additive — nothing changes until a consumer opts in.

### Patch Changes

- [#852](https://github.com/vegastack/vegastack-design/pull/852) [`55d70fb`](https://github.com/vegastack/vegastack-design/commit/55d70fbd4916b54a31f1e9eafd61a1de5aaefbe2) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🔧 **Grid cell editors that sit on the cell** (`field-cell`, `data-grid`): with `FieldCellEditor variant="cell"`, long text edits in place on the cell's own surface instead of a second popover that missed the cell; a person is the chosen people as removable chips over the people list, which leaves them out; a date and a date-time's date take the inline picker (`FieldInput` takes `variant="cell"` for it). `DataGrid`'s fill handle now sits under frozen cells, so it no longer draws over a frozen column when the grid scrolls sideways.

- [#852](https://github.com/vegastack/vegastack-design/pull/852) [`55d70fb`](https://github.com/vegastack/vegastack-design/commit/55d70fbd4916b54a31f1e9eafd61a1de5aaefbe2) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🔧 **Grid cells without app-side hacks** (`field-cell`, `data-grid`, `app-shell`; additive — nothing changes until a consumer opts in): `FieldCellDisplay` and `FieldCellEditor` take `variant="cell"` — the display is plain (no digit grouping except currency, links without scheme, dates clipped on one line, every person named) and the editor is borderless, with a growing one-paragraph text box and a number typed as written (decimal mark of the reader, no steppers, arrows step by 1). `DataGrid` takes `fill` (viewport height to the bottom of its scroller, ≥240px), `endSpacer`, `columnDividers` (frozen columns too), `editingTint`, and `headerAlign` (grid-wide or per column) so a numeric column's header can lead while its values stay end-aligned. New `AppShellBleed` lets a grid reach the page's edges without a gutter wrapper.

## 0.8.53

### Patch Changes

- [#850](https://github.com/vegastack/vegastack-design/pull/850) [`451329b`](https://github.com/vegastack/vegastack-design/commit/451329be2c30c07d5ebd45aec9aa3ad6b2a3de10) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Display's Group by spacing**: a `flush` `SortableList` with no rows draws its footer as the list's first row — no top margin, padding, border or gutters — so an empty `GroupByPicker`'s "+ Group by" sits on the menu's inset under its heading like the rows around it. `DisplayMenu`'s Group by heading keeps a 4px step from the row above it.

## 0.8.52

### Patch Changes

- [#848](https://github.com/vegastack/vegastack-design/pull/848) [`040c968`](https://github.com/vegastack/vegastack-design/commit/040c9683052ba74fa5a3fd7f3a162facd3510a98) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Segmented controls, popup search rows and empty lists**: a joined outline `ToggleGroup` (`spacing={0}`) keeps a pressed item's whole outline at every position — each item draws its four borders and overlaps its neighbour by a pixel, and the pressed one sits on top (Display's Row height, two or three options). `PanelSearch`'s hairline is a divider in the default `border` colour in every state; its field is caret-only. A `SortableList` with `handle="auto"` and fewer than two movable rows keeps no handle column, so a one-key `SortBuilder` or one-level `GroupByPicker` starts at the menu's inset (no big gap left of Group by); `SortBuilder`'s header takes the menu rhythm. A `DataList` with no rows never says "N columns hidden" or how its rows are sorted.

- [#848](https://github.com/vegastack/vegastack-design/pull/848) [`040c968`](https://github.com/vegastack/vegastack-design/commit/040c9683052ba74fa5a3fd7f3a162facd3510a98) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **List toolbar, round 2** — no compatibility aliases. **`ListToolbar`**: the search sits at the start (left) and the tools at the end; `tabs` render in their own row above the toolbar (they fold by themselves); the `action` prop and `ListToolbarAction` are removed — a page's main button lives at the right end of the app's top bar on every page type; `layout` is one icon button that shows, and switches to, the other layout (three layouts step in order; Display's Layout section still picks any); the collapse order is search 240→144, Layout → Display, Sort → Display, search → icon, edit and state → ⋯. **`ListToolbarPopover`**, `SortMenu`, `DisplayMenu` and `AddFilterMenu` take the `DropdownMenu`'s rhythm: a 4px inset, 28px rows at a 6px inset, 24px labels, edge-to-edge hairlines; Display's Reset is a menu row. **`FilterRow`**: facets and chips are one line that scrolls sideways and never wraps, with `+ Filter` and then `Clear` at the right end; every control on it is the toolbar's tool height (32px, 28px in a compact toolbar). **`AddFilterMenu`**: one "Filter by…" input (the people dropdown's filled field) for field names and plain language; with `ai`, "✦ Filter with AI: “…”" shows first only for a phrase (two or more words, or a word no field matches). `AiFilterInput` (+ `AiFilterInputProps`) and `AddFilterAi.placeholder` are removed. [docs](https://design.vegastack.com/docs/foundations/list-toolbar)

- [#848](https://github.com/vegastack/vegastack-design/pull/848) [`040c968`](https://github.com/vegastack/vegastack-design/commit/040c9683052ba74fa5a3fd7f3a162facd3510a98) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **ListToolbar search suggestion**: `search.suggestion` offers one action under the toolbar's search once the query reads as a phrase (`minWords`, default 3) — a page's plain-language filter. Nothing runs while typing; Enter still searches, ↓ then Enter (or a click) picks the row and hands `onSelect` the query, and Escape hides it until the query changes. `opensFilter` opens the filter row once `onSelect` settles. The field becomes a `combobox` pointing at a `SuggestionMenu` listbox.

## 0.8.51

### Patch Changes

- [#845](https://github.com/vegastack/vegastack-design/pull/845) [`8a67a7e`](https://github.com/vegastack/vegastack-design/commit/8a67a7effec1e77a34aaf3c2cc3e955b6e565579) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **List toolbar release 2 — `FilterBar`, `ViewToggle` and `DensityToggle` are removed**, with no compatibility aliases: a list's toolbar is `ListToolbar` with a `FilterRow` (its Filter tool), the Layout tool (`ListToolbar.layout`) and a `DisplayMenu` (row height). The `filter-bar` and `view-toggle` registry items are gone. The facet pieces move into `filter-row`, renamed: `FilterBarFacet` → `ListFacet` (`FilterBarFacetProps` → `ListFacetProps`, `FilterBarFacetOwnProps` → `ListFacetOwnProps`), `FilterBarPeopleFacet` → `PeopleFacet` (`FilterBarPeopleFacetProps` → `PeopleFacetProps`), `FilterBarFilter` → `ListFilter`; `FilterChip`, `FilterChipProps`, `FilterFacetReporter`, `FilterFacetReport`, `DateRangeFilter` (+ `DateRangeFilterProps`, `DateRangeFilterValue`, `DateRangeFilterPreset`) and `dateRangeForPreset` keep their names — import them all from `@/components/ui/filter-row`. A facet's `data-slot` is now `list-facet*` (was `filter-bar-facet*`). `ListView` → `DataListView` and `Density` → `DataListDensity` (from `data-list`). **DataList** no longer mounts a view or density switch: `onViewChange` / `onDensityChange` fill a `ListToolbar` toolbar's Layout tool and Display row height; any other toolbar renders as it is. Blocks `list-page-01` and `board-01` compose `ListToolbar` + `FilterRow` + `ListFacet`. [docs](https://design.vegastack.com/docs/components/filter-row)

## 0.8.50

### Patch Changes

- [#843](https://github.com/vegastack/vegastack-design/pull/843) [`126da08`](https://github.com/vegastack/vegastack-design/commit/126da08846b7b70aaecb708005eb3378578760db) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **List toolbar fixes**: `DisplayMenu`'s Columns/Fields drill-in scrolls inside the menu (a 24-field table no longer runs off the screen). `ViewTabs` folded on a phone merges its `+` and the view's ⋯ into one ⋯, and `ListToolbar` now counts those buttons and keeps a folded tab dropdown at a readable width, so the view name no longer collapses to "All re…". `SortMenu` fields take `fixedDirection` (`"asc"`, `"desc"` or `"none"`) for a field the list sorts only one way: the direction shows beside the name and the direction group hides while it is chosen.

## 0.8.49

### Patch Changes

- [#841](https://github.com/vegastack/vegastack-design/pull/841) [`5cef805`](https://github.com/vegastack/vegastack-design/commit/5cef8059101a8eeecd18d22a815cec16090271ae) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **InboxFilters**: the Unread toggle no longer sits on top of the last tab. The tabs were an unshrinkable pill list inside a `min-w-0` box, so with four tabs (For you · Updates · Snoozed · Archived) in the 384px Inbox sheet the list ran under the toggle and hid most of Archived. The row now wraps: the tabs keep their natural width and Unread drops under them, end-aligned, when both do not fit one line. The tabs use `TabsList overflow="menu"`, so they fold into one dropdown only when they alone do not fit.

## 0.8.48

### Patch Changes

- [#837](https://github.com/vegastack/vegastack-design/pull/837) [`4825a99`](https://github.com/vegastack/vegastack-design/commit/4825a99a11556a9e7ce8978b94c8f138de2fcb69) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **List toolbar** (release 1 of the list and table toolbar redesign): one header row for every list and table. **ListToolbar** (new) — tabs left; search, a tight cluster of 32px borderless icon tools (Filter · Sort · Layout · Display · ⋯, 4px apart, tooltips, counts and dots, names that carry state) and the page's main button (`action`, a `ListToolbarAction`: filled, labelled on a wide toolbar, an icon `+` on a narrow one) right; the filter row under it. It measures its own width and collapses in a fixed order — search 240 → 144, tabs fold to a dropdown, Layout then Sort move into Display, search becomes an icon, undo/redo move into ⋯ — and never wraps; every toolbar popover is a bottom sheet on a phone (`ListToolbarPopover`); `/` focuses search and `F` opens the filter row. Also `ListToolbarButton`, `ListToolbarMenu` (⋯, renders nothing when empty) and `useListToolbar`. **FilterRow** (new): `+ Filter`, pinned facets, chips, Clear in a fixed order, wrapping from `@3xl` and one scrolling line below it, with an AI note line (count · Undo · words it could not match); it reports its count to the Filter tool. **AddFilterMenu** + **AiFilterInput** (new): one input that narrows the fields or, when the page passes `ai.onSubmit`, sends a plain-language request (no AI code in the DS; no ✦ without `ai`); fields drill into their pickers in the same popover. **SortMenu** (new): the one-key sort as two radio groups, directions worded by field type, Reset away from the default; `sortSummary()`. **DisplayMenu** (new): Layout and Sort once folded in, row height, group by, a Columns/Fields drill-in with eye toggles and reorder, Show switches, Reset — one surface, no fills. **useOverflowFold** (new hook). Changed: **Tabs** `TabsList overflow="menu"` folds into one dropdown when it does not fit (LAY-14 widened); **RouteTabs** `overflow="menu"`; **ViewTabs** folds through `useOverflowFold` and takes `dirty` per view (a dot); **SortBuilder** rows carry no fill or hover wash, the grip shows only from two keys, "Add sort" sits on the field column and is replaced by "Up to N sorts" at `max`, a header with Clear (`header`, `labels`); **GroupByPicker** the same row grid; **SortableList** `handle="auto"`; **FilterChip** `ai` and `unset`, and unset facets are dashed; **SearchInput** `collapsible` and `onExpandedChange`; **DataList** fills a `ListToolbar` toolbar's Layout and Display row height, drops the column header when empty, `noResults.onEditFilters`; **ActionBar** docks full width with icon-only actions on a phone; **PanelSearch** `icon`; **InboxFilters** use the small pill tabs. **Deprecated** (removed in release 2): `FilterBar`, `ViewToggle`, `DensityToggle`. [docs](https://design.vegastack.com/docs/foundations/list-toolbar)

## 0.8.47

### Patch Changes

- [#838](https://github.com/vegastack/vegastack-design/pull/838) [`0561c7e`](https://github.com/vegastack/vegastack-design/commit/0561c7e47547fe5641a9520116ebca1dfa3dcef8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **RecentStrip**'s ‹ › scroll buttons and the **DocumentLayoutJumpCue** pill no longer jump down when pressed. Both positioned their Button with a y-translate (`-translate-y-1/2`, `-translate-y-full`), and Button's press nudge (`active:translate-y-px`) sets the same `translate` property, so a press replaced the positioning and dropped the control by half (or all) of its height. The strip's buttons now centre with `inset-y-0 my-auto` (the idiom DatePicker, SearchableSelect and Carousel already use) and the jump cue's band aligns the pill with `items-end`; no other registry Button positions itself with a y-translate.

## 0.8.46

### Patch Changes

- [#833](https://github.com/vegastack/vegastack-design/pull/833) [`007d163`](https://github.com/vegastack/vegastack-design/commit/007d1632a0e41097d953bd39747c0f32047397ad) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **StatGroup** and **RecentStrip** cells are transparent with a border in both themes (they were `bg-card`: filled in dark, invisible on a white page in light; StatGroup now draws its dividers with borders instead of a `bg-border` grid). A **RecentStrip** card's hover is `bg-muted` and its icon tile turns `bg-background` on hover, so the tile no longer disappears into the hover fill (same pairing in **Inbox** item icons); the strip's scroll buttons keep a visible border and foreground chevron in dark.

## 0.8.45

### Patch Changes

- [#831](https://github.com/vegastack/vegastack-design/pull/831) [`ba95612`](https://github.com/vegastack/vegastack-design/commit/ba956125b67bb3d6241abbbc62947af5df7dffff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit** highlights text: the bubble menu's **Highlight**, <kbd>Mod</kbd> <kbd>Shift</kbd> <kbd>H</kbd> or typing `==text==`. VegaStack Markdown stores it as `==text==`, with an optional colour right after it (`==text=={green}`: yellow, green, blue, purple, pink or red — every colour reads, renders and round-trips; the editor makes yellow). **MarkdownView** renders it as `<mark data-color>` on the colour's `tag-*-subtle` fill (the prose recipe's new `mark` rule, kept in print), and `typedFirstLine` and the new `highlightText` read it as plain text. `text-edit-grammar` adds `readHighlight`, `highlightMarkdown`, `HIGHLIGHT_COLORS` and `HIGHLIGHT_SUFFIX_SQL`. A literal `==` run that could open or close a highlight is now written `\=\=`. [docs](https://design.vegastack.com/docs/guides/markdown)

## 0.8.44

### Patch Changes

- [#828](https://github.com/vegastack/vegastack-design/pull/828) [`0530a15`](https://github.com/vegastack/vegastack-design/commit/0530a152f8c03a2f9f365900fbbde320f1139782) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AgentHoverCard** shows the agent's `lastAction` (its latest progress line, under the state), and its body ships on its own as **AgentCard**. **PersonHoverCard** takes a host's card through `PersonHoverCardProvider` (keyed by the new optional `Person.id`), so an agent's name in comments and activity opens the same agent card. [docs](https://design.vegastack.com/docs/components/agent-panel)

- [#829](https://github.com/vegastack/vegastack-design/pull/829) [`5725c61`](https://github.com/vegastack/vegastack-design/commit/5725c611f2b1d68cbfe4593fb96981ab441f3bc8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RecordPicker** browses folders: pass a `browse` loader (one folder's contents, `null` for the top) and mark folder rows `folder: true`, and the empty search box walks the app's folders — a folder opens instead of being picked, a breadcrumb (or Backspace in the empty box) climbs back, and typing still searches everything. With `multiple`, `selectAll` adds a "Select all" for the rows on screen; `kindFilter={false}` hides the kind filter. **RecordPickerDialog** takes a counting `confirmLabel` ("Add 3"), a `cancelLabel`, and an async `onConfirm` that keeps the dialog open and busy until it settles (`false` keeps it open); its confirm is off while nothing is picked. [docs](https://design.vegastack.com/docs/components/record-picker)

## 0.8.43

### Patch Changes

- [#825](https://github.com/vegastack/vegastack-design/pull/825) [`025f625`](https://github.com/vegastack/vegastack-design/commit/025f62579c63ec109d858cb9d40cebc3f68c39a8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DataGrid** keeps a long primary value readable beside the row's Open button. The button and an editable value sat side by side as inline boxes, so a value long enough to fill the column overflowed the cell by the button's width, and the cell's ellipsis then replaced the whole value — its ref or leading content included — with a lone "…". The button and the value now share one flex row (`data-grid-cell-lead`), the value takes the width that is left, and a long value ends in its own ellipsis. [docs](https://design.vegastack.com/docs/components/data-grid)

- [#826](https://github.com/vegastack/vegastack-design/pull/826) [`78b59e3`](https://github.com/vegastack/vegastack-design/commit/78b59e32db3d47196cb836db78533efa8c0ff3ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A **DataList** `numeric` column (a date, a count) keeps its whole width on a narrow list's `line` meta line, like an end-aligned or `mono` one: the text values beside it truncate first, so "1w ago" never clips to "w ag". [docs](https://design.vegastack.com/docs/components/data-list)

## 0.8.42

### Patch Changes

- [#823](https://github.com/vegastack/vegastack-design/pull/823) [`61dc419`](https://github.com/vegastack/vegastack-design/commit/61dc4191ef17e9aa0617a100bcc356fc029ba9a0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A long text whose first line ends in a hard break (<kbd>Shift</kbd>+<kbd>Enter</kbd>) no longer shows a trailing backslash at rest in a grid cell or a **FieldProperty** row: `typedFirstLine` drops the break's marker (`\` or two trailing spaces) when it takes the first line. [docs](https://design.vegastack.com/docs/components/field-cell)

## 0.8.41

### Patch Changes

- [#822](https://github.com/vegastack/vegastack-design/pull/822) [`3b7eea8`](https://github.com/vegastack/vegastack-design/commit/3b7eea80e4eb07c02c542ee98f9c800dbc1bb9ac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **FieldProperty** values sit where a property's value starts. A read-only number, currency, percent or calculated value no longer slides to the far end of the row: `FieldCellDisplay` takes a new `align` prop (`"start" | "end"`; by default a number keeps the grid column's end alignment), and FieldProperty passes `align="start"`. An open editor now fills the value column instead of shrinking to the value, and its box hangs over the line as the resting value's does, so the row keeps its height entering and leaving edit and the text stays put. A long text shows its first line as typed — the editor's Markdown escapes (`\#`, `1\.`) undone and mentions by name — at rest, in a grid cell and in a property row alike; only the editor shows the source. The new `typedFirstLine` and `mentionLabels` helpers in `text-edit-grammar` do it. A date-time editor keeps its date and time on one line where they fit, and the time no longer clips "PM". [docs](https://design.vegastack.com/docs/components/field-cell)

- [#822](https://github.com/vegastack/vegastack-design/pull/822) [`3b7eea8`](https://github.com/vegastack/vegastack-design/commit/3b7eea80e4eb07c02c542ee98f9c800dbc1bb9ac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **MarkdownView**'s find tint is a plain hoisted style instead of Tailwind `::highlight()` variants, so a consuming app's Tailwind build no longer warns "'highlight' is not recognized as a valid pseudo-element" (Turbopack's "1 Issue" badge). The matches paint exactly as before. [docs](https://design.vegastack.com/docs/components/markdown-view)

- [#820](https://github.com/vegastack/vegastack-design/pull/820) [`b75815b`](https://github.com/vegastack/vegastack-design/commit/b75815bf72e843728cbfa07a43df11e03abf5608) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 An embedded **DataGrid** inside a **TextEdit** page (a live table block) keeps its pinned column pinned while it scrolls sideways. The editor's column-resize rule set `position: relative` on every `td`/`th` beneath it, which beat the frozen cells' `sticky`. It now reaches only the editor's own table cells, as does its `table-fixed`. The prose recipe's table rules (borders, padding, header ground) also leave alone anything under `[data-prose="off"]`, which DataGrid's root now carries, so a grid in a page's prose draws exactly as it does on a table page: its pinned header stays opaque and its cells keep their own padding. The read view's pinned column already stayed put. [docs](https://design.vegastack.com/docs/components/data-grid)

## 0.8.40

### Patch Changes

- [#817](https://github.com/vegastack/vegastack-design/pull/817) [`103f084`](https://github.com/vegastack/vegastack-design/commit/103f084c5f8a9a8b7a2d5443d53fec46713edc12) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 `vegastack-design check-updates` and the registry verification behind `add` retry transient registry failures before reporting the registry unreachable. A network error ("fetch failed"), a response cut off mid-read ("terminated"), a 5xx or a 429 gets up to three tries, with jittered exponential backoff, a 15-second timeout per try and `Retry-After` honoured (seconds or a date, up to 5 seconds). Item fetches still run at most eight at a time. A 404, a 401/403 or an integrity mismatch is still an answer and fails at once. This stops `--fail-on-update` from failing CI on a passing network flake. [docs](https://design.vegastack.com/docs/guides/troubleshooting)

## 0.8.39

### Patch Changes

- [#812](https://github.com/vegastack/vegastack-design/pull/812) [`4f98ad7`](https://github.com/vegastack/vegastack-design/commit/4f98ad70e57c3bd2ebfff715a0790c3f66c08713) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **CommentThread**, **CommentItem**: Resolve moves from the thread header to the first comment's action row — a ✓ hover action before add-reaction, shown on hover or focus and always on a touch screen — through `CommentItem`'s new `onResolve`. The header now shows only when it has something to say: the quote, "Original text was removed", or "Resolved by …" with Reopen; a page-level thread (no quote) no longer opens with an empty band above the author line. [docs](https://design.vegastack.com/docs/components/comments)

- [#808](https://github.com/vegastack/vegastack-design/pull/808) [`9d6ec9a`](https://github.com/vegastack/vegastack-design/commit/9d6ec9a298383fc66977b8a266f0715ef3d5748d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FieldCellDisplay**, **FieldCellEditor**, **FieldInput**, **DataGrid**: a choice value is drawn as a `Badge` filled in its option's hue — no outlined pill — in a cell, a phone card, the editor's list and a form trigger, through the new exported `FieldChoiceBadge` (`hue` + Badge's props), still two then "+N" with every name on hover and keyboard focus. A choice cell's editor no longer puts a field with a pill and a chevron inside the cell: the cell keeps its badges where they were, and the option list opens under it at once with the search field first, each option a badge with a check on the chosen ones and "Add “…”" when `onCreateOption` is given. A single choice commits on the pick; a multiple choice now toggles with the list open (it used to commit and close on the first pick) and commits on Tab, on Enter with no option highlighted, or when the list closes; Escape cancels. `DataGrid` no longer shows the fill handle on a cell being edited. [docs](https://design.vegastack.com/docs/components/field-cell)

- [#811](https://github.com/vegastack/vegastack-design/pull/811) [`0d6a462`](https://github.com/vegastack/vegastack-design/commit/0d6a4624d3f8f4af00ce1522fd374f50288ee33b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **FieldCellEditor**: a choice cell's list puts focus in its search field as soon as the list is there, so the first keys typed after opening the editor search and choose instead of landing nowhere. [docs](https://design.vegastack.com/docs/components/field-cell)

- [#811](https://github.com/vegastack/vegastack-design/pull/811) [`0d6a462`](https://github.com/vegastack/vegastack-design/commit/0d6a4624d3f8f4af00ce1522fd374f50288ee33b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **FilterBuilder**, **GroupByPicker**: "Add group" no longer means two things. `FilterBuilder`'s nested-condition button reads "Add condition group" (new `labels.addGroup`), and `GroupByPicker`'s add button reads "Group by" while no level is set and "Add level" once one is (new `labels` prop, `GroupByPickerLabels`: `groupBy`, `addLevel`). [docs](https://design.vegastack.com/docs/components/filter-bar-managed)

- [#808](https://github.com/vegastack/vegastack-design/pull/808) [`9d6ec9a`](https://github.com/vegastack/vegastack-design/commit/9d6ec9a298383fc66977b8a266f0715ef3d5748d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **ViewTabs**: the `+` menu offers just **Grid view** and **Board view**, each with its icon, instead of "Shared" and "Personal" groups of both. `onCreate` is now `(kind) => void` — it takes the kind alone; the host's own create step names the new view and decides who sees it (an "Only visible to me" switch). `canCreateShared` and the `createShared` / `createPersonal` labels are removed. Migrate `onCreate={(kind, scope) => …}` to `onCreate={(kind) => …}` and drop `canCreateShared`. The tab row's shared and personal grouping ("Mine") is unchanged. [docs](https://design.vegastack.com/docs/components/view-tabs)

## 0.8.38

### Patch Changes

- [#799](https://github.com/vegastack/vegastack-design/pull/799) [`be76d4a`](https://github.com/vegastack/vegastack-design/commit/be76d4a9f4a47c13bae48c02482c473ce4be4a60) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Board**, **DataList** and **SectionRow**: a lane, section or hidden-lane count above 99 shows "99+" (the cap the notification bell and the Inbox already use), while its spoken label keeps the number the host passed (`countLabel`, `sectionCountLabel`); `displayCount(n)` in `data-table-parts` formats it. **DataList** nests rows one level deep with `getRowParentId` (a sub-task under its task, in its parent's section, stepped in), folded through `collapsedParents` / `onCollapsedParentsChange`, with the toggle left to the host through the cell context's `nesting`. [docs](https://design.vegastack.com/docs/components/data-list)

- [#790](https://github.com/vegastack/vegastack-design/pull/790) [`f88c403`](https://github.com/vegastack/vegastack-design/commit/f88c403b09a54a8b55a83fde8be20260cd35a1b0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RecordPicker** and **RecordPickerDialog**: pick one or several records of the kinds the app passes in — a search over the app's loader (debounced, abortable, paged), a kind filter, recents while the box is empty, results grouped by kind, rows refused with a reason; `value` holds records so earlier picks survive any search, Enter never picks a row from a superseded search, and the dialog starts from `value` each time it opens. **DestinationPicker**: choose where something goes — spaces at the top of a folders-only `FolderTree`, folders loaded as they open, recent places, a folder search, and destinations refused with a reason that is shown and announced. **FieldTypePicker**: a searchable, grouped list of field types with their icons; a type with `next` opens a second step (`renderStep(type, { back, setTitle })`) under a back header. **FolderTree** picker mode: a node's `disabledReason` keeps the row visible and openable but `aria-disabled` with the reason as its description. **SearchableSelect** `renderTrigger`: your own trigger element (a `RecordChip`) over the same picker. **SelectContent** and **ComboboxContent** take `loading`, `error` and `onRetry` (API-38). **ItemGroup** `variant="flush"` for rows in a card (API-37). **Input** `credential={false}` keeps password managers off a name field (FRM-17). **TabsTrigger**, **Checkbox**, **RadioGroupItem** and **Switch** reach a 44px hit area on a coarse pointer (A11Y-24 widened). **PersonAvatar**: an agent with a photo keeps a purple bot badge. [docs](https://design.vegastack.com/docs/components/record-picker)

- [#800](https://github.com/vegastack/vegastack-design/pull/800) [`ec6227e`](https://github.com/vegastack/vegastack-design/commit/ec6227edfb67939fb2ec6f68bbae971be158e269) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RecentStrip**: one row of the records a person opened last — up to `max` (6) compact cards (icon tile · title · one meta line) in a sideways strip with edge fades, ◂ ▸ buttons on a mouse and one Tab stop with ←/→/Home/End; a single line of chips under 28rem of its width (a phone). `collapsible` (with `open`/`defaultOpen`/`onOpenChange`), `loading` (same-shape skeleton), `emptyState` (otherwise an empty strip renders nothing), `linkRender` for the router's link and `headingRender` for the heading level. **SidebarMenuFlyout**: a sidebar row whose entries open in a menu beside it on hover or press — Spaces in the collapsed icon rail; `railOnly` keeps the expanded sidebar's inline group, and `badge`/`badgeLabel` work as on `SidebarMenuButton`. **AppShellHeader** `mobileActions`: the phone bar's own tools (Search, the Inbox with its count) before `actions`, below 768px only, with a 40px sidebar trigger beside them; **AppShellHeaderMobileAction** is one such 40px button with a count pill (`count`, `countMax` 99, `countLabel`) or a `dot`. **AppShellFold** `place="sidebar" | "menu"` folds the drawer's footer entries into the profile menu on a phone. **AppShellSidebar** `railSeparators` rules a hairline between groups in the collapsed rail. All additive: without the new props the shell renders as before. [docs](https://design.vegastack.com/docs/components/recent-strip)

- [#792](https://github.com/vegastack/vegastack-design/pull/792) [`774e258`](https://github.com/vegastack/vegastack-design/commit/774e258d4d7103372cc6aca36d4c45ec9e6acaac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AppShellProgress**: a 2px indeterminate bar along the top of `AppShellContent`, shown at once while a page loads. **`motion-reveal`** (design-tokens utility): a loading placeholder that waits `--reveal-delay` (150ms) before it fades in — a fast load never flashes a skeleton, and with `AppShellProgress` a slow one is never a blank page.

- [#798](https://github.com/vegastack/vegastack-design/pull/798) [`264ec0e`](https://github.com/vegastack/vegastack-design/commit/264ec0ec3bc363f791b1137e2f60e4aa8819b0d1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FieldTypeLinkStep** (new): the "Links to" step of `FieldTypePicker`, rendered from its `renderStep` for the link type. `kinds` (`FieldLinkKind[]` — `{ id, label, icon?, group?, description?, keywords?, disabledReason?, table? }`) list in their groups (`groupOrder`), each with one line on what a link to it does; a kind marked `table` (Rows) asks which table (`tables`, `FieldLinkTable[]`; `tablesLoading`) in a third view and retitles the picker's step header through `controls.setTitle` (`tableTitle`, "Which table's rows?"). The choice comes back through `onSelect` as `{ kind, table? }` (`FieldLinkChoice`); `value` checks the current one. Backspace in an empty search goes up one view. **DataGrid**: with `phoneLayout="cards"`, a `summaryRow` shows above the cards as one read-only line — its `label`, then "Column · Function result" for each summarised column, wrapping on a narrow screen (no change for grids without one).

- [#791](https://github.com/vegastack/vegastack-design/pull/791) [`c482b50`](https://github.com/vegastack/vegastack-design/commit/c482b502ac6858f6b850afcdcb278361f5e2c211) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FilterBar**: `leading` puts content before the search on the tools' row — a table's `ViewTabs` — taking the room the tools leave and scrolling sideways when squeezed; on a phone-width bar it keeps the first row with the tools and a search field moves below them. `searchMode="icon"` (default `"field"`) shows the search as a Search button that expands into the field when pressed; the field stays while it holds a query, and an empty one folds back when focus leaves it or on Escape, with focus back on the button. On a phone-width window (below the `tablet` layout tier) the View menu opens as a bottom `Sheet` instead of a popover. [docs](https://design.vegastack.com/docs/components/filter-bar)

- [#801](https://github.com/vegastack/vegastack-design/pull/801) [`e0b3bd2`](https://github.com/vegastack/vegastack-design/commit/e0b3bd2426103812ffe9853f7509bd4e2777d6a1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 RecordPeek: the "2 of 3" position stays on one line and never shrinks, so it no longer wraps beside the arrows on a phone.

- Updated dependencies [[`774e258`](https://github.com/vegastack/vegastack-design/commit/774e258d4d7103372cc6aca36d4c45ec9e6acaac)]:
  - @vegastack/design-tokens@0.8.38

## 0.8.37

### Patch Changes

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **BlockHeader** (new): the one header row of a live block inside a page — a table view, a task list. `BlockHeader` lays out `icon` · `title` · its controls (children: `BlockHeaderButton`s, small quiet buttons to use as the `render` of the host's View ▾ and Filter triggers) · a ⋯ menu (`menu` items, `menuLabel`) · `open` (a `BlockHeaderOpen`: ↗ Open, a real link via `href` or a router link as `render`, with a `label`). Before the block has a source, `picker` takes the title's place ("Pick a table…") so a block inserts at once and is configured where it sits. On a narrow block the controls wrap under the title and Open folds to its icon. [docs](https://design.vegastack.com/docs/components/block-header)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **CommandSearch** (new): the search palette, results first. `CommandSearch` (a `CommandDialog` + non-filtering `Command`) with `pending` and `preview`; `CommandSearchInput` runs a thin progress bar under the input while `pending`; `CommandSearchScopes` keeps the scope chips on one line — what does not fit (or past `maxVisible`) goes into a `More ▾` menu, with "Include archived" (`includeArchived`, `onIncludeArchivedChange`); `CommandSearchResults` caps the results at `min(60dvh, 520px)`, dims and marks them busy while `pending`, and shows `preview` beside them from 1280px; `CommandSearchSections` renders Recent · Create · Places in that order. Pair with `useAsyncSearch`, which drops out-of-order answers. The `command-search-01` block now builds on it (its palette is renamed `SearchPalette`, and its `search` call gets `{ includeArchived }`). [docs](https://design.vegastack.com/docs/components/command-search)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit** ergonomics and **BlockToolbar** (new). `BlockToolbar` (`aria-label`, `reveal: "always" | "hover"`, `placement: "corner" | "inline"`), `BlockToolbarButton` (`label` + `Button` props, 28px, tooltip) and `BlockToolbarMenu` (`label`, items) are the one place a block's controls sit — top-right, four at most, the rest in ⋯; the code block (TextEdit and `CodeBlock`), the image toolbar (Replace, Caption, Alt text, Open; Download and Copy link now in ⋯) and the diagram header use it, all at 28px. `TextEdit` gains `bubbleActions` (`(context: TextEditBubbleContext) => ReactNode`), `toolbar` (`"bubble" | "dock"` — a 44px bottom bar on a coarse pointer) and `touchBlockMenu` (`"handle" | "longPress"` — no grip on touch, a long press opens the block menu sheet); the bubble also offers **Make task(s)** for selected checklist lines with `onMakeTask`, and stays inside the text column (wrapping onto a second row when narrower). `onImageUpload` / `onFileUpload` get `onProgress` (`TextEditUploadOptions`): a bar on the image placeholder, a ring on the file chip. ⌘↵ or ↓ on the last line leaves a code block or a diagram's source for the line below, with a footer hint; a new Diagram starts with one comment and draws "Nothing to draw yet" (`MermaidBlock` `emptyMessage`). The block grip keeps its 16×20 glyph with a 24×28 hit area, and the find bar floats over the text instead of pushing it down. Breaking: `codeBlockActionsClassName` is removed (use `BlockToolbar`). [docs](https://design.vegastack.com/docs/components/text-edit)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FormulaInput** (new): a calculated field's formula on one line. `fields` (`FormulaInputField[]` — `{ key, label, type? }`) are offered when you type `{` and inserted as chips; `*` and `/` read as × and ÷ (`operators`); the value is text with `{{key}}` tokens. Under the input, `preview` shows the first row's result ("First row = 1,240", `previewLabel`) and `error` takes its place, marks the input invalid and is announced politely; `invalidFields` marks a chip invalid. Built on **TemplateEditor**, which gains `triggers` (`"@" | "{{" | "{"`, default `["@", "{{"]`) and `pickerLabel` (default "Insert placeholder").

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **HelpMenu** (new): the sidebar-footer Help item — one menu with What's new, Docs, Keyboard shortcuts and Contact support, in that order, and the build version at its foot (`version`). Each entry in `links` is a link (`href`, rendered through `linkRender`, `external` for a new tab) or an action (`onSelect`); omit one to hide it. `whatsNewUnread` puts the unread dot on What's new and on the trigger and adds "(new updates)" to both names. In the collapsed rail it is the help icon with a tooltip, the dot on the icon. [docs](https://design.vegastack.com/docs/components/help-menu)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **SuggestionMenu** and **TextEdit**: roomy slash and `@` menus, and phone sheets. `SuggestionMenu` gains `size` (`"default" | "lg"` — `lg` is 320px wide, up to `min(60vh, 440px)` tall, with the description as a second line under the label and a 28px icon box) and `presentation` (`"popover" | "auto"` — `auto` opens a bottom `Sheet` with its own search field on a coarse pointer or a window under 640px, driven by `query`, `onQueryChange`, `onClose` and `searchPlaceholder`); `useSuggestionMenuSheet(presentation)` says when it does, and an option's `descriptionShown: "active"` shows its description on the highlighted row only. `TextEdit` gains `menuSize` and `menuPresentation` for its slash and mention menus: on `lg` each built-in block says what it is ("Big section heading") and the full slash menu is grouped Basic · the host's items · Media · Advanced, with `TextEditSlashAction.group` naming a host item's heading ("Insert" by default). `TextEditMentions.sections` (`MentionSection[]` — `"people" | "agents" | "records"`) fixes the `@` menu's order: People, Agents (with the agent avatar), then each record kind, the nearest match first; a person's email shows only on the highlighted row unless two people share the name (`MentionOption.descriptionShown` overrides it). Every new prop is opt-in: without them the menus are unchanged. [docs](https://design.vegastack.com/docs/components/text-edit)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RouteTabs** (new): tabs whose panels are pages — a named `nav` (`label`) of links drawn as the pill tabs, one URL per tab, the current one from `currentHref` (or a tab's `also` paths) with `aria-current="page"`, counts, and `overflow="scroll"` keeping the current tab in view. A clicked tab is current at once with a pending bar until `currentHref` moves (or drive it with `pendingHref` / `onPendingHrefChange`); links render through `linkRender`. **RouteTabsPanel** dims and is `aria-busy` while a page loads (`pending`, or from a **RouteTabsProvider** shared with the tabs). [docs](https://design.vegastack.com/docs/components/route-tabs)

- [#793](https://github.com/vegastack/vegastack-design/pull/793) [`bd32fd1`](https://github.com/vegastack/vegastack-design/commit/bd32fd17c362dd798299ea1eb96aa94dd94643a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TaskInline** (new) and **Bookmark** cards: one box per task, Make task in place, and a link shown as a card. `TaskInline` (`title`, `done`, `struck`, `status`, `assignee`, `due`, `overdue`, `checkbox`, `onToggle`, `onOpen`, `href`, label props) draws a task in running text — one round box, the title that opens it (a peek), the assignee's avatar, a due chip and ↗ on hover — and `MakeTaskPopover` (`open`, `onOpenChange`, `anchor`, `lines`, `onCreate`, `assignee`, `due`, `space` slots, labels) makes tasks from checklist lines in a popover anchored to the line instead of a modal. `TextEdit` and `MarkdownView` gain `onTaskOpen`: a linked checklist line draws as a `TaskInline` (its own box, round, is the task's; the chip's task glyph — the "second box" — is gone), with `mentionStatus` (and `InlineChipState` through the provider) answering `assignee`, `due` and `overdue`; Alt+Enter on the line opens it. `onMakeTask` now also receives `{ anchor }` (the first line's element), and an unlinked checklist line under the pointer shows **→ Task**. `TextEdit` gains `bookmarks`: **Bookmark** in the slash menu and **Link · Bookmark** in the paste popover, a card with the page's title, blurb, icon and site from the `InlineChipProvider`'s `linkPreview` (which gains optional `siteName`, `description` and `image`), stored as `[url](url "bookmark")` on its own line; `MarkdownView` draws it as `MarkdownBookmark` (also usable directly with `preview` or `fetchPreview`). New grammar helpers `BOOKMARK_TITLE`, `bookmarkMarkdown` and `bookmarkOfParagraph`. Every new behaviour is opt-in except that a bookmark line already in a document renders as a card. [docs](https://design.vegastack.com/docs/components/task-inline)

## 0.8.36

### Patch Changes

- [#783](https://github.com/vegastack/vegastack-design/pull/783) [`caccebb`](https://github.com/vegastack/vegastack-design/commit/caccebb546196882dca9e2067e8db30df0f2e71b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **RecordPeek**: a record opened beside its list — a non-modal side panel, resizable by its start edge (480px to 90% of the window, remembered with `storageKey`), whose header walks the list (↑/↓ and J/K, "n of N" from `position`, disabled at the ends), opens the full page (⌘↵ / Ctrl+↵ through `fullLink`, `fullHref` or `onOpenFull`), holds the record's `actions` and closes with Esc, returning focus to the row (`returnFocus`). Full-screen below the tablet tier. **useRecordPeekRow**: `data-peek-active` on the open row of a hand-rolled list, scrolled into view as the peek walks (`DataList`, `DataGrid` and `Board` take `activeRowId`). **RecordHeader**: one head for every record on its page and in a peek — eyebrow (where it lives) and key chip, icon and title renamed in place, status, meta line, chips, presence and actions — with `RecordHeaderSkeleton`. **RecordAsideSection**: `collapsible` (the title folds the section; an empty one is its header alone), `open`/`defaultOpen`/`onOpenChange`, `notice` and `headingLevel`; its count is read as a separate word.

## 0.8.35

### Patch Changes

- [#770](https://github.com/vegastack/vegastack-design/pull/770) [`c7a1a33`](https://github.com/vegastack/vegastack-design/commit/c7a1a33d93c13a7716390abb91867aaf6b79bfae) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Layout tiers**: one width vocabulary for every surface — `phone` below 40rem, `tablet` 40–64rem, `laptop` 64–90rem, `wide` from 90rem — as Tailwind container sizes and breakpoints (`@max-tablet/app-shell-content:`, `max-tablet:`) in `utilities.css` and as `LAYOUT_TIERS`, `layoutTierOf`, `layoutTierQuery`, `RAIL_COLLAPSED_QUERY` and `pageGutterOf` in `page-layout`. **AppShell**: the page gutter steps to 48px from 1920px; `AppShellSection measure="default"` holds a list at a default page's content width, centred, inside a `full` frame (width follows the content, not the route); `AppShellHeaderActions` moves a page's top-bar actions into one ⋮ menu by the bar's own width and drops labels to icons below 40rem; an open sidebar folds to its rail when the window narrows into the tablet span and reopens on the way out (`collapseRail`). **DocumentLayout**: the text stays centred when the comment margin shows (the start track mirrors the margin while there is room) its tiers start at the layout tiers (L from 64rem), and `measure="wide"` stops at 75rem (1200px). **Sidebar**: `SidebarStateScript` starts an icon rail collapsed on a tablet by default (LAY-13 amended; `collapsedWhen={null}` opts out), and a collapsed icon rail keeps a menu count in sight at the icon's corner — a pill up to two characters, a dot beyond (A11Y-17 widened). **Sheet**: below the tablet tier a side sheet drops its side border and pads the safe areas (OVL-22).

- [#774](https://github.com/vegastack/vegastack-design/pull/774) [`e052ff2`](https://github.com/vegastack/vegastack-design/commit/e052ff2c7977848299ff55043540d628f880c176) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Comments**, **Activity Feed**: quieter record history. `CommentThread` takes `density="compact"`: no reply row at rest — Reply is a hover action on the first comment (on focus too, always on a touch screen; `CommentItem`'s new `replyAction`) that opens the row with the caret in it, and the row folds away once its reply posts or is left empty. A trailing lone "@" (a mention started and left) is dropped as a comment, reply or edit posts, in every density. `ActivityFeed`'s heading count now says what it counts — `countLabel`, "2 comments" by default. `ActivityEvent` props take `change` (`ActivityChange` — `{ field, verb?, from?, to }`), so an `ActivityEventGroup` run that changes one field reads as one chain ("moved it Todo → In progress → In review"); `summarizeAt` folds a longer run of different changes into "made 3 changes" (`changesLabel`, or the host's `summarizeRun`), a disclosure listing them. `groupActivityRuns(items, { actorKey, date, isBreak?, breakBefore?, runWindowMs? })` splits a chronological list into those runs — one actor, within 10 minutes of the run's first event by default, broken by comments and the host's own boundaries. [docs](https://design.vegastack.com/docs/components/activity-feed)

- [#773](https://github.com/vegastack/vegastack-design/pull/773) [`bd4f239`](https://github.com/vegastack/vegastack-design/commit/bd4f239ec0d61cc6c81a2c5e2f2ffec9cba9315e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 **`vegastack-design doctor`** now warns where a project works around a DS part instead of using it, each as `file:line`: a Tailwind `!` modifier in the `className` of a part imported from the `ui` alias; a `w-*`, `min-w-*` or `max-w-*` class on `PopoverContent`, `DropdownMenuContent`, `ContextMenuContent`, `MenubarContent`, `SelectContent`, `ComboboxContent` or `HoverCardContent`; a hand-written `header` element inside `SheetContent`, `DrawerContent`, `DialogContent` or `AlertDialogContent` in the same file; and an `AppShellPage` in an App Router page or layout whose `size` differs from the route map (`definePageWidths` rows plus any `widths: { … }` object feeding it). They are warnings by default; `--strict` makes them failures. New **`vegastack-design owned-files`** lists the registry-owned files installed in a project (index targets resolved through `components.json` aliases, plus header-carrying files) as plain lines or `--json`, so lint ignores, knip and drift checks can read one generated list. [docs](https://design.vegastack.com/docs/guides/troubleshooting)

- [#774](https://github.com/vegastack/vegastack-design/pull/774) [`e052ff2`](https://github.com/vegastack/vegastack-design/commit/e052ff2c7977848299ff55043540d628f880c176) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **Inbox**: one row per record, tabs, and J / K triage. `InboxItem` gains `actors` (stacked 20px avatars, three then "+n", names read out), `events` (`InboxItemEvent[]` — `{ id?, actor?, text, time? }` — listed under the row behind a disclosure), `status` (`"pending" | "answered"`) with `answeredLabel` (the line that replaces Allow / Decline once answered), `value` (the row's identity for triage) and `menuLabel`; `count` now reads after the actors, on its own line under `meta`, through `countLabel` ("9 updates") and becomes the events disclosure, instead of a pill after the title. `InboxFilters` is now tabs — `tabs?: InboxTab[]`, For you · Updates · Archived by default (`INBOX_TABS`) — plus a separate Unread toggle (`unreadOnly`, `onUnreadOnlyChange`, `unreadCount`, `unreadLabel`); `value` / `onValueChange` take the tab's value. `Inbox` gains `activeId`, `onActiveChange` and `onOpen`: J / K (and ↓ / ↑) walk the rows with focus, the active row gets a start bar and `aria-current` and scrolls into view, and Enter or a plain click calls `onOpen` without navigating (a modified click still opens `href`). Breaking: `InboxFilters`' `extra` prop and its built-in All / Unread chips are gone (pass `tabs`, and the Unread toggle's props), and the `InboxFilter` and `InboxFilterOption` types are removed (use `string` and `InboxTab`). The `notifications-01` block follows. [docs](https://design.vegastack.com/docs/components/inbox)

- [#772](https://github.com/vegastack/vegastack-design/pull/772) [`6b445b6`](https://github.com/vegastack/vegastack-design/commit/6b445b69b2b1726d7d3aafae9b6c7268957ffe60) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **MemberList** (new): one list for every "people in X" — a team, a space, a share list, an invite list. `MemberListAdd` is the add row (a `picker` slot · an optional role from `roles` · Add, stacking below 28rem); `MemberList` rows are 36px — avatar · name over a muted `description` sub line ("2 people", "Creator") · the role as a `PermissionMenu` chip (or plain text without `roles`, or read-only without `canManage`) · a ⋯ menu with Remove (`onRemove`) and the host's `menuItems`. `locked` rows show the role with a lock and `lockedReason` and no ⋯, while the ⋯ column keeps its width so the chips line up; past `maxRows` (8) the list scrolls inside itself; `loading`, `empty` and every string (`labels`) are props. [docs](https://design.vegastack.com/docs/components/member-list)

- [#772](https://github.com/vegastack/vegastack-design/pull/772) [`6b445b6`](https://github.com/vegastack/vegastack-design/commit/6b445b69b2b1726d7d3aafae9b6c7268957ffe60) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **SettingsLayout** (new): the two-pane Settings frame. `SettingsLayout nav={…}` puts a `SettingsNav` in a 220px column that sticks below the page's top edge and the page in one column of up to 960px; `SettingsLayoutContent kind="form"` caps a page at 720px and `kind="list"` fills the column, both on the same left edge. Below 42rem of its own width it shows one pane at a time: `view="nav"` makes the nav the screen (44px rows with a chevron), `view="content"` shows the page with a "‹ Settings" link to `backHref` (`backLabel`). `SettingsNav sections={[{ label, items: [{ href, label, badge }] }]}` marks the current page from `activeHref` (a nested path marks its section) or `isActive`, with `aria-current="page"`; links render through `linkRender` (your router's `Link`).

- Updated dependencies [[`c7a1a33`](https://github.com/vegastack/vegastack-design/commit/c7a1a33d93c13a7716390abb91867aaf6b79bfae)]:
  - @vegastack/design-tokens@0.8.35

## 0.8.34

### Patch Changes

- [#768](https://github.com/vegastack/vegastack-design/pull/768) [`c0169da`](https://github.com/vegastack/vegastack-design/commit/c0169daa2e7b5569f277f6eaec5f8e7fda39565d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FilterBar**: grid slots for a spreadsheet-like list with saved views. `filterBuilder` makes the Filters toggle open a `FilterBuilder` in a popover (the applied `filters` chips stay in the chip row whenever there are any); `sort` (with `sortLabel`, default "Sort", and `sortCount`) adds a Sort button that opens a `SortBuilder`; `group`, `fields`, `density` and `viewActions` share one View menu (`viewMenuLabel`, default "View") with labelled sections in the order Group, Fields, Row height, then the view's own actions (`groupLabel`, `fieldsLabel`, `densityLabel`). The three controls sit after the Filters toggle and go icon-only below `@3xl`, keeping their words as accessible names. A saved view's "View changed · Save · Reset" goes in `trailing`, in the chip row. [docs](https://design.vegastack.com/docs/components/filter-bar)

## 0.8.33

### Patch Changes

- [#766](https://github.com/vegastack/vegastack-design/pull/766) [`3805287`](https://github.com/vegastack/vegastack-design/commit/38052870ecec14cf3e86305474b0ed7e872ef729) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **FieldCellEditor**: Enter, F2 or a click on a long-text cell that holds a value opens the editor with the caret at the end of the text, nothing selected, so writing goes on from it; typing on the cell still replaces the value with the typed key. **TextEdit**: with a query, the `@` menu's kind groups sit by their best match on the name — the whole name, then its start, then a word's start, then anywhere — and only then in `order`, so "@Arc" lists the customer named "Arcadia Architects" ahead of tasks that only mention it; each group keeps its results in the order the search returns them. [docs](https://design.vegastack.com/docs/components/field-cell)

## 0.8.32

### Patch Changes

- [#763](https://github.com/vegastack/vegastack-design/pull/763) [`9862b44`](https://github.com/vegastack/vegastack-design/commit/9862b44c5bc8f24cbe0e41bb6d0b11b0bd16aa77) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DataGrid**: a horizontal scroll tick at 150 columns now stays under 8 ms of main-thread time. A cell whose column has a `custom` editor rests as `EditableCellRest` — the same button, name, description, box and activation as `EditableCell`'s display, in one element with no state or effects — and becomes the full `EditableCell` once it edits or the host reports a save status (and stays one while mounted, so a save in flight keeps its optimistic value). A header's menu mounts its machinery once the header is pointed at, focused or opened. The row window overscans two rows. The observer that keeps cell content out of the tab order looks only at what each change added instead of searching the whole table. [docs](https://design.vegastack.com/docs/components/editable-cell)

## 0.8.31

### Patch Changes

- [#759](https://github.com/vegastack/vegastack-design/pull/759) [`5c5d4e0`](https://github.com/vegastack/vegastack-design/commit/5c5d4e061d28f1431ea03077e7b5712577cd6536) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DataGrid**: a scroll tick at 150 columns costs about a quarter to a third less main-thread time. A body cell is no longer `position: relative` unless it holds the remote-change cue or the fill handle (each positioned cell was a paint layer of its own, so paint and layerize were most of a tick), and `EditableCell`'s display is positioned only while it edits. The row window overscans three rows and the column window one column. The frozen edge's `data-scrolled-x` is set once a frame from the offset the column virtualiser already read, so no grid scroll handler forces a layout. Header and summary cells are memoised behind stable actions, so a column-window move renders the entering column alone, and a remote change's cue (and its timer) mounts only on the cell it marks. A managed `EditableCell`'s text leaf that measures on contact keeps its element in a ref, so a newly mounted cell renders once instead of twice. [docs](https://design.vegastack.com/docs/components/data-grid)

## 0.8.30

### Patch Changes

- [#760](https://github.com/vegastack/vegastack-design/pull/760) [`e472b76`](https://github.com/vegastack/vegastack-design/commit/e472b76aa6a5886bd8fd12e03c606761c3d2717c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **field-cell**, **version-list**: a long-text field takes `@` mentions. `FieldConfig` gains `mentions`, `mentionHref` and `mentionImage`, passed to the long-text `TextEdit` in both `FieldInput` (a row panel) and `FieldCellEditor`'s popover (a grid cell), where choosing in the mention menu keeps the popover open. `VersionList` gains `heading` (default "Version history"), so a host can call the list "History". [docs](https://design.vegastack.com/docs/components/field-cell)

## 0.8.29

### Patch Changes

- [#757](https://github.com/vegastack/vegastack-design/pull/757) [`8de8175`](https://github.com/vegastack/vegastack-design/commit/8de8175f1127a26d361817a062e0957700a4118e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **data-grid**, **editable-cell**, **field-cell**, **inline-chip**, **filter-bar-managed**, **text-edit**: the grid's final acceptance fixes. `GroupByPicker` and `SortBuilder` no longer crash when every field is already used (a compiled memo read `free[0].key` while rendering); Add stays disabled. Typing on a long-text cell opens its editor holding every typed key in place of the value (a `#` or `-` is the character, not Markdown), and typing on a date cell opens a field that takes a typed date ("12/3", "Mar 12", "today") seeded with the key. Links and chips inside grid cells leave the tab order, so <kbd>Tab</kbd> leaves the grid from any cell: <kbd>Alt</kbd>+<kbd>Enter</kbd> (or <kbd>Enter</kbd> on a read-only cell) moves into its first chip, arrows step, <kbd>Escape</kbd> returns; a key or click on a chip inside an editable value is the chip's (it follows the link), never an edit. `TextEditHandle.focus` takes an optional `"start"` or `"end"`, and focuses the read view while the editor loads so early keys are kept. [docs](https://design.vegastack.com/docs/components/data-grid)

## 0.8.28

### Patch Changes

- [#755](https://github.com/vegastack/vegastack-design/pull/755) [`9fdae8d`](https://github.com/vegastack/vegastack-design/commit/9fdae8d00e02f387b68826b1c3ce3dab3c77964b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **DataGrid**: scrolling a wide grid costs much less per frame, and a fast fling through clipped values no longer stops the grid with "Maximum update depth exceeded". A cell the grid mounts no longer measures its own overflow: `TruncatedText`, `IconText` and a managed `EditableCell` under a grid or list host measure when the pointer reaches them (the full text still opens on hover), and every other `useOverflow` shares one `ResizeObserver` that reads sizes after layout instead of forcing a layout on mount (`measureOverflow` is the one-shot read). `useMediaQuery` keeps one `matchMedia` list and listener per query, which `TruncatedText` now uses for `(hover: none)`. Inside `DataGrid`, an `EditableCell` speaks through the grid's one live region (`AnnouncerScope`, joined with `useAnnouncer({ scoped: true })`) instead of a `role="status"` region per cell, a row's selection checkbox no longer re-renders when the column window moves, and `EditableCell` runs only the mode half of the edit machine (`useInlineEditMode`). [docs](https://design.vegastack.com/docs/components/data-grid)

## 0.8.27

### Patch Changes

- [#753](https://github.com/vegastack/vegastack-design/pull/753) [`4e13ad8`](https://github.com/vegastack/vegastack-design/commit/4e13ad8db25a510551fec76fc9367671e5fcd131) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **field-cell**: a link cell's chips no longer break inside a name. A chip's first word may wrap in running text, and inside a host's prose (`overflow-wrap: break-word`, an editor's embedded table) a narrow column split its letters ("Merid / ian"). Each chip in `FieldCellDisplay` now stays on one line, cut with an ellipsis and its full name on hover; a host that lets the cell grow (`className="flex-wrap"`) wraps whole chips onto new lines. [docs](https://design.vegastack.com/docs/components/field-cell)

## 0.8.26

### Patch Changes

- [#749](https://github.com/vegastack/vegastack-design/pull/749) [`9c91680`](https://github.com/vegastack/vegastack-design/commit/9c916809d42855fb011716da10ec1a2193e40c16) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **text-edit-grammar**: `escapeMentionLabel` (and so `mentionMarkdown` and every mention `TextEdit` writes) now escapes a backtick in a mention's label too. A bare backtick in one label could pair with one in another label, or in the text, into a code span, which Markdown reads before links, so the mentions it crossed rendered as code. `parseMentionLink` reads the escaped label back unchanged. Image alt text keeps its own escaping. [docs](https://design.vegastack.com/docs/components/markdown-view)

## 0.8.25

### Patch Changes

- [#747](https://github.com/vegastack/vegastack-design/pull/747) [`41328dd`](https://github.com/vegastack/vegastack-design/commit/41328dd6ec57fc8988f2bdc2aae92579d8f660c4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **EditableCell**, **DataGrid**, **FieldCellEditor**: a `custom` editor now receives the `seed` (the key that opened it by type-to-edit, which was lost) and `commit(next, move?)`, where `move` (`down`, `up`, `right`, `left` — the new `EditableCellMove` type) steps the grid on through `onNavigate`. `FieldCellEditor` follows the spreadsheet keys — Enter commits and moves down, Shift+Enter up, Tab right, Shift+Tab left (after a date-time's own controls), Escape cancels, and IME composition never commits — through `onCommit(value, move)`, and starts from `seed`: it replaces a text, URL, email, phone or number value and opens a choice, person or link picker searching for it (the new `defaultSearch` on `SearchableSelect`, `PeoplePicker` and `FieldInput`). **ViewTabs**: a cut view name shows in full in a tooltip on its tab and the narrow select's trigger, and the select's list wraps it. [docs](https://design.vegastack.com/docs/components/field-cell)

## 0.8.24

### Patch Changes

- [#745](https://github.com/vegastack/vegastack-design/pull/745) [`0305052`](https://github.com/vegastack/vegastack-design/commit/0305052de2f028adb514e3a374f1bd7e05a34c4a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **MarkdownView, TextEdit, DocumentLayout**: live blocks of any kind show their stored snapshot generically. `liveBlockKinds` now takes the host's kinds as `LiveBlockKind` objects (`{ name, rowKind, label, empty? }`, default `DEFAULT_LIVE_BLOCK_KINDS`, the live task list) instead of bare names, in `MarkdownView`, `TextEdit`, `markdownToDoc` and `textEditExtensions`; `MarkdownTaskList` becomes `MarkdownLiveBlock` (the kind's heading, its rows' chips, a box only on rows that have one) and `parseTaskListRows` becomes `parseLiveBlockRows(snapshot, rowKind)`, whose rows carry `checked: null` when they have no box. A live block's rows may be plain list items (`- [@Row](mention://row/<id>)`). New `DocumentLayoutBlockTable` parts (`Head`, `Body`, `Row`, `Column`, `Cell`): a quiet read-only table for a block of a table's records, its name column first, keyboard-reachable while it scrolls sideways. [docs](https://design.vegastack.com/docs/components/markdown-view)

## 0.8.23

### Patch Changes

- [#743](https://github.com/vegastack/vegastack-design/pull/743) [`143cb17`](https://github.com/vegastack/vegastack-design/commit/143cb17f68381261927ac3af6365d9e89d9a26bd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataGrid**: an `editable` column with a `render` keeps it as the cell's display while not editing (a `FieldCellDisplay`'s tags, chips or avatars), instead of the value as plain text; and a `custom` editor's `render` now receives the `row` with `value`, `commit` and `cancel` (the new `DataGridEditor<T>` type). [docs](https://design.vegastack.com/docs/components/data-grid)

## 0.8.22

### Patch Changes

- [#739](https://github.com/vegastack/vegastack-design/pull/739) [`17550e2`](https://github.com/vegastack/vegastack-design/commit/17550e2d034df204a72d99b924c8e599438c834b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FieldCell** (new, Regent R5): one display and one editor per field type — `FieldCellDisplay` (text, long text, number, currency, percent, date, date-time, single and multiple choice as coloured tags with "+N", checkbox that toggles in place, person, link as `InlineChip`s in their four states, file as kind tiles, URL / email / phone as links out, calculated with its missing inputs, auto-number, created/updated; `filling` and `recalculating` states), `FieldCellEditor` (for `EditableCell`'s `custom` slot; commits a typed value, Enter / Escape, pickers commit on choosing) and `FieldInput` (the same editors as form controls: `NumberField` for numbers so a comma-decimal locale reads "1,5" as 1.5, `DatePicker` and a time field, `SearchableSelect` with `onCreateOption`, `PeoplePicker`, an async record search, checked URL / email / phone fields, the `TextEdit` editor for long text). Locale and time zone come from the reader. [docs](https://design.vegastack.com/docs/components/field-cell)

## 0.8.21

### Patch Changes

- [#738](https://github.com/vegastack/vegastack-design/pull/738) [`737a604`](https://github.com/vegastack/vegastack-design/commit/737a604a2170d276f1e48f28a8c9b670b30b364b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Views and filters** (Regent R4). **ViewTabs** (new): a table's saved views as a line tab row — shared views, a divider, then the reader's own under "Mine"; a lock on a locked view; `onCreate(kind, scope)` adds a + menu for a grid or board view, shared or personal; `getViewActions(view)` fills the open view's ⋯ menu; below `@3xl` of its own container the row is one `Select` with the same groups. **filter-bar-managed**: `SortBuilder` (up to three `{ key, dir }` keys on `SortableList`, read-only chips) and `GroupByPicker` (up to two levels); value editors `DateValueEditor` (exact day, Today, This week, Last N days, and `{ from, to }` for a range), `PersonValueEditor` (on `PeoplePicker`, with Me as `FILTER_ME`, several for a list operator), `CheckboxValueEditor` and `LinkValueEditor` (async record search through the field's `search`, stores `{ id, label }`); `FilterField` takes `people` and `search`; an `editors` key `<type>:range` or `<type>:list` wins for that type alone; `describeFilter` and the chips read the new values. [docs](https://design.vegastack.com/docs/components/view-tabs)

## 0.8.20

### Patch Changes

- [#735](https://github.com/vegastack/vegastack-design/pull/735) [`f7f9449`](https://github.com/vegastack/vegastack-design/commit/f7f9449597b939ba77456ec723050fd6bcd908a2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DataGrid cells mode** (Regent R3): `selectionMode="cells"` adds spreadsheet ranges kept by row id and column key — <kbd>Shift</kbd>+arrows, <kbd>Shift</kbd>+click and drag extend; <kbd>Shift</kbd>+<kbd>Space</kbd>, <kbd>Ctrl</kbd>+<kbd>Space</kbd> and <kbd>⌘</kbd>/<kbd>Ctrl</kbd>+<kbd>A</kbd> take a row, a column and everything; copy, cut and paste through the clipboard events as TSV and HTML; <kbd>Delete</kbd> clears; a paste, clear or cut is one `onCellsCommit(changes)` batch answered per cell (`CellChange`, `CellCommitResult`) and announced ("Pasted 120 cells · 4 skipped"); rows past the last loaded row go to `onPasteOverflow`; the fill handle and <kbd>⌘</kbd>/<kbd>Ctrl</kbd>+<kbd>D</kbd> call `onFill({ source, target, series })`; undo and redo keys reach `onUndo` / `onRedo`; `remoteChanges` (keyed by `gridCellKey`) pulses a cell with `motion-flash`, shows its author for 1.5s and announces it only on the focused cell. Columns gain `parse(cell, row)` and `format(row)`. **useGridSelection** (new hook): the range model. **grid-clipboard** (new lib): `parseTsv`, `serializeTsv`, `parseHtmlTable`, `serializeHtmlTable`, `parseClipboard` (Google Sheets' compact-table typed values, Excel's `x:num`) and `expandPaste`, tested against the recorded G3 clipboards. [docs](https://design.vegastack.com/docs/components/data-grid)

## 0.8.19

### Patch Changes

- [#733](https://github.com/vegastack/vegastack-design/pull/733) [`1273a5a`](https://github.com/vegastack/vegastack-design/commit/1273a5a79c3847629b364b1fadbac70b4b763519) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **DataGrid grid core** (Regent R2): the grid now hosts a 50,000-row, 150-column, server-sorted grid. **DataGrid**: `sortMode="manual"` renders `data` in the host's order and only signals sorts; a FIXED layout (any column `width`, `frozen` or `resizable`, or `onColumnResize` / `virtualizeColumns`) sizes columns from a `<colgroup>`, keeps every cell to one line and scrolls sideways; a leading run of `frozen` columns sticks to the inline start with a scroll-edge shadow; `onColumnResize` adds the header resize handle (drag, double-click to fit, <kbd>Alt</kbd>+arrows); `onColumnReorder` makes the scrolling headers draggable; `virtualizeColumns` windows the columns; `rowHeight` (`short` / `medium` / `tall`) fixes row heights; client `group` columns and the new host `sections` (each with its own `loadMore`) are flattened into the one row virtualiser, so grouping and `virtualize` combine; `summaryRow` adds a sticky footer of per-column functions (`summaryOptions`) with host-computed values; `cellMenu` and column `headerMenu` open from a right click or <kbd>Shift</kbd>+<kbd>F10</kbd>; `headerTrailing` (a render function handed `DataGridFocusProps`) adds a control after the last column on the header row's roving path; `pagedMode` turns row windowing off and shows a `CursorPager`; `ariaRowCount`, `ariaColCount` and `ariaRowIndexOffset` keep the ARIA totals true. Focus is kept by row id and column key and roves over the header, group, body and summary rows (one tab stop); primary cells are `rowheader`s; <kbd>PageUp</kbd>/<kbd>PageDown</kbd>, <kbd>⌘</kbd>/<kbd>Ctrl</kbd>+arrows, type-to-edit and Enter/Tab commit-and-move are new, and an IME composition never moves or commits. The grid renders its own `<table>` in one scroll viewport (`data-slot="grid-viewport"`, formerly `data-grid-scroll`). **CursorPager** (new): Previous / Next for keyset paging, with no page numbers or total. **data-table-parts**: `ColumnResizeHandle`, `columnResizeKeyWidth`, `GridSummaryCell` (with `leading` and `onOpenChange`); `useRowSelection` memoises its all/some scan; `SortHeaderButton` and `SectionToggle` take `tabIndex` (and `SectionToggle` a `ref`); `SelectAllHead` and `SelectionCell` take `controlTabIndex` / `controlRef`. **EditableCell**: `editSeed` starts a host-opened text or number edit from the typed key, and `onNavigate` receives which key moved (`"tab" | "enter"`); **useInlineEdit** takes the matching `seed`. [docs](https://design.vegastack.com/docs/components/data-grid)

## 0.8.18

### Patch Changes

- [#731](https://github.com/vegastack/vegastack-design/pull/731) [`453a08c`](https://github.com/vegastack/vegastack-design/commit/453a08c3cdb56ab95a3cf3dbc1809c9bb2e1cfc8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Open references** (Regent R1): the design system no longer lists an app's record kinds. **text-edit-grammar**: a mention kind is any `[a-z][a-z0-9_]{1,31}` (`MENTION_KIND_PATTERN`, `isMentionKind`); `MentionKind` is `"user" | "agent"` (`BUILT_IN_MENTION_KINDS`) or any host kind, and `MENTION_LINK_SOURCE` / `MENTION_LINK_SQL` are built from the pattern, both with groups 1 label, 2 kind, 3 id (`MENTION_KINDS` is gone). Live blocks are `:::<name>{…}` … `:::` for the names a host reads: `readLiveBlock(source, { names })` and `liveBlockMarkdown({ kind, … })` replace `readTasksDirective` / `tasksDirectiveMarkdown`, and `:::tasks` reads and writes byte for byte as before; **text-edit-markdown**'s `markdownToDoc` and `normalizeMarkdown` take `liveBlockKinds`. **TextEdit**: `mentions.kinds` is `MentionKindConfig[]` (`{ id, noun, plural, icon?, order }`: the group heading, its icon, its order); a `MentionOption.group` ("Recent") shows under its own heading, first; `liveBlockKinds` and `renderLiveBlock(kind, props)` read and draw any live block, stored as the `taskQuery` node with a new `kind` attribute (`null` for `tasks`, so a task list's Markdown, HTML and shared state are unchanged; `renderTaskQuery` still draws `tasks`). **MarkdownView**: the same `liveBlockKinds` and `renderLiveBlock`; a mention of any well-formed kind renders as a chip. **InlineChip**: `InlineChipResolver.kinds` names each host kind's icon and noun; an unnamed kind shows a link glyph and "Item"; `done` shows the check on any kind (`INLINE_CHIP_KINDS` and `INLINE_CHIP_KIND_LABEL` are gone). **date-time**: `formatCalendarDate(day, { locale, format })`, `parseCalendarDay` and `toCalendarDay` — a stored day never shifts with the reader's zone; **EditableCell**'s date editor uses them. **SearchableSelect**: `onCreateOption(query)` adds an "Add “query”" row while no option matches exactly, and selects the option it resolves with (`createLabel`). [docs](https://design.vegastack.com/docs/components/text-edit)

## 0.8.17

### Patch Changes

- [#717](https://github.com/vegastack/vegastack-design/pull/717) [`4e6a569`](https://github.com/vegastack/vegastack-design/commit/4e6a569f3e45ef927e64862e8ef03d5aac7c11e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **@vegastack/design**: released beside `@vegastack/design-tokens` 0.8.17 (the copy tier's zero tracking), so the preset's tokens range names that release.

- Updated dependencies [[`454506c`](https://github.com/vegastack/vegastack-design/commit/454506c7e5ddcaa5efc2583dd41acc72cb362f88)]:
  - @vegastack/design-tokens@0.8.17

## 0.8.16

### Patch Changes

- [#701](https://github.com/vegastack/vegastack-design/pull/701) [`82def75`](https://github.com/vegastack/vegastack-design/commit/82def75b9956e51c5a65595828640b3b309f013a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DocumentLayout**: a fluid text column on five tiers by the layout's own width — S < 40rem (full width), M 40–60rem (max(36rem, 75%)), L 60–90rem (clamp(40rem, 75%, 52rem)), XL 90–120rem (60rem), 2XL ≥ 120rem (64rem) — replacing the 47ch measure; Wide is the whole width less the gutters and the margin. The contents rail moves to the gutter before the text (`TableOfContents side="start"`) and stacks above the text and the comment margin, so its open panel takes the pointer over both. A comment margin (20rem, 24rem from XL) keeps the text's width and shifts the centred block to the start; the text gives way only when text, margin and gutters can't all fit. `DocumentLayoutTier` adds `2xl`. New `DocumentLayoutTitleGroup`, `DocumentLayoutIcon` (`reveal` for an Add icon control) and `DocumentLayoutTitle` (30/36, one step above the text's `#`). **TableOfContents**: the rail's panel sits in a frame that bridges the gap to the rail, with 300ms of grace before it closes, and marks the reached heading with a bar. **CommentComposer**: `size="sm"` pads the card 12/8 for a comment margin or popover, where the composer is the card.

## 0.8.15

### Patch Changes

- [#650](https://github.com/vegastack/vegastack-design/pull/650) [`37b51ca`](https://github.com/vegastack/vegastack-design/commit/37b51ca772896ad52d2747a4c1a6ebf5a5b9ca9c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit**: YouTube and Loom embeds, opt-in with `embeds={EMBED_PROVIDERS}` (without it an embed shows as a link and a pasted link stays one) — a new `embed` block (`{ provider, url }`, with a `blockId`) whose Markdown is the URL as written, alone on its line; a paragraph holding only a link to its own URL on an allowlisted host parses back to an embed, any other lone URL stays a link, and existing documents serialize unchanged. It draws a facade (16:9 card, provider glyph, "YouTube video" / "Loom video", **Play**) that requests nothing from the provider until Play, then a lazy, sandboxed frame whose `src` is rebuilt from the video id (`youtube-nocookie.com`, `t=` as `?start=`) with its own referrer policy; printed, it is the URL. A lone link pasted into an empty paragraph embeds, with an "Embedded" toast and Undo back to a link; the slash menu's **Video** link tab embeds YouTube and Loom links. New `onExternalImage(url, { signal })`: images pasted or dropped from another site leave the paste, show an upload placeholder and land as your stored copy — or as a link with "Couldn't import that image. A link was added instead." — and pasted `data:` images upload through `onImageUpload` (20 a paste, 3 at a time). **MarkdownView** renders the same facade (`MarkdownEmbed`) with the same `embeds` prop. New lib **embed-providers**: `matchEmbed`, `EMBED_PROVIDERS`, `EmbedProviders`, `EMBED_FRAME_ORIGINS` (the `frame-src` allowlist) and `EMBED_FRAME_ATTRIBUTES`. Corpus cases `extensions/embed-*`, `editor-json/embed-*`.
  [docs](https://design.vegastack.com/docs/components/text-edit)

## 0.8.14

### Patch Changes

- [#648](https://github.com/vegastack/vegastack-design/pull/648) [`9d1edc8`](https://github.com/vegastack/vegastack-design/commit/9d1edc888053e9cc82f660bb5b53e31dacb550bd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The shipped `vegastack-design-system` skill's component roster lists `AgentEditBanner`.

## 0.8.13

### Patch Changes

- [#641](https://github.com/vegastack/vegastack-design/pull/641) [`61d4d55`](https://github.com/vegastack/vegastack-design/commit/61d4d55a0f7a8fafbdf387a9f10e8fd646a6160f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **text-edit-markdown** / **TextEdit**: a link (or any other span) followed by an image on the same line — `See [docs](/d) ![shot](/s.png)` — no longer fails to parse ("Empty text nodes are not allowed"); the image is lifted to its own block as anywhere else. Corpus case `regressions/link-then-image`.
  [docs](https://design.vegastack.com/docs/guides/markdown)

- [#643](https://github.com/vegastack/vegastack-design/pull/643) [`de023eb`](https://github.com/vegastack/vegastack-design/commit/de023eb0ff3f30117dd47bea9ba73927e50063ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **VersionList**: `author` may be `null` — a version the system kept with no person behind it (a page's text from before live editing) names no one: no avatar or placeholder person, the time alone.
  [docs](https://design.vegastack.com/docs/components/version-list)

- [#645](https://github.com/vegastack/vegastack-design/pull/645) [`dfd4214`](https://github.com/vegastack/vegastack-design/commit/dfd42149d70052fd9e57b16359019e0fbcc08118) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **VersionList**: a system-kept row's time (no author before it) starts its line capitalized — "Today, 11:59 AM".
  [docs](https://design.vegastack.com/docs/components/version-list)

## 0.8.12

### Patch Changes

- [#640](https://github.com/vegastack/vegastack-design/pull/640) [`8ab9e76`](https://github.com/vegastack/vegastack-design/commit/8ab9e76c2015621da45e720cc88094126690414f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **MarkdownView** / **TextEdit**: `headingScale` is replaced by `typeScale` — `"compact" | "document"`, no alias — and `proseDocumentHeadingsClassName` is gone. `typeScale="document"` is now the whole document type scale (TYP-20, MK 2026-10-14), not just bigger headings: 14/24 text (16/26 on a coarse pointer or a narrow window, so reading and editing match and iOS never zooms), 12px between paragraphs, `#` 24 · `##` 20 · `###` 16 (18 over 16px text), inline code in the body's ink, and print rules; `@vegastack/design` exports it as `proseDocument` and `proseDocumentClassName`. Rename `headingScale="document"` to `typeScale="document"`; headings are smaller than the old document scale (24/20/16, was 30/24/20). **TextEdit**: `onOutlineChange` no longer mounts the editor — the read view reports the outline from the Markdown until the editor is in.
  [docs](https://design.vegastack.com/docs/components/markdown-view)

- [#638](https://github.com/vegastack/vegastack-design/pull/638) [`cb419b5`](https://github.com/vegastack/vegastack-design/commit/cb419b5df16ef895006cc9f3bdb5dd6365a32eca) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **TextEdit** `diff={{ doc, baseline }}`: a version diff, formatted and read-only — added text and blocks underlined on the success tint, removed ones struck through (`ins`/`del`, announced "Added:"/"Removed:"; changed images outlined), under `Compared with {baseline}`. `text-edit-schema` adds `TextEditDiff` (the `ychange` mark and block attribute a Yjs snapshot diff produces, never in a live document — whose schema now refuses it), `textEditDiffSchema()` (`textEditExtensions({ diff: true })`, code blocks take the change mark) and `ychangeType()`. A diff view never fires `onValueChange`/`onCommit` and ignores `value`.
  [docs](https://design.vegastack.com/docs/components/text-edit#version-diff)

- [#638](https://github.com/vegastack/vegastack-design/pull/638) [`cb419b5`](https://github.com/vegastack/vegastack-design/commit/cb419b5df16ef895006cc9f3bdb5dd6365a32eca) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **VersionList** kinds are now `auto · safety · restore · import · agent_checkpoint · named · approved`, each with its badge (`VERSION_KIND_LABELS`: "Before a large deletion", "Before a restore", "Before an import", "Before an agent's edits", "Approved"); a row's own `label` replaces it ("Before Claude's edits") and a named row shows none, except Approved. `conflict` ("Unsaved copy") is removed, and `restore` now means the text just before a restore (it was "Restored").
  [docs](https://design.vegastack.com/docs/components/version-list)
- Updated dependencies [[`8ab9e76`](https://github.com/vegastack/vegastack-design/commit/8ab9e76c2015621da45e720cc88094126690414f)]:
  - @vegastack/design-tokens@0.8.12

## 0.8.11

### Patch Changes

- [#636](https://github.com/vegastack/vegastack-design/pull/636) [`6ca36dd`](https://github.com/vegastack/vegastack-design/commit/6ca36dd557bf100437309563cf35776c033e8b50) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **date-time** / **RelativeTime** / **ApprovalCard**: a future time rounds to the nearest unit instead of cutting down, so a request that expires 7 days from now reads "Expires in 7 days" the moment after it is made (it read "in 6 days"); `formatRelative` "in 6d" becomes "in 7d" the same way. Past times still count completed units ("6 days ago").
  [docs](https://design.vegastack.com/docs/components/relative-time)

## 0.8.10

### Patch Changes

- [#634](https://github.com/vegastack/vegastack-design/pull/634) [`85d4bea`](https://github.com/vegastack/vegastack-design/commit/85d4bea8ecf250939b00f6e3064e1f34dcefaf27) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **TextEdit**: in `collaboration`, two people typing at the same spot no longer get one side's characters reversed (`12345678` landing as `87654321`). After a collaborator's change the caret now stays exactly where Yjs puts it whenever its text still exists, instead of the binding re-placing it by its old offset in a paragraph whose text changed.
  [docs](https://design.vegastack.com/docs/components/text-edit)

## 0.8.9

### Patch Changes

- [#632](https://github.com/vegastack/vegastack-design/pull/632) [`4b0d50d`](https://github.com/vegastack/vegastack-design/commit/4b0d50da4304c30bda72abd5f2389813f7c594d3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **text-edit-markdown** / **TextEdit**: inline code inside a link, bold, italic or strikethrough (``[`code`](/x)``, ``**`code`**``) no longer throws on parse — the code mark now combines with other marks. Link titles are kept for inline and reference-style links (`[text][ref]` + `[ref]: url "Title"`), written back as inline links with their title; corpus cases for both.
  [docs](https://design.vegastack.com/docs/guides/markdown)

## 0.8.8

### Patch Changes

- [#628](https://github.com/vegastack/vegastack-design/pull/628) [`e5a1833`](https://github.com/vegastack/vegastack-design/commit/e5a183322b233c719bd0398be20f61caf1f98c02) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit**: `collaboration={{ document, provider, user, peer }}` edits a shared Yjs document live — collaborators' carets and selections in their tag hue with their name (an agent in purple), the identity taken only from `peer(clientId)` (the server's word), never from what a client writes into awareness, ⌘Z undoing only this viewer's changes, nothing serialized per keystroke, and the editor mounted at once (read-only viewers watch it move; `readCopy` paints first). A toggle's chevron is each viewer's own ("Open by default" in its ⋯ menu sets it for everyone), a page, task or file mention is stored without its title (pasted and imported ones too) and labelled per reader by the new `mentionLabel`, a comment made here carries `anchor.y` Yjs positions (`TextEditAnchor`, kept by `onAnnotationsLayout`) that keep the highlight on its words and orphan it once they are deleted, uploads in flight survive collaborators' edits, an open slash or `@` menu survives them too, and block ids are given only to blocks made here (a document's own are the server's). The slash and `@` menus take spaces and digits (`/heading 2`, `/head2`, `@Asha Rao`); `handleRef.pendingUploads()` and `onPendingUploadsChange` report uploads still landing. **AutoSaveIndicator** adds `connecting` and `offline`; **InlineChip** and mentions add the `agent` kind ("Your agents"). `docToMarkdown(doc, { labels })` fills label-less mentions. New dependencies `yjs`, `y-protocols`, `@tiptap/y-tiptap` and `@tiptap/extension-collaboration(-caret)`, in the editor's lazy chunk.
  [docs](https://design.vegastack.com/docs/components/text-edit)

## 0.8.7

### Patch Changes

- [#627](https://github.com/vegastack/vegastack-design/pull/627) [`46e19d5`](https://github.com/vegastack/vegastack-design/commit/46e19d50ee6a9005015d17e74ff1e405854552c2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **TextEdit**: its document lives in three server-safe registry libs, so a server reads and writes exactly what the editor does. `text-edit-grammar` holds VegaStack Markdown's constructs as plain strings (`parseMentionLink`, `mentionMarkdown`, `MENTION_LINK_SQL`, `headingIds`, `parseImageAlt`, `imageMarkdown`, `parseCodeFenceInfo` — moved here from `MarkdownView` and `CodeBlock`); `text-edit-schema` every node, mark and attribute with its Markdown rules (`textEditExtensions()`, `textEditSchema()`), with a stable `blockId` on every heading, paragraph, list item, toggle, callout, table and code block that Markdown never carries; `text-edit-markdown` the conversion (`markdownToDoc`, `docToMarkdown`, `normalizeMarkdown`, `docToText`) and the editor's `VegaStackMarkdown` extension. Each `TextEdit` parses with its own `marked`, and a megabyte of Markdown parses in well under a second (it took over twenty). A round-trip corpus checks every construct in Node and in Chromium against the same output. Tiptap moves to 3.31.4.
  [docs](https://design.vegastack.com/docs/guides/markdown)

## 0.8.6

### Patch Changes

- [#623](https://github.com/vegastack/vegastack-design/pull/623) [`e142894`](https://github.com/vegastack/vegastack-design/commit/e142894f87719de5244722207810bc23fcb7c3bf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **DataList** and **DataGrid**: fill and fit columns. The first column takes the width the others leave, wraps anywhere and (DataList) clamps a plain value at two lines with the full value in its tooltip; every other column is sized to its content on one line, and headers never break inside a word. One long unbroken value no longer squeezes every cell and header ("Prod" / "ucts"): the squeeze releases only the first column, then DataList merges another column, and only when nothing is left to merge does it strain (`data-strained`) the rest. `columnCellClass`, `headerCellClass` and `SortableHead` take a `fill` role, `isNowrapColumn` defaults non-first columns to one line (`nowrap: false` lets one wrap between words), and `revealColumns` takes `extraOverflow`. **BreadcrumbTrail**'s current step truncates with its full name in a tooltip on hover and focus; **PageHeader**'s title breaks an unbroken token anywhere, clamped or not.
  [docs](https://design.vegastack.com/docs/components/data-list)

- [#623](https://github.com/vegastack/vegastack-design/pull/623) [`e142894`](https://github.com/vegastack/vegastack-design/commit/e142894f87719de5244722207810bc23fcb7c3bf) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Field**: `FieldCounter` — a character counter for `Input` and `Textarea` at the end of the label row (`FieldHeader`), so it takes no room under the control. `<FieldCounter value={bio} maxLength={100} threshold={0.8} />` shows `92/100` (12px, muted, tabular) only from `threshold` of `maxLength` (default 0.8), in the destructive ink at the limit. Inside a `Field` it describes the control (`aria-describedby`) while it shows, and a polite status speaks only at its thresholds ("8 characters left", "Character limit reached"), never per keystroke.
  [docs](https://design.vegastack.com/docs/components/field)

## 0.8.5

### Patch Changes

- [#621](https://github.com/vegastack/vegastack-design/pull/621) [`f5f16fe`](https://github.com/vegastack/vegastack-design/commit/f5f16feb8c8bd267f1da817534519ef96e6901e0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **TemplateEditor** and **TextEdit**: the `@` / `{{` placeholder picker and the slash and mention menus are now one shared `SuggestionMenu` (`@vegastack/suggestion-menu`, installed with either editor). Rows look exactly like `ComboboxItem`'s — the `accent` highlight on hover and arrows (visible in dark mode), the same padding, radius, gap, icon sizing and muted trailing text — with group headings, a `status` for empty, loading and error, a flip above the caret, and the textbox's `aria-activedescendant` on the active row. Escape in TemplateEditor's picker no longer reaches a host (a dialog stays open). TemplateEditor adds `singleLine` (Enter inserts nothing, pasted line breaks become spaces) and `replacements` (`[{ from: "*", to: "×" }]`, applied as you type) for formulas.
  [docs](https://design.vegastack.com/docs/components/template-editor)

## 0.8.4

### Patch Changes

- [#611](https://github.com/vegastack/vegastack-design/pull/611) [`5e37f27`](https://github.com/vegastack/vegastack-design/commit/5e37f27b9da1ee320e968470eec2a899cc38c375) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **FileCard** and **UploadCard**: new — one file as a card (thumbnail or type icon, name, description lines, a ⋯ actions menu) that opens the file viewer, or with `href` (+ `download`, `target`) makes the whole card a link to a download or a page; `UploadCard` is the same row for a file uploading, with progress, Retry and Cancel. Install with `@vegastack/file-card`.
  [docs](https://design.vegastack.com/docs/components/file-card)

## 0.8.3

### Patch Changes

- [#593](https://github.com/vegastack/vegastack-design/pull/593) [`1005935`](https://github.com/vegastack/vegastack-design/commit/100593585ae668ccd6eb7f74d5e29351ab8bc55c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Re-publish `@vegastack/design` so its `@vegastack/design-tokens` range follows the token release that adds the `gradient-spark` utilities.

- Updated dependencies [[`c0140d4`](https://github.com/vegastack/vegastack-design/commit/c0140d41356de3ede973800c33ea43ea64ed1bd3)]:
  - @vegastack/design-tokens@0.8.3

## 0.8.2

### Patch Changes

- [#570](https://github.com/vegastack/vegastack-design/pull/570) [`478de35`](https://github.com/vegastack/vegastack-design/commit/478de35aa362f3cfd74df4da86ac66c70b711ad9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **StatusIcon** — Linear's workflow status set, drawn as 16-unit glyphs instead of lucide icons: `backlog` (dashed ring), `todo` (ring), `progress` (half pie, yellow), `review` (three-quarter pie, green), `done` (filled check, purple), `canceled` (filled cross, grey), `duplicate` (ring with diagonal strokes, grey) and `triage` (filled left-right arrow, orange). `blocked` and `cancelled` keep working as deprecated aliases; the default `todo` label reads "Todo".
  [docs](https://design.vegastack.com/docs/components/status-icon)

## 0.8.1

### Patch Changes

- [#569](https://github.com/vegastack/vegastack-design/pull/569) [`f1f73fd`](https://github.com/vegastack/vegastack-design/commit/f1f73fd596213c399e5c29f464734698e0b7564e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 `EmptyIllustration` is removed: empty states use `Empty` with `EmptyMedia variant="icon"` and a lucide icon only. Replace `<EmptyIllustration name="tasks" />` with `<EmptyMedia variant="icon"><ListTodo /></EmptyMedia>` (or pass the icon to `Empty`'s `icon` prop).

## 0.8.0

### Patch Changes

- [#556](https://github.com/vegastack/vegastack-design/pull/556) [`59300fb`](https://github.com/vegastack/vegastack-design/commit/59300fb492a7645b9d8b0b1a9bd289c6b5e0bc1e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Status alerts (`info`, `success`, `warning`, `destructive`) now tint their border (30%) and background (5%, 10% in dark) instead of keeping the neutral card; an outline button inside one wears the variant colour at rest. Padding is 12×10px, and with an action and no title a single-line description sits centred on the 32px button. The Alert docs gain a Status surfaces matrix.

- Updated dependencies [[`5760011`](https://github.com/vegastack/vegastack-design/commit/576001152d077cf1351b5e018e592469b1f6a829)]:
  - @vegastack/design-tokens@0.8.0

## 0.7.111

### Patch Changes

- [#536](https://github.com/vegastack/vegastack-design/pull/536) [`ff3d9fb`](https://github.com/vegastack/vegastack-design/commit/ff3d9fbbe93899a3f053196d890c5eff058d280e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠ Choose consistent icon and emoji identities with shared search, recents and a nested hue palette.

  - Add IconPicker, IconGlyph and a 160-icon server-safe catalogue.
  - Share panel geometry and visual-row navigation with EmojiPicker.
  - Replace filled swatch checks with persistent cell borders and balanced colour grids.
  - Remove SpaceAvatar; compose generic glyphs with existing space controls and app-owned presentation adapters.

## 0.7.110

### Patch Changes

- [#530](https://github.com/vegastack/vegastack-design/pull/530) [`101ba5e`](https://github.com/vegastack/vegastack-design/commit/101ba5e439851a01c9a1d75c95217b842a622eff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Inbox rows say more at a glance: an unread row carries a small dot in its start gutter (beside the tint and the sr-only "Unread:"), and `InboxItem` takes a `badge` — a small glyph on the avatar's corner naming the kind of event (assigned, a mention, a comment), decorative so the title carries the meaning. `SettingsSection` keeps its actions (an autosave status, a button) on the title row beside a long description instead of wrapping them onto a row of their own. A person `InlineChip`'s initials no longer break onto two lines in a narrow, break-anywhere column (a mention in a comment on a phone).

## 0.7.109

### Patch Changes

- [#528](https://github.com/vegastack/vegastack-design/pull/528) [`66439bc`](https://github.com/vegastack/vegastack-design/commit/66439bc2bc5f963a4d043d08ce85f8d6b4f165e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Add the `email-kit` block: server-rendered HTML email that installs into `components/email/` (`shadcn add @vegastack/email-kit`).

  - Three templates, every string a prop: `NotificationEmail` (one event — heading, quotes, a record card, one button), `DigestEmail` (grouped rows and "Open inbox") and `ActionEmail` (an invite or reset — button, raw-link fallback, expiry note).
  - `EmailLayout` and its parts — `EmailHeading`, `EmailText`, `EmailLink`, `EmailButton`, `EmailCard`, `EmailQuote`, `EmailItems`, `EmailDivider` — on React Email's tables: a text wordmark, a 600px fluid card, the system font stack, a 46px bulletproof button that goes full width on a phone, and a footer with the reason, preference links and "Sent with VegaStack".
  - Light colours inline; dark mode from `prefers-color-scheme` and, in its own style block, the Outlook.com `[data-ogsc]`/`[data-ogsb]` hooks; a 600px ghost table for classic Outlook. The colours are the design tokens converted to hex by `tooling/generate-email-tokens.mjs`, AA in both modes and never pure white or black; `design:verify` fails if `email-tokens.ts` drifts.
  - `renderEmail(element)` returns `{ html, text }`; each template renders to about 10 KB.
  - The docs page shows every template light and dark and carries the "Writing notifications" rules for in-app, push and email copy.
    [docs](https://design.vegastack.com/docs/blocks/email-kit)

## 0.7.108

### Patch Changes

- [#525](https://github.com/vegastack/vegastack-design/pull/525) [`adedbe1`](https://github.com/vegastack/vegastack-design/commit/adedbe16b578e8910434eae20866abbc594582aa) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Add `ActivityFeed`, a record's history in Linear style: comment threads and change events in one list.

  - `ActivityFeed` is the section: an "Activity" heading with a count, an All / Comments / Activity filter and an Oldest / Newest first toggle, and `pending` to dim the list while a new filter loads. `ActivityFeedList` and `ActivityFeedItem` hold the rows: events 4px apart, a thread card or a divider 12px.
  - `ActivityEvent` is one event — a 20px icon (an `ActivityKindIcon`, a `StatusIcon` or `PriorityIcon`, or the actor's avatar), the actor's name opening their hover card ("System" without an actor), the sentence with `ActivityValue`s, and the relative time. `ActivityKindIcon` covers twenty common kinds.
  - `ActivityEventGroup` folds a run of events to the first with "N more changes"; "Show less" folds them back.
  - `ActivityUnreadDivider` is the "New" line before the first unread item and calls `onVisible` once it is half on screen; `ActivityJumpToLatest` floats "Jump to latest" while the feed's end is off screen; `ActivityFeedSkeleton` is the loading shape.
  - `useActivityFeedKeyboard`: J / K move between items, X toggles the focused one, Esc clears; keys typed in a field, a menu or a dialog are ignored.
  - `PersonHoverCard` takes `trigger="name"`: the person's name, inline, is the trigger.
  - Comments: the author's name opens their person hover card, and `agent: true` on a comment shows a violet bar, a bot avatar when there is no image, and an "Agent" label.

## 0.7.107

### Patch Changes

- [#523](https://github.com/vegastack/vegastack-design/pull/523) [`71219d1`](https://github.com/vegastack/vegastack-design/commit/71219d1809a365ff048fdabb721e2cf5806d8591) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments match Linear's spacing: rows sit 16px in from the card's sides and 12px from top and bottom, avatars are 20px (a reply's body indents 28px, and the hairline between replies starts at the text), and the reply row is a 44px row — a 20px avatar, "Leave a reply…", attach and Send at its end. The composer card and the skeleton take the same 16px sides.

## 0.7.106

### Patch Changes

- [#521](https://github.com/vegastack/vegastack-design/pull/521) [`36baad3`](https://github.com/vegastack/vegastack-design/commit/36baad37158f039e4a7aabd0592aacad00c00d7b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments take the Linear-style thread: one card per thread, indented replies, a flat reply row and a bordered composer with a toolbar row.

  - `CommentThread` is one `rounded-lg` card with no padding of its own; its comments are rows 12px in from its sides. The first comment's body runs the full width, and each reply sits over a hairline with its body indented to the name. `hiddenReplies` + `onShowReplies` add a full-width "Show N more replies" row between the first comment and the replies (with a spinner while a promise settles), and `onHideReplies` adds "Show less". The reply row sits flat at the card's foot: the `viewer`'s avatar, a one-line box with no border of its own, and attach and Send. `highlightedId` tints a comment in the thread.
  - `CommentComposer` is a bordered card: the text on top (two lines at rest), the draft's files, and a toolbar row with attach and the round ↑ Send at its end. Files dragged over any comment box with `onAttachFiles` show a dashed "Drop files to attach" overlay. Send's tooltip names the shortcut.
  - `CommentItem`: the hover actions (add reaction, ⋯) sit at the end of a header row. Edit puts ✕ Cancel and ✓ Save in that header, with the body becoming a compact box. The ⋯ menu adds Copy text (`onCopyText`) and, on a touch screen inside a thread, Reply, which focuses the reply row. "(edited)" replaces "· edited". A deleted comment keeps its author and time over "This comment was deleted.". Reaction pills get an add button after them. A standalone comment card is `rounded-lg`, and `variant="reply"` indents the body.
  - `CommentList` puts the composer under the heading while newest first and names the day between comments posted on different days (`dayDividers`, on by default). New parts: `CommentListHeader`, `CommentDayDivider` and `useCommentDayDividers`, for hosts that lay out their own threads. `CommentListSkeleton` now draws two thread cards and the composer.

## 0.7.105

### Patch Changes

- [#518](https://github.com/vegastack/vegastack-design/pull/518) [`cf43d17`](https://github.com/vegastack/vegastack-design/commit/cf43d178f2d904af59fb02c8b5fd9c26ee00c2ac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Add `UploadPanel`, `UploadItem` and `UploadGroup`, the `upload-progress` lib, and 25 file kinds in `file-kind`.

  - `UploadPanel` is the uploads card pinned bottom-end: a header with the batch, time left and bytes, collapse and close; file rows with a thumbnail or file-type icon, a middle-truncated name that keeps its extension, a destination link (`onOpen`) and a state icon (clock, percentage ring with × on hover, spinner while finishing, check, alert with Retry, Choose file when interrupted); folder rows with aggregate progress that expand. Closing while uploads move asks first. A clean finish shrinks it into a done card that dismisses itself after 8 s, paused on hover or focus; failures stay. Below 768px (or with `compact`) it is a bar that opens the list in a bottom sheet. It publishes `--upload-panel-inset` while on screen.
  - The `upload-progress` lib: `createRateEstimator` (EWMA of acknowledged bytes, alpha 0.15 over 1 s ticks, ignores the first 3 s, reports after 5 s and 2%, moves only on a 15% change), `formatTimeLeft` ("About 2 minutes left") and `formatBytesProgress` ("2.1 MB of 3.4 MB").
  - `file-kind` adds the `data`, `json`, `config`, `script`, `cad`, `photometric`, `design`, `ebook`, `email`, `calendar`, `contact`, `key`, `encrypted` and `font` kinds, each with an icon, tint and label. CSV and TSV are now `data`, JSON is `json` and YAML is `config`; `rtf` is a document by extension and by MIME type, and a `.ts` labelled `video/mp2t` is code. `FileViewer` still reads all of these as text.
  - The Toast stack's bottom positions rise by `--upload-panel-inset`, so a toast never covers the upload panel.

## 0.7.104

### Patch Changes

- [#516](https://github.com/vegastack/vegastack-design/pull/516) [`c48726d`](https://github.com/vegastack/vegastack-design/commit/c48726d9bd195d3af5f5bd59d6529982da763900) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `AppShellSection` takes `align: "start" | "center"` (default `start`). `center` puts a `measure="prose"` section in the middle of the page, so a settings tab under a full-width header reads like a settings page; `align` is ignored at `full`.

## 0.7.103

### Patch Changes

- [#514](https://github.com/vegastack/vegastack-design/pull/514) [`28b06eb`](https://github.com/vegastack/vegastack-design/commit/28b06eb58adee9368e9c9d1f6d82956cd3eff145) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Align share-01's Share and Publish tabs with the dialog's content edge. The underline and the label of the first tab now start where the title and the rows below start, in the Dialog (they sat 4px and 10px in) and in the phone sheet (they sat 12px and 6px outside the 16px content inset). The tabs drop the line list's padding and the trigger's inline padding, sit 16px apart, and take the sheet's 16px inset.

## 0.7.102

### Patch Changes

- [#512](https://github.com/vegastack/vegastack-design/pull/512) [`f05e02b`](https://github.com/vegastack/vegastack-design/commit/f05e02bfc4dbb6e30d90b69581398f728e7c60e0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Keep the share-01 dialog the same height when switching between its Share and Publish tabs. Both panels stay mounted in one grid cell, with the inactive one invisible and inert, and the Share tab's footer keeps its space on the Publish tab. The dialog and the phone sheet are as tall as the taller panel, whether the people list is long or empty.

## 0.7.101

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

## 0.7.100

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

## 0.7.99

### Patch Changes

- [#505](https://github.com/vegastack/vegastack-design/pull/505) [`992e9f3`](https://github.com/vegastack/vegastack-design/commit/992e9f3bf6e57f08f0da03b35bd0a3c83c6fbfab) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `board` and `data-list`: new `canMoveItem` prop locks single items — a view-only record in an editable view. On `Board`, `canMoveItem(item)` returning `false` means the card cannot be picked up by pointer, touch or Space, keeps the default cursor (no `cursor-grab`), carries `data-move-locked` and drops the "Draggable card" role description; it still focuses, opens, keeps its ⋯ actions, and other cards move around it. On `DataList`, `canMoveItem(row)` makes that row (and grid card) no drag source with `data-move-locked`, leaves it out of a dragged selection, keeps it openable and a drop target, and passes through to the board view. The docs gain a "Locked cards" board example and a locked row in the drag-into example.

## 0.7.98

### Patch Changes

- [#504](https://github.com/vegastack/vegastack-design/pull/504) [`cce47ed`](https://github.com/vegastack/vegastack-design/commit/cce47ed455fcc6cacbc1a286b4de7718d400a9b8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `InboxFilters` gains `extra`: app-defined chips after All and Unread, each `{ value, label, count? }` (new `InboxFilterOption` type; `InboxFilter` widens to accept their values), so an inbox shows All · Unread 3 · Requests 2 without a second control. A chip's count is now separated by a space in its accessible name ("Unread 3"). `notifications-01` adds a Requests chip for rows that ask for a decision.

- [#502](https://github.com/vegastack/vegastack-design/pull/502) [`b19f577`](https://github.com/vegastack/vegastack-design/commit/b19f57737ea76d540bb987e85fe17266c975b5e1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `share-01`: new `generalLevelReadOnly` prop on `ShareDialog` shows General access's level as text while a manager can still switch between "Everyone in ‹space›" and "Only people invited". `defaultInvitees` is now reactive — when it changes (compared by id) the invite chips follow it, so a "Share with Priya" prompt can open the mounted dialog with Priya chosen; chips the viewer edits stay until the prop changes again. The dialog body's section gap moves from the off-scale `gap-5` to `gap-4`.

## 0.7.97

### Patch Changes

- [#500](https://github.com/vegastack/vegastack-design/pull/500) [`2df5784`](https://github.com/vegastack/vegastack-design/commit/2df578431dfed73d21e75556ce432c425d64a835) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Sharing parts. `PersonAvatar` gains `kind: "team"` (a rounded-square tile with the team icon on its hue), and `AvatarStack` stacks and lists teams beside people. New `SpaceAvatar` (a space's tile — icon or initial on its hue, a corner lock when private, the lock itself for a personal space) with `SpaceOption`, the space row for pickers and menus. New `PeopleInput`: add people or teams as removable chips, searched as you type through the host's `search(query)`, with Backspace removing the last chip. New `PermissionMenu`: an access level with one-line descriptions, a check on the current one, an optional destructive Remove access, and a read-only mode for built-in rows. New block `share-01`: a data-agnostic Share dialog (a bottom Sheet on phones) with an invite mode that gives the whole batch one level, people with access and why, general access in the item's space, and a view-only public link with copy, reset, expiry and Stop sharing.

## 0.7.96

### Patch Changes

- [#498](https://github.com/vegastack/vegastack-design/pull/498) [`1dbc57e`](https://github.com/vegastack/vegastack-design/commit/1dbc57e457e3ec9663582177a4a69cdfee6a894a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Composer controls never touch the border: the paperclip and Send are 24px and sit 4px in from the border on every side (still 32px tall at rest, pinned to the last line as it grows). A record's new-comment box (`CommentComposer` without `replyingTo`) reserves two lines at rest; reply boxes stay one line.

## 0.7.95

### Patch Changes

- [#496](https://github.com/vegastack/vegastack-design/pull/496) [`0df640e`](https://github.com/vegastack/vegastack-design/commit/0df640e72b5e12f15d2f358343efc7c648875d2d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments match the shared web/mobile spec. A 24px avatar 8px from the name, 4px from the name row to the body (or files), 6px from the body to the files, 12px between comments; thread cards have a 1px border, a light fill and 4px padding (`CommentThread` too). New `CommentMedia`: a comment's (or a draft's) images as a wrapping row of rounded previews up to 200px tall that open the `FileViewer`. The composer follows the mobile layout: paperclip on the left, Send on the right, both centred on the line and 6px in, on a light fill (`TextEdit`'s composer gains `leading`). Reaction pills always have a light border. `InlineChipPerson` takes `hue` (initials on the member's colour, as comment avatars) and `cardImage`; a person chip always leads with their avatar.

## 0.7.94

### Patch Changes

- [#494](https://github.com/vegastack/vegastack-design/pull/494) [`04a041e`](https://github.com/vegastack/vegastack-design/commit/04a041e4c33e96c02ca2670a7aea8d2e3ef5e952) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit composer is 32px at rest (the editor surface's 24px minimum no longer adds 4px) and an empty `footer` takes no room; a click on an image selects it.

## 0.7.93

### Patch Changes

- [#492](https://github.com/vegastack/vegastack-design/pull/492) [`c367765`](https://github.com/vegastack/vegastack-design/commit/c367765ae54e8c47ffb62e3e00d5b3705948eb15) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit type-checks against Tiptap 3.31.4: the paragraph parser no longer calls `Paragraph.config.parseMarkdown` (whose `this` type changed), it builds the paragraph itself.

## 0.7.92

### Patch Changes

- [#490](https://github.com/vegastack/vegastack-design/pull/490) [`cc31e7f`](https://github.com/vegastack/vegastack-design/commit/cc31e7fb1cb5d876a733dbaeb5a080ff6dd53bd9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit read view and editor are pixel-identical. A callout lays out in one row with its icon at the same x in both (the read icon no longer spans two rows; the editor's tone button takes the icon's 16px column), and a read-only code block's language label sits where the editor's picker does. The swap browser test now compares every block of a rich document (headings, lists, tasks, quote, callout, code, table, toggle, file chip, rule) — position, height and first-character x — between the read view and the editor.

## 0.7.91

### Patch Changes

- [#488](https://github.com/vegastack/vegastack-design/pull/488) [`a7fdd5a`](https://github.com/vegastack/vegastack-design/commit/a7fdd5ab692a1f4b65d8f01ec7cebed382765813) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit swap. A `variant="composer"` box mounts its editor at once (it is an input — no read view to click through first), and every editable `TextEdit` fetches the editor when the page goes idle, so the first click swaps it in immediately. A new browser test holds the read view and the editor to the same first-line position, height and caret start (within half a pixel) for documents and composers, empty and with text.

## 0.7.90

### Patch Changes

- [#486](https://github.com/vegastack/vegastack-design/pull/486) [`3a257c9`](https://github.com/vegastack/vegastack-design/commit/3a257c9de7f38f0161af70eb1c4db383f42500a0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit polish. Inline code keeps a neutral `muted` chip with orange (`tag-orange-text`) text, Slack/Notion-style, in every markdown surface. The callout tone menu shows each icon in its tone colour; the callout's tone button is centred on the first text line, keeps its tone colour while pressed or open, and takes a light tone-tinted hover wash. Toggles use Notion's filled triangle (▶, turning to ▼ in 150ms) in a muted icon button with a hover wash, here and in `MarkdownView`.

## 0.7.89

### Patch Changes

- [#484](https://github.com/vegastack/vegastack-design/pull/484) [`c9140ce`](https://github.com/vegastack/vegastack-design/commit/c9140ce6ef1420d3af6e808a1b44884142545402) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit: images are blocks and a composer variant. An image is a block of its own (still `![alt|width](src)` in markdown; an image inside a paragraph is lifted into its own block on load, and `MarkdownView` shows it the same way). Dragging an image moves it between blocks with the block drop line (2px, info blue); pasted, dropped or inserted images, videos and audio land after the current block. A selected image has a 2px info-blue ring at its radius and handles in the same colour, with no ring on hover. New `variant="composer"` with `actions` and `footer`: a box that looks exactly like `Input` at rest, grows line by line to about ten lines then scrolls, actions pinned bottom-right, file cards under the text. `CommentComposer`, replies and in-place edits use it; the old composer styles are gone.

## 0.7.88

### Patch Changes

- [#482](https://github.com/vegastack/vegastack-design/pull/482) [`e69fa24`](https://github.com/vegastack/vegastack-design/commit/e69fa243a87dcfdb1c68506534feb5780071671b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit fixes from a live check. Slash and mention menu items use `DropdownMenuItem`'s look (accent highlight, radius, padding, shortcut text), and the active item is marked `data-selected="true"` so apps that map the variant to `="true"` show it. Callouts render their text as the `Alert`'s description, in the tone colour, with the tone icon in colour. Code blocks scroll unwrapped lines sideways in the editor too (Tiptap's content element no longer forces `pre-wrap`). A closed toggle hides only its body, not its title. Images: a thin outline at the image's own radius when selected, Notion-style side handles only, no extra spacing, and a blurred hover toolbar (Open, Download, Copy link, ⋯ Replace / Delete). A file chip opens in the `FileViewer` on a double-click or from the link panel's Open.

## 0.7.87

### Patch Changes

- [#475](https://github.com/vegastack/vegastack-design/pull/475) [`610784a`](https://github.com/vegastack/vegastack-design/commit/610784ac161fbf05b2345c307dea8dd2afed78c9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New `InlineChip`: the one inline reference — a person, page, file, task, meeting, customer or project — for `TextEdit`, `MarkdownView` and `Comments`. It is an inline box on the text's baseline (no more label riding above the line), sized by the surrounding text with a 1em icon, tinted per kind from the tag hues, and wraps cleanly. A person chip shows its photo and previews avatar, name and email on hover or focus; other chips open on click (`onOpen`, e.g. a file in `FileViewer`, else `href`), ⌘/Ctrl-click opens a new tab, and `preview` adds a small hover card (`InlineChipPreview`). `InlineChipProvider` resolves `href`, `person`, `preview` and `onOpen` for every chip below it. `MentionChip` and file links now render through it, and mentions gain the `meeting`, `customer` and `project` kinds.

## 0.7.86

### Patch Changes

- [#474](https://github.com/vegastack/vegastack-design/pull/474) [`b2d18f3`](https://github.com/vegastack/vegastack-design/commit/b2d18f3110166c2860b8649ce45d45f57abb70c7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit blocks and media. Code blocks always show the language picker and get icon-only wrap and copy buttons (a check confirms the copy); wrap is saved after the language in the fence info string (`ts wrap`) and `CodeBlock` takes `wrap`; unwrapped lines scroll inside the block with a thin scrollbar. Editor tables use a fixed layout, so typing wraps inside the cell. Toggles get a clickable chevron that opens and closes them (saved as `<details open>`), with hints in an empty title or body; `MarkdownView` draws the same chevron. New video and audio blocks (`<video src>` / `<audio src>`, native players, also in `MarkdownView`); a dropped video or audio file lands as one. The slash menu's Image, Video, Audio and File open an insert panel with Upload and Link tabs.

- [#474](https://github.com/vegastack/vegastack-design/pull/474) [`b2d18f3`](https://github.com/vegastack/vegastack-design/commit/b2d18f3110166c2860b8649ce45d45f57abb70c7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit menus and callouts. The slash menu has one active item that the pointer and ↑/↓ share (pointer cursor on items), scrolls it into view inside the list only, and lists commands in one canonical order wherever a subset is passed (comments and full editors match). The selection, link and image menus open just above the caret or selection without page scroll jumps. Callouts render as `Alert`s in the editor and in `MarkdownView` and gain GitHub's `[!IMPORTANT]` and `[!CAUTION]`; the tone icon opens a menu. Inline code in prose is tinted orange (`tag-orange-text` on `tag-orange-subtle`).

## 0.7.85

### Patch Changes

- [#476](https://github.com/vegastack/vegastack-design/pull/476) [`47bbd1c`](https://github.com/vegastack/vegastack-design/commit/47bbd1cc53f33d75579fb8183b92ff0387ed40c9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comment boxes. One line of text is exactly the controls' height, so a comment or reply box stays the `Input` height (32px) whether focused or not — no extra space when the editor loads — with the `Input` type size (16px on a phone, 14px from md); the attach and send buttons stay on the last line as the text grows. The paperclip is muted, so Send carries the emphasis.

## 0.7.84

### Patch Changes

- [#472](https://github.com/vegastack/vegastack-design/pull/472) [`ec194c9`](https://github.com/vegastack/vegastack-design/commit/ec194c98d092f8c5a4af06c75b79edf889495bf2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `TextEdit` images resize with Tiptap's `ResizableNodeView` (corner and side handles, aspect kept, snap guides at ¼ ½ ¾ and full width, touch included), keep their width in Markdown as `![alt|320](src)` and in HTML as `width`, and carry a ⋯ menu — Open, Download, Copy link, Remove image. Open, a double-click, and a click on an image in a read-only document or a posted comment show it in the `FileViewer`, paging through the document's images; `ImageViewerScope` does the same around any `MarkdownView`, which now renders the stored width.

## 0.7.83

### Patch Changes

- [#471](https://github.com/vegastack/vegastack-design/pull/471) [`c8965a5`](https://github.com/vegastack/vegastack-design/commit/c8965a5f39e102fed5df1c4fc0f356b4804d1923) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments. The comment and reply boxes take the `Input` radius (`rounded-lg`) instead of a near-pill `rounded-xl`. `CommentList` shows no "No comments yet" line by default — the composer alone; `emptyText` still adds one. Delete in a comment's ⋯ menu calls `onDelete` at once, without a confirmation dialog (hosts offer Undo). A box's `files` (the draft's attached files) now render inside the box at its bottom, under the text, as the same cards a posted comment shows — not above the box; with `onAttachFiles`, pasted or dropped files join them instead of going into the text. `CommentComposer` and `CommentThread`'s `composer` take `hasFiles`: a draft with attached files can be sent without text. Reaction pills are lighter: a soft hairline border with no fill, and a light primary tint when reacted, in both themes.

## 0.7.82

### Patch Changes

- [#469](https://github.com/vegastack/vegastack-design/pull/469) [`ba00a25`](https://github.com/vegastack/vegastack-design/commit/ba00a2536b4dbc9ac62c8bb69b5926be61439f95) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comment boxes and code blocks. A code block's language label and Copy button get their own room above the code (`codeBlockControlsPadClassName`) instead of covering the first line, in `CodeBlock` and in `TextEdit`. `TextEdit` takes `slashHint` (default on); comment boxes turn it off, so "Add a comment…" and "Write a reply…" stay while focused instead of "Type / for commands". A press on a `TextEdit` box's padding before its editor has loaded now focuses the read view, so text typed while the editor loads is kept and replayed with the caret at its end.

## 0.7.81

### Patch Changes

- [#467](https://github.com/vegastack/vegastack-design/pull/467) [`b15a39b`](https://github.com/vegastack/vegastack-design/commit/b15a39bca2a365b5ad63f8d08c71533ecc9be81d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 File chips, inline images and comment files. `MarkdownView` and `TextEdit` take `fileContentType(href)` so a file chip's icon follows the file's content type when the host knows it, not only the name's extension. `TextEdit` takes `inlineImageTypes` (default JPEG, PNG, WebP, GIF and AVIF): a pasted, dropped or picked file of another type — an SVG, a HEIC photo — goes to `onFileUpload` and lands as a file chip instead of an inline image. `CommentComposer` (and `CommentThread`'s `composer`) take `onAttachFiles`, which receives the attach button's files instead of inserting them into the text (pasted and dropped images stay inline), and `files`, shown over the box for the draft's attached files and their upload progress; `mentionImage` reaches the comment boxes and bodies, and `CommentItem`, `CommentThread` and `CommentList` pass `fileContentType` to each body; `CommentList` takes `renderAttachments`.

## 0.7.80

### Patch Changes

- [#464](https://github.com/vegastack/vegastack-design/pull/464) [`ffdee11`](https://github.com/vegastack/vegastack-design/commit/ffdee11635c30cec1b1cd911f103a3cd2fedb165) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments and editor polish. `CommentComposer` and the reply box are one line and 32px tall at rest, with a paperclip attach button (shown when `onImageUpload`/`onFileUpload` is set; picked files go through the editor's own upload flow) and Send inline on the bottom line as the text grows; `replyingTo`/`onCancelReply` show a "Replying to" line (× or Escape cancels and keeps the text) and the "Write a reply…" placeholder. `CommentList` with no comments shows a muted "No comments yet" line with the composer under it (no Empty illustration or "Add a comment" step). Replies are flush rows inside their comment's card (no `ms-9` indent), avatars are 28px, long names truncate, and composer buttons get 40px touch targets. Mention chips are inline-flex on the info tint (`bg-info/10`, `text-info-text`, hover `bg-info/15`; restricted stays muted) with a centred icon, and a person chip shows a 16px avatar via the new `mentionImage` prop on `MarkdownView` and `TextEdit`. `TextEditHandle` gains `uploadFiles` and `pickFiles`. The block drag handle is a 16px grip inset from the frame edge, and the drop line (the shared `dropIndicatorClasses`, SortableList included) is info blue and inset. Paste parses Markdown from the plain-text flavour when the HTML only wraps code (VS Code, a lone `pre`), turns a single fenced block into a code block, and Mod-Shift-V pastes plain text. `CodeBlock` and the editor's code block are Notion-style: no border or header bar, `bg-muted/60`, 13px mono, the language (a searchable picker while editing) and Copy on hover, lowlight syntax highlighting with alias normalisation, Tab/Shift-Tab indent and any-language fence input rules. `utilities.css` adds token-mapped `.hljs-*` colours for both themes. `AutoSaveIndicator`'s saved check is muted ink instead of green, and errors show in warning ink.

- Updated dependencies [[`ffdee11`](https://github.com/vegastack/vegastack-design/commit/ffdee11635c30cec1b1cd911f103a3cd2fedb165)]:
  - @vegastack/design-tokens@0.7.80

## 0.7.79

### Patch Changes

- [#463](https://github.com/vegastack/vegastack-design/pull/463) [`4db7d90`](https://github.com/vegastack/vegastack-design/commit/4db7d907850df02d818814f3f5c2a99e67a92ab9) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 Ships beside `@vegastack/design-tokens` 0.7.79 (the INT-13 comment relabel in `base.css`), so its `@vegastack/design-tokens` range moves with it. No code change.

- Updated dependencies [[`c01c929`](https://github.com/vegastack/vegastack-design/commit/c01c929c434cbbfd21147ab70e10331e30455eda)]:
  - @vegastack/design-tokens@0.7.79

## 0.7.78

### Patch Changes

- [#459](https://github.com/vegastack/vegastack-design/pull/459) [`8825076`](https://github.com/vegastack/vegastack-design/commit/88250760f1a935f954ed48f1193cc19281d2ceac) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `base.css` stops the page bouncing under a mouse or trackpad (INT-12): on `pointer: fine`, `html, body` get `overscroll-behavior-y: none`, so the page no longer rubber-bands at its top and bottom edges and an inner scroller at its end no longer chains into the page. Vertical only, so a trackpad two-finger swipe still goes back/forward; touch devices keep pull-to-refresh and the native bounce.

- Updated dependencies [[`8825076`](https://github.com/vegastack/vegastack-design/commit/88250760f1a935f954ed48f1193cc19281d2ceac)]:
  - @vegastack/design-tokens@0.7.78

## 0.7.77

### Patch Changes

- [#457](https://github.com/vegastack/vegastack-design/pull/457) [`4663fa5`](https://github.com/vegastack/vegastack-design/commit/4663fa57746d08e91671d1c5e85a5a511139be56) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `DataList` passes `selectionSecondaryActions` and `selectionMoreLabel` to its selection bar's `ActionBar` (as `secondaryActions` and `moreLabel`). `BreadcrumbTrail` takes `renderCurrent` to render the current step's content, and a step's `itemProps` spread onto its `BreadcrumbItem` (`data-*` attributes, `onDragOver`/`onDrop`).

## 0.7.76

### Patch Changes

- [#455](https://github.com/vegastack/vegastack-design/pull/455) [`f45d422`](https://github.com/vegastack/vegastack-design/commit/f45d422402bd84e7888942bc9b759b309f4996d2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AutoSaveIndicator` takes `variant="icon"`: the status as one 16px icon for a field's trailing slot — a muted spinner while saving, a success check once saved that fades out when the status returns to idle, and a destructive warning triangle on error (warning ink on conflict). Each state pops in (fade plus a 0.9 → 1 scale), the box is always reserved, and the wording stays as screen-reader text in the live region. In a textarea `InputGroup`, an inline addon now sits top-aligned with the first line instead of mid-height (FRM-16), so a status icon lands in the top-right corner.

## 0.7.75

### Patch Changes

- [#453](https://github.com/vegastack/vegastack-design/pull/453) [`b688b9e`](https://github.com/vegastack/vegastack-design/commit/b688b9ef47622054e85a4aeadc194a9f02108445) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 `MarkdownView` takes `citation`: a `[[n]]` marker (n = 1–999) renders as a small superscript `n` — a muted pill button named by the source's `label` that opens its `content` on hover, keyboard focus or a long press and calls `onSelect` on a click or tap. A marker without a source, every marker without the prop, and markers in code or link text stay literal. `TextEdit` passes `citation` to its read view, where pressing a marker never starts editing. `Transcript` takes `reveal={{ id, key }}`: the row scrolls to centre, takes the accent wash for a moment, and following pauses.

## 0.7.74

### Patch Changes

- [#451](https://github.com/vegastack/vegastack-design/pull/451) [`6886ed1`](https://github.com/vegastack/vegastack-design/commit/6886ed1e826918e7c3757f879aa7b2d9403865d1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Design review fixes. The `TableOfContents` rail opens as a solid, raised panel over the page (`z-20`, a shadow). `DataList`'s `mergedLayout="line"` is one truncating meta line: avatars in it are hidden, and a value that renders nothing, `""` or `"—"` is dropped with its dot. Keyboard focus in a `DataList` row now washes the whole row and paints a 2px start bar on its first cell (a background layer, FOC-13). `ActionBar` stays inside the viewport and takes `secondaryActions`, which fold into a ⋯ menu (`moreLabel`) below `sm`. `VideoPlayer` keeps its controls, and the play button, shown on a coarse pointer. `FileTypeIcon` takes `tinted`, and the new `FileKindTile` (with `FILE_KIND_LABEL`) is a no-preview card's picture. `MarkdownView` and `TextEdit` take `headingScale="document"`. Menus size to their longest item, so items never wrap (OVL-19). The new `BreadcrumbTrail` folds its middle steps into a "…" menu before it shortens the current step. `FileViewer` reads Excel workbooks (sheet tabs, the first 500 rows) and Word documents itself, with SheetJS and mammoth imported only when such a file opens, up to 20 MB.

## 0.7.73

### Patch Changes

- [#449](https://github.com/vegastack/vegastack-design/pull/449) [`552698a`](https://github.com/vegastack/vegastack-design/commit/552698a46b0c3cd730a733ba8927306ad2635f65) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AlertAction` now lays its children out in a wrapping flex row with a `gap-2` gap, so two buttons (a "Resend invite" beside a "Revoke invite", say) go straight inside it with no `ButtonGroup` or wrapper `div`, and wrap onto a second line when the alert is narrow. The Alert docs gain a Two actions example.

## 0.7.72

### Patch Changes

- [#447](https://github.com/vegastack/vegastack-design/pull/447) [`f98f37c`](https://github.com/vegastack/vegastack-design/commit/f98f37c06416d04d5e2af42d501db1c882f617ce) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `AudioWaveform` fits its bar count to its width (2px a bar, 1px apart), so many `peaks` or a large `bars` in a narrow card never thin to nothing. A comment reopened for editing from the ⋯ menu starts from the host's retained draft (`editDefaultValue`) instead of the stored body; `CommentList` and `CommentThread` pass it through the same way.

## 0.7.71

### Patch Changes

- [#441](https://github.com/vegastack/vegastack-design/pull/441) [`ceb5c59`](https://github.com/vegastack/vegastack-design/commit/ceb5c5984497d3f2d73d21dd35750db43de1a5fe) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 A sidebar item's `showOnHover` action no longer overlaps its count. `SidebarMenuAction` now writes the `data-show-on-hover` attribute the badge swap selects on — Base UI lower-cases state keys, so it had only ever written `data-showonhover` and the API-33 swap never engaged. At rest the count shows; on hover, keyboard focus or while the action's menu is open the action takes the count's place, with no layout shift or motion. Touch keeps both side by side: below `md`, and now also on a coarse pointer at any width, the action stays visible and the count sits just before it.

## 0.7.70

### Patch Changes

- [#439](https://github.com/vegastack/vegastack-design/pull/439) [`fae3c2e`](https://github.com/vegastack/vegastack-design/commit/fae3c2e6b32a12741cb14c377a8d62e4f68abd49) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 The audio player loads less. `AudioPlayerProvider`, `useGlobalPlayer`, `useGlobalPlayerTime` and `GlobalAudioPlayer` now live in `audio-player-global` (still re-exported from `audio-player`): import them from there in an app shell and the player UI loads only once a recording opens, so routes that never play one ship no player code. `AudioPlayer` takes `deferControls`: a light play button (and the still waveform with `peaks`) until the first play, then the full controls with focus on their play button, for lists of recordings.

## 0.7.69

### Patch Changes

- [#437](https://github.com/vegastack/vegastack-design/pull/437) [`aed72d5`](https://github.com/vegastack/vegastack-design/commit/aed72d59fcf9ac781ceb620f0b1fd8bcb3f06cce) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Dates no longer differ between the server and the browser. `RelativeTime`'s `locale` defaults to `DEFAULT_LOCALE` (`en-US`, now exported from the `date-time` lib) instead of the runtime's, so a server under a non-US `LANG` renders the same text as the browser and the page hydrates cleanly. This covers every DS part that shows a `RelativeTime` (inbox, comments, version list, media card, item, data list, truncated text). `DatePicker`'s display and a comment's "Edited" time use the same default.

## 0.7.68

### Patch Changes

- [#435](https://github.com/vegastack/vegastack-design/pull/435) [`375e445`](https://github.com/vegastack/vegastack-design/commit/375e4457018d945d2f59c2786944e6a05d350569) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Library redesign gaps. `AppShellHeader` is a width container (`@container/app-shell-header`), so header tools compact by the header's own width. `FileViewer` takes `actions(item)`: your controls in the top bar before Download, kept at icon size below `sm`. One media plays at a time: starting an `AudioPlayer`, `VideoPlayer`, the global player or a `FileViewer` stage pauses any other that is playing, with `exclusive={false}` to opt out. While open, `GlobalAudioPlayer` sets `--dock-inset-bottom` on the `AppShell` root; `ActionBar` floats above it, and a selecting `DataList` ends with a spacer so its last row and Load more stay reachable. `useDragInto` takes `onDropFiles` and `onFilesOver`: its targets take files dragged in from the desktop (folders walked, with `relativePath`), and an outer `useFileDrop` surface leaves that drop alone. `DataList` passes them through as `onDropFilesOnRow` and `onFilesOverRow`, and `FolderTree` as `onDropFiles` and `onFilesOver`. The dense `lg` grid drops to 1 column below a 20rem container, and the `lg` grid skeleton is the `MediaCard lg` shape (16:9 and two lines). `RecordLayout` takes `stack`: below 64rem the rail flows under the main column, with one scroller. Comments: `CommentItem` takes `editDefaultValue`, and `CommentList` and `CommentThread` take `editingId`, `onEditingIdChange` and `editDefaultValue(commentId)`, so an unsaved edit survives a remount.

- [#435](https://github.com/vegastack/vegastack-design/pull/435) [`375e445`](https://github.com/vegastack/vegastack-design/commit/375e4457018d945d2f59c2786944e6a05d350569) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `TextEdit` keeps what you typed when it is hidden and shown again (React's `<Activity>`), and image uploads still insert afterwards. It no longer offers block commands (headings, lists, quote, callout, toggle, code block, table, divider) or "Turn into" while the cursor is in a table cell. `MarkdownView` renders `<br>`, `<br/>` and `<br />` inside table cells as line breaks; other raw HTML still shows as text. A `FolderTree` folder with `hasChildren: false` is a leaf: a spacer in place of its disclosure, `data-leaf` on the row, and → does nothing on it.

## 0.7.67

### Patch Changes

- [#433](https://github.com/vegastack/vegastack-design/pull/433) [`bdf75c0`](https://github.com/vegastack/vegastack-design/commit/bdf75c0b23c9ed5cbfc76e016d40740b91510c76) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Library grid and sidebar tree. `FolderTree` takes `dragScope`: its folders and section headings accept rows and cards dragged from a `DataList` in the same scope, and its own rows drop onto that list's folder rows and onto `BreadcrumbDropTarget`s; every drag now carries the host's own ids. `canDropInto` adds the host's rule after the tree's own (and is the only rule for ids the tree does not hold), `FolderTreeSection.href` makes a section heading a link (active when `activeId` is the section's id) with its open/close on a chevron beside it, and the labels gain `toggleSection` and `itemCount`. `DataList` takes `gridDensity="dense"`: 2 columns, then 3, 4 and 5 as the container widens at `gridSize="lg"`. `MediaCard` takes `imageBadge`, a chip over the image's bottom end ("▶ 1:24") that never takes the click. `audio-player` exports `AudioWaveform`, the player's waveform as still, `aria-hidden` bars for cards.

## 0.7.66

### Patch Changes

- [#431](https://github.com/vegastack/vegastack-design/pull/431) [`c478509`](https://github.com/vegastack/vegastack-design/commit/c47850910e1e2390d48c926e2a48aaf99e56dfd5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments keep drafts. `CommentComposer` takes `defaultValue`, the editor's starting text (Send is enabled while it is non-empty; the box starts empty after a post). `CommentThread`'s `composer` passes `defaultValue` (the reply box opens unfolded on it), `onValueChange` (every change, and `""` after a reply posts) and `posting` (busy, OR'd with the reply's own state: Send and Cmd/Ctrl+Enter do nothing, e.g. while an upload runs). `CommentItem`, `CommentList` and `CommentThread` take `onEditValueChange(commentId, value)`, called with the edit box's text on every change and with `null` when the edit is saved or cancelled, so a host can guard unsaved edits.

## 0.7.65

### Patch Changes

- [#429](https://github.com/vegastack/vegastack-design/pull/429) [`d43ea00`](https://github.com/vegastack/vegastack-design/commit/d43ea00ee9e88ec028826dcb90f98b51b7317c41) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `TextEdit` no longer erases saved text on Escape in a document that saves as you type. A new `escapeBehavior` prop — `"revert"` (restore the document as focus found it, blur, `onRevert`) or `"blur"` (keep the text, commit, blur) — defaults to `"blur"` whenever `autosave` is set and to `"revert"` otherwise. `handleRef` gains `markSaved()`, which advances the baseline Escape reverts to (and a commit compares against) after a host's own acknowledged save.

## 0.7.64

### Patch Changes

- [#427](https://github.com/vegastack/vegastack-design/pull/427) [`8e6abe4`](https://github.com/vegastack/vegastack-design/commit/8e6abe4575eacaff1999bc780d705c3626dedd9b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `CommentList` takes `mentionHref` and passes it to every comment, so mention chips in top-level comments link as they already did in `CommentThread`. A top or bottom `SheetContent` now stops at `85dvh` (API-21), so a long body — a comment thread on a phone — scrolls inside `SheetBody` with the footer in view instead of running past the screen.

## 0.7.63

### Patch Changes

- [#424](https://github.com/vegastack/vegastack-design/pull/424) [`3b005c7`](https://github.com/vegastack/vegastack-design/commit/3b005c7f6e11db2069419827867ed81c8dc402e6) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `FileViewer` previews every file type an app stores: text and code files show their first 1 MB, a CSV or TSV is a table (a built-in `parseCsv`; the header row and at most 500 rows, "Showing first 500 rows"), Markdown and MDX render through `MarkdownView` (loaded lazily, JSX never run), and Office and other files are a card with the file's own picture (`thumb`), size, facts and a primary Download. A new `loadPreview(item, { signal })` lets the app hand back parsed `text`, `table`, `markdown`, `html` or `card` content (`FileViewerPreview`) so parsers stay app dependencies. Items gain `refreshSrc` (an expired video or audio URL) and `peaks` (a stored waveform); video letterboxes instead of cropping; `data-kind` now names the stage on screen, and the plain file card is `card` (was `other`). `VideoPlayer` no longer shows a Quality menu unless `qualityOptions` are passed, never autoplays, documents `poster`, shows "Can’t play this video here" with a Download button (`downloadHref`, `loadErrorLabel`, `downloadLabel`), and renews an expired signed URL with `onSourceExpired`, resuming where it stopped. `AudioPlayer` takes precomputed `peaks` and decodes a file for its waveform only up to `maxDecodeBytes` (20 MB), showing the plain seek slider above it; a renewal that returns the same URL now reloads it in both players. `fileKindOf` treats `text/plain` as generic (the extension decides) and maps `.mdx`, `.toml`, `.ini` and `.jsonc`. New lib `media-probe`: `probeVideo` (duration, size and a JPEG poster), `probeAudio` (duration and up to 200 peaks, skipped over 50 MB) and `extractPptxThumbnail` (an Office file's embedded preview picture), browser-only and dependency-free.

## 0.7.62

### Patch Changes

- [#423](https://github.com/vegastack/vegastack-design/pull/423) [`268d6bd`](https://github.com/vegastack/vegastack-design/commit/268d6bd924d37667350a0de51608f2f30b8c20ec) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Outline, keyboard comments, list selection and drag into folders. New `TableOfContents`: an "On this page" outline with a scroll spy (the last heading above `min(180px, 28%)`, the last one at the bottom), `aria-current="location"`, a `list` or a `rail` of ticks that opens on hover or focus, sticky placement, one tab stop with arrow keys, and a left `Sheet` through `trigger`; `useActiveHeading` is exported and `page-editor-01` uses it. `TextEdit` comment highlights are tab stops in the read view (Enter or Space opens the thread) and open with Alt+Enter while editing; `annotationCounts` adds a count pill after each highlight (`TextEditAnnotation.count`, `annotationCountLabel`, `annotationLabel`). `DataList` adds shift-click ranges, ⌘/Ctrl+A, Esc and Space on a row link, grid-card checkboxes, a `selectionActions` bar, and dragging rows onto folder rows and breadcrumbs (`onDropInto`, `canDropInto`, `canDropOnRow`, `dragScope`); `useDragInto` gains `scope`, `getDragIds` and `getDragPreviewLabel`, and `ActionBar`'s actions scroll on a narrow screen. New `breadcrumb-cascade`: `BreadcrumbDropTarget` (a crumb that takes dropped rows) and `BreadcrumbSiblings` (a menu of a segment's siblings).

## 0.7.61

### Patch Changes

- [#419](https://github.com/vegastack/vegastack-design/pull/419) [`78e2a2c`](https://github.com/vegastack/vegastack-design/commit/78e2a2c221eb2dd28341496de4f456d4ee1de965) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Comments beside the text and version history. `CommentThread` (in `comments`): a quoted thread with replies, a one-line reply box, resolve/reopen, orphaned and collapsed states; `CommentItem` takes `attachments`, and the composers pass `mentions`, `mentionHref` and uploads to their editor. New `CommentMargin` lays thread cards beside their highlights (active card aligned, the rest stacked) with `CommentPopover` for narrow screens; `VersionList` is a version history listbox (Current, Restored, Unsaved copy, Named only, Load more); `DiffView` shows word-level changes between two texts, line-only above 200 KB, with the sanctioned `diff` engine in its own lazy chunk. New block: `page-editor-01`.

## 0.7.60

### Patch Changes

- [#414](https://github.com/vegastack/vegastack-design/pull/414) [`655d595`](https://github.com/vegastack/vegastack-design/commit/655d59594f0148dd93829b0dc9ac852e484635d4) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New `FolderTree`: a Notion-style navigation tree for a file library — sections of folders, pages and files; folders that load their children on first open (`loadChildren`, or a controlled `childrenOf`) with loading, error (Retry), empty and "Show all" rows past `maxChildren`; one tab stop with tree arrow keys, `*` and typeahead; a ⋯ menu per row through `renderRowActions` and `FolderTreeRowAction`; pointer drag into a folder or onto a section heading (`onMove`, which may be async); and `mode="picker"` — folders only, one `selected` — for Move dialogs. `use-drag-reorder` gains `useDragInto`, the drag-into-a-target engine the tree runs on. A new `file-kind` lib gives every file surface one `formatBytes`, `fileKindOf` and `FileTypeIcon`. `AttachmentGroup` takes `layout="list"` for dense full-width file rows; `FileViewer` plays `video/*` and `audio/*` items in the system players and pauses them when paging away; `useFileDrop` and `Dropzone` take `directories` — each accepted file's `relativePath` through `onEntriesAccepted`, `maxFiles` refusing a whole oversized folder, and `openDirectory()` (on the hook, and on `Dropzone`'s new `actionsRef`) for a folder picker. New block: `library-01`.

- [#415](https://github.com/vegastack/vegastack-design/pull/415) [`9799b19`](https://github.com/vegastack/vegastack-design/commit/9799b19bcfe49629a46d87096f879964223780fc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `TextEdit` gains what a page editor needs, every construct round-tripping exactly through Markdown: `@` mentions (`mentions`, `mentionHref`) stored as `[@Label](mention://kind/id)`; image and file uploads by paste, drop, the image panel and the slash menu (`onImageUpload`, `onFileUpload`, `onUploadError`, `fileLinkPrefix`) that commit even after blur; callouts (`> [!NOTE]`, `[!TIP]`, `[!WARNING]`) and toggles (`details`); an outline (`onOutlineChange`) and an imperative `handleRef` (`scrollToHeading`, `flush`, `focus`, `getAnchorForSelection`, `pulseAnnotation`); and comment highlights (`annotations`, `activeAnnotationId`, `onAnnotationClick`, `onAnnotationHover`, `onCreateAnnotation`, `onAnnotationsLayout`) drawn as decorations, read-only too. ⌘K inside the editor no longer reaches a page's own palette. `MarkdownView` renders mention and file chips, callouts, toggles and `headingIds`. New libs `text-anchor` and `text-anchor-doc` store and map comment anchors.

## 0.7.59

### Patch Changes

- [#411](https://github.com/vegastack/vegastack-design/pull/411) [`82ade2c`](https://github.com/vegastack/vegastack-design/commit/82ade2c23c2f6b7d52284d24e5d19f81c38bf0ab) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 `vegastack-design check-updates` also checks registry files outside the components dir — `@lib/…` targets under `aliases.lib` (`date-time`, `page-layout`, `tile-overlay`, `drag-item`, `emoji-data`, `geo-data`) and `@hooks/…` under `aliases.hooks` — so a locally edited lib file is drift and fails `--fail-on-update` like an edited component. `--dir` still scans only that directory.

- [#410](https://github.com/vegastack/vegastack-design/pull/410) [`0e3bd65`](https://github.com/vegastack/vegastack-design/commit/0e3bd657b6dbce65551c1606f6ba63911addd2cc) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 New `TemplateEditor`: a plain-paragraph editor for text with spec placeholders. Typing `@` or `{{` opens a searchable list of `tokens`; the picked one becomes an inline chip that deletes as one unit and is stored as `{{id}}`. The value is plain text (paragraphs joined by a blank line) and round-trips exactly; unknown ids and `invalidTokenIds` render in the destructive style. Sized and bordered like `Textarea`, with its focus border.

## 0.7.58

### Patch Changes

- [#407](https://github.com/vegastack/vegastack-design/pull/407) [`8199cc1`](https://github.com/vegastack/vegastack-design/commit/8199cc155fa9ee41116c537e1652288368b5f1d5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 DataList and DataGrid sort headers follow the standard indicator pattern: the sorted column's ↑/↓ always shows at foreground strength; other sortable columns keep their ⇅ transparent (space reserved, so labels never shift) and fade it in muted on header hover (fine pointers only) or keyboard focus, so touch shows only the active arrow; unsortable columns show nothing. Each sort button is now named `Sort by <column>` alongside the header's `aria-sort`.

## 0.7.57

### Patch Changes

- [#405](https://github.com/vegastack/vegastack-design/pull/405) [`ab64e86`](https://github.com/vegastack/vegastack-design/commit/ab64e8654b15c6f374cc5ac6b340308c457a0012) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Field `FieldHeader` and `FieldAction`: a label row with a trailing field-level action (such as a ghost `size="sm"` "Add more" button) right-aligned on the label's baseline, wrapping on narrow widths, with the description staying under the label.

## 0.7.56

### Patch Changes

- [#402](https://github.com/vegastack/vegastack-design/pull/402) [`23e7e5b`](https://github.com/vegastack/vegastack-design/commit/23e7e5b5e0f45e23058c2460e8a562119389161a) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Attributes and SKU generator support. `ComboboxChips showClear` adds a clear-all × to the multiple-selection chips field (`clearLabel`, "Clear all"); both clear controls are muted until hovered and are a keyboard stop while the list is closed (API-34). `FilterBuilder` always renders the Minimum–Maximum pair for a "between" (`range`) operator, even when `editors` registers a single-value editor for the field's type. `MultiStepFormActions` has one footer everywhere: a ‹ icon button (Back, hidden on the first step) then Cancel at the start; the status, the optional outline save (new `MultiStepFormSave`) and a › icon button (Next) at the end; on the last step the finish takes the primary slot with its text label, and an outline save that repeats it steps aside — never two saves. ‹ and › carry "Back"/"Next" as their accessible name and tooltip; `nextLabel` now defaults to "Next". `RecordList` gains `RecordListGroup` (a heading over one list, for grouped conflicts) and `RecordDiff` (the compact "what differs" table that marks differing rows), and its titles take the foreground ink inside a status `Alert`. New documented patterns: the review list dialog (pill tabs with counts over a scrolling numbered list), the conflict message (single and grouped), and checkbox chips for picking allowed values (`ToggleGroup multiple wrap`).

- [#403](https://github.com/vegastack/vegastack-design/pull/403) [`dd91b95`](https://github.com/vegastack/vegastack-design/commit/dd91b9585534a9f0e31483071dae260a3cbfb2b7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `@vegastack/design` now depends on `@vegastack/design-tokens` with the `--scrim` / `--scrim-foreground` pair, so a consumer installing the preset gets the `bg-scrim` / `text-scrim-foreground` utilities the `tile-overlay` recipe paints.

- Updated dependencies [[`f667c77`](https://github.com/vegastack/vegastack-design/commit/f667c77fb0c55695ce722c04d980235a6a3b70b3)]:
  - @vegastack/design-tokens@0.7.56

## 0.7.55

### Patch Changes

- [#398](https://github.com/vegastack/vegastack-design/pull/398) [`3032c9d`](https://github.com/vegastack/vegastack-design/commit/3032c9da5cb57fe73112b358f8dfb01419a05e4b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 One page layout. `AppShellPage` has three widths — `prose` (720px of content, centred; `narrow` is its deprecated old name for one release), `default` (1280px, centred) and `full` (edge to edge) — and one gutter, `--page-gutter` (16px, 24px from 640px, 32px from 1024px), which `AppShellHeader` pads with too and `RecordLayoutRail` sticks below, so the header, page and rail edges line up. The new `page-layout` lib's `definePageWidths` declares every route's width once for the page, its loading skeleton (`widthOfPath`) and a route test, and `vegastack-design doctor` fails on an `AppShellPage` that sets its own `max-w-*`, `mx-*` or padding class and warns on `size="narrow"`. New docs page: Foundations › Page layout.

## 0.7.54

### Patch Changes

- [#392](https://github.com/vegastack/vegastack-design/pull/392) [`fc926dc`](https://github.com/vegastack/vegastack-design/commit/fc926dce2c0c1d60c5041f9db855e8a8b9dea454) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `TextEdit` and `MarkdownView` tables are Notion's simple table: a rounded outer border, a rule between every cell, and a header row on a muted ground at medium weight — the same `prose.table` styles in the read view and the editor. The floating table toolbar is gone; hovering a table shows a row grip and a column grip (click for a menu — insert, move, duplicate, clear, delete; drag to reorder), a corner grip where every block's handle sits (select the table, clear, delete; drag to move it; header row/column toggles in HTML), and "+" bars that add a row or column at the end. Column borders drag to resize. `Shift+F10` opens the menu from the keyboard, Tab in the last cell adds a row, and markdown round-trips unchanged. The stray block handle over a table is gone.

## 0.7.53

### Patch Changes

- [#383](https://github.com/vegastack/vegastack-design/pull/383) [`ab850e4`](https://github.com/vegastack/vegastack-design/commit/ab850e47e3a0101e2f17469214d51f446d9e3e03) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 New `FileViewer` — a full-screen dark overlay for stored files, controlled by `items`, `index` (`null` closed), `onIndexChange` and `onOpenChange`. Images open fit to the screen with the thumb's blur fading into the full-size `srcSet` variant, zoom by double-click/double-tap, pinch, ⌘/Ctrl+scroll or +/−/0, and pan by drag; neighbours preload. PDFs render with `pdfjs-dist` (`^6.3.289`, now a sanctioned renderer, installed by the item and loaded lazily only when a PDF is shown, worker served same-origin) over range requests, as windowed canvas pages at the device pixel ratio with fit-width, zoom and "Page 3 of 20". Anything else shows its type icon, name, size and Download. ←/→, side buttons (fine pointers) or a swipe page; Esc or a swipe down closes and focus returns to the opener; paging announces "Image 3 of 12".

## 0.7.52

### Patch Changes

- [#380](https://github.com/vegastack/vegastack-design/pull/380) [`84ae2d9`](https://github.com/vegastack/vegastack-design/commit/84ae2d9d699e5d5e246f43bece20bfbf0bfcef81) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 TextEdit's block drag handle stays inside its container. The ⋮⋮ grip is now 10px wide and sits 3px before the text (was 18px, 4px out), so it fits in the 16px padding of a Dialog, Sheet, Popover or Card instead of touching the edge, and it is clamped just inside a `boxed` editor's border or the container when the padding is narrower. The text keeps its column: nothing indents while the handle is hidden.

## 0.7.51

### Patch Changes

- [#370](https://github.com/vegastack/vegastack-design/pull/370) [`0ccadf1`](https://github.com/vegastack/vegastack-design/commit/0ccadf1ec832b84c602dd7b96972536bd37a0623) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Heavy UI stays out of a page's first bundle. [`TextEdit`](/docs/components/text-edit) renders its saved value as light read HTML (server-rendered, same typography, still editable to the touch) and loads the Tiptap editor on hover, focus or tap, swapping it in place with the caret where you clicked; `preloadTextEdit()` loads it ahead of time. [`MarkdownView`](/docs/components/markdown-view) now parses with `marked` instead of `react-markdown` (about a quarter of the size), adds `format="html"` for rich-text HTML and `allowedImageOrigins={["*"]}`. [`DatePicker`](/docs/components/date-picker) and the [`FilterBar`](/docs/components/filter-bar) date filter load the calendar engine only when the picker is about to open.

## 0.7.50

### Patch Changes

- [#377](https://github.com/vegastack/vegastack-design/pull/377) [`5d12da5`](https://github.com/vegastack/vegastack-design/commit/5d12da5f40b6c85873af412f44da7eb941dd4fef) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Pills sit one step above any surface, one empty pill, and a sidebar hover action. `SplitChip` (behind `RecordChip`) drops its `bg-background` fill for the outline Button's surface-aware one — none in light, a translucent `input/30` in dark — so a pill in a Dialog, Sheet, Popover or Card no longer reads darker than its surface. An empty `RecordChip` looks the same in both variants: `variant="ghost"` now draws the dashed rounded-full border around its muted placeholder too (inside the same 24px box), so every unset property pill — status, priority, assignee, due date, customer, project — shares one empty state. `SidebarMenuAction showOnHover` swaps with the row's badge in the same spot (API-33): the count shows at rest and the action takes its place on hover, focus or while its menu is open, with no layout shift or motion; below `md` the action stays visible and the count moves beside it.

## 0.7.49

### Patch Changes

- [#363](https://github.com/vegastack/vegastack-design/pull/363) [`a0e3482`](https://github.com/vegastack/vegastack-design/commit/a0e348293ccc88d4cf47e936449fa455ec7d4992) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Text fields show focus as a subtle darker border that eases in (150ms), with no grey fill and no darker rectangle inside input groups. `base.css` again leaves text inputs and textareas out of the background tint and drops the field-group tint that stacked a square inner rectangle over the group. `Input`, `Textarea`, `InputGroup` (and so `NumberField`, `ChipInput`, `Combobox`, `Command`, `SearchInput`, `PasswordInput`, `AutoSaveInput` and the popup search rows), `ComboboxChips`, `PanelSearch`, the `Questionnaire` answer field and the `InputOTP` active slot take `border-ring/40`. An invalid field keeps its destructive border while focused. Buttons, rows, tabs, menu items and chips keep the tint. `TextEdit` gains `variant="document" | "boxed"` and `children`. `document` (the default) stays caret-only. `boxed` draws a bordered box whose border darkens on focus, and the comment composer now uses it. The ghost `Input` has no focus fill. `design-lint`'s `no-focus-border` allows the text-entry border only in those components, and the geometry sweep checks the new contract.

- Updated dependencies [[`a0e3482`](https://github.com/vegastack/vegastack-design/commit/a0e348293ccc88d4cf47e936449fa455ec7d4992)]:
  - @vegastack/design-tokens@0.7.49

## 0.7.48

### Patch Changes

- [#354](https://github.com/vegastack/vegastack-design/pull/354) [`48ec31e`](https://github.com/vegastack/vegastack-design/commit/48ec31e8b1f9900517e3789bd4af24b85b4638d5) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `AvatarPicker` is now just the avatar circle that opens a "Profile photo" dialog. In the dialog a 128px circle is the file button and a drop target (with a "JPEG, PNG or WebP · up to 10 MB" hint); a chosen file is only staged as a preview, **Update** awaits `onUpload(file)` and **Remove** clears a staged file or awaits `onRemove()`. While a call is pending the dialog shows a spinner and cannot be dismissed; it closes when the call resolves and shows the error's message when it rejects. API: `onUpload(file): Promise<void>` replaces `onSelect`; `onRemove` returns a promise; `busy` and `error` are gone (the component owns pending and error state); new `title` (default "Profile photo"), `updateLabel` ("Update"); `size` is `xs · sm · md · lg · xl` (32–80px) with `sm` (40px) the new default.

## 0.7.47

### Patch Changes

- [#345](https://github.com/vegastack/vegastack-design/pull/345) [`780cef6`](https://github.com/vegastack/vegastack-design/commit/780cef6b2be9cccfc7f03463407e87f18290b70f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 People carry their own colour and photo everywhere. `AvatarFallback` takes a `hue` (`AvatarHue`, the ten tag hues: initials in the hue's ink on its subtle fill; API-32). A new shared `person-avatar` item owns `PersonAvatar` and the `Person` shape (now with `hue`) — `person-hover-card` still re-exports them — and it exports the one initials rule, `personInitials(name, email?)`: first letters of the first and last words, two letters of a single word, else the email's first two characters. `RecordChip`, `BoardCard` and `InboxItem` draw `PersonAvatar` instead of their own initials, and take `hue` on `person`, `assignee` and `avatar` (`{ name, src?, hue? }`); `PropertyPerson` and comment authors take it too. `SearchableSelect` (and `FilterBarFacet`) gain `itemToAvatar`, leading each person option — and a single selection on the trigger — with the person's avatar. `Image` and `Thumbnail` take a `placeholder` data URL, a blurred cover until the image loads (`Image` still runs a caller's `onLoad`/`onError`), and `Thumbnail` passes `srcSet`/`sizes`, retrying when either changes. New `AvatarPicker`: a large `PersonAvatar` with a busy spinner, Upload / Change photo through the file picker, Remove, and a line for a refused file. `app-shell-01`'s user menu draws `PersonAvatar`. The shipped `vegastack-design-system` skill says a person is always `PersonAvatar`.

- [#347](https://github.com/vegastack/vegastack-design/pull/347) [`74415be`](https://github.com/vegastack/vegastack-design/commit/74415bef8b3045701e2cd6dccdb2a9483447a138) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `personInitials(name, email?)` now lives in `person-avatar` — import it from `@/components/ui/person-avatar`. The separate `person` lib item is gone, so `person-avatar` installs nothing into your `lib/` alias.

## 0.7.46

### Patch Changes

- [#335](https://github.com/vegastack/vegastack-design/pull/335) [`5674880`](https://github.com/vegastack/vegastack-design/commit/5674880da439732cf937680ae6341e761613d378) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 A border never changes colour on focus or while active (FOC-14). Every control keeps its resting `border-border`/`border-input` in every state, and the focus cue is `base.css`'s background tint everywhere — text entry included. A bordered field group (`InputGroup`, `NumberField`, `ChipInput`, `ComboboxChips`, `PanelSearch`, now all `data-field-group`) wears the tint on the group; `TextEdit` stays caret-only, and the comment composer box no longer re-borders when active. `Input`, `Textarea`, `NativeSelect`, `Select`, `Combobox`, `InputOTP` (the active slot takes the tint), `Questionnaire`, `DatePicker` and `SearchableSelect` ghost triggers, and `MediaPlayerControls`' seek thumb lose their focus border; the ghost `Select` no longer re-borders while open. The invalid state keeps its destructive border in every state, focused or not (the `not-focus:` guards are gone from `Button`, `Badge`, `Toggle`, `Checkbox`, `RadioGroup`, `Switch` and the fields). `design-lint` gains `no-focus-border`, and the geometry focus sweep fails any control whose border colour moves on focus.

- Updated dependencies [[`5674880`](https://github.com/vegastack/vegastack-design/commit/5674880da439732cf937680ae6341e761613d378)]:
  - @vegastack/design-tokens@0.7.46

## 0.7.45

### Patch Changes

- [#336](https://github.com/vegastack/vegastack-design/pull/336) [`1100891`](https://github.com/vegastack/vegastack-design/commit/11008911198cffda80bcd7da0bed7aaf87a3b2ec) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 Programmatic focus targets (`tabindex="-1"`) no longer paint the `:focus-visible` background tint. Before this, clicking the empty part of AppShell's `<main>` and then pressing any key (Shift or ⌘ alone) tinted the whole page grey. Combobox chips keep the cue.

- Updated dependencies [[`1100891`](https://github.com/vegastack/vegastack-design/commit/11008911198cffda80bcd7da0bed7aaf87a3b2ec)]:
  - @vegastack/design-tokens@0.7.45

## 0.7.44

### Patch Changes

- [#333](https://github.com/vegastack/vegastack-design/pull/333) [`43e36b5`](https://github.com/vegastack/vegastack-design/commit/43e36b5214c3bd902d3aeb79ac24e11e87c48e18) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Notion-grade `TextEdit`. The editor has no fill in any state (the caret is the focus cue, `data-focus-cue="caret"`) and never widens the page — long words, URLs and inline code wrap, code blocks and tables scroll in their own box (`prose` gains `min-w-0 wrap-anywhere`). Every menu floats in a `<body>` portal and flips to stay in view, so no container clips it. The slash menu adds Heading 4, Table and Image (URL and alt text); the bubble menu adds Turn into, Clear formatting and Open / Remove on links; code blocks get a language selector. GFM tables get a table menu (insert, move, delete rows and columns), drag grips to reorder columns and rows, and Tab / Shift+Tab between cells. A ⋮⋮ block handle drags any block or list item (`dragHandles`, on by default), and ⌘⇧↑ / ⌘⇧↓ move the caret's block. New shortcuts: ⇧⌘X strikethrough. Image-only paragraphs now round-trip. `RelativeTime` defaults to the compact house form everywhere — "now", "19m ago", "3h ago", "2d ago", "3w ago", "5mo ago", "1y ago" — with `format` choosing `suffix` (default), `minimal` or `long`; the Intl short style with periods ("19 min. ago") is gone and `unitStyle` is deprecated. Comments: a lighter composer and edit box (`bg-muted/30`, hairline border), "Add a comment…" as the default placeholder, auto-grow to about twelve lines, a legible disabled send button, and no drag handles.

## 0.7.43

### Patch Changes

- [#325](https://github.com/vegastack/vegastack-design/pull/325) [`3c3b145`](https://github.com/vegastack/vegastack-design/commit/3c3b1458b1bad6062d15fb2b3dc578c1d271fb05) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Every empty list, grid, table and board lane renders the design-system `Empty` with an icon: an Inbox icon and "Nothing here" by default. Change the copy with the new `empty` prop (`{ icon, title, description, action }`) on DataList, on a DataList section and on a Board column; `emptyState` still replaces it outright, and the new `DataListEmptyState` is the same state outside a DataList. `NoResultsEmpty` takes an `icon`. Board lanes keep their `columnWidth` however many lanes are collapsed, instead of stretching into the space a collapsed lane frees. `base.css` renders text-entry controls at 16px or more on touch pointers so iOS Safari never zooms into a focused field; the install docs and consume guide add the viewport's `maximumScale: 1`.

- Updated dependencies [[`3c3b145`](https://github.com/vegastack/vegastack-design/commit/3c3b1458b1bad6062d15fb2b3dc578c1d271fb05)]:
  - @vegastack/design-tokens@0.7.43

## 0.7.42

### Patch Changes

- [#320](https://github.com/vegastack/vegastack-design/pull/320) [`2bf27bf`](https://github.com/vegastack/vegastack-design/commit/2bf27bfc0b516ba041c681462d3db4e441a312fb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 PageHeader gains `tabs` and `view` slots: a list page's view tabs sit on their own row directly under the title, with the layout switch (`ViewToggle`) pinned to that row's end. The list-page-01 block moves its Mine | Team scope (now default `Tabs`) and Grid | List toggle there, out of the FilterBar.

## 0.7.41

### Patch Changes

- [#318](https://github.com/vegastack/vegastack-design/pull/318) [`41c25fe`](https://github.com/vegastack/vegastack-design/commit/41c25fecf0139618385feb57c7b1a3e267dd9ecb) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments go Linear style: `CommentComposer` is a soft filled box with a round ↑ send button (Cmd/Ctrl+Enter sends), an `attachments` slot and no avatar (`author` is gone); `CommentList` gets an Oldest / Newest first toggle (`order`, `onOrderChange`) and an empty state whose "Add a comment" reveals and focuses the composer; editing a comment uses a compact box with Cancel and Save. New block `issue-detail-01`: a Linear-style issue page composed of the real components.

- [#319](https://github.com/vegastack/vegastack-design/pull/319) [`9ae6bb2`](https://github.com/vegastack/vegastack-design/commit/9ae6bb291d0f8864966c94aad0ff4faca491be1b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit has no toolbar: type `/` for a slash menu (headings, lists, task list, quote, code block, divider, link) and select text for a bubble menu (bold, italic, strikethrough, inline code, link). `slashCommands` limits the menu — `TEXT_EDIT_SLASH_COMMANDS` is the full set, `TEXT_EDIT_COMPACT_SLASH_COMMANDS` the comment-sized one. Hover and focus tint the surface, and every change leaves through one `onCommit` path; the `toolbar`, `variant`, `onSave`, `onCancel`, `saveLabel` and `cancelLabel` props are removed. Blank lines round-trip in markdown. Input gains `variant="ghost"` (borderless, tinted on hover and focus) and `size="lg"` (heading type) for a title field, and `InputGroupInput` accepts Input's props. EditableCell `variant="heading"` has no box padding, so a title is edited exactly where it renders. PropertyRow top-aligns its label on the value's first line. Prose list markers inherit the item's colour and use proportional figures, so lists read exactly like body text.

## 0.7.40

### Patch Changes

- [#315](https://github.com/vegastack/vegastack-design/pull/315) [`3da5a55`](https://github.com/vegastack/vegastack-design/commit/3da5a558c7d7364cb357b16c43a96104a1c99053) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 TextEdit is Notion-style: no border, ground or focus ring, and no view mode — it rests looking exactly like `MarkdownView`; click anywhere and type. The Save/Cancel buttons are gone: leaving the editor calls the new `onCommit(value)` when the document changed, Escape reverts and calls `onRevert()`, Cmd/Ctrl+Enter calls `onSubmit` (or commits), and `autosave` commits after an idle gap. The formatting toolbar is a compact row under the text, shown only while focused (minimal included). `onSave`/`onCancel` still work as aliases; `variant`, `saveLabel` and `cancelLabel` are ignored. The `prose` recipe is now the app's body text: `text-sm`, body family and `foreground` ink for paragraphs, lists, list markers, links, quotes and table cells (no relaxed leading, no muted markers), headings on the app scale (`#` text-lg, `##` text-base, the rest body size, all `font-heading`), and only inline code and code blocks in mono — identical in MarkdownView and TextEdit.

## 0.7.39

### Patch Changes

- [#309](https://github.com/vegastack/vegastack-design/pull/309) [`cc7d5ba`](https://github.com/vegastack/vegastack-design/commit/cc7d5ba97f7a65b31b9424db1d1b88bd93fc506c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Comments: `CommentList` (heading with a count, Load earlier, skeleton, "No comments yet"), `CommentItem` (avatar, name and badge, relative time, "edited", ⋯ Copy link / Edit / Delete, in-place Markdown editing, `#comment-<id>` highlight, a replies slot) and `CommentComposer` (avatar and a minimal Markdown editor; Cmd/Ctrl+Enter or Comment posts, with posting and error states).

## 0.7.38

### Patch Changes

- [#304](https://github.com/vegastack/vegastack-design/pull/304) [`ffa5257`](https://github.com/vegastack/vegastack-design/commit/ffa5257f1da13a020e6f41bbdc5c19a365e42883) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Toast actions close their toast: clicking the action (e.g. "Undo") runs it and dismisses the toast; `data: { keepOpen: true }` opts out. Tooltips open after 250ms everywhere (`TIMINGS.tooltipOpenDelayMs`, was 300), and RelativeTime's date tooltips now use that shared delay instead of opening instantly.

## 0.7.37

### Patch Changes

- [#308](https://github.com/vegastack/vegastack-design/pull/308) [`4781f95`](https://github.com/vegastack/vegastack-design/commit/4781f95e6a9231c99b238aca7fd048deb2b7233b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `Board` lanes are transparent, like list view: no lane fill, only the column spacing; cards keep their surface. Each lane header shows a collapse icon button (tooltip "Collapse lane") left of its ⋯ menu, the ⋯ menu drops its "Collapse lane" item and hides when a lane has no other actions, and a collapsed lane is a dashed strip with an expand icon (tooltip "Expand lane").

## 0.7.36

### Patch Changes

- [#305](https://github.com/vegastack/vegastack-design/pull/305) [`8334813`](https://github.com/vegastack/vegastack-design/commit/8334813fbe7e046bb1ca3c678f49f3d8db347d8e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 AudioPlayer: the `floating` pill always sits at the bottom of its flex column (`mt-auto` built in) and centres on the main column beside an end rail — `--audio-player-inset-end` narrows and shifts it, and inside AppShell a RecordLayout rail sets it automatically.

## 0.7.35

### Patch Changes

- [#306](https://github.com/vegastack/vegastack-design/pull/306) [`7fafdc5`](https://github.com/vegastack/vegastack-design/commit/7fafdc5505cc39c51b68874fcb6452a957123c48) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `BoardCard`'s assignee avatar opens the person hover card on hover (`PersonCard`: name, email and status badge); `BoardCardAssignee` takes `email` and `badge` ("Inactive").

## 0.7.34

### Patch Changes

- [#299](https://github.com/vegastack/vegastack-design/pull/299) [`4e40109`](https://github.com/vegastack/vegastack-design/commit/4e40109e4d758447efd865f9c415eea8c477a685) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 AudioPlayer: the `floating` pill is redesigned — no visible title, back 10s · filled play · forward 10s, tabular times around a thin seek bar with a buffered shade, hover thumb and hover time, a speed menu and a volume popover, even `size-8` controls; Space plays or pauses and ←/→ move 5s. Full width and tighter on phones, with volume hidden.

- [#300](https://github.com/vegastack/vegastack-design/pull/300) [`98045ec`](https://github.com/vegastack/vegastack-design/commit/98045ec0bdacbaf49e10d5bd8752361e0960e72c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Person status badge: `PersonOption` takes `badge`, and `Person` (for `PersonCard`, `PersonHoverCard` and `AvatarStack`) and `PropertyPerson` take `badge` — a status right after the name on the same line; a string such as "Inactive" renders as a small muted outline `Badge`. `SearchableSelect` and `FilterBarFacet` pass it to person options with `itemToBadge`. `PersonBadge` is exported for person cells that compose their own avatar, name and email.

## 0.7.33

### Patch Changes

- [#290](https://github.com/vegastack/vegastack-design/pull/290) [`12744e2`](https://github.com/vegastack/vegastack-design/commit/12744e22a4f2841fd633a17301b7eb0679b52864) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Board, BoardCard, row menus and PersonOption: `BoardCard` takes a `status` slot (your status circle, click to change and Alt-click to finish, as in list rows) in a fixed leading column, with the title, context and meta row sharing one text column; the meta row reads assignee avatar, due, then priority, and the `source`/`sourceLabel` icon is removed; a done title's strike no longer clips. The `Board` card ⋯ menu drops its Move up/down/top/bottom/"Move to" items (drag and Space + arrows stay) and shows only when a card has actions. `RowActionItem` gains `checked` (a tick for the current choice) and `shortcut` (a one-key pick such as O/P/B/D/C); row and card menus are at least 12rem wide, submenus 12rem, and person submenus 18rem. `PersonOption` (avatar, name over email) is the standard for every person list, and `SearchableSelect` with `itemToSecondaryLabel` widens its popup to 18rem. Card ⋯ menus (`MediaCard`, `BoardCard`) are top-aligned with the title's first line.

- [#296](https://github.com/vegastack/vegastack-design/pull/296) [`7d9d485`](https://github.com/vegastack/vegastack-design/commit/7d9d4855470cb4a36c213ea9bdca6429d52404bd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 No focus rings anywhere, Tabs included (FOC-13): tab triggers and panels take the same background tint as everything else, and clicking a tab shows nothing. Every clear and dismiss × (FilterBar facet and date clear, Chip remove, SearchableSelect, Combobox and DatePicker clear, Dialog and Sheet close) opts out of Button's press nudge and centres with inset and auto margins, so it never jumps when pressed. Transcript: the search field is capped at `max-w-sm`, the speaker name in each turn is an inline `EditableCell` when `onSpeakerRename` is set (a rename applies to every turn with that speaker), and `TranscriptSpeakers` is deprecated. Empty's icon tile is 40px with a 20px icon (32px / 16px at `size="sm"`), and the tile sizes any icon passed in.

- Updated dependencies [[`7d9d485`](https://github.com/vegastack/vegastack-design/commit/7d9d4855470cb4a36c213ea9bdca6429d52404bd)]:
  - @vegastack/design-tokens@0.7.33

## 0.7.32

### Patch Changes

- [#284](https://github.com/vegastack/vegastack-design/pull/284) [`c6920d0`](https://github.com/vegastack/vegastack-design/commit/c6920d047a16e4d7647fa12ae40c4532885c34a3) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Markdown view and edit share one typography: `TextEdit` gains `toolbar` levels (minimal/standard/full or an action array) that set the schema, a selection bubble menu, a link popover (⌘K), task lists, tables, code blocks and images, markdown paste, `onSave`/`onCancel` (⌘Enter/Esc) with toolbar Save/Cancel, optional `autosave`, a borderless `ghost` variant and a zero-shift placeholder; `MarkdownView` task items take the same DOM through the new `prose.taskList` rules. New Markdown guide shows every element in view and edit.

- [#289](https://github.com/vegastack/vegastack-design/pull/289) [`e706cd9`](https://github.com/vegastack/vegastack-design/commit/e706cd97beb94bea37c1ea0cd709de4ebf8659ae) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Combobox's clear and chip-remove × no longer move when pressed (API-31). RecordLayout gains `RecordLayoutPanels`, `RecordTabCount` and `RecordLayoutMainSkeleton`; RecordChip gains `RecordChipMenu`, the flush picker popover a pill opens. RecordLayout picks the rail from its own width (container query, `useRecordLayoutWide`) and gains `RecordTabsRow` / `RecordTabsActions`.

- [#293](https://github.com/vegastack/vegastack-design/pull/293) [`78d1263`](https://github.com/vegastack/vegastack-design/commit/78d1263220b9c48315269b7f97811e7106d986af) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Toolbar switches use the default Tabs. `ViewToggle` now renders the default (pill) `Tabs` (at the bar's h-8 tier, which FilterBar also lifts a `TabsList size="sm"` scope to) instead of an outline `ToggleGroup`, keeping its icons (List, `Columns3` for Board, LayoutGrid) with labels hidden on a phone. The `FilterBar` `scope` and `view` slot guidance, the FilterBar, ViewToggle and DataList docs, and the skill now say every scope or view switch in a table or list toolbar is a default `Tabs`, never a `ToggleGroup` or line tabs.

## 0.7.31

### Patch Changes

- [#295](https://github.com/vegastack/vegastack-design/pull/295) [`f2d4304`](https://github.com/vegastack/vegastack-design/commit/f2d430440e8e854e3cdbc547c97ac3bf7525f52e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `EditableCell` keyboard focus shows only the system focus tint (FOC-13), the same as hover: no focus ring or outline. The 0.7.30 changelog entry now describes the shared box correctly (the text sizes the box and the field is laid over it).

- [#292](https://github.com/vegastack/vegastack-design/pull/292) [`fae1529`](https://github.com/vegastack/vegastack-design/commit/fae15291746a7f1fa205b6d67085ec548b10b9e2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 SettingsSection takes `actions`, right-aligned on the title's row. Row ⋯ menus (RowActionsMenu) are at least 192px and as wide as their longest item, so labels never wrap, and a disabled item's `disabledReason` is a tooltip on the item (still its accessible description) instead of a wrapped second line.

## 0.7.30

### Patch Changes

- [#283](https://github.com/vegastack/vegastack-design/pull/283) [`50f37dd`](https://github.com/vegastack/vegastack-design/commit/50f37ddfb0a460193ed708abdabd6b81fd21a2f7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Inline edit rework. `EditableCell`'s edit mode now looks like its view: no border, ring or background, and the field inherits font, size, weight, line height, tracking and colour, so only the caret and the selection show it is editing. The display and the field share one box (the text sizes the box and the field is laid over it), so the field grows with its content, wraps when the value wraps and nothing shifts entering or leaving edit. New props: `onSave` (the promise API; `onCommit` still works), `variant` (`inline` · `cell` fills a table cell and lets clicks beside the text reach the row link · `heading` keeps the title's size and weight and wraps), `multiline` (⌘/Ctrl+Enter saves), `required` + `requiredMessage`, `onNavigate` (Enter or Tab saves and moves on), `tooltip` and `saveErrorToast`. Saves are optimistic, the trailing spinner shows only after 300ms, and a failure rolls back, is announced and raises a toast with Retry. Read mode is a button labelled `Edit {label}`; F2 starts editing. `useInlineEdit` gains `multiline` and ignores keys during IME composition.

## 0.7.29

### Patch Changes

- [#287](https://github.com/vegastack/vegastack-design/pull/287) [`1ccbcee`](https://github.com/vegastack/vegastack-design/commit/1ccbcee028dc6351861892d37d445b81970b64f8) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 AvatarStack: truly stacked 24px avatars (overlapping, background ring, "+N") as one button that lists everyone, with a hover preview per avatar; PersonCard never truncates. RecordChip: `placeholder={null}` shows the icon alone, and the chevron sits as far from the divider as the ↗ does. Clear and remove × controls (DatePicker, SearchableSelect, FilterBar, Chip, SearchInput, AnnouncementBanner, RecordAsideAction) no longer move when pressed: the absolutely centred ones used `-translate-y-1/2`, which Button's press nudge replaced.

## 0.7.28

### Patch Changes

- [#277](https://github.com/vegastack/vegastack-design/pull/277) [`e2ef1fc`](https://github.com/vegastack/vegastack-design/commit/e2ef1fc45aab188dfdc7d658f7fc12823cc44a41) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 PersonHoverCard: `AvatarStack` (stacked avatars, max 5, the rest behind "+N" as rows), `PersonHoverCard` (hover, focus or tap: a compact 240px card, a 32px avatar with the name and muted email stacked beside it), `PersonCard` and `PersonAvatar`; people without an account show initials and the name. Card gains `variant="outline"` (a border, no fill; API-30). RecordAside cards are outline, the inline PropertyList has a fixed 112px label column with values left-aligned, and the rail has layout-matching skeletons. Stat gains `StatSkeleton`.

- [#277](https://github.com/vegastack/vegastack-design/pull/277) [`e2ef1fc`](https://github.com/vegastack/vegastack-design/commit/e2ef1fc45aab188dfdc7d658f7fc12823cc44a41) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 RecordAside: the record rail's cards — `RecordAsideCard`, `RecordAsideSection` (title, count, a tooltip icon action), full-width `ActionList` rows on Item (edge to edge, hover tint, no underline) with a one-line `ActionListEmpty`, and `PropertyPerson`, `PropertyPeople` (+N) and `PropertyClamp` (Show more). PropertyList gains `variant="inline"`, `PropertyEmpty` and `PropertySection`. People icons are the round lucide set (UserRound, UsersRound, CircleUserRound).

- [#286](https://github.com/vegastack/vegastack-design/pull/286) [`2c9582f`](https://github.com/vegastack/vegastack-design/commit/2c9582f887c14a0d389346e13002f76cadaa3b80) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Row actions: `RowActionItem` gains an optional `submenu` slot — custom content (a searched, paged list such as Assign › members) rendered inside the submenu after `items`.

- [#282](https://github.com/vegastack/vegastack-design/pull/282) [`c6ea931`](https://github.com/vegastack/vegastack-design/commit/c6ea931d7dd81bceacc0cb0bea1c9898e26fb69f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 NotificationBell: the count badge is a solid destructive fill (was a faded tint) and the unread dot is solid info blue (was primary ink); both sit inside the button's top inline-end corner with a background ring, so they never spill out when pressed. Counts cap at "99+" with a matching "99+ unread" accessible name.

## 0.7.27

### Patch Changes

- [#280](https://github.com/vegastack/vegastack-design/pull/280) [`cccb347`](https://github.com/vegastack/vegastack-design/commit/cccb347a2f7394bd35956d0557f9b57f0b042a15) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 Fix the docs build: an unescaped `addLabel` expression on the DataList page, and a ⓘ the OG font lacks in the RecordLayout description.

## 0.7.26

### Patch Changes

- [#268](https://github.com/vegastack/vegastack-design/pull/268) [`3f83fa2`](https://github.com/vegastack/vegastack-design/commit/3f83fa2923080d8c21bcb9e73df29797d45a3446) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Board redesign and the new `BoardCard`. `Board` lanes now fill the viewport below the board (`height="fill"`, cards scroll inside each 320px lane, the page never scrolls), with sticky headers, a ⋯ menu that collapses a lane to a slim strip (`collapsible`, `collapsedColumns`, `onCollapsedChange`, `getColumnActions`), "+ Add" at each lane's foot (`onAdd`, `addLabel`, per-lane `addable`), dashed "Nothing here" / "Drop here" empty zones, per-lane skeletons and load-on-scroll paging with `LoadMore` as the fallback, a hidden-scrollbar board with edge fades, and one lane at a time with a lane strip on a phone. Dragging is live (`usePointerDrag` in `use-drag-reorder`): the card lifts with a shadow and tilt, other cards make room and it settles; touch picks up on a 250ms long-press; lanes and the board auto-scroll; the keyboard picks up with Space, moves with the arrows, drops with Space and cancels with Escape. Moves are optimistic and a rejected `onMove` snaps back with a toast (`moveErrorToast`); `readOnly` turns moves off. New `BoardCard`: a round done tick, a two-line title, a context line, due and priority chips and the assignee's avatar. `DataList`'s board view renders `BoardCard`s (`boardCard`) and passes `onAddToSection`, `addLabel`, `collapsedSections`, `onCollapsedSectionsChange` and `boardHeight` through, with section `defaultCollapsed`, `droppable`, `lockedReason` and `addable`. `RowAction` items take `items` for a submenu. The `list-page-01` and `board-01` blocks now use a `FilterBar` toolbar over `DataList` views.

## 0.7.25

### Patch Changes

- [#274](https://github.com/vegastack/vegastack-design/pull/274) [`8d8eb5b`](https://github.com/vegastack/vegastack-design/commit/8d8eb5b64b70fd8cd90cbb3cec37c33570d530a0) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 StatusIcon and PriorityIcon keep their semantic colour on hover, focus and highlight inside dropdown, context-menu, menubar, select, combobox, command, sidebar, navigation-menu, toggle, button and item rows: both icons carry `data-icon-tone`, and the rows' muted-icon default and state recolours skip it. Add `data-icon-tone` to any other semantic-coloured icon to get the same behaviour.

## 0.7.24

### Patch Changes

- [#273](https://github.com/vegastack/vegastack-design/pull/273) [`12ba8d9`](https://github.com/vegastack/vegastack-design/commit/12ba8d9373c59dd01c08065617f0cd0500e6c150) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 RecordChip: the picker and the ↗ link now sit inside one shared `p-0.5` inset, both 24px tall and rounded-full, so their hover and open backgrounds keep the same gap from the pill's border on every side (the pill grows from 28px to 30px). The shell is exported as `SplitChip` with `SplitChipButton`, `SplitChipSeparator` and `splitChipIconActionClassName` for any main-action-plus-icon-action pill; documented under Record Chip.

- [#272](https://github.com/vegastack/vegastack-design/pull/272) [`6ae4f3a`](https://github.com/vegastack/vegastack-design/commit/6ae4f3a758f6594b0eec7b4cb9fa4ff1ada5a128) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 RecordLayout: a record page's main column beside a sticky 320px right rail of cards (from `lg` up, scrolling on its own), with `RecordDetailsSheet` — a ghost ⓘ button that opens the details in a Sheet from the right — in its place on small screens.

## 0.7.23

### Patch Changes

- [#270](https://github.com/vegastack/vegastack-design/pull/270) [`49ce48f`](https://github.com/vegastack/vegastack-design/commit/49ce48fa6a1d92bf8d10d0327ecce67a132c1bc7) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 FieldDescription `variant="footnote"`: a centred 12px muted line with a small gap above, the documented footer style for login-01 and the sign-up, forgot password and set password variants.

## 0.7.22

### Patch Changes

- [#265](https://github.com/vegastack/vegastack-design/pull/265) [`e42fe8c`](https://github.com/vegastack/vegastack-design/commit/e42fe8c5b956fb46fd3cbe36da5070de2405a667) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Inbox: infinite scroll — `onLoadMore` / `hasMore` / `loadingMore` (and `loadMoreError`, `endLabel`) page through an IntersectionObserver sentinel, show three skeleton rows while a page loads (no spinner), a ghost "Try again" after a failure and "You’re all caught up" at the end (15 rows a page). Day-group labels drop their dividers and stick within the scroll area with 16px above (not on the first group) and 6px below; rows keep a 1px divider between them only. Titles are regular weight — foreground when unread, muted once read — with the actor and record in medium. The row ⋯ menu sizes to its content (224–320px). notifications-01 uses the new API in place of LoadMore, names its row item "Mute this type" (tooltip "Stop notifications like this") and demonstrates the loading, error and end states.

- [#264](https://github.com/vegastack/vegastack-design/pull/264) [`248dd90`](https://github.com/vegastack/vegastack-design/commit/248dd90189ced5f313c316460ee377c16fe68b2e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 StatusIcon gains `cancelled` (CircleX, muted) and a static `progress` (CircleDashed; `animated` keeps the spinning Loader), `blocked` becomes CircleSlash in the warning ink and `done` a filled CircleCheck; new `PriorityIcon` (urgent / high / medium / low / none flags in semantic colours); docs recipes for a Status menu and Priority menu (DropdownMenu + icons + shortcuts O/P/B/D/C and 1/2/3/4/0, Alt-click for quick Done) and icons leading Select/Combobox options.

## 0.7.21

### Patch Changes

- [#262](https://github.com/vegastack/vegastack-design/pull/262) [`adce170`](https://github.com/vegastack/vegastack-design/commit/adce17090e8d8025c60e2051bf8fae7beb737821) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 SearchableSelect (and so FilterBarFacet): a remote search that is `loading` with no rows yet shows five Skeleton rows the height of real options (two lines with `itemToSecondaryLabel`) instead of a blank panel; with rows already shown they stay and a small spinner marks the fetch.

## 0.7.20

### Patch Changes

- [#260](https://github.com/vegastack/vegastack-design/pull/260) [`08196ae`](https://github.com/vegastack/vegastack-design/commit/08196aeb64a1ff8fcfbc85dbfcb99fe812d86d35) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 DataList views: `view` is `"list"`, `"grid"` or `"board"` over the same items, sections, sort, filters, paging, loading, empty and no-results states. The grid renders a MediaCard per row (sections as "Label · n" headings over a 1/2/3-column container grid, `gridSize="lg"` for a 16:9 image, `renderCard` to override); the board renders sections as Board lanes with `onMove(row, from, to)` and a per-section `loading`/`loadMore`/`emptyState`. `onViewChange` mounts the new ViewToggle (Grid | List | Board, labels hidden on a phone) in the FilterBar `view` slot and remembers the view for the session; `views` picks the offered views. Columns take a `thumbnail` (32px Thumbnail with `thumbnailFallback`). New MediaCard (whole-card link, 48px thumbnail, meta, badge, timestamp, ⋯ on hover/focus/touch, `lg` size), Thumbnail (32/48px, cover-fit, fallback) and ViewToggle; RowAction entries can be `{ type: "separator" }` between groups (and an item can take `separatorBefore`), in row, grid-card and board-card menus; the Badge page documents the warning pill.

## 0.7.19

### Patch Changes

- [#258](https://github.com/vegastack/vegastack-design/pull/258) [`ffbf133`](https://github.com/vegastack/vegastack-design/commit/ffbf1337bff1a8de29b8d977b77b8d2e4c3c935b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Meeting page parts: AudioPlayer gains `variant="floating"` (a centred pill) and a global player — `AudioPlayerProvider`, `GlobalAudioPlayer`, `useGlobalPlayer` and `useGlobalPlayerTime` — that keeps one recording playing across routes with a title link back; Transcript turns show time, a coloured speaker dot and the name above full-width text, `TranscriptSpeakers` adds speaker chips with rename (`onSpeakerRename`), and long transcripts mount progressively (`batchSize`); new `MetaLine`, `RecordChip` and `StatusLine`; new `useTabsSwipe` hook for touch swipe between Tabs, documented with the full-width default variant; review-split-01 shows the speaker chips.

## 0.7.18

### Patch Changes

- [#255](https://github.com/vegastack/vegastack-design/pull/255) [`283057d`](https://github.com/vegastack/vegastack-design/commit/283057db0d97a549f5194a46054e6b4830b89f61) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 List toolbars, tables and focus: FilterBar puts search (~320px) left and a Filters (n) toggle, scope Tabs and the view switch right, with compact rounded-md filter chips (tinted when set, a fixed 24px ×, "Status: 2") on a toggled row 12px below that scrolls sideways on a phone (the bottom sheet is gone); new DateRangeFilter with presets; SearchableSelect ticks async options and gains a person option (name plus muted email, both searched); DataList adds sortable columns with an indicator, `compare`/`sortFirst`/`sortMode`, a standard `rowActions` ⋯ column (32px, always last), un-underlined row links, and `noResults`; Empty always renders an icon; TabsList gains `size="sm"`; buttons inside a status Alert hover in the family's own tint; Dialog and Sheet open onto the first field, never the ×; and no focus rings anywhere except Tabs — keyboard focus is a subtle background tint (a border tint on text entry).

- Updated dependencies [[`283057d`](https://github.com/vegastack/vegastack-design/commit/283057db0d97a549f5194a46054e6b4830b89f61)]:
  - @vegastack/design-tokens@0.7.18

## 0.7.17

### Patch Changes

- [#254](https://github.com/vegastack/vegastack-design/pull/254) [`6353561`](https://github.com/vegastack/vegastack-design/commit/6353561da5b861c1120c7745bd46409cacafd01c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 notifications-01 is rebuilt on the Inbox component to match the Regent app (Mark all read and ⋯, All | Unread chips, day groups, avatar or icon rows with the unread tint, action chips, "You’re all caught up"); command-search-01 uses CommandFilters, the built-in CommandFooter hints and the wide default size; the alert, checkbox (circle preview) and sidebar docs pages describe the current behaviour.

## 0.7.16

### Patch Changes

- [#251](https://github.com/vegastack/vegastack-design/pull/251) [`ca2bd35`](https://github.com/vegastack/vegastack-design/commit/ca2bd35aa8c0118c963eb5b4a60382572d518d19) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 InboxItem: unread rows drop the dot for a soft full-bleed tint and a medium title (regular when read); a fixed right column keeps the time on top with the read toggle and ⋯ menu below it on hover or focus.

## 0.7.15

### Patch Changes

- [#244](https://github.com/vegastack/vegastack-design/pull/244) [`164e490`](https://github.com/vegastack/vegastack-design/commit/164e490846805a4529c324837be25a064d7b6523) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Leading icons are muted and follow their row** — menu, select, combobox, command, sidebar, navigation-menu, toggle, ghost/outline button, breadcrumb and item-media icons rest at `text-muted-foreground` and go full colour on hover, focus, highlight, selection, active, open and pressed. Destructive rows keep `text-destructive`.

## 0.7.14

### Patch Changes

- [#245](https://github.com/vegastack/vegastack-design/pull/245) [`323e8c8`](https://github.com/vegastack/vegastack-design/commit/323e8c84dc1ebb54f44eef2bd713248e70bb4065) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Dates & times: one Intl-based module (`@/lib/date-time`) — formatRelative, formatDuration, formatDate, formatDateTime, formatDateRange, formatTimeOfDay, formatDueLabel, groupByDay, getTimeZone and the `tz` cookie script — plus `DateTime`, `Duration`, `DueLabel`, `TimeZoneProvider`/`useTimeZone`/`TimeZoneScript` beside `RelativeTime` (new `format` prop). The Relative Time docs page becomes "Dates & times" with a where-to-use table, and the design-system skill says which to pick.

- [#247](https://github.com/vegastack/vegastack-design/pull/247) [`af1194d`](https://github.com/vegastack/vegastack-design/commit/af1194d973e6c82f5beff593da9490ea2ae72526) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Inbox: `Inbox`, `InboxFilters`, `InboxGroup`, `InboxItem` (avatar or muted icon, rich titles, action chips with loading and done states, hover/focus read toggle and menu, grouped counts), `InboxEmpty`, `InboxSkeleton` and `InboxError` for notification panels.

## 0.7.13

### Patch Changes

- [#242](https://github.com/vegastack/vegastack-design/pull/242) [`5789ff6`](https://github.com/vegastack/vegastack-design/commit/5789ff6977dcc8d50cde26d39281e7913a6d374e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Sidebar rows breathe and the user menu is one standard** — `SidebarMenu` puts a 2px gap between rows so a hovered row never touches the active one, and `SidebarGroup` sits tighter so groups stack closer. The `app-shell-01` user menu is now the standard account menu: avatar, name and role on the trigger; the same row with the email as the menu header; Profile, Settings, a Theme submenu (Light · Dark · System with icons and a check), Keyboard shortcuts, and Sign out — every item with an icon. See App shell 01.

## 0.7.12

### Patch Changes

- [#243](https://github.com/vegastack/vegastack-design/pull/243) [`e5a31c1`](https://github.com/vegastack/vegastack-design/commit/e5a31c17c9b2f0aaaca9fcfd145fe821e4701086) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Command palette: `CommandFilters` row for type chips and selects, built-in `Kbd` key hints in `CommandFooter`, animated search icon in `CommandLoading`, the wide 820px palette as `CommandDialog`'s default size, and no blank space below the footer.

## 0.7.11

### Patch Changes

- [#240](https://github.com/vegastack/vegastack-design/pull/240) [`a3ddf24`](https://github.com/vegastack/vegastack-design/commit/a3ddf2470802ee9492b5cee5f19fc4d11feb02d1) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **FilterBar is a two-row table toolbar** — search, `scope`, `view` and `actions` on the first row; facets, "More" and `onClear`'s "Clear" on the second, folding into a "Filters (n)" sheet on a narrow bar. An unset facet reads just its label and a set one is a filled pill with a "Clear Status" ×; `searchPlacement` and `anyLabel` are deprecated and ignored.

- [#239](https://github.com/vegastack/vegastack-design/pull/239) [`f22ce1f`](https://github.com/vegastack/vegastack-design/commit/f22ce1f6ea20f408a9216333ba47195f13de8f87) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Overlay footers are as plain as their headers** — `DialogFooter` and `AlertDialogFooter` drop the muted, top-bordered band and sit in the popup's own padding. `SheetFooter` right-aligns its actions at every width instead of stacking them full width; give a Cancel `data-slot="sheet-cancel"` to seat it at the start edge. Secondary actions use `variant="secondary"`: `AlertDialogCancel`, `DialogFooter showCloseButton`, and `MultiStepForm`'s Back, Skip and Exit now default to it, and the `MultiStepFormActions` row is right-aligned with no divider. See [Sheet](/docs/components/sheet) and [Dialog](/docs/components/dialog).

## 0.7.10

### Patch Changes

- [#235](https://github.com/vegastack/vegastack-design/pull/235) [`c126f9f`](https://github.com/vegastack/vegastack-design/commit/c126f9f577015ba497473e6f0f66a01855368285) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Alert has no focus ring** — an app can move focus to an error `Alert` so screen readers announce it; the alert no longer shows the focus ring, since it is not an interactive control. `SheetContent` takes `showOverlay={false}` to drop the backdrop for a non-modal panel docked beside the page.

- [#236](https://github.com/vegastack/vegastack-design/pull/236) [`499e2dd`](https://github.com/vegastack/vegastack-design/commit/499e2ddb0ecfedb962f2e4aef02d6cb9a233f45e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Checkbox takes `shape="circle"`** — a round check for marking a task or to-do done; `square` stays the default for selection and form fields.

- [#238](https://github.com/vegastack/vegastack-design/pull/238) [`008bea6`](https://github.com/vegastack/vegastack-design/commit/008bea6b4db39564bb49bef1fd9f76d335f54c7c) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **No focus ring on programmatic focus targets** — `AppShellContent`'s `<main>` (the skip-link and route-change focus target) no longer draws a focus outline, which showed as a line under the app header after navigation. The same applies to `SheetContent`'s popup, the `MultiStepForm` step heading and section list, and the `Stepper` summary; interactive controls keep their focus rings.

## 0.7.9

### Patch Changes

- [#233](https://github.com/vegastack/vegastack-design/pull/233) [`ac4341c`](https://github.com/vegastack/vegastack-design/commit/ac4341ca9c80c821cf9e18620e16df0c180f27f2) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Last facelift gaps** — `DataList` (and `DataGrid`) reserve the first column and every `mobile: "visible"` column before fitting the rest, so a trailing Status or actions column no longer leaves a narrow table squeezed while an earlier column that should fold stays. `tabsListVariants` and `tabsTriggerVariants` draw horizontal tabs — the list height and the line indicator — whenever the `group/tabs` ancestor is not vertical, so route tabs need no `data-orientation` at all, and a scrolling route list keeps its indicator inside the scroll box. `SearchableSelect`'s in-panel search keeps its own name inside a `Field` instead of taking the Field label, and `searchLabel` is now optional (default "Search"). [docs](https://design.vegastack.com/docs/components/data-list)

## 0.7.8

### Patch Changes

- [#231](https://github.com/vegastack/vegastack-design/pull/231) [`f15f6da`](https://github.com/vegastack/vegastack-design/commit/f15f6dacf06d6b009aab10182e40e4947f812a63) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **Facelift gaps, all opt-in and backward compatible** — `EditableCell` takes `wrap` (a page title wraps instead of truncating) and `flush` (its text lines up with the line below). `DataList` columns take `mergedRender`, so a value folded into the first column on a phone keeps its context ("4 to review", not "4") and `mergedLayout="line"` joins folded values into one compact meta line ("Today · High · Arjun Mehta"), and the list takes `rowProps` for per-row `data-*` attributes, a class and a `highlighted` state that flashes a new row. `AudioPlayer` takes `onSourceExpired`: a media error renews an expired signed URL once and resumes at the same position. `MarkdownView` takes `headingOffset`, moving every heading down that many levels (capped at h6). `tabsListVariants` scrolls a list that carries no `data-orientation` (route tabs), and only a vertical list turns the scroll box off. `Board`'s card `href` now wins over one on the `itemLinkRender` template, as `DataList`'s row link already did (the template's own ref still lands), and a card with a menu reserves end padding so a long title wraps before the ⋯ trigger. The Alert page documents a caller `role` (`role="note"`) as the way to keep a page-load alert out of every live region, and the agent skill shipped in `@vegastack/design` names the new props. [docs](https://design.vegastack.com/docs/components/data-list)

## 0.7.7

### Patch Changes

- [#226](https://github.com/vegastack/vegastack-design/pull/226) [`4178c7f`](https://github.com/vegastack/vegastack-design/commit/4178c7f1d9390fccf40a8f05519ede8b55d662bd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The `vegastack-design-system` agent skill now lists the facelift components and blocks: `SearchableSelect` `multiple` and server search, `FilterBarFacet`, `DataList` paging, row links, sections and row actions, `LoadMore`, `useAsyncSearch`, `SortableList` tiles, `Transcript` with a docked `AudioPlayer`, and a starter-blocks roster from `app-shell-01` to `status-pages-01`.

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

## 0.7.6

### Patch Changes

- [#214](https://github.com/vegastack/vegastack-design/pull/214) [`1786767`](https://github.com/vegastack/vegastack-design/commit/1786767749742f6b72e1267675c8cf14323e638d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The doctrine now describes the form, toast and overlay behaviour that shipped in the facelift fixes.

  - **Forms**: the skill and design.md say `Field` wires its control through Base UI Field — label, description and error ids, and `aria-invalid` from `data-invalid` — so ids are passed only to override, and an explicit `aria-*` prop merges with the Field's. [docs](https://design.vegastack.com/docs/components/field)
  - **Toast**: one action, one toast — a repeat rewrites the live toast with `toast.update`. [docs](https://design.vegastack.com/docs/components/toast)
  - **Elevation**: one overlay width table for Dialog, Sheet and CommandDialog `size`. [docs](https://design.vegastack.com/docs/foundations/elevation)

- [#215](https://github.com/vegastack/vegastack-design/pull/215) [`ce43c9b`](https://github.com/vegastack/vegastack-design/commit/ce43c9beaa008db42c309c6500f85ed3dc02b9fe) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **useAsyncSearch** — a new hook for server search over a cursor-paged list: the query updates as you type and the request waits for `TIMINGS.searchDebounceMs` (a new 300 ms timing in `@vegastack/design`), a newer request aborts the last and late responses are dropped, `loadMore` pages with the returned cursor, and a failure keeps the loaded items with a retry. Documented in the [components guide](https://design.vegastack.com/docs/guides/components).

## 0.7.5

### Patch Changes

- [#208](https://github.com/vegastack/vegastack-design/pull/208) [`10f8d06`](https://github.com/vegastack/vegastack-design/commit/10f8d06129151232c554e448278847198dad4132) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **AudioPlayer** docks, closes, loads its source lazily and seeks from outside. `docked` pins it to the bottom of its scroll column (sticky, bordered, on the popover surface, clear of the bottom safe area) as a `region` named by `label`. `open` and `onOpenChange` hide it with a close button (`closeLabel`, "Close player") that pauses, reports `false` and returns focus to the control that opened it; a hidden player stays mounted and `inert`, and Escape does not close it. `src` also takes a function, resolved once on the first play. `loading` shows and announces "Loading audio…" (`loadingLabel`) once, and `error` renders an alert with "Try again" (`retryLabel`, `onRetry`). `actionsRef` exposes `seek(seconds, { play })`, `play()` and `pause()`; a seek before the metadata loads is applied when it does. `ref` is still the root element.
  [docs](https://design.vegastack.com/docs/components/audio-player)

- [#208](https://github.com/vegastack/vegastack-design/pull/208) [`10f8d06`](https://github.com/vegastack/vegastack-design/commit/10f8d06129151232c554e448278847198dad4132) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 **NotificationBell** exports `NotificationDot`, the one unread dot for rows, inbox items and nav items (`intent` `default` or `destructive`, decorative), and its dot mode now draws it: **the dot's default intent changes from destructive to primary**, and its `data-slot` is `notification-bell-dot` (the count pill keeps `notification-bell-badge`). A new `countLabel` words the count in the accessible name ("Notifications, 3 unread" by default). **usePlatform** now exports `formatShortcutKey` and `formatShortcut`, which turn `"mod"` into ⌘ on macOS and Ctrl elsewhere; **ShortcutOverlay** uses them and renders the same key labels as before.
  [docs](https://design.vegastack.com/docs/components/shortcut-overlay)

- [#199](https://github.com/vegastack/vegastack-design/pull/199) [`88b7a1e`](https://github.com/vegastack/vegastack-design/commit/88b7a1e909c86d0de8042a891a6cfcfaedca03ee) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 Board lanes show their total as a muted count, lanes and cards have names, and cards can be links. The lane count is now muted `tabular-nums` text instead of a `Badge`, and it shows `count` (the lane's total) when the lane has loaded only some of its cards. [docs](https://design.vegastack.com/docs/components/board)

  - Names: a lane takes a plain-text `label` (required when its `title` is not a string; development warns without one), and `getItemLabel` names each card. Each lane is a region named "Open, 14 tasks" (`countLabel` supplies the noun, default "cards"), the Move menu says "Move to In progress", each card's menu control is "Move Write spec", and move announcements name the card and the lane instead of a column id.
  - Lane states: `loading` shows skeleton cards and marks the lane `aria-busy`; `emptyState` replaces the default "No cards" drop target; `defaultCollapsed` starts a lane collapsed (`collapsed` stays as its alias). "Drag a card here" shows only where a pointer drag can start.
  - Cards as links: `getItemHref` renders a card as a real link (`itemLinkRender` swaps in your router's link). Clicks and modifier clicks are the browser's own, Enter follows the link, and Space still lifts the card into move mode. Card content no longer adds a second tab stop through `TruncatedText`.

- [#196](https://github.com/vegastack/vegastack-design/pull/196) [`d7e9562`](https://github.com/vegastack/vegastack-design/commit/d7e95629a18315a85150a5861dcd15a6dc2ac62f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **LoadMore** — the one "Load more" footer for keyset lists: an outline button that keeps its width and focus while the next batch loads, an error line with Try again, and an optional `endLabel` once the list has ended. `LoadMoreState` (`hasMore`, `onLoadMore`, `loading`, `error`) is the shape lists, board lanes and data hooks pass around.
  [docs](https://design.vegastack.com/docs/components/load-more)

- [#201](https://github.com/vegastack/vegastack-design/pull/201) [`5500590`](https://github.com/vegastack/vegastack-design/commit/550059080d45eb6c11ec94fddc020cdc7a198978) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🔧 `sortable-list` keeps a locked row in the list: a row with `disabled: true` now shows a spacer the size of the handle (`data-slot="sortable-list-handle-spacer"`) and KEEPS its row menu with the Move items disabled, where it used to lose both. New props: `lockedReason` (the accessible description of a locked row's disabled Move items), `renderActions` (inline actions before the row menu), `actionsLabel` (the menu trigger's name) and `layout="grid"` (auto-fill image tiles with the handle and actions over the tile's top corners). The row menu trigger is now named "Actions for {label}" by default, where it was "Move {label}". `use-drag-reorder` gains `columns` (a number or `"auto"`, measured from where items wrap) so ↑/↓ in keyboard move mode step a whole row when a horizontal axis wraps into a grid, and `drag-item` draws the left and right drop-edge hairlines a horizontal axis reports. The component roster in the shipped `vegastack-design-system` skill describes the new surface.

- [#200](https://github.com/vegastack/vegastack-design/pull/200) [`b38e9a7`](https://github.com/vegastack/vegastack-design/commit/b38e9a7f4044afa687091e3a32e8c62a824d1966) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 Transcript is a new component for the text of a recording: timestamped, speaker-labelled lines on MessageScroller's engine.

  - The line playing at `currentTime` gets `aria-current="true"` and stays centred while following. Scrolling the list pauses following, and "Back to current line" brings it back.
  - Each timestamp is a "Play from 0:15" button that calls `onSeek`. Without `onSeek`, timestamps are plain text.
  - `TranscriptSearch` highlights matches with `<mark>`. Enter and Shift+Enter move between them, and each move announces "2 of 5" or "No matches".
  - `loading` and `emptyState` cover the states before there is any text.
  - Add it with `shadcn add @vegastack/transcript`.

## 0.7.4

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

## 0.7.3

### Patch Changes

- [#192](https://github.com/vegastack/vegastack-design/pull/192) [`27433fe`](https://github.com/vegastack/vegastack-design/commit/27433fe24ec045ecfc9386d17e439421ab7245ad) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🗑 **Demo blocks** — the registry no longer serves 28 demo blocks that did not meet the rulebook (27 upstream compositions and our `onboarding-01`), and the `@dnd-kit` drag engine they needed is gone with them.

  - Removed: `dashboard-01`, `login-02`…`login-05`, `signup-01`…`signup-05`, `sidebar-01`…`sidebar-16`, `preview-03` and `onboarding-01`.
  - Kept: `login-01`, `app-shell-01`, `board-01`, `settings-01` and the 68 chart blocks.
  - Where each recipe went: shells and the sidebar variants → `app-shell-01` and the Sidebar page; sign-in → `login-01`; sign-up → compose it from `login-01`'s frame with Field and PasswordInput; the dashboard and `preview-03` showcase → `app-shell-01` plus the Chart and Stat pages; the getting-started checklist → the Item page's Checklist example.
  - `@dnd-kit/*` and `thesvg` leave `@vegastack/ui`; `@atlaskit/pragmatic-drag-and-drop` stays the one drag engine, and `Icon`/`BrandIcon` in `@vegastack/design` keep their own `thesvg`.
  - An installed copy of a removed block is yours and keeps working; `shadcn add` of a removed name now fails.

## 0.7.2

### Patch Changes

- [#183](https://github.com/vegastack/vegastack-design/pull/183) [`c2a246e`](https://github.com/vegastack/vegastack-design/commit/c2a246ea63479a81b8a4174e62343f30caa287dd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 `vegastack-design doctor` no longer reports a `password-input` import as retired, and the shipped skills stop listing `PasswordInput` among the retired components — it is a registry component again.

## 0.7.1

### Patch Changes

- [#181](https://github.com/vegastack/vegastack-design/pull/181) [`72741b7`](https://github.com/vegastack/vegastack-design/commit/72741b760a741ab3c782ba78ee25e1b44b996a66) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 The shipped `vegastack-design-system` and `vegastack-design-audit` agent skills now name the retired vocabulary and the rules lint enforces.

  The design-system skill's Don't list adds no arbitrary text sizes (`text-[13px]`), no ring as a
  surface edge, and a table of every retired utility, token and component with what to write instead,
  pointing at `vegastack-design doctor` to find them. The audit skill runs `doctor` in its first pass
  and states one rule for copied-in components: don't edit one; if you must, it becomes yours and
  `check-updates` reports it as drifted.

- [#181](https://github.com/vegastack/vegastack-design/pull/181) [`72741b7`](https://github.com/vegastack/vegastack-design/commit/72741b760a741ab3c782ba78ee25e1b44b996a66) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🛠 `vegastack-design doctor` now fails on retired design-system vocabulary in your own source, with `file:line` and the replacement for each.

  A utility the shadcn reset retired compiles to nothing — no build error, no type error — so a
  `text-h2` heading silently renders as body text. The new check scans the project's code and
  stylesheets (skipping `node_modules`, `.next`, `dist` and the `components.json` `ui` directory) for
  `text-h1`…`text-h4`, `text-label`, `text-label-sm`, `text-mono-label`, `text-code`, `text-strong`,
  `text-display-*`, the `-subtle` steps of the four status families (`destructive`, `success`,
  `warning`, `info`), every `--alpha-*` name the system ever shipped (the reset's nineteen plus five retired before it, such as `--alpha-fill-hover`), the retired `--opacity-*` and `--z-raised`/`--z-overlay`/`--z-toast`
  names, `shadow-overlay`, `backdrop-blur-glass`, and imports of the retired `icon-button`,
  `segmented`, `password-input`, `progress-indicator`, `field-inline`, `floating-surface`,
  `section-header` and `sonner` components. Only real usage is reported: an import counts only when
  it resolves into your `components.json` `ui` directory (or `@/components/ui/…`), so your own
  `@/components/layout/section-header` is left alone; `//` and `/* */` comments and prose strings are
  skipped, while JSX text — an apostrophe, a URL, a glob — never hides the real usage after it on
  the same line, and neither does Tailwind's `!` modifier (`hidden!`); a class you define yourself (`@utility text-h2 { … }` or a `.text-strong` rule) or a custom
  property you declare (`--z-header: 30`) is yours; another library's `--z-index` or `--alpha-channel`
  is not ours to call retired; and the kept `--tag-*-subtle` tints are not reported. Every replacement
  is in [Migrating to the shadcn reset](/docs/guides/migrating-shadcn-reset).

- Updated dependencies [[`72741b7`](https://github.com/vegastack/vegastack-design/commit/72741b760a741ab3c782ba78ee25e1b44b996a66)]:
  - @vegastack/design-tokens@0.7.1

## 0.7.0

### Patch Changes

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

- Updated dependencies [[`76fa8d3`](https://github.com/vegastack/vegastack-design/commit/76fa8d3171a81226dd2bfd29ba676a699353e8e6)]:
  - @vegastack/design-tokens@0.7.0

## 0.6.1

### Patch Changes

- [#163](https://github.com/vegastack/vegastack-design/pull/163) [`997dfb8`](https://github.com/vegastack/vegastack-design/commit/997dfb89dfacff822a43bc468bb4d7b248fc2ad8) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 🐛 Publish concrete dependency ranges so fresh npm and pnpm consumers can install the package outside the VegaStack workspace.

## 0.6.0

### Minor Changes

- [#162](https://github.com/vegastack/vegastack-design/pull/162) [`14c88ce`](https://github.com/vegastack/vegastack-design/commit/14c88ce14a3849f7f12af2720373fd78f88e388c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - 📚 Teach consumers to use SearchInput for token-safe, cross-browser search clearing and FilterBar-compatible search behavior.

## 0.5.0

### Minor Changes

- [#151](https://github.com/vegastack/vegastack-design/pull/151) [`72ae827`](https://github.com/vegastack/vegastack-design/commit/72ae827666bc9b03cd6d197e27cd3e0ec9ee0044) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - ⚠️ **The shadcn `base-nova` reset — the runtime and token bridge are rebuilt on shadcn `base-nova`, with no compatibility layer.**

  The optional `lucide-react` peer range moves to `^1.47.0`, matching the version the system is built
  and tested against; a consumer on an older lucide should upgrade alongside this release.

  `cn` is plain `twMerge` again, because the custom font-size class group it extended no longer exists,
  and seven shared class-string recipes are **deleted with no alias**: `surfaceInteractive`,
  `surfaceInteractiveGroup`, `fillInteractive`, `FillTone`, `fieldControl`, `fieldControlGroup` and
  `selectedChipVariants`. Each described a system — a three-rung surface ladder, a per-tone fill map, a
  shared text-entry chrome, a raised-chip recipe — that the reset deleted; replace each with the literal
  it expanded to, or compose the upstream component it was re-deriving. `cn`, `TIMINGS`, `FLOATING`,
  `mergeRefs`, `prose`/`proseClassName`, the icon runtime, the Tailwind preset and the
  `vegastack-design` CLI are unchanged. The shipped agent skills are rewritten for the new vocabulary.

  **Who this affects:** every consumer. Nothing is deprecated first — an import of a removed export
  fails to resolve. The complete break, with a replacement for each removed export, is
  the migration guide § 6.

### Patch Changes

- Updated dependencies [[`72ae827`](https://github.com/vegastack/vegastack-design/commit/72ae827666bc9b03cd6d197e27cd3e0ec9ee0044)]:
  - @vegastack/design-tokens@0.5.0

## 0.4.1

### Patch Changes

- [#142](https://github.com/vegastack/vegastack-design/pull/142) [`6ec9d54`](https://github.com/vegastack/vegastack-design/commit/6ec9d54fd6b53e1b60c3b25705b4bfea3779be6b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **Selection controls** — Give ToggleGroup, Segmented, and pill Tabs a persistent semantic boundary, and use Segmented for the documentation preview's device modes.

## 0.4.0

### Minor Changes

- [#77](https://github.com/vegastack/vegastack-design/pull/77) [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Animated icons** — the reduced-motion effect ran after _every_ render in all 439 icons,
  because it was written without a dependency array. It now runs when the preference changes, once, in
  the factory.
  [docs](https://design.vegastack.com/docs/foundations/icons)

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

- [#55](https://github.com/vegastack/vegastack-design/pull/55) [`9c33dfa`](https://github.com/vegastack/vegastack-design/commit/9c33dfaf6fa8c38dc2e1e009620ecb06d86dc4ff) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🧩 **`surfaceInteractive` and `fillInteractive`** — the two hover/pressed recipes, exported
  from `@vegastack/design` so no component writes a `hover:bg-*` literal again. `surfaceInteractive`
  (`hover:bg-surface-2 active:bg-surface-3`) is for a control on a known ladder surface;
  `fillInteractive.<tone>` (`hover:bg-<tone>/(--alpha-hover) active:bg-<tone>/(--alpha-pressed)`) is
  for one on an unknown backdrop or hovering in its own hue. The `FillTone` type ships with them.
  [docs](https://design.vegastack.com/docs/foundations/colors)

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

- [#67](https://github.com/vegastack/vegastack-design/pull/67) [`9fbeb65`](https://github.com/vegastack/vegastack-design/commit/9fbeb655379d401a1479212671073bafc7978f64) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **`@vegastack/design` exports the field-chrome recipes.** `fieldControl` and `fieldControlGroup`
  are the one border/hover/focus/invalid/disabled grammar every text-entry control wears, so Input,
  Textarea, NumberField, OTP slots, the Select trigger, the Combobox input and ChipInput can stop
  keeping private copies of it. Three border rungs and no more: `border-input` at rest, the neutral
  `--alpha-border-subtle` ink on hover, the `ring` tint on focus. Hover is guarded by `not-disabled:`
  because a disabled control keeps its pointer events so a Tooltip can explain it. Every element
  wearing the wrapper recipe must also carry a bare `data-field-group` attribute — that is what
  `@vegastack/design-tokens`' `base.css` hooks to paint the forced-colours focus outline on the group,
  whose `overflow-hidden` would otherwise clip the inner input's own.

  Also `surfaceInteractiveGroup` — the group-scoped twin of `surfaceInteractive`, for the one geometry
  where the two ladder rungs cannot sit on the interactive element itself: a wash painted by an inner
  chip inset from a container hairline (NumberField's ± steppers). The rungs stay written once.
  [docs](https://design.vegastack.com/docs/components/input)

- [#107](https://github.com/vegastack/vegastack-design/pull/107) [`cff5ccb`](https://github.com/vegastack/vegastack-design/commit/cff5ccb0c71af274c3607047ba1dc56247f4251b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 **Text-entry focus** — a text field's border is its only focus channel, and two other states were
  taking it. An `aria-invalid` field kept its destructive border when focused, and a `Field borderless`
  control kept its transparent one, so both showed **no focus indicator at all** (WCAG 2.2 §2.4.7). The
  invalid tint in `fieldControl` / `fieldControlGroup` and on TextEdit's container now stands down on
  `focus`/`focus-within`, `borderless` flattens only while unfocused, and `Input`'s `outline-hidden` —
  lost to a missing space in a string concatenation — applies again. The focus tint is now contrast-gated
  as the composite users actually see: 4.04–4.51:1 light, 6.31–7.72:1 dark.
  [docs](https://design.vegastack.com/docs/components/input)

- [#64](https://github.com/vegastack/vegastack-design/pull/64) [`2a3fc24`](https://github.com/vegastack/vegastack-design/commit/2a3fc24196b2a94171bce34478cd18a792bdc550) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **`@vegastack/design`** — exports the `prose` recipe — one token vocabulary for rendered rich text, so a surface the system
  did not author element by element (markdown, a contenteditable, CMS copy) is styled by one class on
  its root. `proseClassName` is the whole recipe; `prose` is the per-element record it composes from,
  keyed by the `ProseElement` type.

  It is expressed as descendant variants (`[&_h1]:…`) because neither consumer can put a class on the
  elements — ProseMirror owns the editor's DOM, and react-markdown's output is reachable only through
  an override map — and because an element-level class silently LOSES the cascade to a root-level
  descendant rule (specificity (0,1,0) against (0,1,1)). Restyle prose by composing `prose`, never by
  setting a class on the rendered element.

- [#74](https://github.com/vegastack/vegastack-design/pull/74) [`3663f8f`](https://github.com/vegastack/vegastack-design/commit/3663f8fa197880148f7e8d63be5dd42d678e206b) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 **`@vegastack/design` exports `mergeRefs`** — fan one DOM node out to several refs (a forwarded
  `ref` prop plus one or more internal refs) as a single ref callback, handling both shapes React 19
  accepts and skipping `null`/`undefined` entries. It was exported from the `use-animation-replay`
  registry item, an odd home for it, while nine registry files hand-inlined the same
  `typeof ref === "function"` merge; ref-as-prop makes "the component needs the node AND has to forward
  it" the normal case, so it belongs in the package. Typed against React's ref shapes with a type-only
  import, so the entry stays server-safe.

- [#73](https://github.com/vegastack/vegastack-design/pull/73) [`fdaed05`](https://github.com/vegastack/vegastack-design/commit/fdaed057ba85871fe99849a2cdaea0bdc3d5ee14) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📦 Exports `selectedChipVariants` — the one "raised chip on a muted track" recipe, shared by Tabs
  `pill`/`chip`, `Segmented`, and pressed `Toggle`/`ToggleGroup`, which had drifted into four
  different selected looks (`bg-background`, `bg-secondary` plus a hairline, `bg-foreground/10`). The
  track is `surface-1`; the chip is the pressed/selected rung in its alpha form
  (`bg-foreground/(--alpha-ink-tint)`), which is what lets a SELECTED chip keep stepping — it
  strengthens on hover and drops back to the resting tint on press. Ships as `track`, `item`, and two
  state literals: `pressed` (Base UI `data-pressed`) and `active` (Base UI `data-active`).
  [docs](https://design.vegastack.com/docs/components/tabs)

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

- [#60](https://github.com/vegastack/vegastack-design/pull/60) [`8ce8de4`](https://github.com/vegastack/vegastack-design/commit/8ce8de4d8b45936c44023e6d3cd39e7494db48cd) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 📚 **The shipped design-system skill** is refreshed for Button's `variant × tone` matrix, the
  single `xs · sm · md · lg` size vocabulary, and `IconButton` as the only icon-only path. No runtime
  code changed.
  [guide](https://design.vegastack.com/docs/guides/agent-skills)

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

- [#75](https://github.com/vegastack/vegastack-design/pull/75) [`45cde26`](https://github.com/vegastack/vegastack-design/commit/45cde26d287595d2a0d4d2413320d004badd1f0d) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - 🐛 `registry:lib` files are now modeled as shadcn-transformed in the shipped consume verifier. `shadcn
add` removes a JS/TS file's entire leading comment prologue as it writes it, for every file type it
  touches — but `verify-registry-item.mjs` listed only `registry:ui`, `registry:hook`, `registry:page`
  and `registry:component`, so the first `registry:lib` items (`geo-data`, `drag-item`) compared the
  copy-in against unstripped source and failed post-write verification with a line-count mismatch —
  i.e. the gate reported a TOCTOU signal for a transform the CLI is sanctioned to perform.
  `check-updates` reads the same set, so its diffs were affected identically.
- Updated dependencies [[`42aa455`](https://github.com/vegastack/vegastack-design/commit/42aa455b00d1a50bb919ecfb7112a1e4f8c5d244), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`065315d`](https://github.com/vegastack/vegastack-design/commit/065315d56e23fd33614f6c9e9a9965f166c063e1), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`9c33dfa`](https://github.com/vegastack/vegastack-design/commit/9c33dfaf6fa8c38dc2e1e009620ecb06d86dc4ff), [`7915a71`](https://github.com/vegastack/vegastack-design/commit/7915a71edd32c5038e08145fb4e8192fef1f9098), [`8ce8de4`](https://github.com/vegastack/vegastack-design/commit/8ce8de4d8b45936c44023e6d3cd39e7494db48cd), [`9fbeb65`](https://github.com/vegastack/vegastack-design/commit/9fbeb655379d401a1479212671073bafc7978f64), [`18e2208`](https://github.com/vegastack/vegastack-design/commit/18e22087c75bdd116554c9cf85523d4be20c7b61), [`2a3fc24`](https://github.com/vegastack/vegastack-design/commit/2a3fc24196b2a94171bce34478cd18a792bdc550), [`d5e2de2`](https://github.com/vegastack/vegastack-design/commit/d5e2de2b3ea2f3e74bab8548b0a5e9fd1d4a1d99)]:
  - @vegastack/design-tokens@0.4.0

## 0.3.2

### Patch Changes

- [#26](https://github.com/vegastack/vegastack-design/pull/26) [`43eb359`](https://github.com/vegastack/vegastack-design/commit/43eb359a9157bce16a361ba929a8bf68e05d44e7) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - Update the shipped Audio Player skill reference to describe the new single-line transport with skip controls and a tappable speed control.

## 0.3.1

### Patch Changes

- [#23](https://github.com/vegastack/vegastack-design/pull/23) [`334cb4c`](https://github.com/vegastack/vegastack-design/commit/334cb4cac069d7998762feae29e9ea61638c237c) Thanks [@dev-mahesh-peerxp](https://github.com/dev-mahesh-peerxp)! - Sync the shipped component-roster skill reference with the two new registry components (AudioPlayer, VideoPlayer), the ProgressIndicator value-variant description, and the updated registry counts.

## 0.3.0

### Minor Changes

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`9d0a2ef`](https://github.com/vegastack/vegastack-design/commit/9d0a2efae46de237bf1a9f54a99bdebc4badc840) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Add `vegastack-design doctor`, and stop the drift gate failing open.

  **`doctor`** — a read-only setup check for consuming projects. It verifies the package is
  installed, `preset.css` is imported, the Tailwind PostCSS plugin is configured, Tailwind is not
  imported twice, the `@vegastack` registry is declared, and (in a workspace) that `@source`
  directives are present. Understands monorepo layouts: it looks for the PostCSS config in the
  package that owns the preset-importing stylesheet, and walks up for `components.json`.

  Motivated by a real consumer failure. A missing `@tailwindcss/postcss` plugin has two misleading
  symptoms and no obvious cause: under Turbopack the build dies with `Can't resolve 'tw-animate-css'`,
  naming a dependency that is installed and fine; under webpack the build **succeeds** with the token
  theme applied and **zero utility classes generated**, which reads as "the design system is broken".

  **`check-updates --fail-on-update` now exits 1 when it finds zero components.** It previously exited
  0, so any project whose components sit outside the default path — every monorepo — got a
  permanently green CI drift gate that scanned nothing. Zero components under an explicit gate is a
  misconfiguration, not a clean bill of health. Without the flag the behaviour is unchanged, since
  "no components yet" is legitimate mid-setup.

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`630ca84`](https://github.com/vegastack/vegastack-design/commit/630ca84084199e75c5a0a80184aa726552070994) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Refresh the shipped `vegastack-design-system` skill for the 0.4.0 component wave: the roster now
  covers 108 components, 6 hooks, and 554 registry items — including the new ActionBar, ChipInput,
  EditableCell, FilterBuilder, NumberField, ShortcutOverlay, Stepper, Timeline, SortableList, Board,
  Dropzone, and DataGrid, plus the useListNav, usePlatform, useDragReorder, and useFileDrop hooks.
  Without a `@vegastack/design` release the npm-shipped skill would keep describing the 0.2.0-era
  roster (104 components / 548 items) while the registry serves the new one.

### Patch Changes

- [#16](https://github.com/vegastack/vegastack-design/pull/16) [`6633fc8`](https://github.com/vegastack/vegastack-design/commit/6633fc866bf50eb6b0501ab46503437e3ee2864e) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - The bundled design-system skill now documents the Button-as-link pattern: compose the anchor via
  `render` and pass `nativeButton={false}`, matching Base UI's native-button contract.

## 0.2.0

### Minor Changes

- [#2](https://github.com/vegastack/vegastack-design/pull/2) [`ae0d024`](https://github.com/vegastack/vegastack-design/commit/ae0d02428b5adb63f5584e2d988d006d1b7c736f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Ship the VegaStack agent skills to consumers and add a `skills` subcommand to install them.

  `npx vegastack-design skills install` writes the four public skills — `vegastack-design-system`,
  `vegastack-consume`, `vegastack-design-audit`, and `vegastack-brand` — into both `.claude/skills/`
  (Claude Code) and `.agents/skills/` (Codex). The skills are bundled in this package, so installing
  them needs no registry credentials and no repository access; external and client projects stay
  tokenless.

  The installer is safe by default: it never overwrites an existing file that differs without
  `--force`, never writes through a symlink, and aborts the whole run on any conflict rather than
  leaving a half-installed set. `--claude`/`--codex` select a single surface, `--dir` targets another
  project root, and `--dry-run` reports the plan without writing. `vegastack-design skills list` shows
  what a given version bundles.

  The design-system skill's component roster is generated from the design system's own component
  contract, so it cannot drift from the components that actually exist.

- [#2](https://github.com/vegastack/vegastack-design/pull/2) [`ae0d024`](https://github.com/vegastack/vegastack-design/commit/ae0d02428b5adb63f5584e2d988d006d1b7c736f) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - Publish the unified VegaStack design doctrine as generated DTCG-backed `design.md` data, add the
  named strong-type and effect roles, keep dark and marketing themes in exact parity, and normalize
  animated icons to React 19 ref props with intrinsic reduced-motion behavior.

  Add the `@vegastack/design/theme-scope` subpath for the `@internal` portal theme-scope plumbing.
  It is a client module (module-scope `React.createContext`), so it is deliberately NOT re-exported
  from the root entry — the root stays importable from a React Server Component, which is what every
  server-safe component relies on when it imports `cn`.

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

### Patch Changes

- Updated dependencies [[`ae0d024`](https://github.com/vegastack/vegastack-design/commit/ae0d02428b5adb63f5584e2d988d006d1b7c736f)]:
  - @vegastack/design-tokens@0.2.0

## 0.1.1

### Patch Changes

- [`9532d42`](https://github.com/vegastack/vegastack-design/commit/9532d4295807dd4f37ddefb514641249e1002911) Thanks [@kmanojkumar](https://github.com/kmanojkumar)! - `tw-animate-css` is now a regular dependency (was an optional peer): `preset.css` hard-imports
  it, so a fresh pnpm consumer's build failed with "Can't resolve 'tw-animate-css'" the moment it
  imported `@vegastack/design/preset.css`. Found by the reference starter's first build.
