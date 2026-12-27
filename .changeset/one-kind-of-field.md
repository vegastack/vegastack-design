---
"@vegastack/ui": minor
---

🔧 **One look for every field and list.** One look for every field of a form, one search row in every list, and a new picker for our drawings.

- **One search row in every list:** `SearchableSelect`, `RecordPicker`, `CommandInput` in a popover, `ComboboxInput` in its list and `PanelSearch` draw the same row, with a hairline between the search and what it filters; 44px on a touch screen.
- **Fields look alike:** `Select`, `SearchableSelect`, `DatePicker`, `DateTimePicker` and `PeoplePicker` take `Input`'s ground, edge and hover (`field-trigger`) and no longer turn grey under the pointer or while open. Their arrow is one chevron, in one place. An `InputGroup`'s leading icon stands on the fields' text line.
- **`SearchableSelect` with `multiple` and `wrap`:** every pick shows as a chip and the field grows with them. Without `wrap` the field stays one line ("3 selected").
- **A list is as wide as its field**, not 28px wider.
- **No blue after a mouse pick:** a field that gets its focus back after a click has no keyboard tint until the next key (`quiet-focus`); the same for `Dropzone` after its file window.
- **`IllustrationPicker` (new):** choose one of our drawings for a page a person writes. The drawing is the trigger, tiles offer the ones that suit, and none is a choice.

A date, a date and time, and a linked record in `FieldInput` are as tall as every other field; in a table cell they keep the small size.
