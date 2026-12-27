---
"@vegastack/ui": minor
---

🧩 **A failed save can keep what was typed.** Give an `EditableCell` a `saveKey` (a record's title in `RecordHeader`: `titleSaveKey`) and a rejected `onSave` no longer brings the old value back: the typed value stays, with the reason and Try again under it, also after its panel was closed and opened again. <kbd>Escape</kbd> brings the saved value back. `EditableCellSavesProvider` lets the app send a value again by itself once its server is back ("Not saved yet"). It has a file of its own, `editable-cell-saves`. Cells without a key, a grid's among them, work as before.

- `MakeTaskPopover` takes `initialFocus`; `false` leaves the caret where it is.
- `TextEdit`: Alt and a click on the + in the margin adds a block above, also while the caret is in the text.
