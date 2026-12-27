---
"@vegastack/ui": minor
---

🔧 A table's header, cells and foot share their lines, nothing moves while something loads or a cell is edited, and a name opens one window.

- **`DataGrid`, fixed layout:** a value, its column's name, a group's total and the summary row's result all start or end 10px from the column's edge. An editable value stood 18px in, so a column shows two or three letters more.
- **`DataGrid` on a phone:** the summary line stands at the end of the cards or rows, where the table has its foot, and keeps its height while a result is counted.
- **`DataGrid` with `onRowOpen`:** one row shows its Open button at a time: the one under the pointer, else the one with the focus, else the open row.
- **`GridSummaryCell`:** a total ends where its column's numbers end. The chevron lies over the cell on hover and takes no room at rest. While a result is counted, a skeleton lies over the last one, so nothing moves.
- **`ScopeTabs`:** `overflow="rest"` keeps the tabs that fit, the current one always among them on its tile, and puts only the rest into a menu (+2). Tabs that find room again show in the same picture.
- **`ListToolbar` with inline tabs:** the search's icon and the tools stand 32px apart (34px on a phone), and the floating primary of a phone has a button's normal height.
- **`ListToolbar` hints:** a tool's shortcut is drawn as a key, so the hint is as wide as what it shows.
- **`SearchInput`:** an open, empty `collapsible` field has a × that closes it (`closeLabel`).
- **`FieldTypeIcon`:** `currency` draws a money field's own sign. Without one the icon is a coin, and an amount without a currency shows no dollar sign.
- **`FieldCellDisplay` dates:** a day in the current year leaves the year out, as a date with a time already does (`formatCalendarDate` takes `year: "other"`).
- **`ScopeTabs` before it is measured:** the current tab has its tile from the first picture on; on a phone a row that will fold is drawn folded from the start, and with `overflow="rest"` no tab shows that then leaves (`useOverflow({ fold: true })` also says whether it has `measured`).
- **`RecordPanelSkeleton`:** its bars stand on the lines and in the columns of the panel's facts, with uneven lengths; five rows unless `rows` says otherwise (it was eight).
- **`RecordHeaderSkeleton`:** `actions` names the header's buttons and keeps their place, beside the title or under it on a narrow header; `titleWidth` sets the title bar's width.
- **`TopBarSearch`:** a page that marks itself `<html data-keys="ctrl">` before its first paint shows Ctrl+K and Ctrl+J from the first picture on, so nothing changes or moves on Windows and Linux.
- **`FloatingCellEditor`:** the row keeps its colour while a cell is edited. A choice or a date keeps the cell's frame, text grows with its words up to 320px, and a taller editor ends on a row's line with a popover's shadow. `wide` is now 320px at least, and `picker` has no least width of its own.
- **`FieldCellEditor`:** the text stands on the cell's 10px inset, and a refused value turns the frame red until it is changed.
- **`FieldProperty`:** editing a value no longer changes the row's height. A number's − and + stand together at the box's end, so the number stays where it was, and their touch targets are 44px high.
- **`ButtonGroupSeparator`:** `on="primary"` draws a fine grey line between two solid buttons, and no button beside a separator shows the page through its edge any more.
- **`DataGrid` with `embedded`:** the first column, the empty state and the block's title start on the same 12px, every line is 1px, and an empty table has the rows' ground.
- **`DocumentLayoutBlockHeader`:** a ghost button at its end stands on the block's 12px edge.
- **`CardSkeleton`:** its bars never run past the card's edge.
- **`FieldCellDisplay`:** a linked record's name tooltip stays shut when its chip opens a card.
- **`InlineChip`:** `side` and `anchor` say where its card opens, so it can stand beside a whole panel. **`HoverCardContent`** takes `anchor`.
- **`OptionListEditor` `page`:** every row is 40px, 44px on touch. The note and the number stand at the end, before the ⋯, no longer under the name; facts too long for a narrow row go under it. A grip shows where the order can change, and there is no dot in a list without colours. `StatusGroupEditor` follows.
- **`PlaceIconPicker`:** nine more icons in its catalogue: `chart-column`, `gauge`, `clipboard-check`, `circle-check`, `square-kanban`, `recycle`, `truck`, `car` and `triangle-alert`. The names that were there keep their icons.
