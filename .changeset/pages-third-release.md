---
"@vegastack/ui": minor
"@vegastack/design": minor
---

🔧 **Nothing typed is lost, and an AI edit of the words you select.** What you already use keeps working; new props are optional.

- `TextEdit`'s text from the server can't be typed into before the editor is live. A press made then carries over, with the caret where it landed.
- `CommentBox layout="edit"`: Escape leaves the edit and keeps changed words; only Cancel throws them away.
- The searchable `Select`, a list's toolbar in `PageHeader` and the reactions' feedback menu stay as they are while their code loads, and try again on the next press if it couldn't be fetched. `RecordPanel` leaves the focus alone when a field inside it has it.
- `TextEdit`: `bubbleLead` puts a host action first in the selection bar, the dock and the phone's bar; `TextEditAction` draws host actions, with `accent` for the one that stands out (lavender, solid purple while its menu is open); `bubblePlacement="below"` floats the bar under the selection at its left edge; `toolbar="actions"` gives a touch screen a bar of actions (the lead, Copy, Comment, then `bubbleActions`). The selection stays drawn while a menu it opened has the focus, and Alt+F10 moves into its bar.
- A `show: "new"` suggestion shows Stop while its words come, keeps its actions quiet beside Undo and Keep, runs along the bottom on a phone, and marks words to check with `check`.
- `DropdownMenu density="comfortable"` (34px rows); `DropdownMenuInput` takes `trailing` (a mic) and `tone="accent"`.
- `ComposerInput textSize`, `Composer flat`, `ComposerIconButton tooltipSide`; an empty box's Send is a paler disc with a grey arrow. `SortableList handleSide="end"`, and its × is the handle's size. A pressed `Toggle` without a border stands on the muted grey, and a black `Button`'s fill reaches its edge beside an outlined one.
- A pasted line of Markdown goes in at the caret, inside the sentence. A full stop or comma typed after a chip takes the chip's space. The `@` menu's field step fills a phone's sheet.
- Words: Create task, Name only, Search fields, Reply…, Contents, Discard recording, No matches, Whole words, Not a valid pattern, Mark task as done, Highlighted note, Collapsible section, and plainer messages for a file that can't be read and an undo that can't be done.
