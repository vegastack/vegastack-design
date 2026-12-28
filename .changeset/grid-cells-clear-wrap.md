---
"@vegastack/ui": minor
---

🔧 `DataGrid`: a × empties a cell in place, and text wraps per column

- The cell under the pointer, the focused one and the open one show a × that empties that cell alone (`clearable` on a column takes it away or decides per row). Not where one may only read.
- The current cell has a thin grey line instead of the thick blue one, at rest and while it is edited.
- `wrap` on a column: its text runs over up to six lines, the row grows, `rowHeight` is the least. The other cells stay on the first line, and nothing jumps when rows above turn out taller.
- `DropdownMenuCheckboxItem`: `indicator="switch"`. `FloatingCellEditor`: `onClear`, `clearLabel`, `clearAt`, `firstLine`. `TruncatedText`: `TextLinesProvider`.
- `FieldCell`: a choice's list no longer ends in "Clear selection" where the × is; on touch the drag handle no longer covers the first letter of a long text.
- Hovering never changes a value that fits: without room beside it, a cell under the pointer shows no × (the current cell keeps it), and `ContactValue`'s Copy gives way before the ×. Copy is drawn whole in a cell.
- A value ends before the ×; a number has it at its start and keeps its place when it opens. A cut text in a grid never unfolds under a tap: the tap opens its editor.
- A cell at the edge comes into view whole before it opens, and its editor stands where the value does.
- On a phone the calendar and the address form no longer make the page wider than the window. `AddressInput` asks for the postal code beside the city.
- `DateTimePicker`: `onOpenChange` gets Base UI's event details too, as `DatePicker`'s does. A column's menu is 288px wide.
