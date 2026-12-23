---
"@vegastack/ui": minor
"@vegastack/design-tokens": patch
"@vegastack/design": patch
---

🧩 **`ThemePicker`, and `AccentPicker` as one line.** `ThemePicker` is System, Light and Dark as three small pictures of the app; `value={null}` marks nothing until the browser's theme is known. In a `SettingsRow` it goes under the row's words by itself. `AccentPicker` is one line of 24px dots named by their tooltips, the workspace's marked with a building, at a settings row's end and spread under its words on a phone; `AccentPickerSkeleton` holds its place. Same props. Inside a `Field` both take the field's own label. `AccentPreview` is gone: nothing used it.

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
