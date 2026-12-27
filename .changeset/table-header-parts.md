---
"@vegastack/ui": minor
---

🔧 A table's header, foot and tools stand on the lines of its rows, and none of them moves while something loads.

- **`DataGrid`, fixed layout:** a value, its column's name, a group's total and the summary row's result all start or end 10px from the column's edge. An editable value stood 18px in, so a column shows two or three letters more.
- **`DataGrid` on a phone:** the summary line stands at the end of the cards or rows, where the table has its foot, and keeps its height while a result is counted.
- **`GridSummaryCell`:** a total ends where its column's numbers end. The chevron lies over the cell on hover and takes no room at rest. While a result is counted, a skeleton lies over the last one, so nothing moves.
- **`ScopeTabs`:** `overflow="rest"` keeps the tabs that fit, the current one always among them on its tile, and puts only the rest into a menu (+2).
- **`ListToolbar` with inline tabs:** the search's icon and the tools stand 32px apart (34px on a phone), and the floating primary of a phone has a button's normal height.
- **`ListToolbar` hints:** a tool's shortcut is drawn as a key, so the hint is as wide as what it shows.
- **`SearchInput`:** an open, empty `collapsible` field has a × that closes it (`closeLabel`).
- **`FieldTypeIcon`:** `currency` draws a money field's own sign. Without one the icon is a coin, and an amount without a currency shows no dollar sign.
- **`FieldCellDisplay` dates:** a day in the current year leaves the year out, as a date with a time already does (`formatCalendarDate` takes `year: "other"`).
- **`ScopeTabs` before it is measured:** the current tab has its tile from the first picture on; on a phone a row that will fold is drawn folded from the start, and with `overflow="rest"` no tab shows that then leaves (`useOverflow({ fold: true })` also says whether it has `measured`).
- **`RecordPanelSkeleton`:** its bars stand on the lines and in the columns of the panel's facts, with uneven lengths; five rows unless `rows` says otherwise (it was eight).
- **`RecordHeaderSkeleton`:** `actions` names the header's buttons and keeps their place, beside the title or under it on a narrow header; `titleWidth` sets the title bar's width.
- **`TopBarSearch`:** a page that marks itself `<html data-keys="ctrl">` before its first paint shows Ctrl+K and Ctrl+J from the first picture on, so nothing changes or moves on Windows and Linux.
