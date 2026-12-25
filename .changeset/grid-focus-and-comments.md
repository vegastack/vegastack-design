---
"@vegastack/ui": minor
"@vegastack/design": minor
---

- **DataGrid**: a pressed cell takes focus before its editor opens, so closing the editor never sends the next key to an older cell; Shift on a row's box ticks (or clears) every row from the last one; Home goes to the first data column, not the tick boxes.
- **Comments**: editing a comment starts with the caret after its text.
- **TextEdit**: `pulseAnnotation` scrolls to the commented words, not to the middle of a long block; undoing a deletion brings the comment's highlight back at once.
- **FieldCellEditor**: with people already in the cell, an empty search says "No one else found".
- **TextEdit**: in a shared document a click on a page, task or other record chip opens it, as ⌘-click does in a new tab; a message or an unsaved note still needs ⌘-click.
- **PeoplePicker**: opened with the keyboard, the menu starts in its search field, never on "Unassign".
