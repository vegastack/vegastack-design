---
"@vegastack/ui": minor
---

✨ `DataGrid`: a × empties a cell in place, and text wraps per column

- The cell under the pointer, the focused one and the open one show a × that empties that cell alone (`clearable` on a column takes it away or decides per row). Not where one may only read.
- The current cell has a thin grey line instead of the thick blue one, at rest and while it is edited.
- `wrap` on a column: its text runs over up to six lines, the row grows, `rowHeight` is the least. The other cells stay on the first line, and nothing jumps when rows above turn out taller.
- `DropdownMenuCheckboxItem`: `indicator="switch"`. `FloatingCellEditor`: `onClear`, `clearLabel`, `firstLine`. `TruncatedText`: `TextLinesProvider`.
- `FieldCell`: a choice's list no longer ends in "Clear selection" where the × is; on touch the drag handle no longer covers the first letter of a long text.
