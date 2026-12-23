---
"@vegastack/ui": minor
"@vegastack/design": patch
---

🧩 **`DataList` selects on demand.** `selectionPlacement="lead"` puts the checkbox in the place of the first column's `leading` glyph, so a list has no checkbox column: the glyph gives way under the pointer, on keyboard focus, and on every row while a selection is on or `selecting` is set (a page's "Select"). `canSelectRow` leaves a row out of Select all and gives it no box; one ticked before that keeps its box until it is cleared. Turning `selecting` on from outside the list moves focus to the first box in sight, clear of a bar that stays on top, unless the person is typing in a field. The first column's `leading` is where the glyph goes, so a list that draws its status circle inside the title moves it there. `selectionPlacement` left out keeps the checkbox column.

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
