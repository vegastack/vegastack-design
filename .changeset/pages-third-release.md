---
"@vegastack/ui": minor
"@vegastack/design": minor
---

🔧 **Nothing typed is lost, and an AI edit of the words you select.** What you already use keeps working; new props are optional.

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
