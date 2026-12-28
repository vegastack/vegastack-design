---
"@vegastack/ui": minor
---

🔧 `DataGrid`: linked fields

- `iconEnd` on a column: an icon after its name, for where the values come from. A long name is cut before it.
- `editable.floating.bare` (`FloatingCellEditor bare`): a `ComboboxInput` or an `Input` that is a cell's editor draws no second frame inside the cell's, and its words start where the cell's do.
- `InlineChip cell`: a chip that is a cell's own value has the values' regular weight and stands on their line. `FieldCell`'s links in a grid use it.
- `DialogContent over="content"` (and `ResponsiveDialogContent`): in a `Shell`, the dialog and its scrim stand over the page alone; `xl` is 804px wide there.
- In a `page` grid a column's name has one size with or without a menu or a sort button, so a new column doesn't move once it is added.
- What opens from a cell in the floating editor (a calendar, a list of options, an address) stands 3px from it in every row height. `SearchableSelect` and a searchable `Select` take `contentSideOffset` for that.
- `DataGrid`: in a column too narrow for its header, the type icon goes first and then `iconEnd`; the name and the sort arrow stay.
- `DisplayMenu` `columns.limit`: the most fields a view shows ("Up to 3 fields"). At the limit the others are held until one is turned off.
- `DisplayMenu` `group.then`: a second field to group by, "Then by", inside the first.
- `DataGrid` `loading`: the skeleton rows have the height and the inset of the loaded ones in every layout and `rowHeight`, so the page doesn't move when the rows arrive.
- `TableSkeleton` `rowHeight`: a `DataGrid`'s row height and inset, for a placeholder where a grid follows.
- `TruncatedText`: an `EditableCell` that is a page's title (`variant="heading"`) no longer gets an empty second line under it.
