---
"@vegastack/ui": patch
---

🐛 List toolbar: on a phone, a search beside inline tabs keeps the whole row while it holds a query

- `ListToolbar` with `tabsPlacement="inline"` below `sm`: a field that holds a query covers the row and the tools stay away. When the focus left (a file opened from the results, a tap on a row), the field fell to two fifths of the row, alone with the tools still hidden. It now keeps the whole row until it's cleared or closed. From `sm` up nothing changes: a query left in a narrow row still takes two fifths, with the views beside it.
