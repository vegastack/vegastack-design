---
"@vegastack/ui": minor
"@vegastack/design": minor
---

🐛 Fixed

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
