---
"@vegastack/ui": patch
---

🐛 `DataGrid`: a table someone may only view stands exactly like the one they may edit

- A row is as high as `rowHeight` says, for values that are only read too: they came to 37px in a 36px row and 41px in a 40px one.
- On a `page` grid without checkboxes the first column's name, values, foot and groups start 14px from the edge, where the checkboxes start otherwise.
- `FieldCell`: the address and long text forms stay inside a narrow window.
