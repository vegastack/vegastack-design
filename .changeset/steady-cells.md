---
"@vegastack/ui": minor
---

🐛 `DataGrid` and `FieldCell`: a cell's value is never covered, cut or moved.

- Several choices show as many whole badges as the column has room for, then "+n", also while the column is resized and after the value changes. Only a column too narrow for one badge cuts it, and with no room for its first letters the count stands alone.
- The Open button of a first column aligned to the end has a place of its own, so a long figure ends before it.
- Frozen columns show an edge in both themes once the grid is scrolled sideways, and none at rest.
- An address keeps its flag and its place while it is edited, and its form starts under the cell. A date and time keeps the words it shows at rest (`DateTimePicker` takes `renderValue`, as `DatePicker` does), and a flat date has no second border under the pointer in dark.
- An editor over a cell opens at its size at once, instead of growing down the rows, and again when a list's options arrive.
- The first date opened on a page takes the arrow keys at once: `Popover` moves by its opening and closing animation alone, so its content can take focus while it is still loading.
- An editor that has to open upwards stays there when its list gets shorter, and the people chosen in a person cell stay on the cell with the list above them.
- Closing a calendar gives the focus back to its own cell, never to one edited before (`DateTimePicker` takes `finalFocus`, as `DatePicker` does). A date keeps its text's width while it is edited.
- A long label in a grid's summary row ends in "…" at its column's edge instead of running past it.
- A people list highlights nobody from the earlier list while it searches, and Enter waits for who it finds, also after an arrow key.
